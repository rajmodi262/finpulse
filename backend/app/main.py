"""
FinPulse: Enterprise SAP S/4HANA RTR Financial Data Intelligence Platform
FastAPI Backend Application with Hardened Security & Novelty Engines:
- FinGraph™: Topological Multigraph & Circular Wash-Trade Engine
- DeepRecon™: Combinatorial M x N Bipartite Reconciliation & Shapley Causal Decomposition
- Cryptographic Merkle-DAG Audit Engine & Monte Carlo Treasury Stress Engine
"""

from fastapi import FastAPI, Query, Path, Body, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, JSONResponse
from pydantic import BaseModel, Field, field_validator
from typing import Optional, Dict, Any, List
import logging
import uuid
import time
import os
import sys
import platform
import psutil

from app.data.data_store import store
from app.services.reconciliation import perform_subledger_reconciliation
from app.services.anomaly_detection import analyze_benfords_law, detect_ml_anomalies, analyze_nigrini_first_two_digits
from app.services.close_tracker import get_close_status, update_task_status
from app.services.query_engine import parse_and_execute_query
from app.services.excel_service import generate_corporate_audit_workbook
from app.services.graph_engine import build_financial_topology_graph, compute_user_posting_entropy, compute_spectral_collusion_clusters
from app.services.combinatorial_recon import get_combinatorial_cases, compute_counterfactual_shapley_decomposition
from app.services.robust_pca import run_rpca_journal_decomposition
from app.services.intercompany_netting import compute_multilateral_netting
from app.services.process_mining import run_process_mining_conformance
from app.services.merkle_audit import merkle_engine
from app.services.monte_carlo_liquidity import monte_carlo_engine
from app.services.self_healing_agent import self_healing_agent
from app.services.causal_flux import causal_flux_engine

logger = logging.getLogger("finpulse")

app = FastAPI(
    title="FinPulse API",
    description="Enterprise SAP S/4HANA RTR Financial Data Intelligence & Advanced Topological Reconciliation API",
    version="2.1.0"
)

# ==================== SOX 404 AUDIT TRACING & SECURITY MIDDLEWARE ====================
@app.middleware("http")
async def sox_audit_and_security_middleware(request: Request, call_next):
    start_time = time.perf_counter()
    correlation_id = request.headers.get("X-Correlation-ID") or str(uuid.uuid4())
    
    response = await call_next(request)
    
    process_time_ms = round((time.perf_counter() - start_time) * 1000, 2)
    
    # SOX 404 ITGC Traceability headers
    response.headers["X-Correlation-ID"] = correlation_id
    response.headers["X-Process-Time-Ms"] = str(process_time_ms)
    
    # OWASP Defense-in-Depth Headers
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "geolocation=(), microphone=(), camera=()"
    
    logger.info(
        f"[SOX-TRACE] id={correlation_id} method={request.method} path={request.url.path} "
        f"status={response.status_code} latency={process_time_ms}ms"
    )
    return response

# ==================== HARDENED CORS CONFIGURATION ====================
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
    ],
    allow_origin_regex=r"^https?:\/\/(localhost|127\.0\.0\.1)(:[0-9]+)?$",
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

# ==================== REQUEST SCHEMAS (PYDANTIC) ====================
class CloseTaskUpdateRequest(BaseModel):
    task_id: str = Field(..., min_length=1, max_length=50, description="SAP Close Task Identifier")
    status: str = Field(..., description="Target status: COMPLETED, IN_PROGRESS, PENDING, BLOCKED")
    progress: Optional[int] = Field(default=None, ge=0, le=100, description="Task completion progress percentage (0-100)")
    notes: Optional[str] = Field(default=None, max_length=500, description="Optional audit notes")
    
    @field_validator("status")
    @classmethod
    def validate_status(cls, v: str) -> str:
        valid = {"COMPLETED", "IN_PROGRESS", "PENDING", "BLOCKED"}
        if v.upper() not in valid:
            raise ValueError(f"Status must be one of: {', '.join(sorted(valid))}")
        return v.upper()

class DecomposeVarianceRequest(BaseModel):
    case_id: str = Field(..., min_length=1, max_length=50)
    invoice_number: str = Field(..., min_length=1, max_length=50)

class NlpQueryRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=500, description="Natural language finance query")

class MerkleTamperRequest(BaseModel):
    belnr: str = Field(..., min_length=1, max_length=30)
    tampered_dmbtr: float = Field(..., ge=0.0, le=1e12, description="Tampered line amount")
    tampered_hkont: Optional[str] = Field(default=None, max_length=20)
    buzei: Optional[str] = Field(default=None, max_length=10)
    bukrs: Optional[str] = Field(default=None, max_length=10)

class RemediationExecuteRequest(BaseModel):
    proposal_id: str = Field(..., min_length=1, max_length=50)


# ==================== ENDPOINTS ====================

@app.get("/")
def root():
    return {
        "platform": "FinPulse",
        "status": "OPERATIONAL",
        "version": "2.1.0",
        "domain": "SAP S/4HANA RTR & FICO Data Intelligence",
        "novelty_engines": [
            "FinGraph Topological Multigraph & Wash-Trade Cycle Engine",
            "DeepRecon Combinatorial M x N Bipartite & Counterfactual Shapley Decomposition",
            "Cryptographic Merkle-DAG Audit Ledger",
            "Merton Jump-Diffusion Monte Carlo Treasury Stress Engine"
        ]
    }

@app.get("/health")
def health_check():
    return {
        "status": "HEALTHY",
        "service": "FinPulse SAP S/4HANA RTR Platform",
        "version": "2.1.0",
        "timestamp": round(time.time(), 3),
        "database_status": "ONLINE",
        "data_entities": {
            "company_codes": len(store.company_codes),
            "bkpf_headers": len(store.bkpf),
            "bseg_items": len(store.bseg),
            "bsik_open": len(store.bsik),
            "bsak_cleared": len(store.bsak),
            "close_tasks": len(store.close_tasks)
        }
    }

@app.get("/api/metrics")
def get_system_metrics():
    process = psutil.Process(os.getpid())
    mem_info = process.memory_info()
    return {
        "process_id": os.getpid(),
        "memory_rss_mb": round(mem_info.rss / (1024 * 1024), 2),
        "memory_vms_mb": round(mem_info.vms / (1024 * 1024), 2),
        "python_version": platform.python_version(),
        "platform": platform.platform(),
        "dataset_summary": {
            "total_documents": len(store.bkpf),
            "total_line_items": len(store.bseg),
            "total_open_payables": len(store.bsik),
            "total_cleared_payables": len(store.bsak),
            "gl_accounts_count": len(store.coa)
        }
    }

@app.get("/api/dashboard/summary")
def get_dashboard_summary(bukrs: Optional[str] = Query(None, max_length=10)):
    recon = perform_subledger_reconciliation(bukrs=bukrs)
    close_info = get_close_status()
    benford = analyze_benfords_law(bukrs=bukrs)
    anomalies = detect_ml_anomalies(bukrs=bukrs)
    graph_summary = build_financial_topology_graph(bukrs=bukrs)["graph_summary"]
    
    company_breakdown = []
    for code, details in store.company_codes.items():
        sub_recon = perform_subledger_reconciliation(bukrs=code)
        company_breakdown.append({
            "code": code,
            "name": details["name"],
            "currency": details["currency"],
            "gl_balance": sub_recon["total_gl_balance"],
            "variance": sub_recon["variance_amount"],
            "match_rate": sub_recon["match_rate_percent"]
        })
        
    benford_chi2 = benford.get("chi_square_stat", 0.0) if "chi_square_stat" in benford else 0.0
    benford_status = "FLAGGED" if benford.get("is_anomaly") else ("NO_DATA" if "error" in benford else "PASS")

    return {
        "period": "Period 09 / FY2026",
        "active_company_code": bukrs or "ALL",
        "kpis": {
            "total_gl_balance": recon["total_gl_balance"],
            "total_subledger_open": recon["total_subledger_open"],
            "variance_amount": recon["variance_amount"],
            "match_rate": recon["match_rate_percent"],
            "close_velocity_pct": close_info["overall_progress_pct"],
            "active_anomalies_count": len(anomalies),
            "high_risk_sox_count": sum(1 for a in anomalies if a.get("risk_severity") == "HIGH"),
            "benford_chi2": benford_chi2,
            "benford_status": benford_status,
            "detected_cycles_count": graph_summary["detected_cycles_count"],
            "critical_wash_trades": graph_summary["critical_wash_trades"]
        },
        "company_breakdown": company_breakdown,
        "companies": store.company_codes
    }

# ==================== NOVELTY 1: FINGRAPH™ TOPOLOGY & WASH TRADE ====================
@app.get("/api/graph/topology")
def get_graph_topology(bukrs: Optional[str] = Query(None, max_length=10)):
    return build_financial_topology_graph(bukrs=bukrs)

@app.get("/api/graph/user-entropy")
def get_user_entropy():
    return compute_user_posting_entropy()

@app.get("/api/graph/spectral-collusion")
def get_spectral_collusion(bukrs: Optional[str] = Query(None, max_length=10)):
    res = compute_spectral_collusion_clusters(bukrs=bukrs)
    if "error" in res:
        raise HTTPException(status_code=400, detail=res["error"])
    return res

@app.get("/api/graph/intercompany-netting")
def get_intercompany_netting():
    return compute_multilateral_netting()

# ==================== NOVELTY 2: DEEPRECON™ COMBINATORIAL & SHAPLEY ====================
@app.get("/api/recon/combinatorial")
def get_combinatorial_recon_cases():
    return get_combinatorial_cases()

@app.post("/api/recon/counterfactual-decompose")
def decompose_variance(payload: DecomposeVarianceRequest):
    res = compute_counterfactual_shapley_decomposition(payload.case_id, payload.invoice_number)
    if "error" in res:
        raise HTTPException(status_code=404, detail=res["error"])
    return res

@app.get("/api/recon/rpca-decomposition")
def get_rpca_decomposition(bukrs: Optional[str] = Query(None, max_length=10)):
    return run_rpca_journal_decomposition(bukrs=bukrs)

# ==================== PROCESS MINING & AUDIT CONFORMANCE ====================
@app.get("/api/process-mining/conformance")
def get_process_mining():
    return run_process_mining_conformance()

# ==================== STANDARD RTR OPERATIONS ====================

@app.get("/api/reconciliation")
def get_reconciliation(bukrs: Optional[str] = Query(None, max_length=10)):
    return perform_subledger_reconciliation(bukrs=bukrs)

@app.get("/api/anomalies/benford")
def get_benfords_law(bukrs: Optional[str] = Query(None, max_length=10)):
    return analyze_benfords_law(bukrs=bukrs)

@app.get("/api/anomalies/nigrini-two-digits")
def get_nigrini_two_digits(bukrs: Optional[str] = Query(None, max_length=10)):
    return analyze_nigrini_first_two_digits(bukrs=bukrs)

@app.get("/api/anomalies/ml")
def get_ml_anomalies(bukrs: Optional[str] = Query(None, max_length=10)):
    return detect_ml_anomalies(bukrs=bukrs)

@app.get("/api/close-tracker")
def get_close_tracker():
    return get_close_status()

@app.post("/api/close-tracker/update")
def update_close_task(payload: CloseTaskUpdateRequest):
    progress = payload.progress if payload.progress is not None else (100 if payload.status == "COMPLETED" else 50)
    result = update_task_status(payload.task_id, payload.status, progress, payload.notes)
    if "error" in result:
        raise HTTPException(status_code=404, detail=result["error"])
    return result

@app.get("/api/documents")
def search_documents(
    bukrs: Optional[str] = Query(None, max_length=10),
    blart: Optional[str] = Query(None, max_length=10),
    search: Optional[str] = Query(None, max_length=100)
):
    return store.filter_documents(bukrs=bukrs, blart=blart, search=search)

@app.get("/api/documents/{belnr}")
def get_document_detail(belnr: str = Path(..., min_length=1, max_length=30, pattern=r"^[A-Za-z0-9_-]+$")):
    doc = store.get_document(belnr)
    if not doc:
        raise HTTPException(status_code=404, detail=f"SAP Document '{belnr}' not found")
    return doc

@app.post("/api/query/nlp")
def local_nlp_query(payload: NlpQueryRequest):
    return parse_and_execute_query(payload.query)

@app.get("/api/export/excel")
def export_excel_workbook():
    stream = generate_corporate_audit_workbook()
    headers = {
        'Content-Disposition': 'attachment; filename="FinPulse_RTR_Financial_Audit_Report.xlsx"'
    }
    return StreamingResponse(
        stream,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers=headers
    )

# ==================== CRYPTOGRAPHIC MERKLE-DAG AUDIT ENGINE ====================
@app.get("/api/audit/merkle-tree")
def get_merkle_tree(bukrs: Optional[str] = Query(None, max_length=10)):
    return merkle_engine.build_merkle_tree(bukrs=bukrs)

@app.get("/api/audit/merkle-proof/{belnr}")
def get_merkle_proof(
    belnr: str = Path(..., min_length=1, max_length=30, pattern=r"^[A-Za-z0-9_-]+$"),
    buzei: str = Query("001", max_length=10),
    bukrs: Optional[str] = Query(None, max_length=10)
):
    res = merkle_engine.generate_merkle_proof(belnr=belnr, buzei=buzei, bukrs=bukrs)
    if "error" in res:
        raise HTTPException(status_code=404, detail=res["error"])
    return res

@app.post("/api/audit/merkle-tamper-test")
def simulate_merkle_tamper(payload: MerkleTamperRequest):
    res = merkle_engine.simulate_tamper_detection(
        belnr=payload.belnr,
        tampered_dmbtr=payload.tampered_dmbtr,
        tampered_hkont=payload.tampered_hkont,
        buzei=payload.buzei,
        bukrs=payload.bukrs
    )
    if "error" in res:
        raise HTTPException(status_code=404, detail=res["error"])
    return res

# ==================== MONTE CARLO LIQUIDITY & FX STRESS ENGINE ====================
@app.get("/api/treasury/monte-carlo-stress")
def get_monte_carlo_stress(
    simulations: int = Query(10000, ge=100, le=50000, description="Monte Carlo paths (bounded 100-50,000 for DoS prevention)"),
    days: int = Query(30, ge=1, le=365, description="Forecast horizon in days (1-365)"),
    fx_multiplier: float = Query(1.0, ge=0.1, le=10.0, description="FX shock multiplier (0.1-10.0)"),
    jump_intensity: float = Query(0.05, ge=0.0, le=1.0, description="Poisson jump shock probability (0.0-1.0)")
):
    return monte_carlo_engine.run_simulation(
        num_simulations=simulations,
        time_horizon_days=days,
        fx_shock_multiplier=fx_multiplier,
        jump_intensity=jump_intensity
    )

# ==================== AUTONOMOUS SELF-HEALING & BAPI REMEDIATION ====================
@app.get("/api/remediation/scan-proposals")
def get_remediation_proposals(bukrs: Optional[str] = Query(None, max_length=10)):
    return self_healing_agent.scan_and_generate_remediations(bukrs=bukrs)

@app.post("/api/remediation/execute-voucher")
def execute_remediation_voucher(payload: RemediationExecuteRequest):
    res = self_healing_agent.execute_remediation(proposal_id=payload.proposal_id)
    if "error" in res:
        raise HTTPException(status_code=404, detail=res["error"])
    return res

# ==================== CAUSAL FLUX & GRANGER TRANSMISSION NETWORK ====================
@app.get("/api/flux/causal-network")
def get_causal_flux_network(bukrs: Optional[str] = Query(None, max_length=10)):
    return causal_flux_engine.compute_causal_flux_network(bukrs=bukrs)
