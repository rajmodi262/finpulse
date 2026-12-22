import React, { useState, useEffect } from 'react';
import { 
  Cpu, 
  RotateCw, 
  AlertTriangle, 
  ShieldAlert, 
  Layers, 
  ArrowRight, 
  ExternalLink,
  Zap,
  Activity,
  User,
  Fingerprint,
  Share2,
  Network,
  Wallet,
  ArrowDownRight,
  Check,
  TrendingUp,
  GitCommit
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { fetchSpectralCollusion, fetchIntercompanyNetting, fetchCausalFluxNetwork } from '../services/api';
import FinGraph3DView from './FinGraph3DView';

export default function FinGraphTopology({ graphData, userEntropy, onSelectDocument }) {
  const [graphMode, setGraphMode] = useState('wash_spectral'); // 'wash_spectral' | 'intercompany_netting' | 'causal_flux'
  const [selectedCycle, setSelectedCycle] = useState(null);
  const [spectralData, setSpectralData] = useState(null);
  const [nettingData, setNettingData] = useState(null);
  const [causalFluxData, setCausalFluxData] = useState(null);
  const [showNettingModal, setShowNettingModal] = useState(false);
  const [nettingCopied, setNettingCopied] = useState(false);

  useEffect(() => {
    loadSpectral();
    loadNetting();
    loadCausalFlux();
  }, []);

  const loadSpectral = async () => {
    try {
      const res = await fetchSpectralCollusion();
      setSpectralData(res);
    } catch (err) {
      console.error("Failed to load spectral collusion:", err);
    }
  };

  const loadCausalFlux = async () => {
    try {
      const res = await fetchCausalFluxNetwork();
      setCausalFluxData(res);
    } catch (err) {
      console.error("Failed to load causal flux:", err);
    }
  };

  const loadNetting = async () => {
    try {
      const res = await fetchIntercompanyNetting();
      setNettingData(res);
    } catch (err) {
      console.error("Failed to load netting data:", err);
    }
  };

  const handleCopyNettingVoucher = () => {
    if (nettingData?.sap_intercompany_clearing_voucher) {
      navigator.clipboard.writeText(JSON.stringify(nettingData.sap_intercompany_clearing_voucher, null, 2));
      setNettingCopied(true);
      setTimeout(() => setNettingCopied(false), 2000);
    }
  };

  if (!graphData) return null;

  const cycles = graphData.circular_cycles || [];
  const activeCycle = selectedCycle || (cycles.length > 0 ? cycles[0] : null);



  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      
      {/* Top Banner */}
      <div className="vibrant-card p-6" style={{
        background: 'var(--bg-surface)',
        border: '1px solid var(--border-glass)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <span className="badge-neon badge-neon-violet">
                <Cpu size={12} /> NOVELTY 1: FINGRAPH™ TOPOLOGY
              </span>
              <span className="badge-neon badge-neon-rose">
                <RotateCw size={12} /> TARJAN / JOHNSON CYCLE DETECTION
              </span>
              <span className="badge-neon badge-neon-cyan">
                SHANNON BEHAVIORAL ENTROPY
              </span>
            </div>
            <h2 style={{ fontSize: '1.7rem', fontWeight: '800', color: 'var(--text-primary)' }}>
              Financial Flow Multigraph & <span className="gradient-violet-pink">Circular Wash-Trade Engine</span>
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '13px', maxWidth: '820px' }}>
              Literature Survey Grounding: Models S/4HANA double-entry segments as a directed multigraph G=(V, E, W). 
              Detects multi-hop circular wash trades designed to bypass single-document controls, and computes Shannon Posting Entropy for Segregation of Duties (SoD) risk.
            </p>
            
            <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
              <button
                onClick={() => setGraphMode('wash_spectral')}
                className="tab-pill"
                style={{
                  background: graphMode === 'wash_spectral' ? 'linear-gradient(135deg, #a855f7 0%, #f43f5e 100%)' : 'var(--bg-surface-elevated)',
                  color: graphMode === 'wash_spectral' ? '#ffffff' : '#cbd5e1',
                  fontWeight: '700',
                  border: '1px solid var(--border-glass)'
                }}
              >
                <RotateCw size={14} /> Wash-Trade Cycles & Spectral Laplacian
              </button>
              <button
                onClick={() => setGraphMode('intercompany_netting')}
                className="tab-pill"
                style={{
                  background: graphMode === 'intercompany_netting' ? 'linear-gradient(135deg, #10b981 0%, #00f2fe 100%)' : 'var(--bg-surface-elevated)',
                  color: graphMode === 'intercompany_netting' ? '#030712' : '#cbd5e1',
                  fontWeight: '700',
                  border: '1px solid var(--border-glass)'
                }}
              >
                <Wallet size={14} /> Multilateral Intercompany Netting Flow (Avis 1983)
              </button>
              <button
                onClick={() => setGraphMode('causal_flux')}
                className="tab-pill"
                style={{
                  background: graphMode === 'causal_flux' ? 'linear-gradient(135deg, #38bdf8 0%, #6366f1 100%)' : 'var(--bg-surface-elevated)',
                  color: 'var(--text-primary)',
                  fontWeight: '700',
                  border: '1px solid var(--border-glass)'
                }}
              >
                <Network size={14} /> Granger Causal Network & GL Flux Propagation
              </button>
              <button
                onClick={() => setGraphMode('three_3d_graph')}
                className="tab-pill"
                style={{
                  background: graphMode === 'three_3d_graph' ? 'linear-gradient(135deg, #f43f5e 0%, #ec4899 100%)' : 'var(--bg-surface-elevated)',
                  color: 'var(--text-primary)',
                  fontWeight: '700',
                  border: '1px solid var(--border-glass)'
                }}
              >
                <RotateCw size={14} /> Three.js 3D Force Graph & Wash Orbit
              </button>
            </div>
          </div>


          <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
            <div style={{
              background: 'var(--bg-surface-elevated)',
              padding: '12px 20px',
              borderRadius: '14px',
              border: '1px solid rgba(168, 85, 247, 0.4)',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', color: '#c084fc', textTransform: 'uppercase', fontWeight: '700' }}>
                Graph Vertices
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: '800', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>
                {graphData.graph_summary.total_nodes} Accounts
              </div>
            </div>

            <div style={{
              background: 'var(--bg-surface-elevated)',
              padding: '12px 20px',
              borderRadius: '14px',
              border: '1px solid rgba(244, 63, 94, 0.4)',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', color: '#f43f5e', textTransform: 'uppercase', fontWeight: '700' }}>
                Circular Loops
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: '800', fontFamily: 'var(--font-mono)', color: '#fb7185' }}>
                {graphData.graph_summary.detected_cycles_count} Detected
              </div>
            </div>

            <div style={{
              background: 'var(--bg-surface-elevated)',
              padding: '12px 20px',
              borderRadius: '14px',
              border: '1px solid rgba(16, 185, 129, 0.4)',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', color: '#34d399', textTransform: 'uppercase', fontWeight: '700' }}>
                Wash Volume
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: '800', fontFamily: 'var(--font-mono)', color: '#34d399' }}>
                ${activeCycle ? activeCycle.cycle_volume?.toLocaleString() : '0.00'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sub-mode: Wash-Trade Cycles & Spectral Laplacian */}
      {graphMode === 'wash_spectral' && (
        <>
          {/* Interactive Circular Wash-Trade Topology Explorer */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '24px' }}>

        
        {/* Visual Loop Chain (Node by Node) */}
        <div className="vibrant-card p-6" style={{ minHeight: '400px', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <RotateCw size={18} color="#f43f5e" className="animate-spin-slow" />
                <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--text-primary)' }}>
                  Isolated Circular Flow Path: {activeCycle?.cycle_id || 'CYC-001'}
                </h3>
              </div>
              <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                Closed financial cycle routed across {activeCycle?.length || 4} distinct GL accounts.
              </p>
            </div>

            <span className="badge-neon badge-neon-rose">
              CRITICAL AUDIT EXCEPTION
            </span>
          </div>

          {/* Graphical Step-by-Step Flow Path */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            background: 'var(--bg-surface-elevated)',
            padding: '20px',
            borderRadius: '16px',
            border: '1px solid var(--border-glass)',
            flex: 1
          }}>
            {(activeCycle?.edges || []).map((edge, idx) => (
              <div key={idx} style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: 'var(--bg-surface-elevated)',
                padding: '12px 18px',
                borderRadius: '12px',
                borderLeft: '4px solid #f43f5e',
                borderTop: '1px solid rgba(255, 255, 255, 0.05)',
                borderRight: '1px solid rgba(255, 255, 255, 0.05)',
                borderBottom: '1px solid rgba(255, 255, 255, 0.05)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <span style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    background: 'rgba(244, 63, 94, 0.2)',
                    color: '#fb7185',
                    fontSize: '12px',
                    fontWeight: '800',
                    fontFamily: 'var(--font-mono)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {idx + 1}
                  </span>

                  <div>
                    <div style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-primary)' }}>
                      {edge.from} ({edge.from_name})
                    </div>
                    <div style={{ fontSize: '11px', color: '#00f2fe', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>Transfer into:</span>
                      <strong>{edge.to} ({edge.to_name})</strong>
                    </div>
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '14px', fontWeight: '800', fontFamily: 'var(--font-mono)', color: '#fb7185' }}>
                    ${edge.weight?.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </div>
                  <button
                    onClick={() => onSelectDocument && onSelectDocument(edge.documents?.[0])}
                    style={{ fontSize: '11px', color: '#38bdf8', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}
                  >
                    Doc #{edge.documents?.[0]} →
                  </button>
                </div>
              </div>
            ))}

            {/* Loopback indicator */}
            <div style={{
              textAlign: 'center',
              padding: '10px',
              borderRadius: '10px',
              background: 'rgba(244, 63, 94, 0.1)',
              border: '1px dashed rgba(244, 63, 94, 0.4)',
              fontSize: '12px',
              color: '#fb7185',
              fontWeight: '700'
            }}>
              ↺ Loop Closed: Net Capital Returned to Origin Account Without Economic Substance
            </div>
          </div>

          <div style={{ marginTop: '16px', fontSize: '12px', color: '#94a3b8' }}>
            <strong style={{ color: 'var(--text-primary)' }}>Audit Diagnostic:</strong> {activeCycle?.audit_notes}
          </div>
        </div>

        {/* Suspense Accounts & Flow Centrality */}
        <div className="vibrant-card p-6" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Layers size={18} color="#00f2fe" />
                  Transit & Suspense Flow Centrality
                </h3>
                <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                  Betweenness Centrality isolates bottleneck accounts accumulating un-cleared velocity.
                </p>
              </div>
              <span className="badge-neon badge-neon-cyan">PAGERANK SCORES</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {(graphData.nodes || []).filter(n => n.is_suspense || n.betweenness_centrality > 0.05).map((node, idx) => (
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
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontWeight: '700', color: '#00f2fe' }}>{node.id}</span>
                      <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)' }}>{node.label.split(' - ')[1]}</span>
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748b' }}>
                      Total Throughput: ${node.total_flow?.toLocaleString()}
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', fontWeight: '700', color: '#c084fc' }}>
                      Centrality: {node.betweenness_centrality}
                    </div>
                    <div style={{ fontSize: '10px', color: '#94a3b8' }}>PageRank: {node.pagerank_flow}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{
            marginTop: '20px',
            padding: '14px 18px',
            borderRadius: '12px',
            background: 'rgba(168, 85, 247, 0.1)',
            border: '1px solid rgba(168, 85, 247, 0.3)',
            fontSize: '12px',
            color: 'var(--text-secondary)'
          }}>
            <strong style={{ color: '#d8b4fe' }}>Why Graph Topology Outperforms SQL:</strong> Traditional SQL queries check rows in isolation. 
            FinGraph maps the global financial manifold, detecting circular wash paths that span 4+ vouchers posted over multiple days.
          </div>
        </div>

      </div>

      {/* Spectral Graph Laplacian & Collusion Ring Section */}
      {spectralData && (
        <div className="vibrant-card p-6" style={{
          background: 'linear-gradient(135deg, rgba(20, 10, 40, 0.9) 0%, rgba(10, 20, 45, 0.85) 100%)',
          border: '1px solid rgba(168, 85, 247, 0.4)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <span className="badge-neon badge-neon-violet">
                  <Network size={12} /> SPECTRAL GRAPH THEORY
                </span>
                <span className="badge-neon badge-neon-rose">
                  ALGEBRAIC CONNECTIVITY λ₂ = {spectralData.spectral_metadata.algebraic_connectivity_lambda2}
                </span>
                <span className="badge-neon badge-neon-cyan">
                  MODULARITY Q = {spectralData.spectral_metadata.spectral_modularity_q}
                </span>
              </div>
              <h3 style={{ fontSize: '1.3rem', fontWeight: '800', color: 'var(--text-primary)' }}>
                Normalized Graph Laplacian <span className="gradient-violet-pink">L_sym & Fiedler Vector Bipartitioning</span>
              </h3>
              <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                {spectralData.spectral_metadata.literature_grounding}: Eigendecomposes L_sym = I - D^(-1/2) W D^(-1/2). 
                Isolates hidden collusion rings and sub-cliques that operate in an orthogonal algebraic subspace.
              </p>
            </div>

            <div style={{
              background: 'rgba(244, 63, 94, 0.15)',
              border: '1px solid rgba(244, 63, 94, 0.4)',
              padding: '10px 18px',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <AlertTriangle size={18} color="#fb7185" />
              <div>
                <div style={{ fontSize: '11px', color: '#fb7185', fontWeight: '700', textTransform: 'uppercase' }}>
                  Fiedler Status
                </div>
                <div style={{ fontSize: '13px', fontWeight: '800', color: 'var(--text-primary)' }}>
                  {spectralData.spectral_metadata.fiedler_eigenvalue_status} (λ₂ &lt; 0.15)
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '24px' }}>
            
            {/* Eigenvalue Spectrum Scree Plot */}
            <div style={{
              background: 'var(--bg-surface-elevated)',
              padding: '20px',
              borderRadius: '16px',
              border: '1px solid var(--border-glass)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <span style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', color: '#00f2fe', fontWeight: '700', textTransform: 'uppercase' }}>
                  Laplacian Eigenvalue Spectrum (λ₁ to λ₈)
                </span>
                <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                  Spectral Gap Identifies Cluster Separation
                </span>
              </div>

              <div style={{ height: '220px', width: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={spectralData.eigen_spectrum} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="eigen_index" stroke="#64748b" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <YAxis stroke="#64748b" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <Tooltip
                      contentStyle={{ background: '#0a0f1d', border: '1px solid #a855f7', borderRadius: '8px' }}
                      formatter={(val) => [val, 'Eigenvalue']}
                    />
                    <Bar dataKey="eigenvalue" radius={[4, 4, 0, 0]}>
                      {spectralData.eigen_spectrum.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={index === 1 ? '#f43f5e' : (index === 0 ? '#64748b' : '#a855f7')} 
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '10px' }}>
                <span style={{ color: '#fb7185', fontWeight: '700' }}>λ₂ (Fiedler Value) = {spectralData.spectral_metadata.algebraic_connectivity_lambda2}</span>: Near-zero value mathematically proves the presence of an isolated bipartite subgraph.
              </div>
            </div>

            {/* Bipartite Spectral Clusters */}
            <div style={{
              background: 'var(--bg-surface-elevated)',
              padding: '20px',
              borderRadius: '16px',
              border: '1px solid var(--border-glass)',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px'
            }}>
              <span style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', color: '#a855f7', fontWeight: '700', textTransform: 'uppercase' }}>
                Fiedler Vector Bipartitioning (Signs of v₂)
              </span>

              {/* Cluster Alpha */}
              <div style={{
                background: 'rgba(16, 185, 129, 0.08)',
                padding: '12px 16px',
                borderRadius: '12px',
                border: '1px solid rgba(16, 185, 129, 0.25)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ fontSize: '12px', fontWeight: '700', color: '#34d399' }}>
                    {spectralData.cluster_a_standard_flow.cluster_name}
                  </span>
                  <span className="badge-neon badge-neon-emerald" style={{ fontSize: '10px' }}>
                    v₂ ≥ 0 ({spectralData.cluster_a_standard_flow.size} Accounts)
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {spectralData.cluster_a_standard_flow.accounts.map((ac, idx) => (
                    <span key={idx} style={{
                      fontSize: '11px',
                      background: 'var(--bg-surface-elevated)',
                      padding: '4px 8px',
                      borderRadius: '6px',
                      color: 'var(--text-secondary)',
                      border: '1px solid var(--border-glass)'
                    }}>
                      {ac.account_id} (F={ac.fiedler_value})
                    </span>
                  ))}
                </div>
              </div>

              {/* Cluster Beta (Suspense / Wash Ring) */}
              <div style={{
                background: 'rgba(244, 63, 94, 0.08)',
                padding: '12px 16px',
                borderRadius: '12px',
                border: '1px solid rgba(244, 63, 94, 0.3)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ fontSize: '12px', fontWeight: '700', color: '#fb7185' }}>
                    {spectralData.cluster_b_collusion_clique.cluster_name}
                  </span>
                  <span className="badge-neon badge-neon-rose" style={{ fontSize: '10px' }}>
                    v₂ &lt; 0 ({spectralData.cluster_b_collusion_clique.size} Accounts)
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {spectralData.cluster_b_collusion_clique.accounts.map((ac, idx) => (
                    <span key={idx} style={{
                      fontSize: '11px',
                      background: 'rgba(244, 63, 94, 0.15)',
                      padding: '4px 8px',
                      borderRadius: '6px',
                      color: ac.is_suspense ? '#fb7185' : '#fed7aa',
                      fontWeight: ac.is_suspense ? '700' : '500',
                      border: '1px solid rgba(244, 63, 94, 0.3)'
                    }}>
                      {ac.account_id} {ac.is_suspense ? '★ Transit' : ''} (F={ac.fiedler_value})
                    </span>
                  ))}
                </div>
              </div>

              <div style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                <strong style={{ color: 'var(--text-primary)' }}>Spectral Diagnostic:</strong> {spectralData.audit_verdict}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Shannon Behavioral Posting Entropy Table (SoD Risk) */}
      <div className="modern-table-wrapper vibrant-card">
        <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Fingerprint size={20} color="#00f2fe" />
              User Shannon Behavioral Posting Entropy (Segregation of Duties Model)
            </h3>
            <p style={{ fontSize: '12px', color: '#94a3b8' }}>
              Calculates H(u) = - Σ p(a|u) log2 p(a|u). Anomalous entropy spread indicates users posting across unauthorized account boundaries.
            </p>
          </div>
          <span className="badge-neon badge-neon-violet">
            INFORMATION THEORY AUDIT
          </span>
        </div>

        <table className="modern-table">
          <thead>
            <tr>
              <th>User ID</th>
              <th>Shannon Entropy H(u)</th>
              <th>Distinct Accounts</th>
              <th>Total Postings</th>
              <th>Total Volume Audited</th>
              <th>Top Account Targets</th>
              <th>SoD Risk Classification</th>
            </tr>
          </thead>
          <tbody>
            {(userEntropy || []).map((u, idx) => (
              <tr key={idx}>
                <td style={{ fontFamily: 'var(--font-mono)', fontWeight: '700', color: 'var(--text-primary)' }}>
                  {u.user_id}
                </td>
                <td>
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: '800', color: u.shannon_entropy > 2.7 ? '#fb7185' : '#38bdf8', fontSize: '14px' }}>
                    {u.shannon_entropy} bits
                  </span>
                </td>
                <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>
                  {u.distinct_accounts_posted} Accounts
                </td>
                <td style={{ fontFamily: 'var(--font-mono)', color: '#94a3b8' }}>
                  {u.total_postings} Vouchers
                </td>
                <td style={{ fontFamily: 'var(--font-mono)', fontWeight: '700', color: 'var(--text-primary)' }}>
                  ${u.total_volume_posted?.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {(u.account_distribution || []).slice(0, 3).map((ac, aIdx) => (
                      <span key={aIdx} className="badge-neon badge-neon-cyan" style={{ fontSize: '10px' }}>
                        {ac.account} ({ac.percent}%)
                      </span>
                    ))}
                  </div>
                </td>
                <td>
                  <span className={`badge-neon ${
                    u.risk_severity === 'HIGH' ? 'badge-neon-rose' : (u.risk_severity === 'MEDIUM' ? 'badge-neon-amber' : 'badge-neon-emerald')
                  }`}>
                    {u.sod_risk_verdict}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )}

  {/* Sub-mode: Multilateral Intercompany Netting & Working Capital Optimization */}
  {graphMode === 'intercompany_netting' && nettingData && (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* 4 Glowing Netting KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        <div className="vibrant-card p-5 card-glow-violet">
          <div style={{ fontSize: '11px', color: '#c084fc', fontFamily: 'var(--font-mono)', fontWeight: '700', textTransform: 'uppercase' }}>
            Gross Bilateral Claims
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: '800', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)', marginTop: '4px' }}>
            ${(nettingData.netting_summary.gross_intercompany_volume_usd / 1e6).toFixed(2)}M USD
          </div>
          <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>
            {nettingData.netting_summary.gross_transaction_count} Cross-Border Trade Debits
          </div>
        </div>

        <div className="vibrant-card p-5 card-glow-emerald">
          <div style={{ fontSize: '11px', color: '#34d399', fontFamily: 'var(--font-mono)', fontWeight: '700', textTransform: 'uppercase' }}>
            Net Settled Liquidity
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: '800', fontFamily: 'var(--font-mono)', color: '#34d399', marginTop: '4px' }}>
            ${(nettingData.netting_summary.net_settled_volume_usd / 1e6).toFixed(2)}M USD
          </div>
          <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>
            Compressed to {nettingData.netting_summary.net_transaction_count} Net Transfers
          </div>
        </div>

        <div className="vibrant-card p-5 card-glow-cyan">
          <div style={{ fontSize: '11px', color: '#00f2fe', fontFamily: 'var(--font-mono)', fontWeight: '700', textTransform: 'uppercase' }}>
            Working Capital Freed
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: '800', fontFamily: 'var(--font-mono)', color: '#38bdf8', marginTop: '4px' }}>
            ${(nettingData.netting_summary.trapped_capital_freed_usd / 1e6).toFixed(2)}M USD
          </div>
          <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>
            {nettingData.netting_summary.working_capital_reduction_pct}% Trapped Cash Unlocked
          </div>
        </div>

        <div className="vibrant-card p-5 card-glow-amber">
          <div style={{ fontSize: '11px', color: '#fbbf24', fontFamily: 'var(--font-mono)', fontWeight: '700', textTransform: 'uppercase' }}>
            FX Spreads & Fees Saved
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: '800', fontFamily: 'var(--font-mono)', color: '#fbbf24', marginTop: '4px' }}>
            ${nettingData.netting_summary.estimated_fx_and_wire_savings_usd?.toLocaleString()}
          </div>
          <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>
            Eliminated Banking Wire Slippage
          </div>
        </div>
      </div>

      {/* Settlement Schedule + Gross Obligations List */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '24px' }}>
        
        {/* Optimized Net Settlement Schedule */}
        <div className="vibrant-card p-6 card-glow-emerald">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Zap size={18} color="#10b981" />
                <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--text-primary)' }}>
                  Optimized Net Settlement Schedule
                </h3>
              </div>
              <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                Avis (1983) Bipartite Network Flow: Solves min-cost settlement with exactly {nettingData.netting_summary.net_transaction_count} wire transfers.
              </p>
            </div>

            <button
              onClick={() => setShowNettingModal(true)}
              className="btn-primary-gradient"
              style={{ fontSize: '12px', padding: '8px 14px' }}
            >
              <Zap size={14} /> SAP F.19 Clearing Voucher
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {nettingData.optimized_settlement_transfers.map((st, idx) => (
              <div key={idx} style={{
                background: 'var(--bg-surface-elevated)',
                padding: '14px 18px',
                borderRadius: '12px',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    background: 'rgba(16, 185, 129, 0.2)',
                    color: '#34d399',
                    fontWeight: '800',
                    fontSize: '11px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: 'var(--font-mono)'
                  }}>
                    {idx + 1}
                  </span>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-primary)' }}>
                      {st.payer_bukrs} → {st.recipient_bukrs}
                    </div>
                    <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                      {st.payer_name.split(' ')[0]} pays {st.recipient_name.split(' ')[0]}
                    </div>
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '15px', fontWeight: '800', fontFamily: 'var(--font-mono)', color: '#34d399' }}>
                    ${st.settlement_amount_usd?.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </div>
                  <span className="badge-neon badge-neon-emerald" style={{ fontSize: '10px' }}>
                    {st.status}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: '16px', fontSize: '12px', color: 'var(--text-secondary)' }}>
            <strong style={{ color: '#34d399' }}>Compression Ratio:</strong> Reduced cross-border wire transfers from {nettingData.netting_summary.gross_transaction_count} gross flows to {nettingData.netting_summary.net_transaction_count} net liquidations ({nettingData.netting_summary.transaction_compression_pct}% operational reduction).
          </div>
        </div>

        {/* Gross Bilateral Claims List */}
        <div className="vibrant-card p-6">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Layers size={18} color="#00f2fe" />
                Raw Intercompany Obligations
              </h3>
              <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                Multi-currency supply chain trade debits prior to multilateral netting.
              </p>
            </div>
            <span className="badge-neon badge-neon-cyan">RAW MULTIGRAPH</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '310px', overflowY: 'auto' }}>
            {nettingData.gross_obligations.map((tx, idx) => (
              <div key={idx} style={{
                background: 'rgba(15, 23, 42, 0.6)',
                padding: '10px 14px',
                borderRadius: '10px',
                border: '1px solid rgba(255, 255, 255, 0.06)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <div style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-primary)' }}>
                    {tx.from_bukrs} → {tx.to_bukrs}: {tx.type}
                  </div>
                  <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                    Original: {tx.original_amount?.toLocaleString()} {tx.currency}
                  </div>
                </div>
                <div style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: '700', color: '#38bdf8', fontSize: '12px' }}>
                  ${tx.amount_usd?.toLocaleString()} USD
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Subsidiary Net Balance Positions */}
      <div className="modern-table-wrapper vibrant-card">
        <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Wallet size={20} color="#00f2fe" />
              Subsidiary Net Balance Positions (Net Creditors vs Debtors)
            </h3>
            <p style={{ fontSize: '12px', color: '#94a3b8' }}>
              Mathematical position vector b_i = Σ Inflows - Σ Outflows. Conserves net global capital ($0.00 zero-sum balance).
            </p>
          </div>
          <span className="badge-neon badge-neon-violet">
            ZERO-SUM GLOBAL NETTING
          </span>
        </div>

        <table className="modern-table">
          <thead>
            <tr>
              <th>Company Code</th>
              <th>Subsidiary Entity Name</th>
              <th>Gross Claims (Inflows)</th>
              <th>Gross Obligations (Outflows)</th>
              <th>Net Position (b_i)</th>
              <th>Netting Clearing Role</th>
            </tr>
          </thead>
          <tbody>
            {nettingData.entity_positions.map((ep, idx) => (
              <tr key={idx}>
                <td style={{ fontFamily: 'var(--font-mono)', fontWeight: '700', color: 'var(--text-primary)' }}>
                  {ep.company_code}
                </td>
                <td style={{ fontWeight: '600', color: 'var(--text-secondary)' }}>
                  {ep.company_name}
                </td>
                <td style={{ fontFamily: 'var(--font-mono)', color: '#34d399', fontWeight: '700' }}>
                  +${ep.gross_inflows_usd?.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </td>
                <td style={{ fontFamily: 'var(--font-mono)', color: '#fb7185', fontWeight: '700' }}>
                  -${ep.gross_outflows_usd?.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </td>
                <td>
                  <span style={{
                    fontFamily: 'var(--font-mono)',
                    fontWeight: '800',
                    fontSize: '14px',
                    color: ep.net_position_usd > 0 ? '#34d399' : (ep.net_position_usd < 0 ? '#fb7185' : '#94a3b8')
                  }}>
                    {ep.net_position_usd > 0 ? '+' : ''}${ep.net_position_usd?.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                </td>
                <td>
                  <span className={`badge-neon ${ep.position_role.includes('CREDITOR') ? 'badge-neon-emerald' : 'badge-neon-rose'}`}>
                    {ep.position_role}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  )}

  {/* Sub-mode: Granger Causal Network & GL Flux Propagation Engine */}
  {graphMode === 'causal_flux' && causalFluxData && (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Causal Flux Header Card */}
      <div className="vibrant-card p-6" style={{
        background: 'linear-gradient(135deg, rgba(15, 25, 45, 0.9) 0%, rgba(20, 20, 55, 0.85) 100%)',
        border: '1px solid rgba(56, 189, 248, 0.4)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <span className="badge-neon badge-neon-cyan">
                <Network size={12} /> ECONOMETRIC CAUSALITY
              </span>
              <span className="badge-neon badge-neon-violet">
                <TrendingUp size={12} /> VECTOR AUTOREGRESSION (VAR)
              </span>
            </div>
            <h3 style={{ fontSize: '1.3rem', fontWeight: '800', color: 'var(--text-primary)' }}>
              Granger Causal Flux Network: Root-Cause Ledger Propagation
            </h3>
            <p style={{ fontSize: '12px', color: '#94a3b8' }}>
              Identifies directional variance drivers versus passive ledger sinks across 12 fiscal periods using bivariate F-tests (p &lt; 0.05).
            </p>
          </div>

          <div style={{
            background: 'rgba(0, 242, 254, 0.1)',
            padding: '10px 18px',
            borderRadius: '10px',
            border: '1px solid rgba(0, 242, 254, 0.3)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <GitCommit size={18} color="#00f2fe" />
            <div>
              <span style={{ fontSize: '10px', color: '#94a3b8', display: 'block', textTransform: 'uppercase' }}>
                PRIMARY ROOT-CAUSE DRIVER
              </span>
              <span style={{ fontSize: '13px', fontWeight: '800', color: '#38bdf8' }}>
                {causalFluxData.root_cause_driver}
              </span>
            </div>
          </div>
        </div>

        {/* Metrics Ribbon */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
          <div style={{ background: 'var(--bg-surface-elevated)', padding: '12px 16px', borderRadius: '10px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
            <span style={{ fontSize: '11px', color: '#94a3b8' }}>Sample Time Horizon</span>
            <div style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
              {causalFluxData.analysis_meta.period_range}
            </div>
          </div>
          <div style={{ background: 'var(--bg-surface-elevated)', padding: '12px 16px', borderRadius: '10px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
            <span style={{ fontSize: '11px', color: '#94a3b8' }}>Causal Transmission Channels</span>
            <div style={{ fontSize: '1.2rem', fontWeight: '800', color: '#38bdf8', fontFamily: 'var(--font-mono)' }}>
              {causalFluxData.edges.length} Active Pathways
            </div>
          </div>
          <div style={{ background: 'var(--bg-surface-elevated)', padding: '12px 16px', borderRadius: '10px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
            <span style={{ fontSize: '11px', color: '#94a3b8' }}>Statistical Confidence</span>
            <div style={{ fontSize: '1.2rem', fontWeight: '800', color: '#34d399', fontFamily: 'var(--font-mono)' }}>
              95.0%+ (p &lt; 0.05)
            </div>
          </div>
          <div style={{ background: 'var(--bg-surface-elevated)', padding: '12px 16px', borderRadius: '10px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
            <span style={{ fontSize: '11px', color: '#94a3b8' }}>SOX 404 Close Control</span>
            <div style={{ fontSize: '1.2rem', fontWeight: '800', color: '#c084fc', fontFamily: 'var(--font-mono)' }}>
              Automated Flux Defense
            </div>
          </div>
        </div>
      </div>

      {/* Account Flux Grid */}
      <div className="vibrant-card p-6">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div>
            <h4 style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <TrendingUp size={18} color="#38bdf8" />
              General Ledger Balance Sheet & P&L Flux Matrix
            </h4>
            <p style={{ fontSize: '12px', color: '#94a3b8' }}>
              Current vs prior fiscal period balance fluctuations with automated materiality flags.
            </p>
          </div>
          <span className="badge-neon badge-neon-violet">8 CORE ACCOUNTS</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px' }}>
          {causalFluxData.nodes.map((node) => (
            <div key={node.hkont} style={{
              background: 'rgba(15, 20, 35, 0.7)',
              border: node.is_material_flux ? '1px solid rgba(244, 63, 94, 0.4)' : '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '12px',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span className="badge-neon badge-neon-violet" style={{ fontSize: '11px', fontFamily: 'var(--font-mono)' }}>
                    {node.hkont}
                  </span>
                  <span className={`badge-neon ${node.is_material_flux ? 'badge-neon-rose' : 'badge-neon-emerald'}`} style={{ fontSize: '10px' }}>
                    {node.flux_pct > 0 ? '+' : ''}{node.flux_pct}% FLUX
                  </span>
                </div>
                <div style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '4px' }}>
                  {node.name}
                </div>
                <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase' }}>
                  {node.category}
                </div>
              </div>

              <div style={{ marginTop: '14px', paddingTop: '10px', borderTop: '1px solid rgba(255, 255, 255, 0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', fontFamily: 'var(--font-mono)' }}>
                <span style={{ color: '#94a3b8' }}>Balance:</span>
                <span style={{ color: '#38bdf8', fontWeight: '800' }}>
                  ${node.current_balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Econometric Causal Transmission Table */}
      <div className="vibrant-card p-6">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div>
            <h4 style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Network size={18} color="#34d399" />
              Granger Causal Transmission Pathways (Leading Indicator → Trailing Variance)
            </h4>
            <p style={{ fontSize: '12px', color: '#94a3b8' }}>
              Statistically significant lead-lag relationships showing directional flow of variance across the enterprise.
            </p>
          </div>
          <span className="badge-neon badge-neon-emerald">F-TEST VALIDATED</span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="vibrant-table" style={{ width: '100%', fontSize: '12px' }}>
            <thead>
              <tr>
                <th>Driving Account (Source)</th>
                <th>Impacted Account (Target)</th>
                <th>Granger F-Stat</th>
                <th>p-Value</th>
                <th>Causal Strength</th>
                <th>Econometric Variance Propagation Rationale</th>
              </tr>
            </thead>
            <tbody>
              {causalFluxData.edges.map((edge, eIdx) => (
                <tr key={eIdx}>
                  <td>
                    <div style={{ fontFamily: 'var(--font-mono)', fontWeight: '800', color: '#38bdf8' }}>
                      {edge.source_hkont}
                    </div>
                    <div style={{ color: 'var(--text-primary)', fontSize: '12px', fontWeight: '600' }}>
                      {edge.source_name}
                    </div>
                  </td>
                  <td>
                    <div style={{ fontFamily: 'var(--font-mono)', fontWeight: '800', color: '#c084fc' }}>
                      {edge.target_hkont}
                    </div>
                    <div style={{ color: 'var(--text-primary)', fontSize: '12px', fontWeight: '600' }}>
                      {edge.target_name}
                    </div>
                  </td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontWeight: '800', color: '#fbbf24', fontSize: '13px' }}>
                    F = {edge.granger_f_stat}
                  </td>
                  <td style={{ fontFamily: 'var(--font-mono)', color: '#34d399', fontWeight: '700' }}>
                    p = {edge.p_value}
                  </td>
                  <td>
                    <span className={`badge-neon ${edge.transmission_strength === 'HIGH' ? 'badge-neon-emerald' : 'badge-neon-cyan'}`}>
                      {edge.transmission_strength}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: '12px', lineHeight: '1.5', maxWidth: '420px' }}>
                    {edge.economic_rationale}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  )}

  {/* Sub-mode: Three.js 3D Force Graph */}
  {graphMode === 'three_3d_graph' && (
    <FinGraph3DView onSelectDocument={onSelectDocument} />
  )}

  {showNettingModal && nettingData && (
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
            <span className="badge-neon badge-neon-emerald">SAP T-CODE F.19 / FB50</span>
            <h3 style={{ fontSize: '1.3rem', fontWeight: '800', color: 'var(--text-primary)', marginTop: '4px' }}>
              Autonomous Intercompany Elimination Voucher
            </h3>
          </div>
          <button 
            onClick={() => setShowNettingModal(false)}
            style={{ color: '#94a3b8', fontSize: '18px', background: 'none', border: 'none', cursor: 'pointer' }}
          >
            ✕
          </button>
        </div>

        <p style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '14px' }}>
          Automated cross-company elimination journal voucher (Doc Type <strong>AB</strong>). Clears Transit Accounts (215000) against Bank Cash (100100).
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
          maxHeight: '360px'
        }}>
          {JSON.stringify(nettingData.sap_intercompany_clearing_voucher, null, 2)}
        </pre>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '20px' }}>
          <button
            onClick={handleCopyNettingVoucher}
            className="btn-primary-gradient"
          >
            {nettingCopied ? <Check size={16} /> : <Zap size={16} />}
            <span>{nettingCopied ? 'Copied to Clipboard!' : 'Copy SAP Clearing Voucher'}</span>
          </button>
          <button
            onClick={() => setShowNettingModal(false)}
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

