"""
FinPulse Backend Security Test Suite
Exhaustive Defensive Security Testing Covering:
1. HTTP Security Headers (MIME sniffing, Clickjacking, XSS)
2. Hardened CORS Configuration & Origin Validation
3. Denial of Service (DoS) & Resource Exhaustion Prevention (Monte Carlo bounds)
4. State Corruption & Type Confusion Prevention (Close Tracker validation)
5. Injection Defense (SQL, Command, XSS in search, notes, queries)
6. Buffer Overflow & ReDoS Safety in NLP Query Engine
7. Cryptographic Tamper Detection & Proof Integrity
8. Information Disclosure & Stack Trace Leakage Prevention
"""

import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.data.data_store import store

client = TestClient(app)


class TestSecurityHeaders:
    """Validates that all essential OWASP-recommended HTTP security headers are enforced."""

    def test_security_headers_on_root(self):
        response = client.get("/")
        assert response.status_code == 200
        assert response.headers.get("X-Content-Type-Options") == "nosniff"
        assert response.headers.get("X-Frame-Options") == "DENY"
        assert response.headers.get("X-XSS-Protection") == "1; mode=block"
        assert response.headers.get("Referrer-Policy") == "strict-origin-when-cross-origin"
        assert "geolocation=()" in response.headers.get("Permissions-Policy", "")

    def test_security_headers_on_api_endpoints(self):
        endpoints = [
            "/api/dashboard/summary",
            "/api/reconciliation",
            "/api/close-tracker",
            "/api/documents",
            "/api/audit/merkle-tree"
        ]
        for ep in endpoints:
            response = client.get(ep)
            assert response.headers.get("X-Content-Type-Options") == "nosniff"
            assert response.headers.get("X-Frame-Options") == "DENY"


class TestCorsConfiguration:
    """Verifies that CORS origins and credentials are appropriately controlled."""

    def test_cors_trusted_origin_accepted(self):
        headers = {"Origin": "http://localhost:5173"}
        response = client.get("/", headers=headers)
        assert response.status_code == 200
        assert response.headers.get("access-control-allow-origin") == "http://localhost:5173"
        assert response.headers.get("access-control-allow-credentials") == "true"

    def test_cors_local_regex_origin_accepted(self):
        headers = {"Origin": "http://localhost:3000"}
        response = client.get("/", headers=headers)
        assert response.status_code == 200
        assert response.headers.get("access-control-allow-origin") == "http://localhost:3000"

    def test_cors_options_preflight(self):
        headers = {
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "Content-Type"
        }
        response = client.options("/api/close-tracker/update", headers=headers)
        assert response.status_code == 200
        assert "POST" in response.headers.get("access-control-allow-methods", "")


class TestDosAndParameterBounds:
    """Validates parameter boundary checks to prevent memory exhaustion and DoS attacks."""

    def test_monte_carlo_excessive_simulations_blocked(self):
        # Requesting 1,000,000 simulations could cause severe memory exhaustion (OOM)
        response = client.get("/api/treasury/monte-carlo-stress?simulations=1000000")
        assert response.status_code == 422  # Unprocessable Entity (validation error)
        errors = response.json()["detail"]
        assert any("simulations" in str(e) for e in errors)

    def test_monte_carlo_negative_simulations_blocked(self):
        response = client.get("/api/treasury/monte-carlo-stress?simulations=-500")
        assert response.status_code == 422

    def test_monte_carlo_excessive_days_blocked(self):
        # Forecast horizon capped at 365 days
        response = client.get("/api/treasury/monte-carlo-stress?days=9999")
        assert response.status_code == 422

    def test_monte_carlo_negative_days_blocked(self):
        response = client.get("/api/treasury/monte-carlo-stress?days=0")
        assert response.status_code == 422

    def test_monte_carlo_extreme_fx_multiplier_blocked(self):
        response = client.get("/api/treasury/monte-carlo-stress?fx_multiplier=999.0")
        assert response.status_code == 422

    def test_monte_carlo_negative_jump_intensity_blocked(self):
        response = client.get("/api/treasury/monte-carlo-stress?jump_intensity=-0.1")
        assert response.status_code == 422

    def test_monte_carlo_valid_bounded_execution(self):
        response = client.get("/api/treasury/monte-carlo-stress?simulations=500&days=10&fx_multiplier=1.2&jump_intensity=0.05")
        assert response.status_code == 200
        data = response.json()
        assert data["simulation_meta"]["iterations"] == 500
        assert data["simulation_meta"]["time_horizon_days"] == 10
        assert "aggregate_metrics" in data


class TestStateCorruptionAndTypeConfusion:
    """Validates that POST payloads are strictly typed and cannot corrupt internal application state."""

    def test_close_tracker_string_progress_rejected(self):
        # Injecting string into progress field must not corrupt integer state
        payload = {
            "task_id": "CLOSE-01",
            "status": "IN_PROGRESS",
            "progress": "CORRUPT_STRING"
        }
        response = client.post("/api/close-tracker/update", json=payload)
        assert response.status_code == 422

    def test_close_tracker_negative_progress_rejected(self):
        payload = {
            "task_id": "CLOSE-01",
            "status": "IN_PROGRESS",
            "progress": -25
        }
        response = client.post("/api/close-tracker/update", json=payload)
        assert response.status_code == 422

    def test_close_tracker_progress_over_100_rejected(self):
        payload = {
            "task_id": "CLOSE-01",
            "status": "IN_PROGRESS",
            "progress": 150
        }
        response = client.post("/api/close-tracker/update", json=payload)
        assert response.status_code == 422

    def test_close_tracker_invalid_status_rejected(self):
        payload = {
            "task_id": "CLOSE-01",
            "status": "UNAUTHORIZED_STATUS",
            "progress": 50
        }
        response = client.post("/api/close-tracker/update", json=payload)
        assert response.status_code == 422

    def test_close_tracker_nonexistent_task_returns_404(self):
        payload = {
            "task_id": "NON_EXISTENT_TASK_999",
            "status": "COMPLETED",
            "progress": 100
        }
        response = client.post("/api/close-tracker/update", json=payload)
        assert response.status_code == 404

    def test_close_tracker_valid_update(self):
        payload = {
            "task_id": "TASK-101",
            "status": "COMPLETED",
            "progress": 100,
            "notes": "Verified by senior auditor."
        }
        response = client.post("/api/close-tracker/update", json=payload)
        assert response.status_code == 200
        assert response.json()["status"] == "COMPLETED"
        assert response.json()["progress"] == 100


class TestInjectionAndSanitization:
    """Verifies robustness against SQL, XSS, and Command injection payloads."""

    def test_sql_injection_in_document_search(self):
        sql_payloads = [
            "' OR 1=1 --",
            "'; DROP TABLE BSEG; --",
            "1' UNION SELECT * FROM BKPF --",
            "admin'--"
        ]
        for payload in sql_payloads:
            response = client.get(f"/api/documents?search={payload}")
            assert response.status_code == 200
            assert isinstance(response.json(), list)

    def test_xss_in_document_search(self):
        xss_payloads = [
            "<script>alert('xss')</script>",
            "<img src=x onerror=alert(1)>",
            "javascript:alert(1)"
        ]
        for payload in xss_payloads:
            response = client.get(f"/api/documents?search={payload}")
            assert response.status_code == 200
            assert isinstance(response.json(), list)

    def test_xss_in_nlp_query(self):
        payload = {"query": "<script>alert(document.domain)</script> show high risk anomalies"}
        response = client.post("/api/query/nlp", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert "intent" in data

    def test_xss_in_task_notes(self):
        payload = {
            "task_id": "TASK-102",
            "status": "IN_PROGRESS",
            "progress": 40,
            "notes": "<script>alert('XSS_NOTES')</script>"
        }
        response = client.post("/api/close-tracker/update", json=payload)
        assert response.status_code == 200
        assert response.json()["notes"] == "<script>alert('XSS_NOTES')</script>"

    def test_path_traversal_in_document_id(self):
        traversal_attempts = [
            "../../etc/passwd",
            "..\\..\\boot.ini",
            "%2e%2e%2f%2e%2e%2f",
            "100000001/../../"
        ]
        for attempt in traversal_attempts:
            response = client.get(f"/api/documents/{attempt}")
            assert response.status_code in [400, 404, 422]


class TestReDosAndBufferOverflow:
    """Verifies handling of oversized payloads and potential ReDoS inputs."""

    def test_nlp_query_massive_string(self):
        massive_query = "A" * 10000
        payload = {"query": massive_query}
        # Max length constraint (500) triggers 422
        response = client.post("/api/query/nlp", json=payload)
        assert response.status_code == 422

    def test_empty_nlp_query(self):
        response = client.post("/api/query/nlp", json={"query": ""})
        assert response.status_code == 422

    def test_document_search_long_query(self):
        long_search = "Z" * 5000
        response = client.get(f"/api/documents?search={long_search}")
        assert response.status_code == 422  # Capped at max_length=100


class TestMerkleTamperSecurity:
    """Validates cryptographic anti-tamper detection and invalid input rejection."""

    def test_merkle_tamper_string_amount_rejected(self):
        payload = {
            "belnr": "100000005",
            "tampered_dmbtr": "NOT_A_NUMBER"
        }
        response = client.post("/api/audit/merkle-tamper-test", json=payload)
        assert response.status_code == 422

    def test_merkle_tamper_negative_amount_rejected(self):
        payload = {
            "belnr": "100000005",
            "tampered_dmbtr": -500.00
        }
        response = client.post("/api/audit/merkle-tamper-test", json=payload)
        assert response.status_code == 422

    def test_merkle_tamper_missing_belnr_rejected(self):
        payload = {
            "tampered_dmbtr": 99999.00
        }
        response = client.post("/api/audit/merkle-tamper-test", json=payload)
        assert response.status_code == 422

    def test_merkle_tamper_mathematical_detection(self):
        payload = {
            "belnr": "100000005",
            "tampered_dmbtr": 999999.99,
            "tampered_hkont": "500100",
            "bukrs": "US01"
        }
        response = client.post("/api/audit/merkle-tamper-test", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert data["cryptographic_match"] is False
        assert data["sox_alert"] == "CRITICAL_INTEGRITY_BREACH"
        assert data["computed_tampered_root"] != data["expected_merkle_root"]


class TestInformationDisclosure:
    """Verifies that unknown or malformed routes do not leak internal stack traces."""

    def test_dashboard_with_unknown_company_code(self):
        response = client.get("/api/dashboard/summary?bukrs=UNKNOWN99")
        assert response.status_code == 200
        data = response.json()
        assert data["active_company_code"] == "UNKNOWN99"
        assert "kpis" in data

    def test_decompose_with_missing_case_id_returns_404(self):
        payload = {"case_id": "INVALID-CASE", "invoice_number": "INV-001"}
        response = client.post("/api/recon/counterfactual-decompose", json=payload)
        assert response.status_code == 404
        assert "not found" in response.json()["detail"].lower()

    def test_remediation_voucher_nonexistent_proposal_returns_404(self):
        payload = {"proposal_id": "FAKE_PROPOSAL_ID"}
        response = client.post("/api/remediation/execute-voucher", json=payload)
        assert response.status_code == 404
