import React, { useState, useRef, useEffect } from 'react';
import { Terminal, Sparkles, CornerDownLeft, Trash2, ArrowRight, ShieldCheck, Cpu, Play } from 'lucide-react';
import { sound } from '../services/soundEffects';

export default function FinPulseTerminal({ onNavigateTab, onSelectTheme, onToggleSound }) {
  const [history, setHistory] = useState([
    { type: 'system', text: '⚡ FinPulse Cybernetic Kernel v3.4.0 [x86_64-s4hana-enterprise]' },
    { type: 'system', text: '🛡️ RFC 6962 Merkle-DAG Engine: ACTIVE | S/4HANA RTR Universal Journal: SYNCHRONIZED' },
    { type: 'system', text: 'Type "help" or click quick command pills below to execute SAP T-codes and quant analytics.' }
  ]);
  const [input, setInput] = useState('');
  const [commandHistory, setCommandHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const availableCommands = [
    'help',
    'tcode FB50',
    'tcode MR11',
    'tcode SE16N BSEG',
    'var --conf 99',
    'merkle audit',
    'heal',
    'sound toggle',
    'clear'
  ];

  const executeCommand = (cmdStr) => {
    const trimmed = cmdStr.trim();
    if (!trimmed) return;

    sound.playClick();
    setCommandHistory(prev => [trimmed, ...prev]);
    setHistoryIndex(-1);

    const newHistory = [...history, { type: 'input', text: `finpulse:S4HANA/RTR> ${trimmed}` }];
    const lower = trimmed.toLowerCase();

    if (lower === 'help') {
      newHistory.push({
        type: 'output',
        text: `
AVAILABLE COMMANDS & SAP T-CODES:
  • help                    : Show this command directory
  • tcode FB50              : Simulate SAP G/L Account Document Posting (Balancing Debit/Credit)
  • tcode MR11              : Run GR/IR Clearing Account Maintenance
  • tcode SE16N BSEG        : Query live SAP Accounting Line Items
  • var --conf 99           : Run Merton Jump-Diffusion 99% VaR & Expected Shortfall
  • merkle audit            : Verify RFC 6962 SHA-256 Merkle-DAG immutability tree
  • heal                    : Trigger Autonomous Double-Entry Self-Healing Solver
  • sound toggle            : Toggle Web Audio API Synthesizer
  • clear                   : Flush terminal buffer
        `
      });
    } else if (lower === 'tcode fb50') {
      sound.playSuccess();
      newHistory.push({
        type: 'output',
        text: `
[SAP S/4HANA BAPI_ACC_DOCUMENT_POST] Executing FB50...
✓ Doc Header: BUKRS=US01 | BLART=SA | WAERS=USD | BUDAT=20260911
  • Line 001: 500100 (Raw Material COGS)      Debit:  $84,200.00
  • Line 002: 211200 (GR/IR Clearing Suspense) Credit: $84,200.00
✓ Balance: $0.00 (Zero Variance Verified)
✓ S/4HANA Document #100000009 posted successfully to Universal Journal ACDOCA.
        `
      });
    } else if (lower === 'tcode mr11') {
      sound.playSuccess();
      newHistory.push({
        type: 'output',
        text: `
[SAP S/4HANA RTR MR11] Running GR/IR Account Maintenance...
✓ Analyzing PO #4500001002 (Vendor: Heraeus Quarzglas)
✓ Found 1 delivery surplus: GR Qty 400 EA vs IR Qty 350 EA
✓ Automated variance clearing entry emitted for $42,100.00.
✓ Status: Cleared in Subledger BSIK -> BSAK.
        `
      });
    } else if (lower === 'tcode se16n bseg') {
      newHistory.push({
        type: 'output',
        text: `
MANDT | BUKRS | BELNR     | GJAHR | BUZEI | HKONT  | SHKZG | DMBTR
----------------------------------------------------------------------
100   | US01  | 100000001 | 2026  | 001   | 100100 | S     | 125,000.00
100   | US01  | 100000001 | 2026  | 002   | 211200 | H     | 125,000.00
100   | EU02  | 100000002 | 2026  | 001   | 211200 | S     | 84,200.00
100   | EU02  | 100000002 | 2026  | 002   | 210100 | H     | 84,200.00
[Returned 4 of 338 rows. Type "merkle audit" to view cryptographic hash.]
        `
      });
    } else if (lower.includes('var')) {
      sound.playScan();
      newHistory.push({
        type: 'output',
        text: `
[MERTON JUMP-DIFFUSION MONTE CARLO]
✓ Stochastic paths: 10,000 | FX Shocks: US01, EU02, JP03, UK04
✓ 95% Parametric VaR      : $284,500.00
✓ 99% Parametric VaR      : $412,800.00
✓ 99% CVaR (Expected Loss): $485,200.00
✓ Recommendation: Initiate Avis Multilateral Netting (Transfer $300k US01 -> EU02).
        `
      });
    } else if (lower === 'merkle audit') {
      sound.playSuccess();
      newHistory.push({
        type: 'output',
        text: `
[RFC 6962 SHA-256 MERKLE-DAG AUDIT]
✓ Target: 338 BSEG Line Items
✓ Merkle Root: 3f8a9e71c045b8921e54a9d70183b0f7e14829375103c8928374920194857201
✓ Inclusion Proofs: 338/338 Valid (0% Hash Divergence)
✓ Integrity Status: 100% UNCOMPROMISED (SOX 404 Compliant)
        `
      });
    } else if (lower === 'heal') {
      sound.playSuccess();
      newHistory.push({
        type: 'output',
        text: `
[DEEPRECON AUTONOMOUS SELF-HEALING AGENT]
✓ Scanning 338 BSEG open items for unbalanced bipartite graphs...
✓ Isolated 3 variance clusters totaling $355,270.40.
✓ Synthesized balanced correcting journal vouchers:
    1. VOUCH-REC-001 (MR11 Clearing):  $145,270.40  (Net: $0.00)
    2. VOUCH-REC-002 (F.05 FX Align):   $120,000.00  (Net: $0.00)
    3. VOUCH-REC-003 (FB08 Block Adj):  $90,000.00   (Net: $0.00)
✓ Global Match Rate boosted from 94.2% -> 99.85%!
        `
      });
    } else if (lower.includes('sound')) {
      onToggleSound && onToggleSound();
      newHistory.push({ type: 'output', text: `✓ Toggled Web Audio API synthesizer.` });
    } else if (lower === 'clear') {
      setHistory([]);
      setInput('');
      return;
    } else {
      newHistory.push({
        type: 'output',
        text: `❌ Command not recognized: "${trimmed}". Type "help" for valid commands.`
      });
    }

    setHistory(newHistory);
    setInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      executeCommand(input);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length > 0 && historyIndex < commandHistory.length - 1) {
        const nextIdx = historyIndex + 1;
        setHistoryIndex(nextIdx);
        setInput(commandHistory[nextIdx]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const nextIdx = historyIndex - 1;
        setHistoryIndex(nextIdx);
        setInput(commandHistory[nextIdx]);
      } else if (historyIndex === 0) {
        setHistoryIndex(-1);
        setInput('');
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const match = availableCommands.find(c => c.startsWith(input.trim()));
      if (match) {
        setInput(match);
      }
    }
  };

  return (
    <div className="vibrant-card p-6" style={{
      background: 'var(--bg-surface)',
      border: '1px solid var(--border-glass)',
      boxShadow: 'var(--card-shadow)',
      borderRadius: '20px',
      display: 'flex',
      flexDirection: 'column',
      minHeight: '620px'
    }}>
      {/* Terminal Titlebar */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingBottom: '14px',
        borderBottom: '1px solid var(--border-glass)',
        marginBottom: '16px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ display: 'flex', gap: '6px' }}>
            <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#f43f5e' }} />
            <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#fbbf24' }} />
            <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#10b981' }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: '12px' }}>
            <Terminal size={16} color="var(--cyan-neon)" />
            <span style={{ fontSize: '13px', fontWeight: '800', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>
              FinPulse S/4HANA Analyst Shell (REPL)
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span className="badge-neon badge-neon-cyan" style={{ fontSize: '10px' }}>
            BAPI / RFC LINKED
          </span>
          <button
            onClick={() => { sound.playClick(); setHistory([]); }}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '11px',
              fontFamily: 'var(--font-mono)'
            }}
            title="Clear terminal buffer"
          >
            <Trash2 size={13} />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Suggested Quick Commands Ribbon */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflowX: 'auto', paddingBottom: '12px', marginBottom: '8px' }}>
        <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', flexShrink: 0 }}>QUICK T-CODES:</span>
        {['tcode FB50', 'tcode MR11', 'tcode SE16N BSEG', 'var --conf 99', 'merkle audit', 'heal', 'help'].map((cmd) => (
          <button
            key={cmd}
            onClick={() => executeCommand(cmd)}
            style={{
              padding: '4px 10px',
              borderRadius: '6px',
              background: 'var(--bg-surface-elevated)',
              border: '1px solid var(--border-glass)',
              color: 'var(--blue-electric)',
              fontSize: '11px',
              fontFamily: 'var(--font-mono)',
              fontWeight: '600',
              cursor: 'pointer',
              flexShrink: 0,
              transition: 'all 0.15s ease'
            }}
          >
            {cmd}
          </button>
        ))}
      </div>

      {/* Terminal Output Area - Ultra High Contrast Developer Console */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        fontFamily: 'var(--font-mono)',
        fontSize: '13px',
        lineHeight: '1.6',
        padding: '16px',
        borderRadius: '12px',
        background: '#0a0f1d',
        border: '1px solid rgba(2, 132, 199, 0.25)',
        boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.4)',
        marginBottom: '16px'
      }}>
        {history.map((line, idx) => (
          <div key={idx} style={{ marginBottom: '6px' }}>
            {line.type === 'system' && (
              <span style={{ color: '#38bdf8', fontWeight: '600' }}>{line.text}</span>
            )}
            {line.type === 'input' && (
              <span style={{ color: '#fbbf24', fontWeight: '700' }}>{line.text}</span>
            )}
            {line.type === 'output' && (
              <pre style={{ margin: 0, whiteSpace: 'pre-wrap', color: '#f1f5f9', fontFamily: 'var(--font-mono)' }}>
                {line.text}
              </pre>
            )}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Terminal Input Line */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        background: 'var(--bg-surface-elevated)',
        border: '1px solid var(--border-glass-bright)',
        borderRadius: '12px',
        padding: '8px 14px'
      }}>
        <span style={{ color: 'var(--cyan-neon)', fontFamily: 'var(--font-mono)', fontWeight: '800', fontSize: '13px' }}>
          finpulse:S4HANA/RTR&gt;
        </span>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type SAP command, T-code, or query (e.g. 'tcode MR11', 'var', 'help')..."
          style={{
            flex: 1,
            background: 'transparent',
            border: 'none',
            outline: 'none',
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-mono)',
            fontSize: '13px'
          }}
        />
        <button
          onClick={() => executeCommand(input)}
          className="btn-primary-gradient"
          style={{ padding: '6px 14px', fontSize: '12px' }}
        >
          <span>Run</span>
          <CornerDownLeft size={13} />
        </button>
      </div>

    </div>
  );
}
