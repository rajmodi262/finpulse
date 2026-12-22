"""
FinPulse Local Natural Query Engine
100% Free & Local: Uses token extraction, regex heuristics, and intent classification.
Processes natural language queries from finance analysts without any paid LLM APIs.
"""

import re
from typing import Dict, List, Any
from app.data.data_store import store
from app.services.reconciliation import perform_subledger_reconciliation
from app.services.anomaly_detection import detect_ml_anomalies, analyze_benfords_law

def parse_and_execute_query(query: str) -> Dict[str, Any]:
    if not query or not isinstance(query, str):
        return {
            "intent": "EMPTY_QUERY",
            "message": "Query string must be a non-empty text.",
            "data_type": "error",
            "result": []
        }
    # Bound query length to prevent ReDoS / CPU exhaustion attacks
    q = query.strip()[:500].lower()
    if not q:
        return {
            "intent": "EMPTY_QUERY",
            "message": "Query cannot be empty after stripping whitespace.",
            "data_type": "error",
            "result": []
        }
    
    # 1. Document Number Search (e.g. "show document 100000012" or just "100000012")
    doc_match = re.search(r'\b(1\d{8}|9\d{7})\b', q)
    if doc_match:
        belnr = doc_match.group(1)
        doc = store.get_document(belnr)
        if doc:
            return {
                "intent": "DOCUMENT_LOOKUP",
                "message": f"Found SAP Accounting Document {belnr}",
                "data_type": "document",
                "result": doc
            }
            
    # 2. Blocked Invoices
    if any(k in q for k in ["block", "blocked", "on hold", "payment block"]):
        recon = perform_subledger_reconciliation()
        blocked = [e for e in recon["exceptions"] if e.get("status") == "BLOCKED"]
        return {
            "intent": "BLOCKED_INVOICES",
            "message": f"Identified {len(blocked)} blocked invoices under SAP Invoice Verification Block (ZLSPR = 'R').",
            "data_type": "exceptions",
            "result": blocked
        }
        
    # 3. Anomalies & SOX Violations
    if any(k in q for k in ["anomaly", "anomalies", "sox", "fraud", "suspicious", "outlier", "risk"]):
        anomalies = detect_ml_anomalies()
        high_risk = [a for a in anomalies if a["risk_severity"] == "HIGH"]
        return {
            "intent": "ANOMALY_DETECTION",
            "message": f"Identified {len(anomalies)} statistical & SOX anomalies ({len(high_risk)} critical high-risk).",
            "data_type": "anomalies",
            "result": anomalies
        }

    # 4. Benford's Law
    if any(k in q for k in ["benford", "first digit", "distribution", "goodness of fit"]):
        benford = analyze_benfords_law()
        return {
            "intent": "BENFORDS_LAW",
            "message": f"Benford's Law Chi-Square: {benford['chi_square_stat']}, p-value: {benford['p_value']}. {benford['audit_verdict']}",
            "data_type": "benford",
            "result": benford
        }

    # 5. Variances & Reconciliation
    if any(k in q for k in ["variance", "reconcil", "discrepanc", "unreconciled", "mismatch"]):
        bukrs = "US01" if "us01" in q or "us" in q else ("EU02" if "eu02" in q or "eu" in q else ("AP03" if "ap03" in q or "asia" in q else None))
        recon = perform_subledger_reconciliation(bukrs=bukrs)
        return {
            "intent": "RECONCILIATION_VARIANCE",
            "message": f"Reconciliation balance delta: ${recon['variance_amount']:,.2f} across {recon['exception_count']} exceptions.",
            "data_type": "reconciliation",
            "result": recon
        }

    # 6. Vendor Search
    for vendor in store.vendors:
        if vendor["name"].lower() in q or vendor["id"].lower() in q or vendor["name"].split()[0].lower() in q:
            vendor_id = vendor["id"]
            docs = [
                h for h in store.bkpf 
                if any(it.get("LIFNR") == vendor_id for it in store.bseg_by_belnr.get(h["BELNR"], []))
            ]
            return {
                "intent": "VENDOR_INVOICES",
                "message": f"Found {len(docs)} transactions for vendor {vendor['name']} ({vendor_id}).",
                "data_type": "documents_list",
                "result": docs
            }

    # 7. Weekend / Off-Hours Postings
    if any(k in q for k in ["weekend", "off-hours", "night", "saturday", "sunday"]):
        anomalies = detect_ml_anomalies()
        weekend_items = [a for a in anomalies if a.get("is_weekend") or a.get("is_off_hours")]
        return {
            "intent": "OFF_HOURS_POSTINGS",
            "message": f"Detected {len(weekend_items)} entries posted during weekends or off-business hours.",
            "data_type": "anomalies",
            "result": weekend_items
        }

    # Default fallback: General search
    filtered = store.filter_documents(search=q)
    return {
        "intent": "GENERAL_SEARCH",
        "message": f"Search returned {len(filtered)} matching SAP documents.",
        "data_type": "documents_list",
        "result": filtered[:25]
    }
