import React, { useState } from 'react';
import { 
  Layers, 
  AlertCircle, 
  CheckCircle2, 
  Filter, 
  FileText, 
  ExternalLink,
  ShieldCheck,
  Building,
  ArrowRight,
  TrendingDown,
  Sparkles,
  Zap,
  Search
} from 'lucide-react';
import { sound } from '../services/soundEffects';

export default function ReconciliationMatrix({ data, onSelectDocument }) {
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  if (!data) return null;

  const exceptions = data.exceptions || [];
  const filteredExceptions = exceptions.filter(exc => {
    const matchStatus = filterStatus === 'ALL' || exc.status === filterStatus;
    const matchSearch = searchTerm === '' || 
      exc.doc_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
      exc.vendor_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      exc.variance_type.toLowerCase().includes(searchTerm.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      
      {/* 3-Way Matching Flow Visualizer Banner */}
      <div className="vibrant-card p-6" style={{
        background: 'var(--bg-surface)',
        border: '1px solid var(--border-glass)',
        boxShadow: 'var(--card-shadow)',
        borderRadius: '20px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', marginBottom: '24px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
              <span className="badge-neon badge-neon-cyan">
                <Zap size={12} /> S/4HANA RTR RECON ENGINE
              </span>
              <span className="badge-neon badge-neon-emerald">
                {data.match_rate_percent}% AUTO-RESOLVED
              </span>
            </div>
            <h2 style={{ fontSize: '1.6rem', fontWeight: '800', color: 'var(--text-primary)' }}>
              Subledger AP vs General Ledger <span className="gradient-cyan-blue">3-Way Balance Matrix</span>
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
              Continuous real-time validation between Trade Accounts Payable (GL 210000) and Vendor Open Items (BSIK).
            </p>
          </div>

          {/* Interactive Flow Nodes */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            background: 'var(--bg-surface-elevated)',
            padding: '12px 20px',
            borderRadius: '16px',
            border: '1px solid var(--border-glass)'
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '10px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontWeight: '700' }}>PO COMMIT</div>
              <div style={{ fontSize: '13px', fontWeight: '700', color: 'var(--blue-electric)' }}>EKKO / EKPO</div>
            </div>
            <ArrowRight size={14} color="var(--text-muted)" />
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '10px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontWeight: '700' }}>GOODS RCPT</div>
              <div style={{ fontSize: '13px', fontWeight: '700', color: 'var(--emerald-neon)' }}>MIGO (GR)</div>
            </div>
            <ArrowRight size={14} color="var(--text-muted)" />
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '10px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontWeight: '700' }}>INV VOUCHER</div>
              <div style={{ fontSize: '13px', fontWeight: '700', color: 'var(--violet-neon)' }}>MIRO (IR)</div>
            </div>
            <ArrowRight size={14} color="var(--text-muted)" />
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '10px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontWeight: '700' }}>GL AP CTRL</div>
              <div style={{ fontSize: '13px', fontWeight: '700', color: 'var(--cyan-neon)' }}>210000 (BKPF)</div>
            </div>
          </div>
        </div>

        {/* Balance KPI Comparison Pillars */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
          
          <div style={{
            background: 'var(--bg-surface-elevated)',
            padding: '16px 20px',
            borderRadius: '14px',
            border: '1px solid var(--border-glass)'
          }}>
            <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '700', marginBottom: '4px' }}>
              GL Control Balance (210000)
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: '800', fontFamily: 'var(--font-mono)', color: 'var(--blue-electric)' }}>
              ${data.total_gl_balance?.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>General Ledger Target</div>
          </div>

          <div style={{
            background: 'var(--bg-surface-elevated)',
            padding: '16px 20px',
            borderRadius: '14px',
            border: '1px solid var(--border-glass)'
          }}>
            <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '700', marginBottom: '4px' }}>
              Subledger Open Items (BSIK)
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: '800', fontFamily: 'var(--font-mono)', color: 'var(--violet-neon)' }}>
              ${data.total_subledger_open?.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>Vendor Line Feed Total</div>
          </div>

          <div style={{
            background: 'var(--bg-surface-elevated)',
            padding: '16px 20px',
            borderRadius: '14px',
            border: '1px solid var(--border-glass)'
          }}>
            <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--amber-gold)', textTransform: 'uppercase', fontWeight: '700', marginBottom: '4px' }}>
              Unreconciled Variance Delta
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: '800', fontFamily: 'var(--font-mono)', color: 'var(--amber-gold)' }}>
              ${data.variance_amount?.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--amber-gold)', marginTop: '4px' }}>{data.exception_count} Exceptions Flagged</div>
          </div>

          <div style={{
            background: 'var(--bg-surface-elevated)',
            padding: '16px 20px',
            borderRadius: '14px',
            border: '1px solid var(--border-glass)'
          }}>
            <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--emerald-neon)', textTransform: 'uppercase', fontWeight: '700', marginBottom: '4px' }}>
              Auto-Match Fidelity
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: '800', fontFamily: 'var(--font-mono)', color: 'var(--emerald-neon)' }}>
              {data.match_rate_percent}%
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>{data.matched_count} Items Reconciled</div>
          </div>

        </div>

      </div>

      {/* Filter and Search Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>
            Category:
          </span>
          {[
            { id: 'ALL', label: 'All Exceptions' },
            { id: 'BLOCKED', label: 'Blocked (MRBR)' },
            { id: 'TIMING_DIFFERENCE', label: 'GR/IR Timing' },
            { id: 'DISPUTED', label: 'Disputed Invoices' },
            { id: 'UNRESOLVED', label: 'Unresolved' }
          ].map(btn => (
            <button
              key={btn.id}
              onClick={() => { sound.playClick(); setFilterStatus(btn.id); }}
              className="tab-pill"
              style={{
                background: filterStatus === btn.id ? 'var(--blue-electric)' : 'var(--bg-surface-elevated)',
                color: filterStatus === btn.id ? '#ffffff' : 'var(--text-secondary)',
                fontWeight: filterStatus === btn.id ? '700' : '500',
                border: '1px solid var(--border-glass)'
              }}
            >
              {btn.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          background: 'var(--bg-surface-elevated)',
          border: '1px solid var(--border-glass)',
          borderRadius: '12px',
          padding: '8px 16px',
          width: '320px'
        }}>
          <Search size={14} color="var(--cyan-neon)" />
          <input
            type="text"
            placeholder="Search Doc #, Vendor, or Reason..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              background: 'transparent',
              border: 'none',
              color: 'var(--text-primary)',
              fontSize: '13px',
              fontFamily: 'var(--font-mono)',
              outline: 'none'
            }}
          />
        </div>

      </div>

      {/* Modern Exceptions Table */}
      <div className="modern-table-wrapper vibrant-card">
        <table className="modern-table">
          <thead>
            <tr>
              <th>SAP Document #</th>
              <th>Vendor Details</th>
              <th>Amount (USD)</th>
              <th>Facility</th>
              <th>Variance Root Cause</th>
              <th>Status & Severity</th>
              <th>RTR Action Plan</th>
              <th style={{ textAlign: 'right' }}>Audit</th>
            </tr>
          </thead>
          <tbody>
            {filteredExceptions.map((exc, idx) => (
              <tr key={idx}>
                <td style={{ fontFamily: 'var(--font-mono)', fontWeight: '700', color: 'var(--cyan-neon)' }}>
                  #{exc.doc_no}
                </td>
                <td>
                  <div style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{exc.vendor_name}</div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{exc.vendor_id}</div>
                </td>
                <td style={{ fontFamily: 'var(--font-mono)', fontWeight: '700', color: 'var(--text-primary)' }}>
                  ${exc.amount?.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginLeft: '4px' }}>{exc.currency}</span>
                </td>
                <td>
                  <span className="badge-neon badge-neon-violet">
                    {exc.company_code}
                  </span>
                </td>
                <td style={{ color: 'var(--text-secondary)', fontWeight: '500' }}>
                  {exc.variance_type}
                </td>
                <td>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <span className={`badge-neon ${
                      exc.status === 'BLOCKED' ? 'badge-neon-rose' : (exc.status === 'TIMING_DIFFERENCE' ? 'badge-neon-cyan' : 'badge-neon-amber')
                    }`}>
                      {exc.status}
                    </span>
                    <span className={`badge-neon ${exc.risk_level === 'HIGH' ? 'badge-neon-rose' : 'badge-neon-amber'}`} style={{ fontSize: '9px' }}>
                      {exc.risk_level} RISK
                    </span>
                  </div>
                </td>
                <td style={{ color: 'var(--text-muted)', fontSize: '12px', maxWidth: '300px' }}>
                  {exc.recommended_action}
                </td>
                <td style={{ textAlign: 'right' }}>
                  <button
                    onClick={() => { sound.playClick(); onSelectDocument && onSelectDocument(exc.doc_no); }}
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

    </div>
  );
}
