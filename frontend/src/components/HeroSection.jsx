import React, { useState } from 'react';
import { 
  Sparkles, 
  Search, 
  ArrowRight, 
  Activity, 
  ShieldCheck, 
  Zap, 
  TrendingUp,
  Cpu,
  Layers,
  Database
} from 'lucide-react';
import { executeLocalNlpQuery } from '../services/api';
import { sound } from '../services/soundEffects';

export default function HeroSection({ onSelectDocument, setActiveTab, dashboardData }) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [queryResult, setQueryResult] = useState(null);

  const sampleChips = [
    { label: "Blocked Invoices", query: "show blocked invoices", color: "badge-neon-rose" },
    { label: "SOX 404 Violations", query: "high risk anomalies", color: "badge-neon-amber" },
    { label: "US01 Plant Variances", query: "variances in US01", color: "badge-neon-cyan" },
    { label: "Weekend MJEs", query: "weekend postings", color: "badge-neon-violet" },
    { label: "Benford Distribution", query: "first digit distribution", color: "badge-neon-emerald" }
  ];

  const handleQuery = async (text) => {
    const q = text || query;
    if (!q.trim()) return;
    sound.playScan();
    try {
      setLoading(true);
      const res = await executeLocalNlpQuery(q);
      sound.playSuccess();
      setQueryResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="vibrant-card p-8 mb-8 relative overflow-hidden" style={{
      background: 'var(--bg-surface)',
      border: '1px solid var(--border-glass)',
      boxShadow: 'var(--card-shadow)'
    }}>
      
      {/* Background Decorative Ambient Auras */}
      <div style={{
        position: 'absolute',
        top: '-100px',
        right: '-50px',
        width: '350px',
        height: '350px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(37, 99, 235, 0.1) 0%, transparent 70%)',
        filter: 'blur(50px)',
        pointerEvents: 'none'
      }} />
      <div style={{
        position: 'absolute',
        bottom: '-120px',
        left: '20%',
        width: '400px',
        height: '400px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(124, 58, 237, 0.08) 0%, transparent 70%)',
        filter: 'blur(60px)',
        pointerEvents: 'none'
      }} />

      <div style={{ position: 'relative', zIndex: 10 }}>
        
        {/* Top Header Row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', marginBottom: '24px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
              <span className="badge-neon badge-neon-cyan">
                <Zap size={12} /> SAP S/4HANA RTR NEXT-GEN
              </span>
              <span className="badge-neon badge-neon-emerald">
                <Activity size={12} /> 100% Free & Local AI
              </span>
              <span className="badge-neon badge-neon-violet">
                <Database size={12} /> Live BKPF/BSEG Engine
              </span>
            </div>

            <h1 style={{ 
              fontSize: '2.5rem', 
              fontWeight: '800', 
              letterSpacing: '-0.03em', 
              lineHeight: 1.15,
              marginBottom: '10px',
              color: 'var(--text-primary)'
            }}>
              Autonomous <span className="gradient-cyan-blue">Financial Intelligence</span> &{' '}
              <span className="gradient-violet-pink">3-Way Reconciliation</span>
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', maxWidth: '780px' }}>
              Designed for Enterprise Record-to-Report (RTR) teams. Eliminates manual spreadsheet reconciliations, 
              detects forensic SOX anomalies using Benford's Law, and accelerates the period-end close.
            </p>
          </div>

          {/* Interactive Radar Telemetry Widget */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '20px',
            background: 'var(--bg-surface-elevated)',
            padding: '16px 24px',
            borderRadius: '20px',
            border: '1px solid var(--border-glass)',
            boxShadow: 'var(--card-shadow)'
          }}>
            <div className="radar-pulse-container">
              <div className="radar-ring" />
              <div className="radar-ring" />
              <div className="radar-ring" />
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 16px rgba(37, 99, 235, 0.4)',
                zIndex: 5
              }}>
                <Cpu size={22} color="#ffffff" />
              </div>
            </div>

            <div>
              <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--blue-electric)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                System Telemetry
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
                99.8% Integrity
              </div>
              <div style={{ fontSize: '12px', color: 'var(--emerald-neon)', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: '600' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--emerald-neon)', display: 'inline-block' }} />
                Real-Time FICO Stream
              </div>
            </div>
          </div>
        </div>

        {/* Creative Natural Language Query Bar */}
        <div style={{
          background: 'var(--bg-surface-elevated)',
          border: '1px solid var(--border-glass-bright)',
          borderRadius: '16px',
          padding: '8px 12px 8px 18px',
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.04)'
        }}>
          <Sparkles size={22} color="#2563eb" style={{ flexShrink: 0 }} />
          <input
            type="text"
            placeholder="Ask FinPulse anything: e.g. 'show blocked invoices', 'high risk anomalies', 'variances in US01'..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleQuery()}
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              color: 'var(--text-primary)',
              fontSize: '14px',
              fontFamily: 'var(--font-mono)',
              outline: 'none'
            }}
          />
          <button
            onClick={() => handleQuery()}
            disabled={loading}
            className="btn-primary-gradient"
          >
            <span>Ask FinPulse</span>
            <ArrowRight size={16} />
          </button>
        </div>

        {/* Prompt Suggestions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '14px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '11px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>
            Instant Inquiries:
          </span>
          {sampleChips.map((chip, i) => (
            <button
              key={i}
              onClick={() => { setQuery(chip.query); handleQuery(chip.query); }}
              className={`badge-neon ${chip.color}`}
              style={{ cursor: 'pointer', transition: 'all 0.2s ease' }}
            >
              {chip.label}
            </button>
          ))}
        </div>

        {/* Result Drawer */}
        {queryResult && (
          <div style={{
            marginTop: '20px',
            padding: '18px 24px',
            background: 'var(--bg-surface-elevated)',
            borderRadius: '16px',
            border: '1px solid var(--border-glass-bright)',
            boxShadow: 'var(--card-shadow)'
          }} className="animate-fadeIn">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span className="badge-neon badge-neon-cyan">{queryResult.intent}</span>
                <span style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)' }}>{queryResult.message}</span>
              </div>
              <button 
                onClick={() => setQueryResult(null)}
                style={{ color: 'var(--text-muted)', fontSize: '12px', background: 'none', border: 'none', cursor: 'pointer' }}
              >
                ✕ Close
              </button>
            </div>

            {queryResult.data_type === 'exceptions' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px', marginTop: '12px' }}>
                {(queryResult.result || []).map((exc, idx) => (
                  <div key={idx} style={{
                    background: 'var(--bg-surface)',
                    padding: '12px 16px',
                    borderRadius: '12px',
                    border: '1px solid var(--border-glass)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontWeight: '700', color: 'var(--blue-electric)', fontSize: '13px' }}>
                        Doc #{exc.doc_no}
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{exc.vendor_name}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontFamily: 'var(--font-mono)', fontWeight: '700', color: 'var(--text-primary)', fontSize: '13px' }}>
                        ${exc.amount?.toLocaleString()}
                      </div>
                      <button
                        onClick={() => { onSelectDocument(exc.doc_no); setActiveTab('doc_inspector'); }}
                        style={{ color: 'var(--blue-electric)', fontSize: '11px', fontWeight: '600', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}
                      >
                        Inspect →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {queryResult.data_type === 'anomalies' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '12px', marginTop: '12px' }}>
                {(queryResult.result || []).slice(0, 4).map((anom, idx) => (
                  <div key={idx} style={{
                    background: 'var(--bg-surface)',
                    padding: '12px 16px',
                    borderRadius: '12px',
                    border: '1px solid rgba(225, 29, 72, 0.3)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontWeight: '700', color: 'var(--coral-sunset)', fontSize: '13px' }}>
                        Doc #{anom.belnr} ({anom.blart})
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--amber-gold)' }}>{anom.risk_triggers?.[0]}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontFamily: 'var(--font-mono)', fontWeight: '700', color: 'var(--text-primary)' }}>
                        ${anom.amount?.toLocaleString()}
                      </div>
                      <button
                        onClick={() => { onSelectDocument(anom.belnr); setActiveTab('doc_inspector'); }}
                        style={{ color: 'var(--coral-sunset)', fontSize: '11px', fontWeight: '600', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}
                      >
                        Audit →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
