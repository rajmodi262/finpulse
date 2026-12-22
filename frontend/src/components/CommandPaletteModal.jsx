import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  Command, 
  Layers, 
  Cpu, 
  GitMerge, 
  ShieldCheck, 
  Clock, 
  FileText, 
  Building2, 
  Zap, 
  Volume2, 
  VolumeX, 
  FileSpreadsheet, 
  CornerDownLeft, 
  X,
  Box,
  Terminal,
  Table
} from 'lucide-react';
import { sound } from '../services/soundEffects';

export default function CommandPaletteModal({ 
  isOpen, 
  onClose, 
  onNavigateTab, 
  onSelectDoc, 
  onSelectBukrs, 
  onToggleSound, 
  isSoundMuted,
  onExportExcel 
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);

  const commandItems = [
    // Workspaces
    { id: 'tab_overview', category: 'Workspaces', title: 'Mission Control (Executive Overview)', subtitle: 'Real-time telemetry, 3D globe, ECharts Sunburst, Sankey & Waterfall', icon: Layers, action: () => onNavigateTab('overview') },
    { id: 'tab_three_studio', category: 'Workspaces', title: '3D Cybernetic Observatory Studio', subtitle: 'Three.js 3D Volumetric VaR surface, netting globe & topology graph', icon: Box, action: () => onNavigateTab('three_studio') },
    { id: 'tab_terminal', category: 'Workspaces', title: 'FinPulse Cyber Terminal (REPL)', subtitle: 'Interactive Bloomberg command shell (/fb50, /mr11, /se16n, /var)', icon: Terminal, action: () => onNavigateTab('terminal') },
    { id: 'tab_datagrid', category: 'Workspaces', title: 'BSEG Accounting Master Data Grid', subtitle: 'High-density searchable, sortable journal master table', icon: Table, action: () => onNavigateTab('datagrid') },
    { id: 'tab_deeprecon', category: 'Workspaces', title: 'DeepRecon™ M×N Autonomous Solver', subtitle: 'Autonomous double-entry remediation & SAP BAPI payloads', icon: GitMerge, action: () => onNavigateTab('deeprecon') },
    { id: 'tab_fingraph', category: 'Workspaces', title: 'FinGraph™ Wash-Trade Loop Detector', subtitle: 'Circular wash-trade cycles & Econometric Granger causality', icon: Cpu, action: () => onNavigateTab('fingraph') },
    { id: 'tab_sox', category: 'Workspaces', title: 'SOX Forensic Studio & Merkle-DAG', subtitle: 'Benford law, ML isolation forest & cryptographic tamper audit', icon: ShieldCheck, action: () => onNavigateTab('sox_audit') },
    { id: 'tab_close', category: 'Workspaces', title: 'Period-End Close Runway & Monte Carlo', subtitle: 'Merton jump-diffusion 10k-path stochastic treasury stress', icon: Clock, action: () => onNavigateTab('close_tracker') },
    { id: 'tab_doc', category: 'Workspaces', title: 'S/4HANA Document Inspector', subtitle: 'Header BKPF and BSEG line-item journal drilldown', icon: FileText, action: () => onNavigateTab('doc_inspector') },

    // G/L Accounts
    { id: 'gl_100100', category: 'SAP G/L Accounts', title: 'Account 100100 - Cash & Liquidity Reserves', subtitle: 'Asset account • Balance $4,850,200 • Reconciled', icon: Building2, action: () => { onSelectDoc('100000001'); onNavigateTab('doc_inspector'); } },
    { id: 'gl_211200', category: 'SAP G/L Accounts', title: 'Account 211200 - GR/IR Clearing Suspense', subtitle: 'Liability account • $355,270.40 Unmatched variance driver', icon: Building2, action: () => onNavigateTab('deeprecon') },
    { id: 'gl_500100', category: 'SAP G/L Accounts', title: 'Account 500100 - Cost of Goods Sold (COGS)', subtitle: 'P&L expense account • Granger causal recipient from GR/IR', icon: Building2, action: () => onNavigateTab('fingraph') },
    { id: 'gl_110100', category: 'SAP G/L Accounts', title: 'Account 110100 - Accounts Receivable Trade', subtitle: 'Asset account • Aging bucket analysis & customer credit', icon: Building2, action: () => onNavigateTab('reconciliation') },

    // Documents
    { id: 'doc_100000001', category: 'SAP Documents', title: 'Doc #100000001 - PO-1001 Material GR', subtitle: 'US01 • Raw quartz silica shipment • $125,000.00', icon: FileText, action: () => { onSelectDoc('100000001'); onNavigateTab('doc_inspector'); } },
    { id: 'doc_100000002', category: 'SAP Documents', title: 'Doc #100000002 - Heraeus Quarzglas RE', subtitle: 'EU02 • High-purity fused silica invoice • $84,200.00', icon: FileText, action: () => { onSelectDoc('100000002'); onNavigateTab('doc_inspector'); } },
    { id: 'doc_100000004', category: 'SAP Documents', title: 'Doc #100000004 - Blocked Payment Invoice', subtitle: 'US01 • Quantity mismatch exception • $210,000.00', icon: FileText, action: () => { onSelectDoc('100000004'); onNavigateTab('doc_inspector'); } },

    // Company Codes
    { id: 'bukrs_all', category: 'Subsidiaries', title: 'Select Entity: ALL (Global Corporate Rollup)', subtitle: 'Worldwide multi-currency consolidated balance sheet', icon: Building2, action: () => onSelectBukrs('ALL') },
    { id: 'bukrs_us01', category: 'Subsidiaries', title: 'Select Entity: US01 (North America)', subtitle: 'Currency: USD • Manufacturing headquarters', icon: Building2, action: () => onSelectBukrs('US01') },
    { id: 'bukrs_eu02', category: 'Subsidiaries', title: 'Select Entity: EU02 (Europe)', subtitle: 'Currency: EUR • Advanced processing plant', icon: Building2, action: () => onSelectBukrs('EU02') },
    { id: 'bukrs_jp03', category: 'Subsidiaries', title: 'Select Entity: JP03 (Japan)', subtitle: 'Currency: JPY • Precision optics plant', icon: Building2, action: () => onSelectBukrs('JP03') },

    // Quick Actions
    { id: 'act_excel', category: 'Quick Actions', title: 'Export Full Multi-Tab Audit Excel', subtitle: 'Direct download of S/4HANA financial reconciliation workbook', icon: FileSpreadsheet, action: onExportExcel },
    { id: 'act_sound', category: 'Quick Actions', title: isSoundMuted ? 'Unmute Audio Synthesis Feedback' : 'Mute Audio Synthesis Feedback', subtitle: 'Toggle client-side Web Audio API synthesizer', icon: isSoundMuted ? Volume2 : VolumeX, action: onToggleSound },
  ];

  const filteredItems = commandItems.filter(item => 
    item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.subtitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  useEffect(() => {
    setSelectedIndex(0);
  }, [searchTerm]);

  useEffect(() => {
    if (isOpen) {
      sound.playScan();
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isOpen) return;

      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % (filteredItems.length || 1));
        sound.playClick();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + filteredItems.length) % (filteredItems.length || 1));
        sound.playClick();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredItems[selectedIndex]) {
          sound.playSuccess();
          filteredItems[selectedIndex].action();
          onClose();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredItems, selectedIndex]);

  if (!isOpen) return null;

  return (
    <div 
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: '12vh'
      }}
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '680px',
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-glass-bright)',
          borderRadius: '20px',
          boxShadow: 'var(--card-shadow-hover)',
          overflow: 'hidden',
          animation: 'modalSlideDown 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
      >
        {/* Header Search Input */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '18px 22px',
          borderBottom: '1px solid var(--border-glass)'
        }}>
          <Command size={20} color="var(--blue-electric)" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Type a command, G/L account, document, or company code..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: 'var(--text-primary)',
              fontSize: '15px',
              fontFamily: 'var(--font-mono)'
            }}
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
            >
              <X size={16} />
            </button>
          )}
          <span style={{
            fontSize: '10px',
            fontFamily: 'var(--font-mono)',
            padding: '3px 8px',
            borderRadius: '6px',
            background: 'var(--bg-surface-elevated)',
            color: 'var(--text-muted)',
            border: '1px solid var(--border-glass)'
          }}>
            ESC
          </span>
        </div>

        {/* Results List */}
        <div style={{ maxHeight: '420px', overflowY: 'auto', padding: '10px' }}>
          {filteredItems.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
              No matching commands or SAP records found for "{searchTerm}"
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              const Icon = item.icon;
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    sound.playSuccess();
                    item.action();
                    onClose();
                  }}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 16px',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    background: isSelected ? 'rgba(37, 99, 235, 0.1)' : 'transparent',
                    border: isSelected ? '1px solid var(--blue-electric)' : '1px solid transparent',
                    transition: 'all 0.15s ease',
                    marginBottom: '4px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '8px',
                      background: isSelected ? 'rgba(37, 99, 235, 0.2)' : 'var(--bg-surface-elevated)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <Icon size={17} color={isSelected ? 'var(--blue-electric)' : 'var(--text-muted)'} />
                    </div>

                    <div>
                      <div style={{ fontSize: '13px', fontWeight: '700', color: isSelected ? 'var(--blue-electric)' : 'var(--text-primary)' }}>
                        {item.title}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        {item.subtitle}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{
                      fontSize: '9px',
                      fontFamily: 'var(--font-mono)',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      background: 'var(--bg-surface-elevated)',
                      color: 'var(--text-muted)',
                      border: '1px solid var(--border-glass)'
                    }}>
                      {item.category}
                    </span>
                    {isSelected && (
                      <CornerDownLeft size={14} color="var(--blue-electric)" />
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Hint Bar */}
        <div style={{
          padding: '10px 20px',
          background: 'var(--bg-surface-elevated)',
          borderTop: '1px solid var(--border-glass)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '11px',
          color: 'var(--text-muted)',
          fontFamily: 'var(--font-mono)'
        }}>
          <div style={{ display: 'flex', gap: '14px' }}>
            <span>↑↓ Navigate</span>
            <span>↵ Select</span>
            <span>ESC Close</span>
          </div>
          <span style={{ color: 'var(--blue-electric)', fontWeight: '600' }}>FinPulse Universal Command v3.0</span>
        </div>
      </div>
    </div>
  );
}
