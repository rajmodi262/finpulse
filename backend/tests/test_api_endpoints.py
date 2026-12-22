"""
FinPulse Backend API Endpoints Test Suite
Exhaustive coverage of all FastAPI REST endpoints across standard, edge, and error scenarios.
"""

import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


class TestSystemAndDashboardEndpoints:
    def test_root_endpoint(self):
        res = client.get("/")
        assert res.status_code == 200
        data = res.json()
        assert data["platform"] == "FinPulse"
        assert data["status"] == "OPERATIONAL"
        assert len(data["novelty_engines"]) > 0

    def test_dashboard_summary_default(self):
        res = client.get("/api/dashboard/summary")
        assert res.status_code == 200
        data = res.json()
        assert data["active_company_code"] == "ALL"
        assert "kpis" in data
        assert "company_breakdown" in data
        assert len(data["company_breakdown"]) >= 3

    def test_dashboard_summary_with_company_code(self):
        res = client.get("/api/dashboard/summary?bukrs=US01")
        assert res.status_code == 200
        data = res.json()
        assert data["active_company_code"] == "US01"


class TestReconciliationAndNoveltyEndpoints:
    def test_reconciliation_endpoint(self):
        res = client.get("/api/reconciliation")
        assert res.status_code == 200
        data = res.json()
        assert "total_gl_balance" in data
        assert "exceptions" in data

    def test_reconciliation_with_bukrs(self):
        res = client.get("/api/reconciliation?bukrs=EU02")
        assert res.status_code == 200
        data = res.json()
        assert data["company_code"] == "EU02"

    def test_combinatorial_recon_cases(self):
        res = client.get("/api/recon/combinatorial")
        assert res.status_code == 200
        cases = res.json()
        assert isinstance(cases, list)
        assert len(cases) > 0

    def test_counterfactual_decompose_valid(self):
        payload = {
            "case_id": "RECON-MXN-901",
            "invoice_number": "INV-DE-88912"
        }
        res = client.post("/api/recon/counterfactual-decompose", json=payload)
        assert res.status_code == 200
        data = res.json()
        assert data["invoice_number"] == "INV-DE-88912"
        assert "causal_drivers" in data

    def test_counterfactual_decompose_invalid_case(self):
        payload = {
            "case_id": "NON_EXISTENT",
            "invoice_number": "INV-001"
        }
        res = client.post("/api/recon/counterfactual-decompose", json=payload)
        assert res.status_code == 404

    def test_rpca_decomposition(self):
        res = client.get("/api/recon/rpca-decomposition")
        assert res.status_code == 200
        assert "top_sparse_anomalies" in res.json()


class TestAnomalyDetectionEndpoints:
    def test_benfords_law(self):
        res = client.get("/api/anomalies/benford")
        assert res.status_code == 200
        data = res.json()
        assert "chi_square_stat" in data
        assert "distribution" in data

    def test_nigrini_two_digits(self):
        res = client.get("/api/anomalies/nigrini-two-digits")
        assert res.status_code == 200
        data = res.json()
        assert "mantissa_metrics" in data

    def test_ml_anomalies(self):
        res = client.get("/api/anomalies/ml")
        assert res.status_code == 200
        anomalies = res.json()
        assert isinstance(anomalies, list)
        assert len(anomalies) > 0


class TestGraphEngineEndpoints:
    def test_graph_topology(self):
        res = client.get("/api/graph/topology")
        assert res.status_code == 200
        data = res.json()
        assert "nodes" in data
        assert "links" in data
        assert "circular_cycles" in data

    def test_user_entropy(self):
        res = client.get("/api/graph/user-entropy")
        assert res.status_code == 200
        users = res.json()
        assert isinstance(users, list)
        assert len(users) > 0

    def test_spectral_collusion(self):
        res = client.get("/api/graph/spectral-collusion")
        assert res.status_code == 200
        data = res.json()
        assert "eigen_spectrum" in data

    def test_intercompany_netting(self):
        res = client.get("/api/graph/intercompany-netting")
        assert res.status_code == 200
        data = res.json()
        assert "netting_summary" in data


class TestCloseTrackerAndDocumentEndpoints:
    def test_get_close_tracker(self):
        res = client.get("/api/close-tracker")
        assert res.status_code == 200
        data = res.json()
        assert "overall_progress_pct" in data
        assert "tasks" in data

    def test_update_close_task_valid(self):
        payload = {
            "task_id": "TASK-103",
            "status": "IN_PROGRESS",
            "progress": 65,
            "notes": "Reviewed subledger clearing balance."
        }
        res = client.post("/api/close-tracker/update", json=payload)
        assert res.status_code == 200
        data = res.json()
        assert data["id"] == "TASK-103"
        assert data["status"] == "IN_PROGRESS"
        assert data["progress"] == 65

    def test_search_documents(self):
        res = client.get("/api/documents?bukrs=US01&blart=SA")
        assert res.status_code == 200
        docs = res.json()
        assert isinstance(docs, list)
        for d in docs:
            assert d["BUKRS"] == "US01"
            assert d["BLART"] == "SA"

    def test_get_document_detail_existing(self):
        res = client.get("/api/documents/100000005")
        assert res.status_code == 200
        doc = res.json()
        assert doc["header"]["BELNR"] == "100000005"
        assert "items" in doc
        assert doc["is_balanced"] is True

    def test_get_document_detail_not_found(self):
        res = client.get("/api/documents/999999999")
        assert res.status_code == 404


class TestNlpQueryAndExcelExportEndpoints:
    def test_nlp_query_blocked_invoices(self):
        res = client.post("/api/query/nlp", json={"query": "show blocked invoices"})
        assert res.status_code == 200
        data = res.json()
        assert data["intent"] == "BLOCKED_INVOICES"

    def test_nlp_query_anomalies(self):
        res = client.post("/api/query/nlp", json={"query": "show high risk anomalies"})
        assert res.status_code == 200
        data = res.json()
        assert data["intent"] == "ANOMALY_DETECTION"

    def test_nlp_query_benford(self):
        res = client.post("/api/query/nlp", json={"query": "check first digit benfords law"})
        assert res.status_code == 200
        data = res.json()
        assert data["intent"] == "BENFORDS_LAW"

    def test_nlp_query_document_lookup(self):
        res = client.post("/api/query/nlp", json={"query": "show document 100000005"})
        assert res.status_code == 200
        data = res.json()
        assert data["intent"] == "DOCUMENT_LOOKUP"
        assert data["result"]["header"]["BELNR"] == "100000005"

    def test_nlp_query_reconciliation_variance(self):
        res = client.post("/api/query/nlp", json={"query": "reconciliation variance in us01"})
        assert res.status_code == 200
        data = res.json()
        assert data["intent"] == "RECONCILIATION_VARIANCE"

    def test_nlp_query_vendor_search(self):
        res = client.post("/api/query/nlp", json={"query": "invoices for Heraeus"})
        assert res.status_code == 200
        data = res.json()
        assert data["intent"] == "VENDOR_INVOICES"

    def test_nlp_query_off_hours_postings(self):
        res = client.post("/api/query/nlp", json={"query": "show weekend and off-hours postings"})
        assert res.status_code == 200
        data = res.json()
        assert data["intent"] == "OFF_HOURS_POSTINGS"

    def test_nlp_query_general_search_fallback(self):
        res = client.post("/api/query/nlp", json={"query": "optical fiber raw materials"})
        assert res.status_code == 200
        data = res.json()
        assert data["intent"] == "GENERAL_SEARCH"

    def test_excel_export_streaming(self):
        res = client.get("/api/export/excel")
        assert res.status_code == 200
        assert res.headers["content-type"] == "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        assert "attachment" in res.headers["content-disposition"]
        assert len(res.content) > 5000


class TestMerkleAuditEndpoints:
    def test_get_merkle_tree(self):
        res = client.get("/api/audit/merkle-tree")
        assert res.status_code == 200
        data = res.json()
        assert "merkle_root" in data
        assert data["total_leaves"] > 0

    def test_get_merkle_proof(self):
        res = client.get("/api/audit/merkle-proof/100000005?buzei=001&bukrs=US01")
        assert res.status_code == 200
        data = res.json()
        assert data["belnr"] == "100000005"
        assert data["is_valid"] is True

    def test_simulate_merkle_tamper(self):
        payload = {
            "belnr": "100000005",
            "tampered_dmbtr": 555555.55,
            "tampered_hkont": "500150",
            "bukrs": "US01"
        }
        res = client.post("/api/audit/merkle-tamper-test", json=payload)
        assert res.status_code == 200
        data = res.json()
        assert data["cryptographic_match"] is False
        assert data["computed_tampered_root"] != data["expected_merkle_root"]


class TestTreasuryAndRemediationEndpoints:
    def test_monte_carlo_stress_endpoint(self):
        res = client.get("/api/treasury/monte-carlo-stress?simulations=200&days=10")
        assert res.status_code == 200
        data = res.json()
        assert data["simulation_meta"]["iterations"] == 200

    def test_remediation_scan_proposals(self):
        res = client.get("/api/remediation/scan-proposals")
        assert res.status_code == 200
        data = res.json()
        assert data["proposals_count"] > 0

    def test_execute_remediation_voucher(self):
        res = client.post("/api/remediation/execute-voucher", json={"proposal_id": "AUTO-REM-001"})
        assert res.status_code == 200
        data = res.json()
        assert data["status"] == "SUCCESSFULLY_POSTED"

    def test_process_mining_conformance(self):
        res = client.get("/api/process-mining/conformance")
        assert res.status_code == 200
        data = res.json()
        assert "case_conformance_results" in data
        assert "process_metadata" in data

    def test_causal_flux_network(self):
        res = client.get("/api/flux/causal-network")
        assert res.status_code == 200
        data = res.json()
        assert "analysis_meta" in data
        assert "root_cause_driver" in data
