import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  TrendingUp, 
  AlertTriangle, 
  Fingerprint, 
  ExternalLink,
  Cpu,
  Sparkles,
  Zap,
  Layers,
  Activity,
  GitBranch,
  PlayCircle,
  Lock,
  ShieldCheck,
  FileCheck,
  Check,
  Copy,
  Key
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Legend, 
  CartesianGrid,
  Cell 
} from 'recharts';
import { 
  fetchNigriniTwoDigits, 
  fetchProcessMining,
  fetchMerkleTree,
  fetchMerkleProof,
  simulateMerkleTamper
} from '../services/api';

export default function SoxAuditStudio({ benfordData, mlAnomalies, onSelectDocument }) {
  const [soxMode, setSoxMode] = useState('benford_forensics'); // 'benford_forensics' | 'process_mining' | 'merkle_audit'
  const [nigriniData, setNigriniData] = useState(null);
  const [processData, setProcessData] = useState(null);
  const [merkleTree, setMerkleTree] = useState(null);
  const [selectedProofBelnr, setSelectedProofBelnr] = useState('100000001');
  const [merkleProof, setMerkleProof] = useState(null);
  const [tamperAmount, setTamperAmount] = useState('999999.00');
  const [tamperResult, setTamperResult] = useState(null);
  const [tamperLoading, setTamperLoading] = useState(false);
  const [merkleCopied, setMerkleCopied] = useState(false);

  useEffect(() => {
    loadNigrini();
    loadProcessMining();
    loadMerkleTree();
  }, []);

  const loadNigrini = async () => {
    try {
      const res = await fetchNigriniTwoDigits();
      setNigriniData(res);
    } catch (err) {
      console.error("Failed to load Nigrini data:", err);
    }
  };

  const loadProcessMining = async () => {
    try {
      const res = await fetchProcessMining();
      setProcessData(res);
    } catch (err) {
      console.error("Failed to load process mining data:", err);
    }
  };

  const loadMerkleTree = async () => {
    try {
      const res = await fetchMerkleTree();
      setMerkleTree(res);
      if (res) {
        loadProof('100000001');
      }
    } catch (err) {
      console.error("Failed to load Merkle tree:", err);
    }
  };

  const loadProof = async (belnr) => {
    try {
      setSelectedProofBelnr(belnr);
      const res = await fetchMerkleProof(belnr);
      setMerkleProof(res);
      setTamperResult(null);
    } catch (err) {
      console.error("Failed to load proof:", err);
    }
  };

  const handleSimulateTamper = async () => {
    try {
      setTamperLoading(true);
      const res = await simulateMerkleTamper(selectedProofBelnr, parseFloat(tamperAmount));
      setTamperResult(res);
    } catch (err) {
      console.error("Failed to simulate tamper:", err);
    } finally {
      setTamperLoading(false);
    }
  };

  const handleCopyMerkleRoot = () => {
    if (merkleTree?.merkle_root) {
      navigator.clipboard.writeText(merkleTree.merkle_root);
      setMerkleCopied(true);
      setTimeout(() => setMerkleCopied(false), 2000);
    }
  };

  if (!benfordData) return null;



  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      
      {/* Studio Header Banner */}
      <div className="vibrant-card p-6" style={{
        background: 'var(--bg-surface)',
        border: '1px solid var(--border-glass)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <span className="badge-neon badge-neon-rose">
                <ShieldAlert size={12} /> SOX 404 INTERNAL CONTROLS
              </span>
              <span className="badge-neon badge-neon-violet">
                <Cpu size={12} /> SCIKIT-LEARN ISOLATION FOREST
              </span>
            </div>
            <h2 style={{ fontSize: '1.6rem', fontWeight: '800', color: 'var(--text-primary)' }}>
              Forensic Accounting & <span className="gradient-violet-pink">Benford's Law Studio</span>
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '13px' }}>
              100% Free & Local: Evaluates first-digit natural frequency distributions, Nigrini MAD conformance, and Object-Centric Process Mining.
            </p>

            <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
              <button
                onClick={() => setSoxMode('benford_forensics')}
                className="tab-pill"
                style={{
                  background: soxMode === 'benford_forensics' ? 'linear-gradient(135deg, var(--coral-sunset) 0%, var(--violet-neon) 100%)' : 'var(--bg-surface-elevated)',
                  color: soxMode === 'benford_forensics' ? '#ffffff' : '#cbd5e1',
                  fontWeight: '700',
                  border: '1px solid var(--border-glass)'
                }}
              >
                <Fingerprint size={14} /> Benford & Nigrini Statistical Forensics
              </button>
              <button
                onClick={() => setSoxMode('process_mining')}
                className="tab-pill"
                style={{
                  background: soxMode === 'process_mining' ? 'linear-gradient(135deg, var(--blue-electric) 0%, var(--emerald-neon) 100%)' : 'var(--bg-surface-elevated)',
                  color: soxMode === 'process_mining' ? '#030712' : '#cbd5e1',
                  fontWeight: '700',
                  border: '1px solid var(--border-glass)'
                }}
              >
                <GitBranch size={14} /> Process Mining & Petri-Net Conformance (Wil van der Aalst)
              </button>
              <button
                onClick={() => setSoxMode('merkle_audit')}
                className="tab-pill"
                style={{
                  background: soxMode === 'merkle_audit' ? 'linear-gradient(135deg, #ec4899 0%, #f43f5e 100%)' : 'var(--bg-surface-elevated)',
                  color: 'var(--text-primary)',
                  fontWeight: '700',
                  border: '1px solid var(--border-glass)'
                }}
              >
                <Key size={14} /> Cryptographic SHA-256 Merkle-DAG & Anti-Tamper Engine
              </button>
            </div>
          </div>


          {/* Statistical Metrics */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
            <div style={{
              background: 'var(--bg-surface-elevated)',
              padding: '12px 20px',
              borderRadius: '14px',
              border: '1px solid rgba(244, 63, 94, 0.3)',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', color: '#f43f5e', textTransform: 'uppercase', fontWeight: '700' }}>
                Chi-Square (χ²)
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: '800', fontFamily: 'var(--font-mono)', color: '#fb7185' }}>
                {benfordData.chi_square_stat}
              </div>
            </div>

            <div style={{
              background: 'var(--bg-surface-elevated)',
              padding: '12px 20px',
              borderRadius: '14px',
              border: '1px solid rgba(245, 158, 11, 0.3)',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', color: '#f59e0b', textTransform: 'uppercase', fontWeight: '700' }}>
                p-Value (&lt; 0.05)
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: '800', fontFamily: 'var(--font-mono)', color: '#fbbf24' }}>
                {benfordData.p_value}
              </div>
            </div>

            <div style={{
              background: benfordData.is_anomaly ? 'rgba(244, 63, 94, 0.15)' : 'rgba(16, 185, 129, 0.15)',
              padding: '12px 20px',
              borderRadius: '14px',
              border: `1px solid ${benfordData.is_anomaly ? '#f43f5e' : '#10b981'}`,
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', fontWeight: '700', color: benfordData.is_anomaly ? '#f43f5e' : '#10b981' }}>
                Audit Verdict
              </div>
              <div style={{ fontSize: '13px', fontWeight: '800', color: 'var(--text-primary)' }}>
                {benfordData.is_anomaly ? 'NON-CONFORMANT ANOMALY' : 'CONFORMANT PASS'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sub-mode: Benford & Nigrini Statistical Forensics */}
      {soxMode === 'benford_forensics' && (
        <>
          {/* Benford's Law Visualizer + Forensic Accounting Guide */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '24px' }}>

        
        {/* Chart Card */}
        <div className="vibrant-card p-6" style={{ minHeight: '380px', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Fingerprint size={18} color="#00f2fe" />
                First-Digit Frequency Distribution (Digits 1 to 9)
              </h3>
              <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                Evaluated against N={benfordData.sample_size} SAP S/4HANA accounting documents.
              </p>
            </div>
            <span className="badge-neon badge-neon-cyan">LIVE LOG-10 CURVE</span>
          </div>

          <div style={{ flex: 1, minHeight: '260px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={benfordData.distribution} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.05)" />
                <XAxis dataKey="digit" stroke="#64748b" tick={{ fontSize: 12, fontFamily: 'JetBrains Mono' }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 12, fontFamily: 'JetBrains Mono' }} unit="%" />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-glass-bright)', borderRadius: '12px', fontSize: '12px', color: 'var(--text-primary)' }}
                  labelStyle={{ color: '#00f2fe', fontWeight: 'bold' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Bar dataKey="observed_pct" name="Observed Transaction Frequency %" fill="#00f2fe" radius={[6, 6, 0, 0]} />
                <Bar dataKey="expected_pct" name="Benford Theoretical Target %" fill="#7c3aed" radius={[6, 6, 0, 0]} opacity={0.6} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Forensic Knowledge & Verdict Card */}
        <div className="vibrant-card p-6" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
              <Zap size={18} color="#fcd34d" />
              <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--text-primary)' }}>
                Forensic Accounting Context
              </h3>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.7', marginBottom: '16px' }}>
              Under natural corporate procurement and accounting conditions, digit <strong>1</strong> appears as the leading digit <strong>30.1%</strong> of the time, while digit <strong>9</strong> appears only <strong>4.6%</strong> of the time.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{
                background: 'var(--bg-surface-elevated)',
                padding: '12px 16px',
                borderRadius: '12px',
                border: '1px solid var(--border-glass)'
              }}>
                <div style={{ fontWeight: '700', color: '#fcd34d', fontSize: '12px', marginBottom: '4px' }}>
                  ⚠️ Round-Number Threshold Clustering
                </div>
                <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                  Spikes at digit 5 or 1 often signify manual attempts to stay just below approval limits (e.g. $49,999 or $99,000).
                </p>
              </div>

              <div style={{
                background: 'var(--bg-surface-elevated)',
                padding: '12px 16px',
                borderRadius: '12px',
                border: '1px solid var(--border-glass)'
              }}>
                <div style={{ fontWeight: '700', color: '#34d399', fontSize: '12px', marginBottom: '4px' }}>
                  🛡️ SOX 404 Audit Evidence
                </div>
                <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                  Generates defensible statistical proof for external audit testing without requiring manual sampling.
                </p>
              </div>
            </div>
          </div>

          <div style={{
            marginTop: '20px',
            paddingTop: '16px',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            fontSize: '12px',
            color: '#94a3b8'
          }}>
            <strong style={{ color: 'var(--text-primary)' }}>System Diagnostic:</strong> {benfordData.audit_verdict}
          </div>
        </div>

      </div>

      {/* Nigrini First-Two Digits Test & Mantissa Uniformity */}
      {nigriniData && (
        <div className="vibrant-card p-6" style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-glass)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <span className="badge-neon badge-neon-rose">
                  <Fingerprint size={12} /> NIGRINI (2012) SECOND-ORDER TEST
                </span>
                <span className="badge-neon badge-neon-amber">
                  90-COMBINATION TEST (10 TO 99)
                </span>
                <span className="badge-neon badge-neon-cyan">
                  MANTISSA UNIFORMITY
                </span>
              </div>
              <h3 style={{ fontSize: '1.3rem', fontWeight: '800', color: 'var(--text-primary)' }}>
                First-Two Digits Test & <span className="gradient-violet-pink">Mean Absolute Deviation (MAD) Conformance</span>
              </h3>
              <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                {nigriniData.nigrini_metadata.literature_citation}: Tests 90 digit combinations against P(d1 d2) = log10(1 + 1 / (10*d1 + d2)).
                Computes MAD = (1/90) Σ |Actual - Expected| against international audit thresholds.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <div style={{
                background: 'var(--bg-surface-elevated)',
                padding: '10px 18px',
                borderRadius: '12px',
                border: '1px solid rgba(244, 63, 94, 0.4)',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', color: '#fb7185', fontWeight: '700', textTransform: 'uppercase' }}>
                  Observed MAD
                </div>
                <div style={{ fontSize: '1.4rem', fontWeight: '800', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>
                  {nigriniData.nigrini_metadata.mean_absolute_deviation_mad}
                </div>
              </div>

              <div style={{
                background: 'rgba(244, 63, 94, 0.15)',
                padding: '10px 18px',
                borderRadius: '12px',
                border: '1px solid rgba(244, 63, 94, 0.5)',
                display: 'flex',
                alignItems: 'center'
              }}>
                <div>
                  <div style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', color: '#fb7185', fontWeight: '700', textTransform: 'uppercase' }}>
                    Audit Conformance Tier
                  </div>
                  <div style={{ fontSize: '13px', fontWeight: '800', color: 'var(--text-primary)' }}>
                    {nigriniData.nigrini_metadata.conformance_tier} (&gt; 0.0022)
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '20px' }}>
            
            {/* Left: First-Two Digits Sample Chart */}
            <div style={{
              background: 'var(--bg-surface-elevated)',
              padding: '18px',
              borderRadius: '14px',
              border: '1px solid var(--border-glass)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', color: '#38bdf8', fontWeight: '700', textTransform: 'uppercase' }}>
                  Two-Digit Distribution Profile (Digits 10 to 39)
                </span>
                <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                  N = {nigriniData.nigrini_metadata.sample_size} Postings
                </span>
              </div>

              <div style={{ height: '200px', width: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={nigriniData.top_distribution} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                    <XAxis dataKey="digit_pair" stroke="#64748b" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                    <YAxis stroke="#64748b" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                    <Tooltip
                      contentStyle={{ background: '#0a0f1d', border: '1px solid #f43f5e', borderRadius: '8px' }}
                      formatter={(val, name) => [`${val}%`, name === 'actual_pct' ? 'Observed' : 'Expected']}
                    />
                    <Bar dataKey="actual_pct" fill="#fb7185" radius={[2, 2, 0, 0]} />
                    <Bar dataKey="expected_pct" fill="#38bdf8" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', marginTop: '8px', fontSize: '11px' }}>
                <span style={{ color: '#fb7185', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '8px', height: '8px', background: '#fb7185', borderRadius: '2px', display: 'inline-block' }}></span>
                  Observed Frequency
                </span>
                <span style={{ color: '#38bdf8', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '8px', height: '8px', background: '#38bdf8', borderRadius: '2px', display: 'inline-block' }}></span>
                  Theoretical Benford
                </span>
              </div>
            </div>

            {/* Right: Mantissa & Spikes */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              
              {/* Mantissa Box */}
              <div style={{
                background: 'var(--bg-surface-elevated)',
                padding: '16px',
                borderRadius: '14px',
                border: '1px solid var(--border-glass)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontSize: '12px', color: '#00f2fe', fontFamily: 'var(--font-mono)', fontWeight: '700', textTransform: 'uppercase' }}>
                    Mantissa Uniformity Test [U(0, 1)]
                  </span>
                  <span className="badge-neon badge-neon-cyan" style={{ fontSize: '10px' }}>
                    {nigriniData.mantissa_metrics.uniformity_status}
                  </span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '12px', fontFamily: 'var(--font-mono)' }}>
                  <div>
                    <span style={{ color: '#94a3b8' }}>Sample Mean: </span>
                    <strong style={{ color: 'var(--text-primary)' }}>{nigriniData.mantissa_metrics.mean_mantissa}</strong>
                    <span style={{ color: '#64748b', fontSize: '10px' }}> (Exp: 0.5000)</span>
                  </div>
                  <div>
                    <span style={{ color: '#94a3b8' }}>Sample Variance: </span>
                    <strong style={{ color: 'var(--text-primary)' }}>{nigriniData.mantissa_metrics.variance_mantissa}</strong>
                    <span style={{ color: '#64748b', fontSize: '10px' }}> (Exp: 0.0833)</span>
                  </div>
                </div>
              </div>

              {/* Spikes list */}
              <div style={{
                background: 'var(--bg-surface-elevated)',
                padding: '16px',
                borderRadius: '14px',
                border: '1px solid var(--border-glass)',
                flex: 1
              }}>
                <div style={{ fontSize: '12px', color: '#fb7185', fontFamily: 'var(--font-mono)', fontWeight: '700', textTransform: 'uppercase', marginBottom: '10px' }}>
                  Statistically Significant Digit Spikes (Z-Score &gt; 2.5)
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {(nigriniData.top_digit_spikes || []).map((sp, sIdx) => (
                    <div key={sIdx} style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      background: 'rgba(244, 63, 94, 0.1)',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid rgba(244, 63, 94, 0.25)',
                      fontSize: '11px'
                    }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontWeight: '800', color: 'var(--text-primary)' }}>
                        Leading Pair: ${sp.digit_pair}xxx
                      </span>
                      <span style={{ color: '#fbbf24', fontFamily: 'var(--font-mono)' }}>
                        Obs: {sp.observed_count} ({sp.actual_pct}%) vs Exp {sp.expected_pct}%
                      </span>
                      <span style={{ color: '#fb7185', fontFamily: 'var(--font-mono)', fontWeight: '700' }}>
                        Z = +{sp.z_score}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* Flagged High-Risk Journal Vouchers Table */}
      <div className="modern-table-wrapper vibrant-card">

        <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <AlertTriangle size={20} color="#f43f5e" />
              Flagged High-Risk Manual Journal Vouchers (MJEs)
            </h3>
            <p style={{ fontSize: '12px', color: '#94a3b8' }}>
              Identified by Scikit-Learn Isolation Forest on multidimensional posting attributes.
            </p>
          </div>
          <span className="badge-neon badge-neon-rose">
            {mlAnomalies?.length || 0} Flagged Items
          </span>
        </div>

        <table className="modern-table">
          <thead>
            <tr>
              <th>SAP Doc #</th>
              <th>Doc Type</th>
              <th>Posting Date / Time</th>
              <th>User ID</th>
              <th>GL Account & Description</th>
              <th>Amount (USD)</th>
              <th>Audit Triggers</th>
              <th>Risk Severity</th>
              <th style={{ textAlign: 'right' }}>Audit</th>
            </tr>
          </thead>
          <tbody>
            {(mlAnomalies || []).map((anom, idx) => (
              <tr key={idx}>
                <td style={{ fontFamily: 'var(--font-mono)', fontWeight: '700', color: '#00f2fe' }}>
                  {anom.belnr}
                </td>
                <td>
                  <span className="badge-neon badge-neon-violet">
                    {anom.blart}
                  </span>
                </td>
                <td style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}>
                  {anom.posting_date} <span style={{ color: '#64748b' }}>{anom.posting_time}</span>
                </td>
                <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-primary)', fontWeight: '600' }}>
                  {anom.user}
                </td>
                <td>
                  <div style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{anom.account_name}</div>
                  <div style={{ fontSize: '11px', color: '#64748b', fontFamily: 'var(--font-mono)' }}>GL: {anom.hkont}</div>
                </td>
                <td style={{ fontFamily: 'var(--font-mono)', fontWeight: '700', color: 'var(--text-primary)' }}>
                  ${anom.amount?.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </td>
                <td>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                    {(anom.risk_triggers || []).map((trig, tIdx) => (
                      <span key={tIdx} className="badge-neon badge-neon-amber" style={{ fontSize: '10px' }}>
                        {trig}
                      </span>
                    ))}
                  </div>
                </td>
                <td>
                  <span className={`badge-neon ${anom.risk_severity === 'HIGH' ? 'badge-neon-rose' : 'badge-neon-amber'}`}>
                    {anom.risk_severity}
                  </span>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <button
                    onClick={() => onSelectDocument && onSelectDocument(anom.belnr)}
                    className="btn-primary-gradient"
                    style={{ padding: '6px 12px', fontSize: '11px' }}
                  >
                    <span>Inspect</span>
                    <ExternalLink size={12} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )}

  {/* Sub-mode: Object-Centric Process Mining & Petri-Net Conformance */}
  {soxMode === 'process_mining' && processData && (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* 4 Process Conformance KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        <div className="vibrant-card p-5 card-glow-cyan">
          <div style={{ fontSize: '11px', color: '#00f2fe', fontFamily: 'var(--font-mono)', fontWeight: '700', textTransform: 'uppercase' }}>
            Normative Process Model
          </div>
          <div style={{ fontSize: '1.4rem', fontWeight: '800', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)', marginTop: '4px' }}>
            SAP S/4HANA P2P
          </div>
          <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>
            Reference Petri-Net Lifecycle
          </div>
        </div>

        <div className="vibrant-card p-5 card-glow-emerald">
          <div style={{ fontSize: '11px', color: '#34d399', fontFamily: 'var(--font-mono)', fontWeight: '700', textTransform: 'uppercase' }}>
            Token Replay Fitness
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: '800', fontFamily: 'var(--font-mono)', color: '#34d399', marginTop: '4px' }}>
            F = {processData.process_metadata.overall_token_fitness}
          </div>
          <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>
            Wil van der Aalst (2016) Alignment Metric
          </div>
        </div>

        <div className="vibrant-card p-5 card-glow-rose">
          <div style={{ fontSize: '11px', color: '#fb7185', fontFamily: 'var(--font-mono)', fontWeight: '700', textTransform: 'uppercase' }}>
            Critical SoD Violations
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: '800', fontFamily: 'var(--font-mono)', color: '#fb7185', marginTop: '4px' }}>
            {processData.process_metadata.critical_sod_violations} Trace Breach
          </div>
          <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>
            Unsegregated Creation & Disbursal
          </div>
        </div>

        <div className="vibrant-card p-5 card-glow-amber">
          <div style={{ fontSize: '11px', color: '#fbbf24', fontFamily: 'var(--font-mono)', fontWeight: '700', textTransform: 'uppercase' }}>
            Deviant Trace Paths
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: '800', fontFamily: 'var(--font-mono)', color: '#fbbf24', marginTop: '4px' }}>
            {processData.process_metadata.deviant_traces_count} / {processData.process_metadata.total_cases_analyzed} Cases
          </div>
          <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>
            Maverick Invoicing & Ghost Disbursal
          </div>
        </div>
      </div>

      {/* Directly-Follows Graph (DFG) Stage Flow Visualizer */}
      <div className="vibrant-card p-6 card-glow-cyan">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <GitBranch size={18} color="#00f2fe" />
              <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--text-primary)' }}>
                Directly-Follows Process Flow Pipeline & Bottleneck Latencies
              </h3>
            </div>
            <p style={{ fontSize: '12px', color: '#94a3b8' }}>
              Reconstructed lifecycle stages from SAP change header (CDHDR) and accounting logs.
            </p>
          </div>
          <span className="badge-neon badge-neon-cyan">OBJECT-CENTRIC DFG</span>
        </div>

        {/* Process Pipeline Stages Horizontal Flow */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '12px',
          marginBottom: '20px'
        }}>
          {processData.dfg_graph.stages.map((st, idx) => (
            <div key={idx} style={{
              background: 'var(--bg-surface-elevated)',
              padding: '14px 16px',
              borderRadius: '12px',
              border: '1px solid var(--border-glass)',
              position: 'relative'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span className="badge-neon badge-neon-violet" style={{ fontSize: '10px' }}>
                  Stage {idx + 1}: {st.code}
                </span>
                <span style={{ fontSize: '10px', color: '#64748b' }}>SAP T-Code</span>
              </div>
              <div style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '4px' }}>
                {st.name}
              </div>
              <div style={{ fontSize: '11px', color: '#38bdf8' }}>
                Role: {st.role}
              </div>
            </div>
          ))}
        </div>

        {/* Transition Matrix & Bottlenecks */}
        <div style={{
          background: 'var(--bg-surface-elevated)',
          padding: '16px 20px',
          borderRadius: '12px',
          border: '1px solid var(--border-glass)'
        }}>
          <div style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase', fontFamily: 'var(--font-mono)', marginBottom: '12px' }}>
            Transition Edge Frequencies & Cycle-Time Dilation:
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {processData.dfg_graph.transitions.map((tr, idx) => (
              <div key={idx} style={{
                background: tr.is_deviant ? 'rgba(244, 63, 94, 0.15)' : (tr.is_bottleneck ? 'rgba(245, 158, 11, 0.15)' : 'rgba(15, 23, 42, 0.7)'),
                border: `1px solid ${tr.is_deviant ? '#f43f5e' : (tr.is_bottleneck ? '#f59e0b' : 'rgba(255, 255, 255, 0.1)')}`,
                padding: '10px 14px',
                borderRadius: '10px',
                minWidth: '170px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: '700', color: 'var(--text-primary)' }}>
                  <span>{tr.source} → {tr.target}</span>
                  <span style={{ color: tr.is_deviant ? '#fb7185' : '#38bdf8' }}>{tr.transition_count}x</span>
                </div>
                <div style={{ fontSize: '11px', color: tr.is_bottleneck ? '#fbbf24' : '#94a3b8', marginTop: '4px' }}>
                  Avg Latency: <strong>{tr.average_latency_days} days</strong>
                </div>
                {tr.is_deviant && (
                  <span className="badge-neon badge-neon-rose" style={{ fontSize: '9px', marginTop: '6px' }}>
                    DEVIANT FLOW
                  </span>
                )}
                {tr.is_bottleneck && !tr.is_deviant && (
                  <span className="badge-neon badge-neon-amber" style={{ fontSize: '9px', marginTop: '6px' }}>
                    BOTTLENECK
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Case-by-Case Trace Alignment & Anti-Pattern Diagnostic Table */}
      <div className="modern-table-wrapper vibrant-card">
        <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <PlayCircle size={20} color="#00f2fe" />
              Process Trace Conformance & Token Replay Audit
            </h3>
            <p style={{ fontSize: '12px', color: '#94a3b8' }}>
              Audits each lifecycle trace against the normative reference Petri-Net model.
            </p>
          </div>
          <span className="badge-neon badge-neon-violet">
            TOKEN FITNESS CHECKING
          </span>
        </div>

        <table className="modern-table">
          <thead>
            <tr>
              <th>Case ID</th>
              <th>PO Number</th>
              <th>Vendor Name</th>
              <th>Amount (USD)</th>
              <th>Observed Execution Path</th>
              <th>Cycle Time</th>
              <th>Token Fitness (F)</th>
              <th>Anti-Pattern Diagnostic</th>
              <th>Audit Status</th>
            </tr>
          </thead>
          <tbody>
            {processData.case_conformance_results.map((cs, idx) => (
              <tr key={idx}>
                <td style={{ fontFamily: 'var(--font-mono)', fontWeight: '700', color: 'var(--text-primary)' }}>
                  {cs.case_id}
                </td>
                <td style={{ fontFamily: 'var(--font-mono)', color: '#38bdf8' }}>
                  {cs.po_number}
                </td>
                <td style={{ fontWeight: '600', color: 'var(--text-secondary)' }}>
                  {cs.vendor_name}
                </td>
                <td style={{ fontFamily: 'var(--font-mono)', fontWeight: '700', color: 'var(--text-primary)' }}>
                  ${cs.amount?.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </td>
                <td style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#94a3b8' }}>
                  {cs.observed_path}
                </td>
                <td style={{ fontFamily: 'var(--font-mono)', color: cs.cycle_time_days > 25 ? '#fbbf24' : '#cbd5e1' }}>
                  {cs.cycle_time_days} days
                </td>
                <td>
                  <span style={{
                    fontFamily: 'var(--font-mono)',
                    fontWeight: '800',
                    color: cs.token_fitness >= 0.95 ? '#34d399' : '#fb7185',
                    fontSize: '13px'
                  }}>
                    F = {cs.token_fitness}
                  </span>
                </td>
                <td>
                  {cs.detected_anomalies.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      {cs.detected_anomalies.map((an, aIdx) => (
                        <span key={aIdx} className={`badge-neon ${an.severity === 'CRITICAL' ? 'badge-neon-rose' : 'badge-neon-amber'}`} style={{ fontSize: '10px' }}>
                          {an.type}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="badge-neon badge-neon-emerald" style={{ fontSize: '10px' }}>
                      NORMATIVE EXECUTION
                    </span>
                  )}
                </td>
                <td>
                  <span className={`badge-neon ${cs.conformance_status === 'CONFORMANT' ? 'badge-neon-emerald' : 'badge-neon-rose'}`}>
                    {cs.conformance_status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  )}


      {/* Sub-mode: Cryptographic SHA-256 Merkle-DAG & Anti-Tamper Engine */}
      {soxMode === 'merkle_audit' && merkleTree && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Merkle Root Header Card */}
          <div className="vibrant-card p-6" style={{
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-glass)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '16px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                  <span className="badge-neon badge-neon-rose">
                    <Lock size={12} /> RFC 6962 STANDARD
                  </span>
                  <span className="badge-neon badge-neon-emerald">
                    <ShieldCheck size={12} /> {merkleTree.sox_compliance_status}
                  </span>
                </div>
                <h3 style={{ fontSize: '1.3rem', fontWeight: '800', color: 'var(--text-primary)' }}>
                  S/4HANA Ledger Merkle-DAG Cryptographic Root
                </h3>
                <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                  Every BSEG line item is cryptographically hashed into a balanced binary Merkle tree. Any retroactive DB update breaks the root hash.
                </p>
              </div>

              <button
                onClick={handleCopyMerkleRoot}
                className="btn-glow-cyan"
                style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 18px', fontSize: '12px', fontWeight: '700' }}
              >
                {merkleCopied ? <Check size={14} color="#34d399" /> : <Copy size={14} />}
                {merkleCopied ? 'Root Hash Copied!' : 'Copy 32-Byte Merkle Root'}
              </button>
            </div>

            {/* Root Hash Display Box */}
            <div style={{
              background: 'var(--bg-surface-elevated)',
              padding: '14px 20px',
              borderRadius: '12px',
              border: '1px solid rgba(236, 72, 153, 0.3)',
              fontFamily: 'var(--font-mono)',
              fontSize: '13px',
              color: '#f472b6',
              wordBreak: 'break-all',
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}>
              <Key size={18} color="#ec4899" style={{ flexShrink: 0 }} />
              <div>
                <span style={{ color: '#94a3b8', fontSize: '11px', display: 'block', marginBottom: '2px' }}>
                  ROOT HASH (FISCAL PERIOD 09/FY2026 - ENTITY {merkleTree.active_entity})
                </span>
                <span style={{ fontWeight: '800', letterSpacing: '0.5px' }}>{merkleTree.merkle_root}</span>
              </div>
            </div>

            {/* Metrics Ribbon */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px', marginTop: '16px' }}>
              <div style={{ background: 'var(--bg-surface-elevated)', padding: '12px 16px', borderRadius: '10px', border: '1px solid var(--border-glass)' }}>
                <span style={{ fontSize: '11px', color: '#94a3b8' }}>Tree Depth</span>
                <div style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
                  {merkleTree.tree_depth} Levels
                </div>
              </div>
              <div style={{ background: 'var(--bg-surface-elevated)', padding: '12px 16px', borderRadius: '10px', border: '1px solid var(--border-glass)' }}>
                <span style={{ fontSize: '11px', color: '#94a3b8' }}>Total Line Leaves Hashed</span>
                <div style={{ fontSize: '1.2rem', fontWeight: '800', color: '#38bdf8', fontFamily: 'var(--font-mono)' }}>
                  {merkleTree.total_leaves} BSEG Items
                </div>
              </div>
              <div style={{ background: 'var(--bg-surface-elevated)', padding: '12px 16px', borderRadius: '10px', border: '1px solid var(--border-glass)' }}>
                <span style={{ fontSize: '11px', color: '#94a3b8' }}>Pre-Image Collision Risk</span>
                <div style={{ fontSize: '1.2rem', fontWeight: '800', color: '#34d399', fontFamily: 'var(--font-mono)' }}>
                  2⁻²⁵⁶ (Negligible)
                </div>
              </div>
              <div style={{ background: 'var(--bg-surface-elevated)', padding: '12px 16px', borderRadius: '10px', border: '1px solid var(--border-glass)' }}>
                <span style={{ fontSize: '11px', color: '#94a3b8' }}>Verification Complexity</span>
                <div style={{ fontSize: '1.2rem', fontWeight: '800', color: '#c084fc', fontFamily: 'var(--font-mono)' }}>
                  O(log₂ N) = 9 Hashes
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Workspace: Inclusion Proof & Tamper Simulation */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(460px, 1fr))', gap: '24px' }}>
            
            {/* Left Box: Merkle Proof Explorer */}
            <div className="vibrant-card p-6" style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <div>
                  <h4 style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <FileCheck size={18} color="#34d399" />
                    Merkle Inclusion Proof (Audit Path)
                  </h4>
                  <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                    Mathematical proof showing Leaf can reach Merkle Root via sibling hashes.
                  </p>
                </div>
                <span className="badge-neon badge-neon-emerald">O(log N) PROOF</span>
              </div>

              {/* Sample Document Selector */}
              <div style={{ marginBottom: '16px' }}>
                <span style={{ fontSize: '11px', color: '#94a3b8', display: 'block', marginBottom: '8px' }}>
                  SELECT SAP S/4HANA DOCUMENT NUMBER (BELNR):
                </span>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {['100000001', '100000002', '100000003', '100000004', '100000005'].map((b) => (
                    <button
                      key={b}
                      onClick={() => loadProof(b)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '8px',
                        fontSize: '12px',
                        fontFamily: 'var(--font-mono)',
                        fontWeight: '700',
                        cursor: 'pointer',
                        background: selectedProofBelnr === b ? 'rgba(0, 242, 254, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                        border: selectedProofBelnr === b ? '1px solid #00f2fe' : '1px solid rgba(255, 255, 255, 0.1)',
                        color: selectedProofBelnr === b ? '#00f2fe' : '#94a3b8'
                      }}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>

              {merkleProof && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {/* Item Metadata */}
                  <div style={{
                    background: 'var(--bg-surface-elevated)',
                    padding: '14px',
                    borderRadius: '10px',
                    border: '1px solid var(--border-glass)',
                    fontSize: '12px',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, 1fr)',
                    gap: '8px'
                  }}>
                    <div><span style={{ color: '#64748b' }}>Account:</span> <span style={{ color: '#38bdf8', fontWeight: '700' }}>{merkleProof.hkont} ({merkleProof.txt20})</span></div>
                    <div><span style={{ color: '#64748b' }}>Amount:</span> <span style={{ color: 'var(--text-primary)', fontWeight: '700' }}>${merkleProof.dmbtr?.toLocaleString()} ({merkleProof.shkzg === 'S' ? 'Debit' : 'Credit'})</span></div>
                    <div><span style={{ color: '#64748b' }}>Posted By:</span> <span style={{ color: 'var(--text-secondary)' }}>{merkleProof.usnam}</span></div>
                    <div><span style={{ color: '#64748b' }}>Status:</span> <span style={{ color: '#34d399', fontWeight: '700' }}>{merkleProof.audit_certification}</span></div>
                  </div>

                  {/* Leaf Hash */}
                  <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)' }}>
                    <span style={{ color: '#94a3b8' }}>Leaf Hash (Level 0):</span>
                    <div style={{ color: '#34d399', background: 'rgba(52, 211, 153, 0.1)', padding: '8px 12px', borderRadius: '6px', border: '1px solid rgba(52, 211, 153, 0.2)', marginTop: '4px', wordBreak: 'break-all' }}>
                      {merkleProof.leaf_hash}
                    </div>
                  </div>

                  {/* Sibling Path Table */}
                  <div style={{ marginTop: '8px' }}>
                    <span style={{ fontSize: '11px', color: '#94a3b8', display: 'block', marginBottom: '6px' }}>
                      Authentication Path Sibling Hashes (Traversing to Root):
                    </span>
                    <div style={{ maxHeight: '180px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {merkleProof.proof_steps.map((step, sIdx) => (
                        <div key={sIdx} style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '6px 10px',
                          borderRadius: '6px',
                          background: 'rgba(255, 255, 255, 0.02)',
                          border: '1px solid rgba(255, 255, 255, 0.05)',
                          fontSize: '11px',
                          fontFamily: 'var(--font-mono)'
                        }}>
                          <span style={{ color: '#c084fc', fontWeight: '700' }}>L{step.level}</span>
                          <span style={{ color: '#94a3b8' }}>{step.sibling_hash.slice(0, 16)}...{step.sibling_hash.slice(-8)}</span>
                          <span className={`badge-neon ${step.direction === 'LEFT' ? 'badge-neon-cyan' : 'badge-neon-violet'}`} style={{ fontSize: '9px', padding: '2px 6px' }}>
                            {step.direction}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right Box: Real-Time Anti-Tamper Simulation */}
            <div className="vibrant-card p-6" style={{
              display: 'flex',
              flexDirection: 'column',
              border: tamperResult && !tamperResult.cryptographic_match ? '1px solid #f43f5e' : '1px solid rgba(255, 255, 255, 0.1)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <div>
                  <h4 style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <AlertTriangle size={18} color="#fb7185" />
                    Interactive Real-Time Anti-Tamper Sandbox
                  </h4>
                  <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                    Simulate a rogue DB modification to test SOX 404 ITGC cryptographic detection.
                  </p>
                </div>
                <span className="badge-neon badge-neon-rose">TAMPER DETECTOR</span>
              </div>

              {/* Tamper Input Form */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '18px' }}>
                <div>
                  <label style={{ fontSize: '11px', color: '#94a3b8', display: 'block', marginBottom: '6px' }}>
                    TARGET DOCUMENT NUMBER:
                  </label>
                  <input
                    type="text"
                    disabled
                    value={selectedProofBelnr}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      background: 'var(--bg-surface-elevated)',
                      border: '1px solid var(--border-glass)',
                      borderRadius: '8px',
                      color: 'var(--text-primary)',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '13px'
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '11px', color: '#94a3b8', display: 'block', marginBottom: '6px' }}>
                    ALTERED MONETARY AMOUNT ($ USD) - (Original: ${merkleProof?.dmbtr?.toLocaleString()}):
                  </label>
                  <input
                    type="number"
                    value={tamperAmount}
                    onChange={(e) => setTamperAmount(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      background: 'var(--bg-surface-elevated)',
                      border: '1px solid rgba(244, 63, 94, 0.4)',
                      borderRadius: '8px',
                      color: '#fb7185',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '14px',
                      fontWeight: '700'
                    }}
                  />
                </div>

                <button
                  onClick={handleSimulateTamper}
                  disabled={tamperLoading}
                  className="tab-pill"
                  style={{
                    background: 'linear-gradient(135deg, #f43f5e 0%, #e11d48 100%)',
                    color: '#ffffff',
                    fontWeight: '800',
                    padding: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '10px',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer'
                  }}
                >
                  <ShieldAlert size={16} />
                  {tamperLoading ? 'Computing Cryptographic Path...' : 'Trigger Cryptographic Integrity Audit'}
                </button>
              </div>

              {/* Tamper Verification Result */}
              {tamperResult && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{
                    background: tamperResult.cryptographic_match ? 'rgba(52, 211, 153, 0.1)' : 'rgba(244, 63, 94, 0.12)',
                    border: tamperResult.cryptographic_match ? '1px solid #34d399' : '1px solid #f43f5e',
                    borderRadius: '10px',
                    padding: '14px'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span className={`badge-neon ${tamperResult.cryptographic_match ? 'badge-neon-emerald' : 'badge-neon-rose'}`}>
                        {tamperResult.sox_alert}
                      </span>
                      <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: '#f43f5e', fontWeight: '700' }}>
                        SOX 404 ITGC AUDIT FAILURE
                      </span>
                    </div>
                    <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                      {tamperResult.explanation}
                    </p>
                  </div>

                  {/* Hash Divergence Comparison */}
                  <div style={{
                    background: 'rgba(10, 5, 20, 0.8)',
                    padding: '12px',
                    borderRadius: '8px',
                    fontSize: '11px',
                    fontFamily: 'var(--font-mono)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px'
                  }}>
                    <div>
                      <span style={{ color: '#64748b' }}>Original Leaf: </span>
                      <span style={{ color: '#34d399' }}>{tamperResult.original_leaf_hash.slice(0, 24)}...</span>
                    </div>
                    <div>
                      <span style={{ color: '#64748b' }}>Tampered Leaf: </span>
                      <span style={{ color: '#f43f5e' }}>{tamperResult.tampered_leaf_hash.slice(0, 24)}...</span>
                    </div>
                    <div>
                      <span style={{ color: '#64748b' }}>Expected Root: </span>
                      <span style={{ color: '#38bdf8' }}>{tamperResult.expected_merkle_root.slice(0, 24)}...</span>
                    </div>
                    <div>
                      <span style={{ color: '#64748b' }}>Tampered Root: </span>
                      <span style={{ color: '#f43f5e' }}>{tamperResult.computed_tampered_root.slice(0, 24)}...</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

          </div>

        </div>
      )}

    </div>
  );
}

