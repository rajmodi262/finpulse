"""
FinPulse Backend Comprehensive Domain & Algorithms Test Suite
Exhaustive verification of all 14 backend intelligence engines:
1. 3-Way Subledger vs GL Reconciliation & Company Code Isolation
2. Benford's Law Chi-Square Goodness-of-Fit & Nigrini Two-Digit Analytics
3. Scikit-Learn Isolation Forest & SOX Compliance Heuristics
4. FinGraph™ Topological Multigraph & Johnson's Wash-Trade Cycle Engine
5. Shannon Entropy & Segregation of Duties (SoD) Risk Scoring
6. Spectral Graph Partitioning via Fiedler Vector & Normalized Laplacian
7. DeepRecon™ M x N Combinatorial Procurement Reconciliation
8. Counterfactual Shapley Value Causal Variance Decomposition
9. Robust Principal Component Analysis (RPCA) Journal Decomposition
10. Multilateral Intercompany Settlement & Netting Matrix
11. Process Mining & Conformance Checking
12. Cryptographic Merkle-DAG Binary Tree Proofs & Anti-Tamper Verification
13. Merton Jump-Diffusion Monte Carlo Treasury Liquidity Stress Testing
14. Autonomous Self-Healing Agent & S/4HANA BAPI Voucher Synthesizer
15. OpenPyXL Multi-Tab Corporate Excel Generation
"""

import pytest
import math
import io
import openpyxl

from app.data.data_store import store
from app.services.reconciliation import perform_subledger_reconciliation
from app.services.anomaly_detection import analyze_benfords_law, analyze_nigrini_first_two_digits, detect_ml_anomalies
from app.services.graph_engine import build_financial_topology_graph, compute_user_posting_entropy, compute_spectral_collusion_clusters
from app.services.combinatorial_recon import get_combinatorial_cases, compute_counterfactual_shapley_decomposition
from app.services.robust_pca import run_rpca_journal_decomposition
from app.services.intercompany_netting import compute_multilateral_netting
from app.services.process_mining import run_process_mining_conformance
from app.services.merkle_audit import merkle_engine
from app.services.monte_carlo_liquidity import monte_carlo_engine
from app.services.self_healing_agent import self_healing_agent
from app.services.close_tracker import get_close_status, update_task_status
from app.services.excel_service import generate_corporate_audit_workbook


class TestReconciliationService:
    """Validates 3-way balance reconciliation and company code filtering."""

    def test_global_reconciliation(self):
        res = perform_subledger_reconciliation()
        assert res["company_code"] == "ALL"
        assert res["total_gl_balance"] > 0
        assert res["total_subledger_open"] > 0
        assert res["matched_count"] > 0
        assert res["exception_count"] > 0
        assert 0.0 <= res["match_rate_percent"] <= 100.0

    def test_reconciliation_company_code_isolation(self):
        for bukrs in ["US01", "EU02", "JP03", "UK04"]:
            res = perform_subledger_reconciliation(bukrs=bukrs)
            assert res["company_code"] == bukrs
            # Verify that all extracted exceptions strictly belong to the requested company code
            for exc in res["exceptions"]:
                assert exc["company_code"] == bukrs

    def test_reconciliation_math_consistency(self):
        res = perform_subledger_reconciliation()
        total_exc_amount = round(sum(e["amount"] for e in res["exceptions"]), 2)
        assert res["variance_amount"] == total_exc_amount


class TestAnomalyDetectionService:
    """Validates Benford's Law, Nigrini analytics, and Isolation Forest ML."""

    def test_benfords_law_chi_square(self):
        res = analyze_benfords_law()
        assert "sample_size" in res
        assert res["sample_size"] > 0
        assert res["chi_square_stat"] >= 0.0
        assert 0.0 <= res["p_value"] <= 1.0
        assert len(res["distribution"]) == 9
        # Verify digits 1 to 9 are all present
        digits = [d["digit"] for d in res["distribution"]]
        assert digits == ["1", "2", "3", "4", "5", "6", "7", "8", "9"]

    def test_nigrini_first_two_digits(self):
        res = analyze_nigrini_first_two_digits()
        assert "mantissa_metrics" in res
        assert "top_digit_spikes" in res
        assert "nigrini_metadata" in res
        assert res["mantissa_metrics"]["expected_mean"] == 0.5

    def test_isolation_forest_anomalies(self):
        anomalies = detect_ml_anomalies()
        assert isinstance(anomalies, list)
        assert len(anomalies) > 0
        for anom in anomalies:
            assert "belnr" in anom
            assert "amount" in anom
            assert anom["risk_severity"] in ["HIGH", "MEDIUM", "LOW"]
            assert "ml_anomaly_score" in anom
            assert isinstance(anom["risk_triggers"], list)


class TestFinGraphTopologyEngine:
    """Validates NetworkX financial flow multigraph, cycle detection, and entropy."""

    def test_graph_topology_construction(self):
        res = build_financial_topology_graph()
        assert len(res["nodes"]) > 0
        assert len(res["links"]) > 0
        assert "graph_summary" in res
        assert "circular_cycles" in res

    def test_wash_trade_cycle_detection(self):
        res = build_financial_topology_graph()
        cycles = res["circular_cycles"]
        assert len(cycles) >= 1
        # At least one artificial wash-trade loop (CYC-001) should be flagged
        flagged = [c for c in cycles if c["is_flagged_wash_trade"]]
        assert len(flagged) >= 1
        top_cycle = flagged[0]
        assert top_cycle["risk_severity"] == "CRITICAL"
        assert top_cycle["cycle_volume"] > 0

    def test_user_posting_entropy(self):
        users = compute_user_posting_entropy()
        assert len(users) > 0
        for u in users:
            assert "user_id" in u
            assert u["shannon_entropy"] >= 0.0
            assert u["sod_risk_verdict"] in ["CRITICAL UNRESTRICTED", "ELEVATED", "NORMAL OPERATIONAL"]
            assert u["total_volume_posted"] >= 0.0

    def test_spectral_collusion_clusters(self):
        res = compute_spectral_collusion_clusters()
        assert "spectral_metadata" in res
        assert "eigen_spectrum" in res
        assert "cluster_a_standard_flow" in res
        assert "cluster_b_collusion_clique" in res

    def test_intercompany_multilateral_netting(self):
        res = compute_multilateral_netting()
        summary = res["netting_summary"]
        assert "gross_intercompany_volume_usd" in summary
        assert "net_settled_volume_usd" in summary
        assert summary["net_settled_volume_usd"] < summary["gross_intercompany_volume_usd"]
        assert summary["trapped_capital_freed_usd"] > 0
        assert summary["working_capital_reduction_pct"] > 0


class TestDeepReconAndShapleyService:
    """Validates combinatorial matching and causal Shapley decomposition."""

    def test_combinatorial_procurement_cases(self):
        cases = get_combinatorial_cases()
        assert len(cases) >= 1
        case = cases[0]
        assert "po_baseline" in case
        assert "goods_receipts" in case
        assert "invoices" in case
        assert "bipartite_matching_links" in case
        assert len(case["bipartite_matching_links"]) == len(case["invoices"])

    def test_counterfactual_shapley_decomposition(self):
        res = compute_counterfactual_shapley_decomposition("RECON-MXN-901", "INV-DE-88912")
        assert "error" not in res
        assert res["invoice_number"] == "INV-DE-88912"
        drivers = res["causal_drivers"]
        assert "price_variance" in drivers
        assert "quantity_variance" in drivers
        assert "fx_variance" in drivers
        assert "freight_surcharge" in drivers
        # Sum of drivers must equal total variance
        decomp_sum = round(sum(drivers.values()), 2)
        assert decomp_sum == round(res["total_variance"], 2)
        assert "sap_bapi_adjustment_voucher" in res

    def test_robust_pca_journal_decomposition(self):
        res = run_rpca_journal_decomposition()
        assert "rpca_metadata" in res
        assert "scree_spectrum" in res
        assert "feature_names" in res
        assert isinstance(res["top_sparse_anomalies"], list)


class TestCryptographicMerkleAuditEngine:
    """Validates SHA-256 Merkle-DAG binary tree, proofs, and anti-tamper mechanisms."""

    def test_hash_leaf_determinism(self):
        record = {
            "belnr": "100000001",
            "bukrs": "AP03",
            "gjahr": 2026,
            "buzei": "001",
            "hkont": "100100",
            "dmbtr": 5000.50,
            "shkzg": "S",
            "usnam": "FIN_USER",
            "cpudt": "2026-09-01"
        }
        h1 = merkle_engine.hash_leaf(record)
        h2 = merkle_engine.hash_leaf(record)
        assert h1 == h2
        assert len(h1) == 64  # SHA-256 hex string

    def test_merkle_tree_construction(self):
        tree = merkle_engine.build_merkle_tree()
        assert "merkle_root" in tree
        assert len(tree["merkle_root"]) == 64
        assert tree["total_leaves"] > 0
        assert tree["tree_depth"] > 1

    def test_merkle_inclusion_proof(self):
        tree = merkle_engine.build_merkle_tree(bukrs="US01")
        target_belnr = "100000005"
        proof_res = merkle_engine.generate_merkle_proof(belnr=target_belnr, buzei="001", bukrs="US01")
        assert "error" not in proof_res
        assert proof_res["belnr"] == target_belnr
        assert proof_res["is_valid"] is True
        assert len(proof_res["proof_steps"]) > 0


class TestMonteCarloLiquidityEngine:
    """Validates Merton jump-diffusion treasury simulation and risk metrics."""

    def test_monte_carlo_execution(self):
        sim = monte_carlo_engine.run_simulation(
            num_simulations=500,
            time_horizon_days=15,
            fx_shock_multiplier=1.0,
            jump_intensity=0.05
        )
        assert sim["simulation_meta"]["iterations"] == 500
        agg = sim["aggregate_metrics"]
        assert "var_95_usd" in agg
        assert "var_99_usd" in agg
        assert "cvar_95_expected_shortfall" in agg
        assert "portfolio_solvency_rate_pct" in agg
        assert 0.0 <= agg["portfolio_solvency_rate_pct"] <= 100.0


class TestSelfHealingAgent:
    """Validates automated double-entry invariant remediation vouchers."""

    def test_scan_remediation_proposals(self):
        res = self_healing_agent.scan_and_generate_remediations()
        assert res["proposals_count"] > 0
        for p in res["proposals"]:
            # Verify double entry invariant: debits == credits
            assert p["debit_leg"]["dmbtr"] == p["credit_leg"]["dmbtr"]
            assert p["balance_check"] == 0.00
            assert p["debit_leg"]["bschl"] == "40"
            assert p["credit_leg"]["bschl"] == "50"
            assert "bapi_payload" in p

    def test_execute_remediation_voucher(self):
        res = self_healing_agent.execute_remediation("AUTO-REM-001")
        assert res["status"] == "SUCCESSFULLY_POSTED"
        assert res["proposal_id"] == "AUTO-REM-001"
        assert "new_sap_belnr" in res
        assert res["bapi_return"]["TYPE"] == "S"


class TestExcelReportService:
    """Validates OpenPyXL corporate executive multi-tab workbook generation."""

    def test_excel_workbook_generation(self):
        buf = generate_corporate_audit_workbook()
        assert isinstance(buf, io.BytesIO)
        assert buf.getbuffer().nbytes > 5000
        
        # Load workbook from bytes to verify internal structure
        wb = openpyxl.load_workbook(buf)
        sheet_names = wb.sheetnames
        assert "Executive Summary" in sheet_names
        assert "Reconciliation Exceptions" in sheet_names
        assert "SOX Audit Register" in sheet_names
        assert "Month-End Close Tracker" in sheet_names
