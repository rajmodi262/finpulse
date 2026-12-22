import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Search, 
  CheckCircle2, 
  AlertCircle, 
  Layers,
  ArrowRight,
  ShieldCheck,
  Building,
  DollarSign,
  Calendar,
  User,
  Zap
} from 'lucide-react';
import { fetchDocumentDetail, searchDocuments } from '../services/api';
import { sound } from '../services/soundEffects';

export default function DocumentInspector({ initialDocNo }) {
  const [searchDocNo, setSearchDocNo] = useState(initialDocNo || '100000001');
  const [docDetail, setDocDetail] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [recentDocs, setRecentDocs] = useState([]);

  useEffect(() => {
    loadRecentDocs();
    if (initialDocNo) {
      setSearchDocNo(initialDocNo);
      loadDoc(initialDocNo);
    } else {
      loadDoc('100000001');
    }
  }, [initialDocNo]);

  const loadRecentDocs = async () => {
    try {
      const docs = await searchDocuments('ALL', 'ALL');
      setRecentDocs(docs.slice(0, 8));
    } catch (err) {
      console.error(err);
    }
  };

  const loadDoc = async (belnr) => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetchDocumentDetail(belnr);
      setDocDetail(res);
    } catch (err) {
      setError(`SAP Accounting Document ${belnr} not found.`);
      setDocDetail(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchDocNo.trim()) {
      sound.playClick();
      loadDoc(searchDocNo.trim());
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      
      {/* Search Header Card */}
      <div className="vibrant-card p-6" style={{
        background: 'var(--bg-surface)',
        border: '1px solid var(--border-glass)',
        boxShadow: 'var(--card-shadow)',
        borderRadius: '20px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', marginBottom: '20px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <span className="badge-neon badge-neon-cyan">
                <FileText size={12} /> S/4HANA DOCUMENT EXPLORER
              </span>
              <span className="badge-neon badge-neon-emerald">
                BKPF / BSEG SCHEMA
              </span>
            </div>
            <h2 style={{ fontSize: '1.6rem', fontWeight: '800', color: 'var(--text-primary)' }}>
              SAP Accounting Document <span className="gradient-cyan-blue">Inspector</span>
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
              Inspect accounting document headers (BKPF) and line segments (BSEG) with automated debit/credit balancing.
            </p>
          </div>

          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '10px', width: '100%', maxWidth: '380px' }}>
            <div style={{
              flex: 1,
              background: 'var(--bg-surface-elevated)',
              border: '1px solid var(--border-glass)',
              borderRadius: '12px',
              padding: '10px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <Search size={16} color="var(--cyan-neon)" />
              <input
                type="text"
                placeholder="Enter SAP Doc # (e.g. 100000005)..."
                value={searchDocNo}
                onChange={(e) => setSearchDocNo(e.target.value)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-primary)',
                  fontSize: '13px',
                  fontFamily: 'var(--font-mono)',
                  outline: 'none',
                  width: '100%'
                }}
              />
            </div>
            <button type="submit" className="btn-primary-gradient">
              Lookup
            </button>
          </form>
        </div>

        {/* Quick Pick Sample Doc Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflowX: 'auto', paddingTop: '12px', borderTop: '1px solid var(--border-glass)' }}>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', fontWeight: '700', flexShrink: 0 }}>
            Recent Vouchers:
          </span>
          {recentDocs.map((d) => (
            <button
              key={d.BELNR}
              onClick={() => { sound.playClick(); setSearchDocNo(d.BELNR); loadDoc(d.BELNR); }}
              className="badge-neon badge-neon-cyan"
              style={{
                cursor: 'pointer',
                background: searchDocNo === d.BELNR ? 'var(--blue-electric)' : 'var(--bg-surface-elevated)',
                color: searchDocNo === d.BELNR ? '#ffffff' : 'var(--cyan-neon)',
                borderColor: 'var(--border-glass)'
              }}
            >
              Doc #{d.BELNR} ({d.BLART})
            </button>
          ))}
        </div>
      </div>

      {docDetail && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Header BKPF Card */}
          <div className="vibrant-card p-6 card-glow-cyan" style={{ background: 'var(--bg-surface)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px', marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid var(--border-glass)' }}>
              <div>
                <div style={{ fontSize: '12px', color: 'var(--cyan-neon)', fontFamily: 'var(--font-mono)', fontWeight: '700', textTransform: 'uppercase', marginBottom: '4px' }}>
                  BKPF Header Details
                </div>
                <h3 style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
                  Voucher #{docDetail.header.BELNR}
                </h3>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span className={`badge-neon ${docDetail.is_balanced ? 'badge-neon-emerald' : 'badge-neon-rose'}`} style={{ fontSize: '12px', padding: '6px 14px' }}>
                  {docDetail.is_balanced ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
                  {docDetail.is_balanced ? 'BALANCED ENTRY (Σ Debit = Σ Credit)' : 'OUT OF BALANCE'}
                </span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
              <div>
                <div style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '700', fontFamily: 'var(--font-mono)' }}>Company Code</div>
                <div style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>{docDetail.header.BUKRS}</div>
              </div>
              <div>
                <div style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '700', fontFamily: 'var(--font-mono)' }}>Doc Type</div>
                <div style={{ fontSize: '14px', fontWeight: '700', color: 'var(--blue-electric)', fontFamily: 'var(--font-mono)' }}>{docDetail.header.BLART} (Standard)</div>
              </div>
              <div>
                <div style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '700', fontFamily: 'var(--font-mono)' }}>Fiscal Period</div>
                <div style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>{docDetail.header.GJAHR} / {docDetail.header.MONAT}</div>
              </div>
              <div>
                <div style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '700', fontFamily: 'var(--font-mono)' }}>Posting Date</div>
                <div style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>{docDetail.header.BUDAT}</div>
              </div>
              <div>
                <div style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '700', fontFamily: 'var(--font-mono)' }}>Entered By</div>
                <div style={{ fontSize: '14px', fontWeight: '700', color: 'var(--violet-neon)', fontFamily: 'var(--font-mono)' }}>{docDetail.header.USNAM}</div>
              </div>
              <div>
                <div style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '700', fontFamily: 'var(--font-mono)' }}>Reference (XBLNR)</div>
                <div style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>{docDetail.header.XBLNR}</div>
              </div>
            </div>

            <div style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid var(--border-glass)', fontSize: '13px', color: 'var(--text-secondary)' }}>
              <span style={{ color: 'var(--text-muted)', fontWeight: '700' }}>Header Text:</span> {docDetail.header.BKTXT}
            </div>
          </div>

          {/* BSEG Line Items Table */}
          <div className="modern-table-wrapper vibrant-card" style={{ background: 'var(--bg-surface)' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-glass)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontWeight: '700', fontSize: '14px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Layers size={16} color="var(--blue-electric)" />
                Accounting Segments (BSEG Line Items)
              </div>
              <span className="badge-neon badge-neon-violet">{docDetail.items.length} Segments</span>
            </div>

            <table className="modern-table">
              <thead>
                <tr>
                  <th>Line</th>
                  <th>Posting Key</th>
                  <th>GL Account</th>
                  <th>Account Description</th>
                  <th>Cost Center</th>
                  <th>Assignment / Vendor</th>
                  <th style={{ textAlign: 'right' }}>Debit (S)</th>
                  <th style={{ textAlign: 'right' }}>Credit (H)</th>
                </tr>
              </thead>
              <tbody>
                {docDetail.items.map((it) => (
                  <tr key={it.BUZEI}>
                    <td style={{ fontFamily: 'var(--font-mono)', fontWeight: '700', color: 'var(--text-muted)' }}>{it.BUZEI}</td>
                    <td>
                      <span className={`badge-neon ${it.SHKZG === 'S' ? 'badge-neon-cyan' : 'badge-neon-emerald'}`}>
                        {it.SHKZG === 'S' ? '40 (Debit)' : '50 (Credit)'}
                      </span>
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontWeight: '700', color: 'var(--blue-electric)' }}>{it.HKONT}</td>
                    <td style={{ color: 'var(--text-primary)', fontWeight: '600' }}>{it.ACCOUNT_NAME}</td>
                    <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>{it.KOSTL || '-'}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{it.VENDOR_NAME || it.LIFNR || it.SGTXT}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: '700', color: 'var(--emerald-neon)' }}>
                      {it.SHKZG === 'S' ? `$${it.WRBTR.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '-'}
                    </td>
                    <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: '700', color: 'var(--blue-electric)' }}>
                      {it.SHKZG === 'H' ? `$${it.WRBTR.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr style={{ background: 'var(--bg-surface-elevated)', borderTop: '2px solid var(--border-glass-bright)' }}>
                  <td colSpan={6} style={{ textAlign: 'right', fontWeight: '800', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
                    Total Balances:
                  </td>
                  <td style={{ textAlign: 'right', fontWeight: '800', fontFamily: 'var(--font-mono)', color: 'var(--emerald-neon)', fontSize: '15px' }}>
                    ${docDetail.total_debit.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>
                  <td style={{ textAlign: 'right', fontWeight: '800', fontFamily: 'var(--font-mono)', color: 'var(--blue-electric)', fontSize: '15px' }}>
                    ${docDetail.total_credit.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

        </div>
      )}

    </div>
  );
}
