"""
FinPulse Deep Edge Cases, Defensive Branches & 99%+ Coverage Test Suite
Targets:
- Empty Merkle ledgers & missing audit paths
- Merkle proof API 404 error conversions
- Merkle tamper simulation with non-existent documents
- Spectral collusion cluster error raising on small graphs
- Close tracker defensive validation branches
- NLP Query engine defensive error handling
- Monte Carlo severe liquidity stress triggering capital rebalancing
- RPCA decomposition on empty dataset
- Nigrini two-digit test on insufficient sample size
- Isolation Forest anomaly detection on empty company code
- Subledger reconciliation exception handling with missing GL matches
"""

import pytest
from unittest.mock import patch
from fastapi.testclient import TestClient

from app.main import app
from app.services.merkle_audit import merkle_engine
from app.services.close_tracker import update_task_status
from app.services.query_engine import parse_and_execute_query
from app.services.monte_carlo_liquidity import monte_carlo_engine
from app.services.robust_pca import run_rpca_journal_decomposition
from app.services.anomaly_detection import analyze_nigrini_first_two_digits, detect_ml_anomalies
from app.services.graph_engine import compute_spectral_collusion_clusters
from app.services.reconciliation import perform_subledger_reconciliation
from app.services.excel_service import generate_corporate_audit_workbook

client = TestClient(app)


# ==================== 1. MERKLE DAG EDGE CASES ====================

def test_merkle_tree_empty_ledger():
    """Verify that building a Merkle tree for a non-existent company code returns empty ledger SHA-256."""
    res = merkle_engine.build_merkle_tree(bukrs="NONEXISTENT")
    assert res["total_leaves"] == 0
    assert res["tree_depth"] == 0
    assert res["merkle_root"] is not None
    assert len(res["merkle_root"]) == 64


def test_merkle_proof_missing_document():
    """Verify generate_merkle_proof returns error dict when document is missing."""
    res = merkle_engine.generate_merkle_proof(belnr="NONEXISTENT_DOC", bukrs="US01")
    assert "error" in res
    assert "not found in Merkle ledger" in res["error"]


def test_merkle_proof_api_404():
    """Verify GET /api/audit/merkle-proof/{belnr} returns 404 when document is not found."""
    resp = client.get("/api/audit/merkle-proof/NONEXISTENT_999")
    assert resp.status_code == 404
    assert "error" in resp.json()["detail"].lower() or "not found" in resp.json()["detail"].lower()


def test_merkle_tamper_missing_document_api_404():
    """Verify POST /api/audit/merkle-tamper-test returns 404 when belnr does not exist."""
    resp = client.post("/api/audit/merkle-tamper-test", json={
        "belnr": "NONEXISTENT_999",
        "tampered_dmbtr": 99999.00
    })
    assert resp.status_code == 404


def test_merkle_proof_target_matching_buzei():
    """Verify targeting specific buzei line item generates valid proof."""
    res = merkle_engine.generate_merkle_proof(belnr="100000001", buzei="001", bukrs="AP03")
    assert res["is_valid"] is True
    assert str(res["buzei"]) in ["1", "001"]

def test_merkle_proof_fallback_buzei():
    """Verify fallback to first item when specified buzei is not present."""
    res = merkle_engine.generate_merkle_proof(belnr="100000001", buzei="999", bukrs="AP03")
    assert res["is_valid"] is True
    assert res["belnr"] == "100000001"


# ==================== 2. SPECTRAL GRAPH COLLUSION ERROR BRANCHES ====================

def test_spectral_collusion_insufficient_vertices():
    """Verify compute_spectral_collusion_clusters returns error for non-existent company code."""
    res = compute_spectral_collusion_clusters(bukrs="NOEX")
    assert "error" in res
    assert "Insufficient graph vertices" in res["error"]


def test_spectral_collusion_api_400_on_insufficient_nodes():
    """Verify GET /api/graph/spectral-collusion raises HTTP 400 when vertices < 3."""
    resp = client.get("/api/graph/spectral-collusion?bukrs=NOEX")
    assert resp.status_code == 400
    assert "Insufficient graph vertices" in resp.json()["detail"]


# ==================== 3. CLOSE TRACKER DEFENSIVE BRANCHES ====================

def test_close_tracker_direct_invalid_status():
    """Verify update_task_status defensive check catches invalid statuses."""
    res = update_task_status("TASK-101", "HACKED_STATUS", 50)
    assert "error" in res
    assert "Invalid status" in res["error"]


def test_close_tracker_direct_non_integer_progress():
    """Verify update_task_status defensive check catches non-integer progress values."""
    res = update_task_status("TASK-101", "IN_PROGRESS", "not_an_int")
    assert "error" in res
    assert "valid integer" in res["error"]


def test_close_tracker_direct_out_of_bounds_progress():
    """Verify update_task_status defensive check catches progress < 0 or > 100."""
    res_low = update_task_status("TASK-101", "IN_PROGRESS", -5)
    assert "error" in res_low
    assert "between 0 and 100" in res_low["error"]

    res_high = update_task_status("TASK-101", "IN_PROGRESS", 105)
    assert "error" in res_high
    assert "between 0 and 100" in res_high["error"]


# ==================== 4. NLP QUERY ENGINE DEFENSIVE BRANCHES ====================

def test_query_engine_none_or_non_string():
    """Verify parse_and_execute_query handles None and non-string inputs gracefully."""
    res_none = parse_and_execute_query(None)
    assert res_none["intent"] == "EMPTY_QUERY"
    assert res_none["data_type"] == "error"

    res_num = parse_and_execute_query(12345)
    assert res_num["intent"] == "EMPTY_QUERY"
    assert res_num["data_type"] == "error"


def test_query_engine_whitespace_query():
    """Verify parse_and_execute_query handles whitespace-only strings gracefully."""
    res = parse_and_execute_query("     \t\n   ")
    assert res["intent"] == "EMPTY_QUERY"
    assert "cannot be empty" in res["message"]


# ==================== 5. MONTE CARLO LIQUIDITY STRESS WITH SHORTFALL ====================

def test_monte_carlo_extreme_shock_generates_rebalancing_actions():
    """Verify that severe shocks trigger deficit risk > 5% and generate treasury rebalancing actions."""
    res = monte_carlo_engine.run_simulation(
        num_simulations=500,
        time_horizon_days=30,
        fx_shock_multiplier=5.0,
        jump_intensity=0.8
    )
    assert "rebalancing_actions" in res
    # At extreme shocks, shortfall actions must be generated
    assert len(res["rebalancing_actions"]) > 0
    action = res["rebalancing_actions"][0]
    assert "source" in action
    assert "target" in action
    assert action["recommended_transfer_usd"] > 0
    assert "rationale" in action


# ==================== 6. ROBUST PCA ON EMPTY / SMALL ENTITY ====================

def test_rpca_insufficient_records():
    """Verify RPCA decomposition returns error for entity with insufficient transactions."""
    res = run_rpca_journal_decomposition(bukrs="NONEXISTENT")
    assert "error" in res
    assert "Insufficient transaction records" in res["error"]


# ==================== 7. ANOMALY DETECTION EMPTY / SMALL ENTITIES ====================

def test_nigrini_two_digits_insufficient_samples():
    """Verify Nigrini first two digits test returns error for empty company code."""
    res = analyze_nigrini_first_two_digits(bukrs="NONEXISTENT")
    assert "error" in res
    assert "Insufficient two-digit samples" in res["error"]


def test_isolation_forest_empty_samples():
    """Verify ML Isolation Forest returns empty list when transaction count < 10."""
    res = detect_ml_anomalies(bukrs="NONEXISTENT")
    assert res == []


# ==================== 8. SUBLEDGER RECONCILIATION & EXCEL WITH HIGH-RISK EXCEPTION ====================

def test_reconciliation_with_unmatched_gl_and_excel_export():
    """Verify reconciliation logic and Excel workbook generation when subledger item has no GL match."""
    # Temporarily inject a subledger item that does NOT have a corresponding GL match
    unmatched_item = {
        "MANDT": "100",
        "BUKRS": "US01",
        "LIFNR": "VEND-9999",
        "VENDOR_NAME": "Unmatched Phantom Vendor Inc.",
        "BELNR": "999999001",
        "GJAHR": 2026,
        "BUZEI": "001",
        "BUDAT": "2026-09-01",
        "WRBTR": 45000.00,
        "WAERS": "USD",
        "SHKZG": "H",
        "ZLSPR": "",
        "SGTXT": "Phantom invoice with no GL control line"
    }
    
    from app.data.data_store import store
    store.bsik.append(unmatched_item)
    try:
        recon = perform_subledger_reconciliation(bukrs="US01")
        # Check that high risk exception was created
        high_risk_exc = [e for e in recon["exceptions"] if e.get("doc_no") == "999999001"]
        assert len(high_risk_exc) == 1
        assert high_risk_exc[0]["risk_level"] == "HIGH"
        assert high_risk_exc[0]["variance_type"] == "Missing in GL Control Account"
        
        # Test that generate_corporate_audit_workbook properly processes this high-risk item (triggers alert_fill)
        stream = generate_corporate_audit_workbook()
        assert stream is not None
        assert stream.getbuffer().nbytes > 1000
    finally:
        # Always clean up store state
        store.bsik.remove(unmatched_item)


# ==================== 9. ODD-CHILD MERKLE PROOF & TAMPER TESTS ====================

def test_merkle_proof_odd_child_left_direction():
    """Verify proof generation for an odd-indexed child node traverses LEFT direction."""
    res = merkle_engine.generate_merkle_proof(belnr="100000001", buzei="002")
    assert res["is_valid"] is True
    assert any(step["direction"] == "LEFT" for step in res["proof_steps"])


def test_merkle_tamper_odd_child_left_direction():
    """Verify tamper detection recomputes correctly on an odd child with LEFT direction steps."""
    merkle_engine.build_merkle_tree()
    res = merkle_engine.simulate_tamper_detection(
        belnr="100000001",
        tampered_dmbtr=88888.0,
        buzei="002",
        bukrs="AP03"
    )
    assert res["cryptographic_match"] is False
    assert res["sox_alert"] == "CRITICAL_INTEGRITY_BREACH"
    assert any(trace["direction"] == "LEFT" for trace in res["step_traces"])


# ==================== 10. COMBINATORIAL RECON MISSING INVOICE ====================

def test_combinatorial_shapley_missing_invoice():
    """Verify compute_counterfactual_shapley_decomposition returns error when invoice not found in case."""
    from app.services.combinatorial_recon import compute_counterfactual_shapley_decomposition
    res = compute_counterfactual_shapley_decomposition("RECON-MXN-901", "NONEXISTENT_INVOICE_999")
    assert "error" in res
    assert "not found in case" in res["error"]
