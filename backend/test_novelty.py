from app.services.graph_engine import build_financial_topology_graph, compute_user_posting_entropy
from app.services.combinatorial_recon import get_combinatorial_cases, compute_counterfactual_shapley_decomposition

# Test 1: Graph Topology & Circular Wash-Trade Engine
graph_res = build_financial_topology_graph()
print(f"Graph Nodes: {len(graph_res['nodes'])}, Edges: {len(graph_res['links'])}")
print(f"Detected Circular Cycles: {len(graph_res['circular_cycles'])}")
for c in graph_res["circular_cycles"]:
    print(f" -> Cycle {c['cycle_id']} | Length: {c['length']} | Flagged Wash Trade: {c['is_flagged_wash_trade']} | Vol: ${c['cycle_volume']:,.2f}")

# Test 2: Shannon Entropy
entropy_res = compute_user_posting_entropy()
print(f"\nUser Shannon Posting Entropy (Top 3 Users):")
for u in entropy_res[:3]:
    print(f" -> User: {u['user_id']} | Entropy: {u['shannon_entropy']} | Risk: {u['sod_risk_verdict']} | Volume: ${u['total_volume_posted']:,.2f}")

# Test 3: DeepRecon M x N Combinatorial Cases
cases = get_combinatorial_cases()
print(f"\nDeepRecon Combinatorial Cases: {len(cases)}")
case1 = cases[0]
print(f" -> Case: {case1['title']} | GR Qty: {case1['total_gr_qty']} | Inv Qty: {case1['total_inv_qty']} | Net Variance: ${case1['net_variance']:,.2f}")

# Test 4: Counterfactual Shapley Decomposition
decomp = compute_counterfactual_shapley_decomposition("RECON-MXN-901", "INV-DE-88912")
print(f"\nShapley Decomposition for {decomp['invoice_number']}:")
print(f" -> Total Variance: ${decomp['total_variance']:,.2f}")
print(f" -> Causal Drivers: {decomp['causal_drivers']}")
print(f" -> Explanation: {decomp['audit_explanation']}")
print(f" -> SAP BAPI Doc Type: {decomp['sap_bapi_adjustment_voucher']['HEADER']['DOC_TYPE']}")

print("\nALL NOVELTY SERVICES EXECUTED FLAWLESSLY!")
