"""
FinPulse Robust Principal Component Analysis (RPCA) Matrix Decomposition Engine
Grounding in Literature:
- Candès, E. J., Li, X., Ma, Y., & Wright, J. (2011). "Robust Principal Component Analysis?". 
  Journal of the ACM (JACM), Vol. 58, No. 3, Article 11.
- Lin, Z., Chen, M., & Ma, Y. (2010). "The Augmented Lagrange Multiplier Method for 
  Exact Recovery of Corrupted Low-Rank Matrices". arXiv:1009.5055.

Mathematical Formulation:
Decomposes high-dimensional SAP S/4HANA Journal Entry Matrix M in R^(N x D) into:
    M = L + S
where:
    L is a Low-Rank matrix representing standard, recurring ERP business operations 
      (depreciation, standard payroll, routine AP matching, recurring accruals).
    S is a Sparse matrix capturing structural accounting distortions, manual overrides,
      and irregular high-energy balance sheet outliers.

Optimization Problem:
    min_{L, S} ||L||_* + lambda * ||S||_1   subject to   M = L + S
solved via the Inexact Augmented Lagrange Multiplier (IALM) / Singular Value Thresholding (SVT).
"""

import math
import numpy as np
from typing import Dict, List, Any, Optional
from app.data.data_store import store

def soft_thresholding(X: np.ndarray, tau: float) -> np.ndarray:
    """Shrinkage / soft-thresholding operator: S_tau(x) = sign(x) * max(|x| - tau, 0)"""
    return np.sign(X) * np.maximum(np.abs(X) - tau, 0.0)

def singular_value_thresholding(Y: np.ndarray, tau: float):
    """Singular value thresholding operator: D_tau(Y) = U * S_tau(Sigma) * V^T"""
    U, s, Vt = np.linalg.svd(Y, full_matrices=False)
    s_thresh = soft_thresholding(s, tau)
    # Reconstruct rank-truncated matrix
    L = np.dot(U * s_thresh, Vt)
    return L, s, s_thresh

def inexact_alm_rpca(
    M: np.ndarray, 
    lambda_param: Optional[float] = None, 
    tol: float = 1e-6, 
    max_iter: int = 50
) -> Dict[str, Any]:
    """
    Executes Inexact Augmented Lagrange Multiplier (IALM) for RPCA:
    M = L + S
    """
    n, d = M.shape
    if lambda_param is None:
        lambda_param = 1.0 / math.sqrt(max(n, d))
        
    norm_two = np.linalg.norm(M, 2)
    norm_inf = np.linalg.norm(M.flatten(), np.inf) / lambda_param
    dual_norm = max(norm_two, norm_inf)
    
    Y = M / dual_norm
    L = np.zeros_like(M)
    S = np.zeros_like(M)
    mu = 1.25 / norm_two
    mu_bar = mu * 1e7
    rho = 1.5
    
    singular_values_history = []
    converged = False
    
    for iteration in range(max_iter):
        # Update L via Singular Value Thresholding
        temp_L = M - S + (1.0 / mu) * Y
        L, s_raw, s_thresh = singular_value_thresholding(temp_L, 1.0 / mu)
        
        # Update S via Soft Thresholding
        temp_S = M - L + (1.0 / mu) * Y
        S = soft_thresholding(temp_S, lambda_param / mu)
        
        # Compute residual and check convergence
        Z = M - L - S
        Y = Y + mu * Z
        mu = min(mu * rho, mu_bar)
        
        error = np.linalg.norm(Z, 'fro') / (np.linalg.norm(M, 'fro') + 1e-10)
        singular_values_history = s_raw.tolist()
        
        if error < tol:
            converged = True
            break
            
    # Subspace energy metrics
    effective_rank = int(np.sum(s_thresh > 1e-4))
    total_variance_explained = float(np.sum(s_thresh[:effective_rank]) / (np.sum(s_raw) + 1e-10))
    
    return {
        "L": L,
        "S": S,
        "singular_values": [float(round(v, 3)) for v in s_raw],
        "singular_values_thresholded": [float(round(v, 3)) for v in s_thresh],
        "effective_rank": max(1, effective_rank),
        "total_singular_energy_pct": round(total_variance_explained * 100, 2),
        "iterations": iteration + 1,
        "converged": converged,
        "lambda": round(float(lambda_param), 4)
    }

def run_rpca_journal_decomposition(bukrs: Optional[str] = None) -> Dict[str, Any]:
    """
    Extracts high-dimensional SAP S/4HANA features from BKPF & BSEG,
    standardizes the manifold, and executes RPCA (M = L + S).
    """
    filtered_bkpf = store.filter_documents(bukrs=bukrs)
    header_map = {h["BELNR"]: h for h in filtered_bkpf}
    
    feature_names = [
        "log_amount",
        "posting_hour",
        "is_weekend",
        "is_off_hours",
        "is_manual_mje",
        "is_round_sum",
        "account_class_idx"
    ]
    
    matrix_rows = []
    voucher_metadata = []
    
    account_classes = {
        "1": 1.0, # Assets
        "2": 2.0, # Liabilities / Equity
        "4": 3.0, # Revenue
        "5": 4.0, # COGS / Purchase Variance
        "6": 5.0  # Opex
    }
    
    for item in store.bseg:
        belnr = item["BELNR"]
        if belnr not in header_map:
            continue
            
        header = header_map[belnr]
        amt = abs(item["WRBTR"])
        if amt < 1.0:
            continue
            
        log_amt = math.log10(amt + 1.0)
        cputm = header.get("CPUTM", "12:00:00")
        hour_val = int(cputm.split(":")[0]) / 24.0 if ":" in cputm else 0.5
        is_wknd = 1.0 if header.get("IS_WEEKEND") else 0.0
        is_off = 1.0 if header.get("IS_OFF_HOURS") else 0.0
        is_mje = 1.0 if header.get("BLART") == "SA" else 0.0
        is_round = 1.0 if (amt >= 5000 and amt % 1000 == 0) else 0.0
        acct_first_digit = item["HKONT"][0] if item.get("HKONT") else "1"
        acct_class = account_classes.get(acct_first_digit, 1.0)
        
        row_vec = [log_amt, hour_val, is_wknd, is_off, is_mje, is_round, acct_class]
        matrix_rows.append(row_vec)
        
        voucher_metadata.append({
            "belnr": belnr,
            "buzei": item["BUZEI"],
            "company_code": header["BUKRS"],
            "doc_type": header["BLART"],
            "posting_date": header["BUDAT"],
            "posting_time": cputm,
            "user": header["USNAM"],
            "account": item["HKONT"],
            "account_name": item.get("ACCOUNT_NAME", ""),
            "amount": amt,
            "is_wash_cycle": header.get("IS_WASH_CYCLE", False)
        })
        
    if len(matrix_rows) < 10:
        return {"error": "Insufficient transaction records for matrix decomposition"}
        
    M_raw = np.array(matrix_rows, dtype=np.float64)
    
    # Standardize features (Z-score normalization)
    means = np.mean(M_raw, axis=0)
    stds = np.std(M_raw, axis=0) + 1e-7
    M_norm = (M_raw - means) / stds
    
    # Run RPCA
    rpca_res = inexact_alm_rpca(M_norm, max_iter=40)
    L = rpca_res["L"]
    S = rpca_res["S"]
    
    # Calculate Per-Voucher Sparse Anomaly Energy: ||S_i||_2
    sparse_energies = np.linalg.norm(S, axis=1)
    reconstruction_errors = np.linalg.norm(M_norm - L, axis=1)
    
    # Rank vouchers by sparse disruption magnitude
    top_indices = np.argsort(-sparse_energies)
    
    ranked_anomalies = []
    for rank, idx in enumerate(top_indices[:20]):
        meta = voucher_metadata[idx]
        energy = float(round(sparse_energies[idx], 3))
        recon_err = float(round(reconstruction_errors[idx], 3))
        
        # Feature-wise attribution vector
        sparse_vec = S[idx]
        feature_impacts = []
        for f_idx, f_name in enumerate(feature_names):
            val = float(round(sparse_vec[f_idx], 3))
            if abs(val) > 0.3:
                feature_impacts.append({
                    "feature": f_name,
                    "sparse_deviation": val,
                    "direction": "EXCESS_POSITIVE" if val > 0 else "EXCESS_NEGATIVE"
                })
        feature_impacts.sort(key=lambda x: abs(x["sparse_deviation"]), reverse=True)
        
        is_critical = energy > 2.0 or meta.get("is_wash_cycle", False)
        
        ranked_anomalies.append({
            "rank": rank + 1,
            "belnr": meta["belnr"],
            "buzei": meta["buzei"],
            "company_code": meta["company_code"],
            "doc_type": meta["doc_type"],
            "user": meta["user"],
            "account": meta["account"],
            "account_name": meta["account_name"],
            "amount": meta["amount"],
            "posting_date": meta["posting_date"],
            "sparse_energy_score": energy,
            "reconstruction_error": recon_err,
            "risk_verdict": "CRITICAL SUBSPACE OUTLIER" if is_critical else "SPARSE IRREGULARITY",
            "feature_impacts": feature_impacts,
            "mathematical_rationale": (
                f"Document violates low-rank manifold: {feature_impacts[0]['feature']} "
                f"deviates by {feature_impacts[0]['sparse_deviation']:+.2f} std devs from regular ERP subspace."
                if feature_impacts else "Multivariate sparse residue exceeds canonical subspace."
            )
        })
        
    # Format Singular Value Spectrum for Frontend Scree Chart
    scree_chart = []
    total_sv = sum(rpca_res["singular_values"]) + 1e-10
    cumulative = 0.0
    for i, sv in enumerate(rpca_res["singular_values"]):
        pct = (sv / total_sv) * 100
        cumulative += pct
        scree_chart.append({
            "component": f"PC-{i+1}",
            "singular_value": sv,
            "variance_pct": round(pct, 1),
            "cumulative_variance_pct": round(cumulative, 1),
            "is_retained_in_low_rank": i < rpca_res["effective_rank"]
        })
        
    return {
        "rpca_metadata": {
            "matrix_dimensions": f"{M_raw.shape[0]} Rows x {M_raw.shape[1]} Features",
            "effective_rank": rpca_res["effective_rank"],
            "singular_energy_retained_pct": rpca_res["total_singular_energy_pct"],
            "iterations_to_convergence": rpca_res["iterations"],
            "lambda_regularization": rpca_res["lambda"],
            "literature_grounding": "Candès et al. (2011) Robust PCA via Inexact Augmented Lagrange Multipliers"
        },
        "scree_spectrum": scree_chart,
        "feature_names": feature_names,
        "top_sparse_anomalies": ranked_anomalies
    }
