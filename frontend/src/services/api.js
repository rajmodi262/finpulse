/**
 * FinPulse API Client
 * Connects to Python FastAPI backend with full endpoints for RTR & FICO operations,
 * including Novelty 1 (FinGraph Topology & Cycles) and Novelty 2 (DeepRecon Combinatorial Matching).
 */

const API_BASE_URL = 'http://localhost:8000';

export async function fetchDashboardSummary(bukrs = 'ALL') {
  const url = bukrs && bukrs !== 'ALL' 
    ? `${API_BASE_URL}/api/dashboard/summary?bukrs=${bukrs}`
    : `${API_BASE_URL}/api/dashboard/summary`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Dashboard API error: ${res.statusText}`);
  return await res.json();
}

// ==================== NOVELTY 1: FINGRAPH™ TOPOLOGY & WASH TRADES ====================
export async function fetchGraphTopology(bukrs = 'ALL') {
  const url = bukrs && bukrs !== 'ALL'
    ? `${API_BASE_URL}/api/graph/topology?bukrs=${bukrs}`
    : `${API_BASE_URL}/api/graph/topology`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Graph topology error: ${res.statusText}`);
  return await res.json();
}

export async function fetchUserEntropy() {
  const res = await fetch(`${API_BASE_URL}/api/graph/user-entropy`);
  if (!res.ok) throw new Error(`User entropy error: ${res.statusText}`);
  return await res.json();
}

export async function fetchSpectralCollusion(bukrs = 'ALL') {
  const url = bukrs && bukrs !== 'ALL'
    ? `${API_BASE_URL}/api/graph/spectral-collusion?bukrs=${bukrs}`
    : `${API_BASE_URL}/api/graph/spectral-collusion`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Spectral collusion error: ${res.statusText}`);
  return await res.json();
}

// ==================== NOVELTY 2: DEEPRECON™ COMBINATORIAL MATCHING ====================
export async function fetchCombinatorialCases() {
  const res = await fetch(`${API_BASE_URL}/api/recon/combinatorial`);
  if (!res.ok) throw new Error(`Combinatorial cases error: ${res.statusText}`);
  return await res.json();
}

export async function fetchRpcaDecomposition(bukrs = 'ALL') {
  const url = bukrs && bukrs !== 'ALL'
    ? `${API_BASE_URL}/api/recon/rpca-decomposition?bukrs=${bukrs}`
    : `${API_BASE_URL}/api/recon/rpca-decomposition`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`RPCA decomposition error: ${res.statusText}`);
  return await res.json();
}

export async function fetchNigriniTwoDigits(bukrs = 'ALL') {
  const url = bukrs && bukrs !== 'ALL'
    ? `${API_BASE_URL}/api/anomalies/nigrini-two-digits?bukrs=${bukrs}`
    : `${API_BASE_URL}/api/anomalies/nigrini-two-digits`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Nigrini two-digits error: ${res.statusText}`);
  return await res.json();
}

export async function fetchIntercompanyNetting() {
  const res = await fetch(`${API_BASE_URL}/api/graph/intercompany-netting`);
  if (!res.ok) throw new Error(`Intercompany netting error: ${res.statusText}`);
  return await res.json();
}

export async function fetchProcessMining() {
  const res = await fetch(`${API_BASE_URL}/api/process-mining/conformance`);
  if (!res.ok) throw new Error(`Process mining error: ${res.statusText}`);
  return await res.json();
}



export async function decomposeVariance(caseId, invoiceNumber) {
  const res = await fetch(`${API_BASE_URL}/api/recon/counterfactual-decompose`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ case_id: caseId, invoice_number: invoiceNumber })
  });
  if (!res.ok) throw new Error(`Variance decomposition error: ${res.statusText}`);
  return await res.json();
}

// ==================== STANDARD RTR OPERATIONS ====================
export async function fetchReconciliation(bukrs = 'ALL') {
  const url = bukrs && bukrs !== 'ALL'
    ? `${API_BASE_URL}/api/reconciliation?bukrs=${bukrs}`
    : `${API_BASE_URL}/api/reconciliation`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Reconciliation API error: ${res.statusText}`);
  return await res.json();
}

export async function fetchBenfordData(bukrs = 'ALL') {
  const url = bukrs && bukrs !== 'ALL'
    ? `${API_BASE_URL}/api/anomalies/benford?bukrs=${bukrs}`
    : `${API_BASE_URL}/api/anomalies/benford`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Benford API error: ${res.statusText}`);
  return await res.json();
}

export async function fetchMlAnomalies(bukrs = 'ALL') {
  const url = bukrs && bukrs !== 'ALL'
    ? `${API_BASE_URL}/api/anomalies/ml?bukrs=${bukrs}`
    : `${API_BASE_URL}/api/anomalies/ml`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Anomalies API error: ${res.statusText}`);
  return await res.json();
}

export async function fetchCloseTracker() {
  const res = await fetch(`${API_BASE_URL}/api/close-tracker`);
  if (!res.ok) throw new Error(`Close tracker error: ${res.statusText}`);
  return await res.json();
}

export async function updateCloseTask(taskId, status, progress, notes) {
  const res = await fetch(`${API_BASE_URL}/api/close-tracker/update`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ task_id: taskId, status, progress, notes })
  });
  if (!res.ok) throw new Error(`Task update error: ${res.statusText}`);
  return await res.json();
}

export async function fetchDocumentDetail(belnr) {
  const res = await fetch(`${API_BASE_URL}/api/documents/${belnr}`);
  if (!res.ok) throw new Error(`Document fetch error: ${res.statusText}`);
  return await res.json();
}

export async function searchDocuments(bukrs = 'ALL', blart = 'ALL', search = '') {
  const params = new URLSearchParams();
  if (bukrs && bukrs !== 'ALL') params.append('bukrs', bukrs);
  if (blart && blart !== 'ALL') params.append('blart', blart);
  if (search) params.append('search', search);
  
  const res = await fetch(`${API_BASE_URL}/api/documents?${params.toString()}`);
  if (!res.ok) throw new Error(`Search documents error: ${res.statusText}`);
  return await res.json();
}

export async function executeLocalNlpQuery(query) {
  const res = await fetch(`${API_BASE_URL}/api/query/nlp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query })
  });
  if (!res.ok) throw new Error(`NLP query error: ${res.statusText}`);
  return await res.json();
}

export function getExcelExportUrl() {
  return `${API_BASE_URL}/api/export/excel`;
}

// ==================== CRYPTOGRAPHIC MERKLE-DAG AUDIT ====================
export async function fetchMerkleTree(bukrs = 'ALL') {
  const url = bukrs && bukrs !== 'ALL'
    ? `${API_BASE_URL}/api/audit/merkle-tree?bukrs=${bukrs}`
    : `${API_BASE_URL}/api/audit/merkle-tree`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Merkle tree error: ${res.statusText}`);
  return await res.json();
}

export async function fetchMerkleProof(belnr, buzei = '001', bukrs = 'ALL') {
  const url = `${API_BASE_URL}/api/audit/merkle-proof/${belnr}?buzei=${buzei}&bukrs=${bukrs}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Merkle proof error: ${res.statusText}`);
  return await res.json();
}

export async function simulateMerkleTamper(belnr, tamperedDmbtr, tamperedHkont = null, bukrs = 'ALL') {
  const res = await fetch(`${API_BASE_URL}/api/audit/merkle-tamper-test`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ belnr, tampered_dmbtr: tamperedDmbtr, tampered_hkont: tamperedHkont, bukrs })
  });
  if (!res.ok) throw new Error(`Merkle tamper test error: ${res.statusText}`);
  return await res.json();
}

export async function fetchMonteCarloStress(simulations = 5000, days = 30, fxMultiplier = 1.0, jumpIntensity = 0.05) {
  const res = await fetch(`${API_BASE_URL}/api/treasury/monte-carlo-stress?simulations=${simulations}&days=${days}&fx_multiplier=${fxMultiplier}&jump_intensity=${jumpIntensity}`);
  if (!res.ok) throw new Error(`Monte Carlo error: ${res.statusText}`);
  return await res.json();
}

export const fetchCloseRunway = fetchCloseTracker;
export const fetchMonteCarloLiquidity = (days = 30, fxMultiplier = 1.0, jumpIntensity = 0.05) => 
  fetchMonteCarloStress(5000, days, fxMultiplier, jumpIntensity);

// ==================== AUTONOMOUS SELF-HEALING REMEDIATION ====================
export async function fetchRemediationProposals(bukrs = 'ALL') {
  const url = bukrs && bukrs !== 'ALL'
    ? `${API_BASE_URL}/api/remediation/scan-proposals?bukrs=${bukrs}`
    : `${API_BASE_URL}/api/remediation/scan-proposals`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Remediation proposals error: ${res.statusText}`);
  return await res.json();
}

export async function executeRemediationVoucher(proposalId) {
  const res = await fetch(`${API_BASE_URL}/api/remediation/execute-voucher`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ proposal_id: proposalId })
  });
  if (!res.ok) throw new Error(`Execute remediation error: ${res.statusText}`);
  return await res.json();
}

// ==================== CAUSAL FLUX PROPAGATION NETWORK ====================
export async function fetchCausalFluxNetwork(bukrs = 'ALL') {
  const url = bukrs && bukrs !== 'ALL'
    ? `${API_BASE_URL}/api/flux/causal-network?bukrs=${bukrs}`
    : `${API_BASE_URL}/api/flux/causal-network`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Causal flux error: ${res.statusText}`);
  return await res.json();
}
