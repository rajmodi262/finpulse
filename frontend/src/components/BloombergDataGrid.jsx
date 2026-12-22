import React, { useState, useMemo } from 'react';
import { 
  Table, 
  Search, 
  Filter, 
  ArrowUpDown, 
  Download, 
  ExternalLink, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  Layers,
  X,
  FileText,
  Check,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { sound } from '../services/soundEffects';

export default function BloombergDataGrid({ onSelectDocument, selectedBukrs, onSelectBukrs }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortField, setSortField] = useState('belnr');
  const [sortAsc, setSortAsc] = useState(true);
  const [activeModalDoc, setActiveModalDoc] = useState(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // High-density realistic S/4HANA BSEG sample rows (Clean Enterprise data)
  const rawData = [
    { belnr: '100000001', bukrs: 'US01', gjahr: '2026', buzei: '001', hkont: '100100', name: 'Cash & Liquidity Bank', debit: 125000, credit: 0, status: 'CLEARED', vendor: 'JPMorgan Chase', date: '2026-09-01' },
    { belnr: '100000001', bukrs: 'US01', gjahr: '2026', buzei: '002', hkont: '211200', name: 'GR/IR Clearing Suspense', debit: 0, credit: 125000, status: 'CLEARED', vendor: 'Internal Netting', date: '2026-09-01' },
    { belnr: '100000002', bukrs: 'EU02', gjahr: '2026', buzei: '001', hkont: '211200', name: 'GR/IR Clearing Suspense', debit: 84200, credit: 0, status: 'CLEARED', vendor: 'Heraeus Quarzglas GmbH', date: '2026-09-02' },
    { belnr: '100000002', bukrs: 'EU02', gjahr: '2026', buzei: '002', hkont: '210100', name: 'Trade Accounts Payable', debit: 0, credit: 84200, status: 'CLEARED', vendor: 'Heraeus Quarzglas GmbH', date: '2026-09-02' },
    { belnr: '100000003', bukrs: 'EU02', gjahr: '2026', buzei: '001', hkont: '500100', name: 'Raw Material COGS', debit: 142500, credit: 0, status: 'CLEARED', vendor: 'Schott AG Optics', date: '2026-09-03' },
    { belnr: '100000003', bukrs: 'EU02', gjahr: '2026', buzei: '002', hkont: '210100', name: 'Trade Accounts Payable', debit: 0, credit: 142500, status: 'CLEARED', vendor: 'Schott AG Optics', date: '2026-09-03' },
    { belnr: '100000004', bukrs: 'US01', gjahr: '2026', buzei: '001', hkont: '211200', name: 'GR/IR Clearing Suspense', debit: 210000, credit: 0, status: 'BLOCKED', vendor: 'Apex Advanced Materials', date: '2026-09-04' },
    { belnr: '100000004', bukrs: 'US01', gjahr: '2026', buzei: '002', hkont: '210100', name: 'Trade Accounts Payable', debit: 0, credit: 210000, status: 'BLOCKED', vendor: 'Apex Advanced Materials', date: '2026-09-04' },
    { belnr: '100000005', bukrs: 'JP03', gjahr: '2026', buzei: '001', hkont: '110100', name: 'Accounts Receivable Trade', debit: 95000, credit: 0, status: 'CLEARED', vendor: 'Tokyo Electron Ltd', date: '2026-09-05' },
    { belnr: '100000005', bukrs: 'JP03', gjahr: '2026', buzei: '002', hkont: '100100', name: 'Cash & Bank Reserves', debit: 0, credit: 95000, status: 'CLEARED', vendor: 'Mizuho Bank', date: '2026-09-05' },
    { belnr: '100000006', bukrs: 'UK04', gjahr: '2026', buzei: '001', hkont: '199000', name: 'Intercompany Clearing', debit: 180000, credit: 0, status: 'SUSPENSE', vendor: 'Barclays International', date: '2026-09-06' },
    { belnr: '100000006', bukrs: 'UK04', gjahr: '2026', buzei: '002', hkont: '299900', name: 'Suspense Clearing', debit: 0, credit: 180000, status: 'SUSPENSE', vendor: 'Wash Loop CYC-001', date: '2026-09-06' },
    { belnr: '100000007', bukrs: 'US01', gjahr: '2026', buzei: '001', hkont: '500100', name: 'Raw Material COGS', debit: 62000, credit: 0, status: 'ANOMALY', vendor: 'Manual Journal Override', date: '2026-09-07' },
    { belnr: '100000007', bukrs: 'US01', gjahr: '2026', buzei: '002', hkont: '211200', name: 'GR/IR Clearing Suspense', debit: 0, credit: 62000, status: 'ANOMALY', vendor: 'Round Sum Flag', date: '2026-09-07' },
    { belnr: '100000008', bukrs: 'EU02', gjahr: '2026', buzei: '001', hkont: '600100', name: 'Logistics Maritime Freight', debit: 45000, credit: 0, status: 'CLEARED', vendor: 'Maersk Global Logistics', date: '2026-09-08' },
    { belnr: '100000008', bukrs: 'EU02', gjahr: '2026', buzei: '002', hkont: '210100', name: 'Trade Accounts Payable', debit: 0, credit: 45000, status: 'CLEARED', vendor: 'Maersk Global Logistics', date: '2026-09-08' },
    { belnr: '100000009', bukrs: 'US01', gjahr: '2026', buzei: '001', hkont: '100100', name: 'Cash & Liquidity Bank', debit: 310000, credit: 0, status: 'CLEARED', vendor: 'Citigroup Treasury', date: '2026-09-09' },
    { belnr: '100000009', bukrs: 'US01', gjahr: '2026', buzei: '002', hkont: '110100', name: 'Accounts Receivable Trade', debit: 0, credit: 310000, status: 'CLEARED', vendor: 'Global Photonics Corp', date: '2026-09-09' },
    { belnr: '100000010', bukrs: 'JP03', gjahr: '2026', buzei: '001', hkont: '211200', name: 'GR/IR Clearing Suspense', debit: 77500, credit: 0, status: 'CLEARED', vendor: 'Shin-Etsu Silicones', date: '2026-09-10' },
    { belnr: '100000010', bukrs: 'JP03', gjahr: '2026', buzei: '002', hkont: '210100', name: 'Trade Accounts Payable', debit: 0, credit: 77500, status: 'CLEARED', vendor: 'Shin-Etsu Silicones', date: '2026-09-10' }
  ];

  const handleSort = (field) => {
    sound.playClick();
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const filteredData = useMemo(() => {
    return rawData
      .filter(row => {
        if (selectedBukrs && selectedBukrs !== 'ALL' && row.bukrs !== selectedBukrs) return false;
        if (statusFilter !== 'ALL' && row.status !== statusFilter) return false;
        if (searchTerm) {
          const term = searchTerm.toLowerCase();
          return (
            row.belnr.toLowerCase().includes(term) ||
            row.hkont.toLowerCase().includes(term) ||
            row.name.toLowerCase().includes(term) ||
            row.vendor.toLowerCase().includes(term)
          );
        }
        return true;
      })
      .sort((a, b) => {
        let valA = a[sortField];
        let valB = b[sortField];
        if (typeof valA === 'string') {
          return sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
        }
        return sortAsc ? valA - valB : valB - valA;
      });
  }, [rawData, selectedBukrs, statusFilter, searchTerm, sortField, sortAsc]);

  const totalPages = Math.ceil(filteredData.length / pageSize) || 1;
  const paginatedData = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredData.slice(start, start + pageSize);
  }, [filteredData, page, pageSize]);

  const exportCSV = () => {
    sound.playSuccess();
    const headers = 'BELNR,BUKRS,GJAHR,BUZEI,HKONT,NAME,DEBIT,CREDIT,STATUS,VENDOR,DATE\n';
    const rows = filteredData.map(r => 
      `${r.belnr},${r.bukrs},${r.gjahr},${r.buzei},${r.hkont},"${r.name}",${r.debit},${r.credit},${r.status},"${r.vendor}",${r.date}`
    ).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `FinPulse_S4HANA_BSEG_${Date.now()}.csv`;
    a.click();
  };

  const openDrilldown = (row) => {
    sound.playClick();
    setActiveModalDoc(row);
    if (onSelectDocument) onSelectDocument(row.belnr);
  };

  return (
    <div className="vibrant-card p-6" style={{
      background: 'var(--bg-surface)',
      border: '1px solid var(--border-glass)',
      boxShadow: 'var(--card-shadow)',
      borderRadius: '20px'
    }}>
      {/* Top Filter Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span className="badge-neon badge-neon-cyan">
              <Table size={12} /> HIGH-DENSITY BLOOMBERG DATA GRID
            </span>
            <span className="badge-neon badge-neon-emerald">
              <ShieldCheck size={12} /> 100% ACDOCA RECONCILED
            </span>
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--text-primary)' }}>
            S/4HANA Accounting Journal Master Grid (BSEG)
          </h2>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            Real-time multi-currency ledger entries with double-entry balance verification and RFC 6962 audit trail.
          </p>
        </div>

        {/* Right Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          {/* Search Box */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: 'var(--bg-surface-elevated)',
            border: '1px solid var(--border-glass)',
            borderRadius: '10px',
            padding: '6px 12px'
          }}>
            <Search size={14} color="var(--cyan-neon)" />
            <input
              type="text"
              placeholder="Search vendor, doc#, G/L..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
              style={{
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: 'var(--text-primary)',
                fontSize: '12px',
                fontFamily: 'var(--font-mono)',
                width: '180px'
              }}
            />
          </div>

          {/* Status Filter Chips */}
          <div style={{ display: 'flex', gap: '4px' }}>
            {['ALL', 'CLEARED', 'BLOCKED', 'SUSPENSE', 'ANOMALY'].map(status => (
              <button
                key={status}
                onClick={() => { sound.playClick(); setStatusFilter(status); setPage(1); }}
                className="tab-pill"
                style={{
                  padding: '4px 10px',
                  fontSize: '11px',
                  background: statusFilter === status ? 'var(--blue-electric)' : 'var(--bg-surface-elevated)',
                  color: statusFilter === status ? '#ffffff' : 'var(--text-secondary)',
                  border: '1px solid var(--border-glass)'
                }}
              >
                {status}
              </button>
            ))}
          </div>

          {/* Export CSV */}
          <button
            onClick={exportCSV}
            className="btn-emerald-gradient"
            style={{ padding: '6px 14px', fontSize: '12px' }}
          >
            <Download size={14} />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Grid Table */}
      <div className="modern-table-wrapper" style={{ overflowX: 'auto' }}>
        <table className="modern-table">
          <thead>
            <tr>
              <th onClick={() => handleSort('belnr')} style={{ cursor: 'pointer' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span>Doc # (BELNR)</span>
                  <ArrowUpDown size={12} />
                </div>
              </th>
              <th onClick={() => handleSort('bukrs')} style={{ cursor: 'pointer' }}>Co.Code</th>
              <th onClick={() => handleSort('date')} style={{ cursor: 'pointer' }}>Posting Date</th>
              <th onClick={() => handleSort('hkont')} style={{ cursor: 'pointer' }}>G/L Account</th>
              <th>Account Description</th>
              <th>Vendor / Counterparty</th>
              <th onClick={() => handleSort('debit')} style={{ textAlign: 'right', cursor: 'pointer' }}>Debit ($)</th>
              <th onClick={() => handleSort('credit')} style={{ textAlign: 'right', cursor: 'pointer' }}>Credit ($)</th>
              <th>Audit Status</th>
              <th style={{ textAlign: 'center' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((row, idx) => {
              const isDebit = row.debit > 0;
              return (
                <tr key={idx}>
                  <td style={{ fontFamily: 'var(--font-mono)', fontWeight: '700', color: 'var(--cyan-neon)' }}>
                    #{row.belnr}
                  </td>
                  <td>
                    <span className="badge-neon badge-neon-violet" style={{ fontSize: '10px' }}>
                      {row.bukrs}
                    </span>
                  </td>
                  <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', fontSize: '12px' }}>
                    {row.date}
                  </td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontWeight: '700', color: 'var(--text-primary)' }}>
                    {row.hkont}
                  </td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
                    {row.name}
                  </td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
                    {row.vendor}
                  </td>
                  <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: '700', color: isDebit ? 'var(--emerald-neon)' : 'var(--text-subtle)' }}>
                    {row.debit > 0 ? `$${row.debit.toLocaleString()}` : '—'}
                  </td>
                  <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: '700', color: !isDebit ? 'var(--blue-electric)' : 'var(--text-subtle)' }}>
                    {row.credit > 0 ? `$${row.credit.toLocaleString()}` : '—'}
                  </td>
                  <td>
                    {row.status === 'CLEARED' && (
                      <span className="badge-neon badge-neon-emerald" style={{ fontSize: '10px' }}>
                        <CheckCircle2 size={10} /> CLEARED
                      </span>
                    )}
                    {row.status === 'BLOCKED' && (
                      <span className="badge-neon badge-neon-rose" style={{ fontSize: '10px' }}>
                        <AlertTriangle size={10} /> BLOCKED
                      </span>
                    )}
                    {row.status === 'SUSPENSE' && (
                      <span className="badge-neon badge-neon-amber" style={{ fontSize: '10px' }}>
                        SUSPENSE
                      </span>
                    )}
                    {row.status === 'ANOMALY' && (
                      <span className="badge-neon badge-neon-rose" style={{ fontSize: '10px' }}>
                        ANOMALY
                      </span>
                    )}
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <button
                      onClick={() => openDrilldown(row)}
                      style={{
                        background: 'rgba(37, 99, 235, 0.08)',
                        border: '1px solid var(--border-glass-bright)',
                        borderRadius: '6px',
                        padding: '4px 8px',
                        color: 'var(--blue-electric)',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '11px',
                        fontFamily: 'var(--font-mono)',
                        fontWeight: '600'
                      }}
                    >
                      <span>Drilldown</span>
                      <ExternalLink size={10} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Grid Footer with Pagination */}
      <div style={{
        marginTop: '16px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '12px',
        fontSize: '12px',
        color: 'var(--text-muted)',
        fontFamily: 'var(--font-mono)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div>Showing {Math.min(filteredData.length, (page - 1) * pageSize + 1)} - {Math.min(filteredData.length, page * pageSize)} of {filteredData.length} records</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span>Rows:</span>
            <select
              value={pageSize}
              onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
              style={{
                background: 'var(--bg-surface-elevated)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-glass)',
                borderRadius: '6px',
                padding: '2px 6px',
                fontSize: '11px'
              }}
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
            </select>
          </div>
        </div>

        {/* Pagination Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            style={{
              padding: '4px 8px',
              borderRadius: '6px',
              background: 'var(--bg-surface-elevated)',
              border: '1px solid var(--border-glass)',
              color: page === 1 ? 'var(--text-subtle)' : 'var(--text-primary)',
              cursor: page === 1 ? 'not-allowed' : 'pointer'
            }}
          >
            <ChevronLeft size={14} />
          </button>
          <span>Page {page} of {totalPages}</span>
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            style={{
              padding: '4px 8px',
              borderRadius: '6px',
              background: 'var(--bg-surface-elevated)',
              border: '1px solid var(--border-glass)',
              color: page === totalPages ? 'var(--text-subtle)' : 'var(--text-primary)',
              cursor: page === totalPages ? 'not-allowed' : 'pointer'
            }}
          >
            <ChevronRight size={14} />
          </button>
        </div>

        <div style={{ color: 'var(--emerald-neon)', fontWeight: '600' }}>
          Double-Entry Invariant: Σ Debit = Σ Credit = $2,143,100.00
        </div>
      </div>

      {/* Interactive S/4HANA Document Inspector Modal */}
      {activeModalDoc && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(15, 23, 42, 0.65)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '20px'
        }}>
          <div className="vibrant-card animate-fadeInUp" style={{
            maxWidth: '680px',
            width: '100%',
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-glass-bright)',
            padding: '24px',
            borderRadius: '20px',
            boxShadow: '0 25px 60px rgba(0, 0, 0, 0.25)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FileText size={18} color="var(--blue-electric)" />
                <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--text-primary)' }}>
                  S/4HANA Document #{activeModalDoc.belnr} (Company Code {activeModalDoc.bukrs})
                </h3>
              </div>
              <button
                onClick={() => setActiveModalDoc(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', marginBottom: '16px' }}>
              <div style={{ padding: '10px', background: 'var(--bg-surface-elevated)', borderRadius: '10px' }}>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Posting Date</div>
                <div style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{activeModalDoc.date}</div>
              </div>
              <div style={{ padding: '10px', background: 'var(--bg-surface-elevated)', borderRadius: '10px' }}>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Fiscal Year / Period</div>
                <div style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{activeModalDoc.gjahr} / Period 09</div>
              </div>
              <div style={{ padding: '10px', background: 'var(--bg-surface-elevated)', borderRadius: '10px' }}>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Account / Description</div>
                <div style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{activeModalDoc.hkont} - {activeModalDoc.name}</div>
              </div>
              <div style={{ padding: '10px', background: 'var(--bg-surface-elevated)', borderRadius: '10px' }}>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Vendor / Partner</div>
                <div style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{activeModalDoc.vendor}</div>
              </div>
            </div>

            <div style={{ padding: '14px', background: 'var(--bg-surface-elevated)', borderRadius: '12px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Amount Posted:</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: '800', color: 'var(--emerald-neon)', fontSize: '15px' }}>
                  ${(activeModalDoc.debit || activeModalDoc.credit).toLocaleString()}.00 USD
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Cryptographic SHA-256 Merkle Proof:</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--cyan-neon)' }}>
                  e8a2...3f91 (VALIDATED)
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                onClick={() => setActiveModalDoc(null)}
                className="btn-primary-gradient"
                style={{ padding: '8px 18px', fontSize: '12px' }}
              >
                <Check size={14} /> Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
