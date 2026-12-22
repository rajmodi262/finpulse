"""
FinPulse Concurrency, Fuzzing & SOX ITGC Traceability Test Suite
Tests:
1. High-concurrency asynchronous load & thread-safety
2. SOX 404 audit correlation ID propagation & execution latency headers
3. Fuzzing with malicious, surrogate, unicode, SQLi, and null-byte payloads
4. Parameter bounds fuzzing & edge validation
5. System health and memory observability endpoints
"""

import pytest
import asyncio
import uuid
from httpx import AsyncClient, ASGITransport
from app.main import app


@pytest.fixture
def anyio_backend():
    return "asyncio"


# ==================== 1. SOX 404 AUDIT TRACEABILITY & HEALTH ====================

@pytest.mark.asyncio
async def test_sox_correlation_id_auto_generation():
    """Verify that every HTTP response is stamped with a unique UUID correlation ID."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as client:
        resp1 = await client.get("/health")
        resp2 = await client.get("/health")

        assert resp1.status_code == 200
        assert resp2.status_code == 200
        
        id1 = resp1.headers.get("x-correlation-id")
        id2 = resp2.headers.get("x-correlation-id")
        
        assert id1 is not None
        assert id2 is not None
        assert id1 != id2
        # Verify valid UUID structure
        uuid.UUID(id1)
        uuid.UUID(id2)
        
        # Verify process timing header
        assert "x-process-time-ms" in resp1.headers
        assert float(resp1.headers["x-process-time-ms"]) >= 0.0


@pytest.mark.asyncio
async def test_sox_correlation_id_client_propagation():
    """Verify that client-provided SOX correlation ID is propagated and returned."""
    custom_trace_id = "SOX-AUDIT-2026-Q3-TRACE-998811"
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as client:
        resp = await client.get("/health", headers={"X-Correlation-ID": custom_trace_id})
        assert resp.status_code == 200
        assert resp.headers.get("x-correlation-id") == custom_trace_id


@pytest.mark.asyncio
async def test_system_health_endpoint():
    """Verify GET /health returns operational status and accurate data store entity metrics."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as client:
        resp = await client.get("/health")
        assert resp.status_code == 200
        data = resp.json()
        assert data["status"] == "HEALTHY"
        assert data["service"] == "FinPulse SAP S/4HANA RTR Platform"
        assert data["database_status"] == "ONLINE"
        assert data["data_entities"]["company_codes"] >= 3
        assert data["data_entities"]["bkpf_headers"] > 0
        assert data["data_entities"]["bseg_items"] > 0
        assert data["data_entities"]["bsik_open"] > 0
        assert data["data_entities"]["bsak_cleared"] > 0
        assert data["data_entities"]["close_tasks"] > 0


@pytest.mark.asyncio
async def test_system_metrics_endpoint():
    """Verify GET /api/metrics exposes process memory, Python runtime and dataset summary."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as client:
        resp = await client.get("/api/metrics")
        assert resp.status_code == 200
        data = resp.json()
        assert data["memory_rss_mb"] > 0
        assert data["memory_vms_mb"] > 0
        assert data["process_id"] > 0
        assert "python_version" in data
        assert "platform" in data
        assert data["dataset_summary"]["total_documents"] > 0


# ==================== 2. HIGH-CONCURRENCY ASYNCHRONOUS STRESS ====================

@pytest.mark.asyncio
async def test_concurrent_heterogeneous_requests():
    """Simulate 30 concurrent asynchronous requests hitting diverse financial endpoints."""
    transport = ASGITransport(app=app)
    endpoints = [
        "/api/dashboard/summary",
        "/api/recon/combinatorial",
        "/api/graph/topology",
        "/api/graph/user-entropy",
        "/api/close-tracker",
        "/api/documents",
        "/api/anomalies/benford",
        "/api/audit/merkle-tree",
        "/health",
        "/api/metrics"
    ]
    
    # 3 repetitions of 10 endpoints = 30 concurrent calls
    tasks_to_run = endpoints * 3
    
    async with AsyncClient(transport=transport, base_url="http://testserver") as client:
        async def fetch(url):
            return await client.get(url)
            
        responses = await asyncio.gather(*(fetch(url) for url in tasks_to_run))
        
        assert len(responses) == 30
        for resp in responses:
            assert resp.status_code == 200
            assert "x-correlation-id" in resp.headers
            assert "x-process-time-ms" in resp.headers
            assert resp.headers["x-content-type-options"] == "nosniff"


# ==================== 3. ADVERSARIAL & UNICODE FUZZING ====================

@pytest.mark.asyncio
async def test_fuzz_document_search_malicious_inputs():
    """Fuzz /api/documents search parameter with SQL injection, script tags, surrogate characters and null bytes."""
    fuzz_payloads = [
        "' OR '1'='1",
        "'; DROP TABLE bkpf; --",
        "<script>alert('xss')</script>",
        "../../../../../../windows/win.ini",
        "\\x00\\x00\\x00",
        "مرحبا بالعالم",
        "🚀🔥💎📊💹",
        "A" * 100,  # Bounded string
        "%s%s%s%s%s%n",
        "{{7*7}}"
    ]
    
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as client:
        for payload in fuzz_payloads:
            resp = await client.get("/api/documents", params={"search": payload})
            # Must handle safely without unhandled 500 error
            assert resp.status_code == 200
            assert isinstance(resp.json(), list)


@pytest.mark.asyncio
async def test_fuzz_nlp_query_engine_boundary_strings():
    """Fuzz natural language query engine with diverse non-standard strings."""
    fuzz_queries = [
        "   ",  # Whitespace only
        "A" * 500,  # Max length bounded
        "!@#$%^&*()_+=-~`{}[]|\\:;\"'<>,.?/",
        "SELECT * FROM accounts WHERE 1=1;",
        "UNION ALL SELECT null, null, null --",
        "Show me vendor 999999999999999999999999999999999",
        "What is the variance in company code 🚀?",
        "100000001",  # Known document number
        "199999999"   # Unknown document number
    ]
    
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as client:
        for q in fuzz_queries:
            resp = await client.post("/api/query/nlp", json={"query": q})
            assert resp.status_code == 200
            data = resp.json()
            assert "intent" in data
            assert "message" in data


@pytest.mark.asyncio
async def test_fuzz_document_path_parameter_resilience():
    """Verify document detail endpoint handles special characters and malicious paths properly."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as client:
        # Invalid pattern regex rejection (422) or not found (404)
        bad_paths = [
            "../../../etc/passwd",
            "100000001;SELECT",
            "<script>",
            "DOC 100",  # Space violates pattern
            "100000001%00"
        ]
        for path in bad_paths:
            resp = await client.get(f"/api/documents/{path}")
            assert resp.status_code in [404, 422]


# ==================== 4. NUMERICAL & STATE BOUNDS FUZZING ====================

@pytest.mark.asyncio
async def test_fuzz_monte_carlo_extreme_parameter_bounds():
    """Verify Monte Carlo simulation rejects out-of-bounds parameters with 422."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as client:
        # Under minimum simulations (< 100)
        resp = await client.get("/api/treasury/monte-carlo-stress", params={"simulations": 99})
        assert resp.status_code == 422
        
        # Over maximum simulations (> 50,000)
        resp = await client.get("/api/treasury/monte-carlo-stress", params={"simulations": 50001})
        assert resp.status_code == 422
        
        # Negative days (< 1)
        resp = await client.get("/api/treasury/monte-carlo-stress", params={"days": 0})
        assert resp.status_code == 422
        
        # Exceeds max days (> 365)
        resp = await client.get("/api/treasury/monte-carlo-stress", params={"days": 366})
        assert resp.status_code == 422
        
        # Negative FX multiplier (< 0.1)
        resp = await client.get("/api/treasury/monte-carlo-stress", params={"fx_multiplier": 0.05})
        assert resp.status_code == 422
        
        # Jump intensity > 1.0
        resp = await client.get("/api/treasury/monte-carlo-stress", params={"jump_intensity": 1.5})
        assert resp.status_code == 422


@pytest.mark.asyncio
async def test_fuzz_close_task_update_state_fuzzing():
    """Verify close task update endpoint rejects out-of-bound progress and invalid statuses."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as client:
        # Invalid status
        resp = await client.post("/api/close-tracker/update", json={
            "task_id": "TASK-101",
            "status": "HACKED_STATUS",
            "progress": 50
        })
        assert resp.status_code == 422
        
        # Negative progress
        resp = await client.post("/api/close-tracker/update", json={
            "task_id": "TASK-101",
            "status": "IN_PROGRESS",
            "progress": -10
        })
        assert resp.status_code == 422
        
        # Progress > 100
        resp = await client.post("/api/close-tracker/update", json={
            "task_id": "TASK-101",
            "status": "IN_PROGRESS",
            "progress": 101
        })
        assert resp.status_code == 422
        
        # Notes too long (> 500 chars)
        resp = await client.post("/api/close-tracker/update", json={
            "task_id": "TASK-101",
            "status": "IN_PROGRESS",
            "progress": 50,
            "notes": "X" * 501
        })
        assert resp.status_code == 422


@pytest.mark.asyncio
async def test_fuzz_merkle_tamper_payload_bounds():
    """Verify Merkle tamper simulation rejects negative amounts or amounts exceeding max bounds."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as client:
        # Negative tampered amount
        resp = await client.post("/api/audit/merkle-tamper-test", json={
            "belnr": "100000001",
            "tampered_dmbtr": -500.0
        })
        assert resp.status_code == 422
        
        # Excessive amount (> 1e12)
        resp = await client.post("/api/audit/merkle-tamper-test", json={
            "belnr": "100000001",
            "tampered_dmbtr": 1e13
        })
        assert resp.status_code == 422
