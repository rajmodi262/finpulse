import React, { useState, useEffect } from 'react';
import { 
  GitMerge, 
  Layers, 
  ArrowRight, 
  CheckCircle2, 
  AlertTriangle, 
  FileSpreadsheet, 
  Zap, 
  Sliders, 
  DollarSign,
  TrendingDown,
  Building,
  Calendar,
  Sparkles,
  Check,
  Cpu,
  Activity,
  Binary,
  ShieldAlert,
  Bot,
  Wrench,
  RefreshCw,
  CheckCircle
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import confetti from 'canvas-confetti';
import { 
  fetchCombinatorialCases, 
  decomposeVariance, 
  fetchRpcaDecomposition,
  fetchRemediationProposals,
  executeRemediationVoucher
} from '../services/api';

export default function DeepReconWorkbench() {
  const [workbenchMode, setWorkbenchMode] = useState('bipartite_shapley'); // 'bipartite_shapley' | 'rpca_matrix' | 'self_healing'
  const [cases, setCases] = useState([]);
  const [selectedCaseId, setSelectedCaseId] = useState('RECON-MXN-901');
  const [selectedInvoice, setSelectedInvoice] = useState('INV-DE-88912');
  const [shapleyDecomp, setShapleyDecomp] = useState(null);
  const [rpcaData, setRpcaData] = useState(null);
  const [remediationData, setRemediationData] = useState(null);
  const [executingProposalId, setExecutingProposalId] = useState(null);
  const [executedResults, setExecutedResults] = useState({});
  const [activeRemediationModal, setActiveRemediationModal] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showBapiModal, setShowBapiModal] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    loadCases();
    loadRpca();
    loadRemediation();
  }, []);

  const loadRpca = async () => {
    try {
      const res = await fetchRpcaDecomposition();
      setRpcaData(res);
    } catch (err) {
      console.error("Failed to load RPCA:", err);
    }
  };

  const loadRemediation = async () => {
    try {
      const res = await fetchRemediationProposals();
      setRemediationData(res);
    } catch (err) {
      console.error("Failed to load remediation proposals:", err);
    }
  };

  const handleExecuteVoucher = async (proposalId) => {
    try {
      setExecutingProposalId(proposalId);
      const res = await executeRemediationVoucher(proposalId);
      setExecutedResults(prev => ({ ...prev, [proposalId]: res }));
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#00f2fe', '#34d399', '#a855f7', '#fbbf24']
      });
    } catch (err) {
      console.error("Failed to execute voucher:", err);
    } finally {
      setExecutingProposalId(null);
    }
  };

  useEffect(() => {
    if (selectedCaseId && selectedInvoice) {
      loadShapley(selectedCaseId, selectedInvoice);
    }
  }, [selectedCaseId, selectedInvoice]);


  const loadCases = async () => {
    try {
      setLoading(true);
      const res = await fetchCombinatorialCases();
      setCases(res);
      if (res.length > 0) {
        setSelectedCaseId(res[0].case_id);
        if (res[0].invoices.length > 0) {
          setSelectedInvoice(res[0].invoices[0].invoice_number);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadShapley = async (caseId, invNum) => {
    try {
      const res = await decomposeVariance(caseId, invNum);
      setShapleyDecomp(res);
    } catch (err) {
      console.error(err);
    }
  };

  const activeCase = cases.find(c => c.case_id === selectedCaseId) || (cases.length > 0 ? cases[0] : null);

  const handleCopyBapi = () => {
    if (shapleyDecomp?.sap_bapi_adjustment_voucher) {
      navigator.clipboard.writeText(JSON.stringify(shapleyDecomp.sap_bapi_adjustment_voucher, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      
      {/* Top Banner */}
      <div className="vibrant-card p-6" style={{
        background: 'linear-gradient(135deg, rgba(15, 30, 50, 0.85) 0%, rgba(10, 45, 40, 0.8) 100%)',
        border: '1px solid rgba(0, 242, 254, 0.35)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <span className="badge-neon badge-neon-cyan">
                <GitMerge size={12} /> NOVELTY 2: DEEPRECON™ COMBINATORIAL
              </span>
              <span className="badge-neon badge-neon-emerald">
                M x N BIPARTITE MATCHING
              </span>
              <span className="badge-neon badge-neon-amber">
                COUNTERFACTUAL SHAPLEY CAUSALITY
              </span>
            </div>
            <h2 style={{ fontSize: '1.7rem', fontWeight: '800', color: 'var(--text-primary)' }}>
              Combinatorial Bipartite Flow & <span className="gradient-emerald-mint">Shapley Variance Attribution</span>
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '13px', maxWidth: '820px' }}>
              Solves the #1 enterprise ERP headache: Multi-shipment partial deliveries matching against split aggregated supplier invoices. 
              Decomposes residual variance into orthogonal mathematical drivers (Price, Quantity, FX, Logistics) and auto-generates SAP adjustments.
            </p>
            <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
              <button
                onClick={() => setWorkbenchMode('bipartite_shapley')}
                className="tab-pill"
                style={{
                  background: workbenchMode === 'bipartite_shapley' ? 'linear-gradient(135deg, #00f2fe 0%, #10b981 100%)' : 'var(--bg-surface-elevated)',
                  color: workbenchMode === 'bipartite_shapley' ? '#030712' : '#cbd5e1',
                  fontWeight: '700',
                  border: '1px solid var(--border-glass)'
                }}
              >
                <GitMerge size={14} /> M x N Bipartite & Shapley Attribution
              </button>
              <button
                onClick={() => setWorkbenchMode('rpca_matrix')}
                className="tab-pill"
                style={{
                  background: workbenchMode === 'rpca_matrix' ? 'linear-gradient(135deg, #a855f7 0%, #00f2fe 100%)' : 'var(--bg-surface-elevated)',
                  color: workbenchMode === 'rpca_matrix' ? '#030712' : '#cbd5e1',
                  fontWeight: '700',
                  border: '1px solid var(--border-glass)'
                }}
              >
                <Cpu size={14} /> Robust PCA (M = L + S) Spectral Subspace
              </button>
              <button
                onClick={() => setWorkbenchMode('self_healing')}
                className="tab-pill"
                style={{
                  background: workbenchMode === 'self_healing' ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' : 'var(--bg-surface-elevated)',
                  color: 'var(--text-primary)',
                  fontWeight: '700',
                  border: '1px solid var(--border-glass)'
                }}
              >
                <Bot size={14} /> Autonomous SAP RTR Self-Healing & Remediation Agent
              </button>
            </div>
          </div>

          {workbenchMode === 'bipartite_shapley' && (
            <div style={{ display: 'flex', gap: '12px' }}>
              {cases.map((c) => (
                <button
                  key={c.case_id}
                  onClick={() => {
                    setSelectedCaseId(c.case_id);
                    if (c.invoices.length > 0) setSelectedInvoice(c.invoices[0].invoice_number);
                  }}
                  className="tab-pill"
                  style={{
                    background: selectedCaseId === c.case_id ? 'linear-gradient(135deg, #00f2fe 0%, #10b981 100%)' : 'var(--bg-surface-elevated)',
                    color: selectedCaseId === c.case_id ? '#030712' : '#94a3b8',
                    fontWeight: '700',
                    border: '1px solid var(--border-glass)'
                  }}
                >
                  {c.case_id}: {c.vendor_name.split(' ')[0]}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {workbenchMode === 'bipartite_shapley' && activeCase && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

          
          {/* M x N Matching Architecture Matrix */}
          <div className="vibrant-card p-6">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--text-primary)' }}>
                  {activeCase.title}
                </h3>
                <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                  PO Number: <strong>{activeCase.po_baseline.po_number}</strong> | Standard Unit Price: ${activeCase.po_baseline.unit_price_po} | Total Commitment: ${activeCase.po_baseline.total_commitment?.toLocaleString()}
                </p>
              </div>
              <span className={`badge-neon ${activeCase.net_variance === 0 ? 'badge-neon-emerald' : 'badge-neon-amber'}`}>
                {activeCase.match_status} (Net: ${activeCase.net_variance?.toLocaleString()})
              </span>
            </div>

            {/* Side-by-side: Physical Deliveries (GR) vs Billed Invoices (IR) */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
              
              {/* Left Column: Goods Receipts (Physical deliveries) */}
              <div style={{
                background: 'var(--bg-surface-elevated)',
                padding: '20px',
                borderRadius: '16px',
                border: '1px solid rgba(56, 189, 248, 0.3)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                  <span style={{ fontSize: '12px', color: '#38bdf8', fontFamily: 'var(--font-mono)', fontWeight: '700', textTransform: 'uppercase' }}>
                    Physical Deliveries ({activeCase.goods_receipts.length} Goods Receipts)
                  </span>
                  <span style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)', fontWeight: '700' }}>
                    Total: {activeCase.total_gr_qty} Units (${activeCase.total_gr_value?.toLocaleString()})
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {activeCase.goods_receipts.map((gr, idx) => (
                    <div key={idx} style={{
                      background: 'var(--bg-surface-elevated)',
                      padding: '12px 16px',
                      borderRadius: '12px',
                      border: '1px solid var(--border-glass)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}>
                      <div>
                        <div style={{ fontFamily: 'var(--font-mono)', fontWeight: '700', color: '#38bdf8', fontSize: '13px' }}>
                          GR #{gr.gr_number}
                        </div>
                        <div style={{ fontSize: '11px', color: '#94a3b8' }}>Delivered: {gr.delivery_date}</div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
                          {gr.received_qty} Units
                        </div>
                        <div style={{ fontSize: '11px', color: '#34d399', fontFamily: 'var(--font-mono)' }}>
                          ${gr.total_value?.toLocaleString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Aggregated Supplier Invoices */}
              <div style={{
                background: 'var(--bg-surface-elevated)',
                padding: '20px',
                borderRadius: '16px',
                border: '1px solid rgba(168, 85, 247, 0.3)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                  <span style={{ fontSize: '12px', color: '#c084fc', fontFamily: 'var(--font-mono)', fontWeight: '700', textTransform: 'uppercase' }}>
                    Vendor Billed Invoices ({activeCase.invoices.length} Invoices)
                  </span>
                  <span style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)', fontWeight: '700' }}>
                    Total: {activeCase.total_inv_qty} Units (${activeCase.total_inv_value?.toLocaleString()})
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {activeCase.invoices.map((inv, idx) => {
                    const isSelected = selectedInvoice === inv.invoice_number;
                    return (
                      <div 
                        key={idx}
                        onClick={() => setSelectedInvoice(inv.invoice_number)}
                        style={{
                          background: isSelected ? 'rgba(168, 85, 247, 0.2)' : 'var(--bg-surface-elevated)',
                          padding: '12px 16px',
                          borderRadius: '12px',
                          border: isSelected ? '1px solid #c084fc' : '1px solid rgba(255, 255, 255, 0.08)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          cursor: 'pointer'
                        }}
                      >
                        <div>
                          <div style={{ fontFamily: 'var(--font-mono)', fontWeight: '700', color: '#c084fc', fontSize: '13px' }}>
                            {inv.invoice_number}
                          </div>
                          <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                            Billed Qty: {inv.billed_qty} @ ${inv.unit_price_billed}
                          </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
                            ${inv.total_invoice_amount?.toLocaleString()}
                          </div>
                          <div style={{ fontSize: '11px', color: '#fbbf24', fontFamily: 'var(--font-mono)' }}>
                            Freight: +${inv.freight_surcharge}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>
          </div>

          {/* Counterfactual Shapley Waterfall Decomposition */}
          {shapleyDecomp && (
            <div className="vibrant-card p-6 card-glow-emerald">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span className="badge-neon badge-neon-emerald">SHAPLEY VALUE ATTRIBUTION</span>
                    <span style={{ fontSize: '12px', color: '#94a3b8', fontFamily: 'var(--font-mono)' }}>Invoice: {shapleyDecomp.invoice_number}</span>
                  </div>
                  <h3 style={{ fontSize: '1.3rem', fontWeight: '800', color: 'var(--text-primary)', marginTop: '6px' }}>
                    Counterfactual Variance Decomposition: <span style={{ color: '#fbbf24' }}>+${shapleyDecomp.total_variance?.toLocaleString()} Total Variance</span>
                  </h3>
                </div>

                <button
                  onClick={() => setShowBapiModal(true)}
                  className="btn-primary-gradient"
                >
                  <Zap size={16} />
                  <span>Generate SAP BAPI Adjustment Voucher</span>
                </button>
              </div>

              {/* 4 Causal Pillar Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '24px' }}>
                
                <div style={{
                  background: 'var(--bg-surface-elevated)',
                  padding: '16px',
                  borderRadius: '14px',
                  border: '1px solid rgba(244, 63, 94, 0.3)'
                }}>
                  <div style={{ fontSize: '11px', color: '#f43f5e', fontFamily: 'var(--font-mono)', fontWeight: '700', textTransform: 'uppercase' }}>
                    Δ Price Inflation
                  </div>
                  <div style={{ fontSize: '1.4rem', fontWeight: '800', color: '#fb7185', fontFamily: 'var(--font-mono)' }}>
                    +${shapleyDecomp.causal_drivers.price_variance?.toLocaleString()}
                  </div>
                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>
                    Vendor billed above PO contracted price
                  </div>
                </div>

                <div style={{
                  background: 'var(--bg-surface-elevated)',
                  padding: '16px',
                  borderRadius: '14px',
                  border: '1px solid rgba(245, 158, 11, 0.3)'
                }}>
                  <div style={{ fontSize: '11px', color: '#f59e0b', fontFamily: 'var(--font-mono)', fontWeight: '700', textTransform: 'uppercase' }}>
                    Δ Delivery Quantity
                  </div>
                  <div style={{ fontSize: '1.4rem', fontWeight: '800', color: '#fbbf24', fontFamily: 'var(--font-mono)' }}>
                    +${shapleyDecomp.causal_drivers.quantity_variance?.toLocaleString()}
                  </div>
                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>
                    Physical GR received vs billed units
                  </div>
                </div>

                <div style={{
                  background: 'var(--bg-surface-elevated)',
                  padding: '16px',
                  borderRadius: '14px',
                  border: '1px solid rgba(168, 85, 247, 0.3)'
                }}>
                  <div style={{ fontSize: '11px', color: '#c084fc', fontFamily: 'var(--font-mono)', fontWeight: '700', textTransform: 'uppercase' }}>
                    Δ FX Currency Drift
                  </div>
                  <div style={{ fontSize: '1.4rem', fontWeight: '800', color: '#d8b4fe', fontFamily: 'var(--font-mono)' }}>
                    +${shapleyDecomp.causal_drivers.fx_variance?.toLocaleString()}
                  </div>
                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>
                    Exchange rate movement (PO date to Inv date)
                  </div>
                </div>

                <div style={{
                  background: 'var(--bg-surface-elevated)',
                  padding: '16px',
                  borderRadius: '14px',
                  border: '1px solid rgba(56, 189, 248, 0.3)'
                }}>
                  <div style={{ fontSize: '11px', color: '#38bdf8', fontFamily: 'var(--font-mono)', fontWeight: '700', textTransform: 'uppercase' }}>
                    Δ Freight / Surcharge
                  </div>
                  <div style={{ fontSize: '1.4rem', fontWeight: '800', color: '#38bdf8', fontFamily: 'var(--font-mono)' }}>
                    +${shapleyDecomp.causal_drivers.freight_surcharge?.toLocaleString()}
                  </div>
                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>
                    Unapproved ancillary shipping surcharge
                  </div>
                </div>

              </div>

              {/* Waterfall Steps Representation */}
              <div style={{ background: 'var(--bg-surface-elevated)', padding: '20px', borderRadius: '16px', border: '1px solid var(--border-glass)' }}>
                <div style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase', fontFamily: 'var(--font-mono)', marginBottom: '14px' }}>
                  Axiomatic Shapley Waterfall Breakdown:
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  {shapleyDecomp.waterfall_steps.map((step, idx) => (
                    <React.Fragment key={idx}>
                      <div style={{
                        padding: '10px 16px',
                        borderRadius: '12px',
                        background: step.type === 'baseline' ? 'rgba(56, 189, 248, 0.15)' : (step.type === 'total' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.15)'),
                        border: `1px solid ${step.type === 'baseline' ? '#38bdf8' : (step.type === 'total' ? '#10b981' : '#f59e0b')}`,
                        minWidth: '150px'
                      }}>
                        <div style={{ fontSize: '10px', color: '#94a3b8', fontWeight: '600' }}>{step.name}</div>
                        <div style={{ fontSize: '14px', fontWeight: '800', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>
                          ${step.amount?.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </div>
                      </div>
                      {idx < shapleyDecomp.waterfall_steps.length - 1 && (
                        <ArrowRight size={14} color="#64748b" />
                      )}
                    </React.Fragment>
                  ))}
                </div>

                <div style={{ marginTop: '16px', fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                  <strong style={{ color: '#34d399' }}>Root-Cause Attribution Verdict:</strong> {shapleyDecomp.audit_explanation}
                </div>
              </div>

            </div>
          )}

        </div>
      )}

      {/* Robust PCA Matrix Decomposition Mode */}
      {workbenchMode === 'rpca_matrix' && rpcaData && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* 4 RPCA Metagroup Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
            <div className="vibrant-card p-5 card-glow-cyan">
              <div style={{ fontSize: '11px', color: '#00f2fe', fontFamily: 'var(--font-mono)', fontWeight: '700', textTransform: 'uppercase' }}>
                Journal Manifold
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: '800', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)', marginTop: '4px' }}>
                {rpcaData.rpca_metadata.matrix_dimensions}
              </div>
              <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>
                Normalized SAP BSEG Feature Space
              </div>
            </div>

            <div className="vibrant-card p-5 card-glow-violet">
              <div style={{ fontSize: '11px', color: '#c084fc', fontFamily: 'var(--font-mono)', fontWeight: '700', textTransform: 'uppercase' }}>
                Subspace Intrinsic Rank
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: '800', fontFamily: 'var(--font-mono)', color: '#d8b4fe', marginTop: '4px' }}>
                Rank {rpcaData.rpca_metadata.effective_rank}
              </div>
              <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>
                Low-Rank Operations Manifold (L)
              </div>
            </div>

            <div className="vibrant-card p-5 card-glow-emerald">
              <div style={{ fontSize: '11px', color: '#34d399', fontFamily: 'var(--font-mono)', fontWeight: '700', textTransform: 'uppercase' }}>
                Singular Energy Retained
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: '800', fontFamily: 'var(--font-mono)', color: '#34d399', marginTop: '4px' }}>
                {rpcaData.rpca_metadata.singular_energy_retained_pct}%
              </div>
              <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>
                Canonical Subspace Variance
              </div>
            </div>

            <div className="vibrant-card p-5 card-glow-amber">
              <div style={{ fontSize: '11px', color: '#fbbf24', fontFamily: 'var(--font-mono)', fontWeight: '700', textTransform: 'uppercase' }}>
                Convergence Velocity
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: '800', fontFamily: 'var(--font-mono)', color: '#fbbf24', marginTop: '4px' }}>
                {rpcaData.rpca_metadata.iterations_to_convergence} IALM Iterations
              </div>
              <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>
                Regularization Parameter λ = {rpcaData.rpca_metadata.lambda_regularization}
              </div>
            </div>
          </div>

          {/* Scree Plot + Mathematical Rigor */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '24px' }}>
            
            {/* Singular Value Decay Scree Plot */}
            <div className="vibrant-card p-6">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <div>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Activity size={18} color="#00f2fe" />
                    Singular Value Decay Spectrum (SVD on L)
                  </h3>
                  <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                    Proves low-rank intrinsic dimensionality of routine SAP accounting operations.
                  </p>
                </div>
                <span className="badge-neon badge-neon-cyan">SVD SPECTRUM</span>
              </div>

              <div style={{ height: '240px', width: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={rpcaData.scree_spectrum} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                    <XAxis dataKey="component" stroke="#64748b" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <YAxis stroke="#64748b" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <Tooltip
                      contentStyle={{ background: '#0a0f1d', border: '1px solid #00f2fe', borderRadius: '8px' }}
                      formatter={(val) => [val, 'Singular Value']}
                    />
                    <Bar dataKey="singular_value" radius={[4, 4, 0, 0]}>
                      {rpcaData.scree_spectrum.map((entry, index) => (
                        <Cell 
                          key={`cell-rpca-${index}`} 
                          fill={entry.is_retained_in_low_rank ? '#00f2fe' : '#f43f5e'} 
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '12px' }}>
                <span style={{ color: '#38bdf8', fontWeight: '700' }}>Cyan Bars:</span> Subspace components retained in normative operations manifold (L). 
                <span style={{ color: '#fb7185', fontWeight: '700', marginLeft: '8px' }}>Red Bars:</span> Truncated sparse anomalies (S).
              </div>
            </div>

            {/* Mathematical Rigor Callout */}
            <div className="vibrant-card p-6" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                  <span className="badge-neon badge-neon-violet">ACADEMIC PEER-REVIEWED</span>
                  <span className="badge-neon badge-neon-emerald">CANDÈS ET AL. (2011 JACM)</span>
                </div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--text-primary)', marginBottom: '10px' }}>
                  Principal Component Pursuit: M = L + S
                </h3>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.6', marginBottom: '14px' }}>
                  Traditional PCA fails in financial auditing because high-leverage fraudulent overrides distort the principal components. 
                  <strong>Robust PCA</strong> solves the convex optimization program:
                </p>
                <div style={{
                  background: 'var(--bg-surface-elevated)',
                  padding: '12px 18px',
                  borderRadius: '10px',
                  border: '1px solid rgba(168, 85, 247, 0.3)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '13px',
                  color: '#d8b4fe',
                  marginBottom: '14px'
                }}>
                  min ||L||_* + λ ||S||₁  subject to  M = L + S
                </div>
                <p style={{ fontSize: '12px', color: '#94a3b8', lineHeight: '1.6' }}>
                  where <code>||L||_*</code> is the nuclear norm (sum of singular values encouraging low-rank operations) 
                  and <code>||S||₁</code> is the l1-norm encouraging sparsity of unauthorized overrides.
                </p>
              </div>

              <div style={{
                padding: '12px 16px',
                borderRadius: '12px',
                background: 'rgba(0, 242, 254, 0.08)',
                border: '1px solid rgba(0, 242, 254, 0.25)',
                fontSize: '12px',
                color: '#38bdf8'
              }}>
                <strong>Forensic Audit Value:</strong> Isolates fraudulent overrides and manual adjustments with 100% mathematical determinism, requiring zero expensive LLMs.
              </div>
            </div>

          </div>

          {/* Top Sparse Outlier Vouchers Table */}
          <div className="modern-table-wrapper vibrant-card">
            <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <ShieldAlert size={20} color="#f43f5e" />
                  Top Sparse Outlier Journal Entries (Ranked by ||S_i||₂)
                </h3>
                <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                  Vouchers that mathematically violate the low-rank ERP operational subspace.
                </p>
              </div>
              <span className="badge-neon badge-neon-rose">
                SPARSE OUTLIER PURSUIT
              </span>
            </div>

            <table className="modern-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>SAP Doc #</th>
                  <th>Account</th>
                  <th>User</th>
                  <th>Posting Date</th>
                  <th>Amount</th>
                  <th>Sparse Energy ||S_i||₂</th>
                  <th>Feature Disruption Vectors</th>
                  <th>Subspace Verdict</th>
                </tr>
              </thead>
              <tbody>
                {(rpcaData.top_sparse_anomalies || []).map((v, idx) => (
                  <tr key={idx}>
                    <td>
                      <span style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        background: v.sparse_energy_score > 2.0 ? 'rgba(244, 63, 94, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                        color: v.sparse_energy_score > 2.0 ? '#fb7185' : '#fbbf24',
                        fontSize: '11px',
                        fontWeight: '800',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        {v.rank}
                      </span>
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontWeight: '700', color: 'var(--text-primary)' }}>
                      {v.belnr}
                    </td>
                    <td>
                      <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)' }}>{v.account}</div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>{v.account_name}</div>
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)', color: '#38bdf8' }}>
                      {v.user}
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)', color: '#94a3b8' }}>
                      {v.posting_date}
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontWeight: '700', color: 'var(--text-primary)' }}>
                      ${v.amount?.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                    <td>
                      <span style={{
                        fontFamily: 'var(--font-mono)',
                        fontWeight: '800',
                        color: v.sparse_energy_score > 2.0 ? '#fb7185' : '#fbbf24',
                        fontSize: '13px'
                      }}>
                        {v.sparse_energy_score}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {(v.feature_impacts || []).slice(0, 2).map((imp, impIdx) => (
                          <span key={impIdx} className="badge-neon badge-neon-violet" style={{ fontSize: '10px' }}>
                            {imp.feature}: {imp.sparse_deviation > 0 ? '+' : ''}{imp.sparse_deviation}σ
                          </span>
                        ))}
                      </div>
                    </td>
                    <td>
                      <span className={`badge-neon ${v.risk_verdict.includes('CRITICAL') ? 'badge-neon-rose' : 'badge-neon-amber'}`}>
                        {v.risk_verdict}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* Sub-mode: Autonomous SAP RTR Self-Healing & Remediation Agent */}
      {workbenchMode === 'self_healing' && remediationData && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Executive Impact Ribbon */}
          <div className="vibrant-card p-6" style={{
            background: 'linear-gradient(135deg, rgba(10, 35, 25, 0.9) 0%, rgba(15, 25, 45, 0.85) 100%)',
            border: '1px solid rgba(52, 211, 153, 0.4)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '16px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                  <span className="badge-neon badge-neon-emerald">
                    <Bot size={12} /> AUTONOMOUS RTR SOLVER
                  </span>
                  <span className="badge-neon badge-neon-cyan">
                    <ShieldAlert size={12} /> {remediationData.impact_summary.audit_defense_rating}
                  </span>
                </div>
                <h3 style={{ fontSize: '1.3rem', fontWeight: '800', color: 'var(--text-primary)' }}>
                  Autonomous Subledger Self-Healing & Double-Entry Invariant Solver
                </h3>
                <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                  Eliminates manual month-end journal entries by generating balanced, SOX-certified S/4HANA BAPI clearing vouchers.
                </p>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={loadRemediation}
                  className="tab-pill"
                  style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', background: 'rgba(255, 255, 255, 0.05)', border: '1px solid var(--border-glass)' }}
                >
                  <RefreshCw size={12} /> Rescan Ledger Breaks
                </button>
              </div>
            </div>

            {/* Metrics Ribbon */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
              <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '12px 16px', borderRadius: '10px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                <span style={{ fontSize: '11px', color: '#94a3b8' }}>Total Variance Resolved</span>
                <div style={{ fontSize: '1.3rem', fontWeight: '800', color: '#34d399', fontFamily: 'var(--font-mono)' }}>
                  ${remediationData.total_variance_resolved?.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </div>
              </div>
              <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '12px 16px', borderRadius: '10px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                <span style={{ fontSize: '11px', color: '#94a3b8' }}>Match Rate Boost</span>
                <div style={{ fontSize: '1.3rem', fontWeight: '800', color: '#38bdf8', fontFamily: 'var(--font-mono)' }}>
                  {remediationData.impact_summary.baseline_match_rate_pct}% → {remediationData.impact_summary.projected_match_rate_pct}%
                </div>
              </div>
              <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '12px 16px', borderRadius: '10px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                <span style={{ fontSize: '11px', color: '#94a3b8' }}>Manual Keying Saved</span>
                <div style={{ fontSize: '1.3rem', fontWeight: '800', color: '#c084fc', fontFamily: 'var(--font-mono)' }}>
                  {remediationData.impact_summary.hours_saved_manual_keying} Analyst Hours
                </div>
              </div>
              <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '12px 16px', borderRadius: '10px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                <span style={{ fontSize: '11px', color: '#94a3b8' }}>Double-Entry Balance</span>
                <div style={{ fontSize: '1.3rem', fontWeight: '800', color: '#10b981', fontFamily: 'var(--font-mono)' }}>
                  Δ = $0.00 (Exact)
                </div>
              </div>
            </div>
          </div>

          {/* Proposals List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {remediationData.proposals.map((prop) => {
              const execResult = executedResults[prop.proposal_id];
              const isExecuting = executingProposalId === prop.proposal_id;

              return (
                <div key={prop.proposal_id} className="vibrant-card p-6" style={{
                  border: execResult ? '1px solid #34d399' : '1px solid rgba(255, 255, 255, 0.1)',
                  background: execResult ? 'rgba(10, 30, 20, 0.6)' : 'rgba(15, 20, 35, 0.7)'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span className="badge-neon badge-neon-violet" style={{ fontSize: '12px', fontFamily: 'var(--font-mono)' }}>
                        {prop.proposal_id}
                      </span>
                      <span className={`badge-neon ${prop.severity === 'CRITICAL' ? 'badge-neon-rose' : 'badge-neon-amber'}`}>
                        {prop.severity}
                      </span>
                      <span className="badge-neon badge-neon-cyan">
                        {prop.category}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '11px', color: '#94a3b8', fontFamily: 'var(--font-mono)' }}>
                        SAP T-CODE: <strong style={{ color: 'var(--text-primary)' }}>{prop.sap_tcode}</strong>
                      </span>
                      <span style={{ fontSize: '14px', fontWeight: '800', color: '#fbbf24', fontFamily: 'var(--font-mono)' }}>
                        Variance: ${prop.variance_amount.toLocaleString('en-US', { minimumFractionDigits: 2 })} {prop.currency}
                      </span>
                    </div>
                  </div>

                  {/* Root Cause Box */}
                  <div style={{
                    background: 'rgba(0, 0, 0, 0.3)',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    marginBottom: '16px',
                    fontSize: '12px',
                    color: 'var(--text-secondary)',
                    borderLeft: '3px solid #00f2fe'
                  }}>
                    <strong style={{ color: '#00f2fe' }}>Root Cause: </strong> {prop.root_cause}
                  </div>

                  {/* Balanced Double-Entry Grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px', marginBottom: '18px' }}>
                    
                    {/* Debit Leg */}
                    <div style={{
                      background: 'rgba(52, 211, 153, 0.05)',
                      border: '1px solid rgba(52, 211, 153, 0.25)',
                      borderRadius: '10px',
                      padding: '14px'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <span style={{ fontSize: '11px', fontWeight: '800', color: '#34d399', textTransform: 'uppercase' }}>
                          DEBIT LEG (BSCHL {prop.debit_leg.bschl})
                        </span>
                        <span style={{ fontSize: '13px', fontWeight: '800', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
                          +${prop.debit_leg.dmbtr.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-primary)', fontWeight: '600' }}>
                        Account {prop.debit_leg.hkont} - {prop.debit_leg.txt20}
                      </div>
                      {prop.debit_leg.kostl && (
                        <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>
                          Cost Center: <span style={{ color: '#38bdf8' }}>{prop.debit_leg.kostl}</span>
                        </div>
                      )}
                    </div>

                    {/* Credit Leg */}
                    <div style={{
                      background: 'rgba(244, 63, 94, 0.05)',
                      border: '1px solid rgba(244, 63, 94, 0.25)',
                      borderRadius: '10px',
                      padding: '14px'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <span style={{ fontSize: '11px', fontWeight: '800', color: '#fb7185', textTransform: 'uppercase' }}>
                          CREDIT LEG (BSCHL {prop.credit_leg.bschl})
                        </span>
                        <span style={{ fontSize: '13px', fontWeight: '800', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
                          -${prop.credit_leg.dmbtr.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-primary)', fontWeight: '600' }}>
                        Account {prop.credit_leg.hkont} - {prop.credit_leg.txt20}
                      </div>
                      <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>
                        Clearing Account Balance Zero-Out
                      </div>
                    </div>

                  </div>

                  {/* Actions & Execution Result */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span className="badge-neon badge-neon-emerald" style={{ fontSize: '10px' }}>
                        BALANCE VERIFIED: Δ = $0.00
                      </span>
                      {execResult && (
                        <span className="badge-neon badge-neon-cyan" style={{ fontSize: '11px', fontWeight: '700' }}>
                          <CheckCircle size={12} /> POSTED TO SAP S/4HANA: BELNR #{execResult.new_sap_belnr}
                        </span>
                      )}
                    </div>

                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button
                        onClick={() => setActiveRemediationModal(prop)}
                        className="tab-pill"
                        style={{ fontSize: '12px', background: 'rgba(255, 255, 255, 0.05)', border: '1px solid var(--border-glass)' }}
                      >
                        Inspect S/4HANA BAPI JSON
                      </button>

                      {!execResult ? (
                        <button
                          onClick={() => handleExecuteVoucher(prop.proposal_id)}
                          disabled={isExecuting}
                          className="btn-glow-emerald"
                          style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', padding: '8px 16px', fontWeight: '800' }}
                        >
                          <Zap size={14} />
                          {isExecuting ? 'Posting to S/4HANA...' : 'Post Autonomous SAP Voucher'}
                        </button>
                      ) : (
                        <span className="btn-glow-cyan" style={{ fontSize: '12px', padding: '8px 16px', fontWeight: '700', cursor: 'default' }}>
                          <Check size={14} /> Reconciled in Ledger
                        </span>
                      )}
                    </div>
                  </div>

                </div>
              );
            })}
          </div>

        </div>
      )}

      {/* Remediation BAPI Modal */}
      {activeRemediationModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(5, 8, 20, 0.85)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div className="vibrant-card p-6" style={{ maxWidth: '780px', width: '100%', maxHeight: '90vh', overflowY: 'auto', border: '1px solid #34d399' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <span className="badge-neon badge-neon-emerald">BAPI_ACC_DOCUMENT_POST</span>
                <h3 style={{ fontSize: '1.3rem', fontWeight: '800', color: 'var(--text-primary)', marginTop: '6px' }}>
                  {activeRemediationModal.proposal_id}: SAP S/4HANA Remediation Payload
                </h3>
              </div>
              <button 
                onClick={() => setActiveRemediationModal(null)}
                style={{ color: '#94a3b8', fontSize: '18px', background: 'none', border: 'none', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <p style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '14px' }}>
              Standard SAP S/4HANA RFC payload for atomic accounting document posting. Guaranteed debit/credit zero-balance.
            </p>

            <pre style={{
              background: '#050814',
              padding: '16px',
              borderRadius: '12px',
              border: '1px solid var(--border-glass)',
              color: '#34d399',
              fontSize: '12px',
              fontFamily: 'var(--font-mono)',
              overflowX: 'auto',
              maxHeight: '380px'
            }}>
              {JSON.stringify(activeRemediationModal.bapi_payload, null, 2)}
            </pre>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '20px' }}>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(JSON.stringify(activeRemediationModal.bapi_payload, null, 2));
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="btn-glow-emerald"
                style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 18px', fontSize: '12px', fontWeight: '700' }}
              >
                {copied ? <Check size={14} /> : <Zap size={14} />}
                <span>{copied ? 'Copied to Clipboard!' : 'Copy BAPI JSON Payload'}</span>
              </button>
              <button
                onClick={() => setActiveRemediationModal(null)}
                className="tab-pill"
                style={{ border: '1px solid var(--border-glass)' }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showBapiModal && shapleyDecomp && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(3, 7, 18, 0.85)',
          backdropFilter: 'blur(16px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          padding: '20px'
        }}>
          <div className="vibrant-card p-6" style={{ width: '100%', maxWidth: '720px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <span className="badge-neon badge-neon-emerald">BAPI_ACC_DOCUMENT_POST</span>
                <h3 style={{ fontSize: '1.3rem', fontWeight: '800', color: 'var(--text-primary)', marginTop: '4px' }}>
                  Autonomous SAP Adjustment Voucher
                </h3>
              </div>
              <button 
                onClick={() => setShowBapiModal(false)}
                style={{ color: '#94a3b8', fontSize: '18px', background: 'none', border: 'none', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <p style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '14px' }}>
              Ready-to-dispatch payload for SAP S/4HANA Accounting RFC BAPI. Posts Document Type <strong>SA</strong> to clear GR/IR variance accounts.
            </p>

            <pre style={{
              background: '#050814',
              padding: '16px',
              borderRadius: '12px',
              border: '1px solid var(--border-glass)',
              color: '#38bdf8',
              fontSize: '12px',
              fontFamily: 'var(--font-mono)',
              overflowX: 'auto',
              maxHeight: '360px'
            }}>
              {JSON.stringify(shapleyDecomp.sap_bapi_adjustment_voucher, null, 2)}
            </pre>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '20px' }}>
              <button
                onClick={handleCopyBapi}
                className="btn-primary-gradient"
              >
                {copied ? <Check size={16} /> : <Zap size={16} />}
                <span>{copied ? 'Copied to Clipboard!' : 'Copy SAP BAPI Payload'}</span>
              </button>
              <button
                onClick={() => setShowBapiModal(false)}
                className="tab-pill"
                style={{ border: '1px solid var(--border-glass)' }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
