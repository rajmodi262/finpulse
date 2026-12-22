"""
FinPulse Statistical & Machine Learning Anomaly Detection Engine
100% Free & Local: Zero Paid APIs
- Benford's Law (First-Digit Distribution & Pearson Chi-Square Test)
- Scikit-Learn Isolation Forest (Multidimensional Outlier Scoring)
- SOX Compliance Heuristics (Round numbers, Weekend/Night postings, Suspicious MJE overrides)
"""

import math
import numpy as np
from typing import Dict, List, Any, Optional
from scipy.stats import chisquare
from sklearn.ensemble import IsolationForest
from app.data.data_store import store

# Theoretical Benford's Law Probabilities for digits 1 through 9
BENFORD_THEORETICAL = {
    d: math.log10(1 + 1 / d) for d in range(1, 10)
}

def analyze_benfords_law(bukrs: Optional[str] = None) -> Dict[str, Any]:
    """
    Computes first-digit frequency distribution across SAP documents
    and executes a Pearson Chi-Square goodness-of-fit test.
    """
    filtered_bkpf = store.filter_documents(bukrs=bukrs)
    valid_belnrs = {h["BELNR"] for h in filtered_bkpf}
    
    first_digits = []
    for item in store.bseg:
        if item["BELNR"] in valid_belnrs and item["WRBTR"] > 0:
            # Extract first non-zero digit
            val_str = str(int(abs(item["WRBTR"])))
            if val_str and val_str[0] in "123456789":
                first_digits.append(int(val_str[0]))
                
    n_total = len(first_digits)
    if n_total == 0:
        return {"error": "No valid transaction data"}
        
    observed_counts = {d: 0 for d in range(1, 10)}
    for d in first_digits:
        observed_counts[d] += 1
        
    chart_data = []
    obs_list = []
    exp_list = []
    
    for d in range(1, 10):
        obs = observed_counts[d]
        exp = n_total * BENFORD_THEORETICAL[d]
        obs_list.append(obs)
        exp_list.append(exp)
        
        obs_pct = round((obs / n_total) * 100, 2)
        exp_pct = round(BENFORD_THEORETICAL[d] * 100, 2)
        diff_pct = round(obs_pct - exp_pct, 2)
        
        chart_data.append({
            "digit": str(d),
            "observed_pct": obs_pct,
            "expected_pct": exp_pct,
            "observed_count": obs,
            "expected_count": round(exp, 1),
            "deviation": diff_pct
        })
        
    # Chi-Square Test
    chi2_stat, p_value = chisquare(f_obs=obs_list, f_exp=exp_list)
    chi2_stat = float(round(chi2_stat, 2))
    p_value = float(round(p_value, 4))
    
    # In accounting audit, if p_value < 0.05, significant non-conformity is detected
    is_anomaly = p_value < 0.05
    audit_verdict = (
        "Non-Conformant: Statistically significant deviation detected in first-digit distribution. High probability of manual amount truncation or artificial estimates."
        if is_anomaly else
        "Conformant: Transaction volume aligns with natural Benford's Law distribution (p >= 0.05)."
    )
    
    return {
        "sample_size": n_total,
        "chi_square_stat": chi2_stat,
        "p_value": p_value,
        "is_anomaly": is_anomaly,
        "audit_verdict": audit_verdict,
        "distribution": chart_data
    }

def detect_ml_anomalies(bukrs: Optional[str] = None) -> List[Dict[str, Any]]:
    """
    Executes Scikit-Learn Isolation Forest combined with SOX forensic rules
    on all manual journal entries (Doc Type SA) and high-value postings.
    """
    filtered_bkpf = store.filter_documents(bukrs=bukrs)
    header_map = {h["BELNR"]: h for h in filtered_bkpf}
    
    candidates = []
    features = []
    
    for item in store.bseg:
        belnr = item["BELNR"]
        if belnr not in header_map:
            continue
            
        header = header_map[belnr]
        amount = abs(item["WRBTR"])
        if amount == 0:
            continue
            
        # Extract features
        log_amount = math.log1p(amount)
        hour = int(header["CPUTM"].split(":")[0]) if ":" in header.get("CPUTM", "") else 12
        is_weekend = 1.0 if header.get("IS_WEEKEND") else 0.0
        is_off_hours = 1.0 if header.get("IS_OFF_HOURS") else 0.0
        is_manual_doc = 1.0 if header["BLART"] == "SA" else 0.0
        is_round_num = 1.0 if (amount >= 10000 and amount % 1000 == 0) else 0.0
        
        candidates.append({
            "belnr": belnr,
            "buzei": item["BUZEI"],
            "bukrs": header["BUKRS"],
            "blart": header["BLART"],
            "posting_date": header["BUDAT"],
            "posting_time": header["CPUTM"],
            "user": header["USNAM"],
            "hkont": item["HKONT"],
            "account_name": item["ACCOUNT_NAME"],
            "shkzg": item["SHKZG"],
            "amount": amount,
            "currency": header["WAERS"],
            "item_text": item["SGTXT"],
            "is_weekend": header.get("IS_WEEKEND", False),
            "is_off_hours": header.get("IS_OFF_HOURS", False),
            "is_round_num": bool(is_round_num)
        })
        features.append([log_amount, hour, is_weekend, is_off_hours, is_manual_doc, is_round_num])
        
    if len(features) < 10:
        return []
        
    X = np.array(features)
    # Train local Isolation Forest
    iso = IsolationForest(n_estimators=100, contamination=0.08, random_state=42)
    preds = iso.fit_predict(X)
    scores = iso.decision_function(X)
    
    anomalies = []
    for idx, (cand, pred, score) in enumerate(zip(candidates, preds, scores)):
        reasons = []
        severity = "LOW"
        
        if cand["is_round_num"]:
            reasons.append(f"Suspicious round number amount (${cand['amount']:,.0f})")
            severity = "MEDIUM"
        if cand["is_weekend"]:
            reasons.append("Posted during non-business weekend")
            severity = "MEDIUM"
        if cand["is_off_hours"]:
            reasons.append(f"Posted during off-hours ({cand['posting_time']})")
        if cand["user"] in ["EXT_AUDIT_USER", "FIN_ANALYST_1"] and cand["amount"] > 50000 and cand["blart"] == "SA":
            reasons.append("High-value manual journal entry posted without segregation of duties")
            severity = "HIGH"
            
        if pred == -1 or len(reasons) >= 2 or severity == "HIGH":
            cand["ml_anomaly_score"] = float(round(-score, 3)) # positive higher means more anomalous
            cand["risk_severity"] = severity
            cand["risk_triggers"] = reasons if reasons else ["Multidimensional statistical outlier detected by Isolation Forest"]
            cand["sox_control_impact"] = "Deficiency in Manual Journal Entry Authorization Control (ITGC / SOX 404)"
            anomalies.append(cand)
            
    # Sort by risk severity and score
    severity_order = {"HIGH": 0, "MEDIUM": 1, "LOW": 2}
    anomalies.sort(key=lambda x: (severity_order.get(x["risk_severity"], 3), -x["ml_anomaly_score"]))
    return anomalies

def analyze_nigrini_first_two_digits(bukrs: Optional[str] = None) -> Dict[str, Any]:
    """
    Literature Grounding:
    - Mark J. Nigrini (2012). 'Benford's Law: Applications for Forensic Accounting, Auditing, and Fraud Detection'.
      John Wiley & Sons. Chapter 5: 'The First-Two Digits Test'.
      
    Tests empirical distribution across all 90 two-digit combinations (10 to 99):
        P(d1 d2) = log10(1 + 1 / (10*d1 + d2))
    and computes the Mean Absolute Deviation (MAD):
        MAD = (1 / 90) * sum_{k=10}^{99} |Actual_k - Expected_k|
    comparing against Nigrini's International Audit Conformance Thresholds.
    """
    filtered_bkpf = store.filter_documents(bukrs=bukrs)
    valid_belnrs = {h["BELNR"] for h in filtered_bkpf}
    
    two_digits = []
    mantissas = []
    
    for item in store.bseg:
        if item["BELNR"] in valid_belnrs and item["WRBTR"] >= 10.0:
            val = abs(item["WRBTR"])
            val_int = int(val)
            val_str = str(val_int)
            if len(val_str) >= 2:
                two_d = int(val_str[:2])
                if 10 <= two_d <= 99:
                    two_digits.append(two_d)
                    
            # Compute Mantissa: log10(x) mod 1
            if val > 0:
                log_val = math.log10(val)
                mantissa = log_val - math.floor(log_val)
                mantissas.append(mantissa)
                
    n_total = len(two_digits)
    if n_total < 10:
        return {"error": "Insufficient two-digit samples"}
        
    counts = {k: 0 for k in range(10, 100)}
    for td in two_digits:
        counts[td] += 1
        
    chart_data = []
    total_abs_dev = 0.0
    spikes = []
    
    for k in range(10, 100):
        obs = counts[k]
        actual_prop = obs / n_total
        expected_prop = math.log10(1.0 + 1.0 / k)
        
        abs_dev = abs(actual_prop - expected_prop)
        total_abs_dev += abs_dev
        
        z_score = (actual_prop - expected_prop) / math.sqrt((expected_prop * (1.0 - expected_prop)) / n_total) if n_total > 0 else 0.0
        
        entry = {
            "digit_pair": str(k),
            "observed_count": obs,
            "actual_pct": round(actual_prop * 100, 2),
            "expected_pct": round(expected_prop * 100, 2),
            "deviation_pct": round((actual_prop - expected_prop) * 100, 2),
            "z_score": round(z_score, 2)
        }
        chart_data.append(entry)
        
        if z_score > 2.5:
            spikes.append(entry)
            
    # Compute Nigrini Mean Absolute Deviation (MAD)
    mad = total_abs_dev / 90.0
    mad = round(mad, 5)
    
    # Nigrini Conformance Thresholds for First-Two Digits Test:
    # <= 0.0012: Close conformity
    # 0.0012 to 0.0018: Acceptable conformity
    # 0.0018 to 0.0022: Marginally acceptable
    # > 0.0022: Nonconformity
    if mad <= 0.0012:
        conformance_tier = "CLOSE CONFORMITY"
        risk_color = "EMERALD"
    elif mad <= 0.0018:
        conformance_tier = "ACCEPTABLE CONFORMITY"
        risk_color = "CYAN"
    elif mad <= 0.0022:
        conformance_tier = "MARGINALLY ACCEPTABLE"
        risk_color = "AMBER"
    else:
        conformance_tier = "NON-CONFORMANT (AUDIT TRIGGER)"
        risk_color = "ROSE"
        
    # Mantissa metrics (Uniformity test)
    mean_mantissa = float(round(np.mean(mantissas), 4)) if mantissas else 0.5
    var_mantissa = float(round(np.var(mantissas), 4)) if mantissas else 0.0833
    # Theoretical for U(0,1): Mean = 0.5000, Var = 1/12 = 0.0833
    
    spikes.sort(key=lambda s: s["z_score"], reverse=True)
    
    return {
        "nigrini_metadata": {
            "sample_size": n_total,
            "mean_absolute_deviation_mad": mad,
            "conformance_tier": conformance_tier,
            "risk_color": risk_color,
            "critical_threshold": 0.0022,
            "literature_citation": "Nigrini (2012) First-Two Digits Test MAD Criteria"
        },
        "mantissa_metrics": {
            "mean_mantissa": mean_mantissa,
            "expected_mean": 0.5000,
            "variance_mantissa": var_mantissa,
            "expected_variance": 0.0833,
            "uniformity_status": "NORMAL CONTINUOUS" if abs(mean_mantissa - 0.5) < 0.05 else "FABRICATION / CLUSTERING DETECTED"
        },
        "top_digit_spikes": spikes[:6],
        "top_distribution": chart_data[:30] # First 30 pairs for chart rendering
    }

