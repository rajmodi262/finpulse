import React from 'react';
import { Activity, ShieldCheck, Zap, TrendingUp, Cpu, Lock, RotateCw, GitMerge } from 'lucide-react';

export default function LiveFinancialTicker({ onSelectTab }) {
  const tickerItems = [
    { label: "S/4HANA ENGINE", value: "ONLINE (v2.1.0)", icon: Cpu, color: "#00f2fe" },
    { label: "FISCAL PERIOD", value: "09 / FY2026", icon: Activity, color: "#38bdf8" },
    { label: "US01 LEDGER", value: "$28,490,200 [MATCH 98.4%]", icon: TrendingUp, color: "#34d399" },
    { label: "EU02 LEDGER", value: "€19,180,450 [MATCH 96.1%]", icon: TrendingUp, color: "#34d399" },
    { label: "JP03 LEDGER", value: "¥1,840,900,000 [MATCH 94.7%]", icon: TrendingUp, color: "#fbbf24" },
    { label: "UK04 LEDGER", value: "£11,240,000 [MATCH 97.2%]", icon: TrendingUp, color: "#34d399" },
    { label: "AVIS NETTING", value: "$12.79M FREED (91.6% COMPRESSED)", icon: RotateCw, color: "#10b981", tab: "fingraph" },
    { label: "SPECTRAL CONNECTIVITY", value: "λ₂ = 0.0139 (COLLUSION DETECTED)", icon: Zap, color: "#f43f5e", tab: "fingraph" },
    { label: "RPCA MATRIX", value: "99.99% ENERGY (RANK 6 MANIFOLD)", icon: GitMerge, color: "#c084fc", tab: "deeprecon" },
    { label: "AUTONOMOUS REMEDIATION", value: "$355.2K SOLVED (Δ=$0.00)", icon: Zap, color: "#34d399", tab: "deeprecon" },
    { label: "MERKLE ROOT", value: "92afaa33... [RFC 6962 IMMUTABLE]", icon: Lock, color: "#ec4899", tab: "sox" },
    { label: "MONTE CARLO VaR 95", value: "$8.14M (100% SOLVENCY)", icon: ShieldCheck, color: "#38bdf8", tab: "close" },
    { label: "PROCESS MINING", value: "FITNESS F = 0.862 (MAVERICK ISOLATED)", icon: Activity, color: "#fbbf24", tab: "sox" },
  ];

  return (
    <div style={{
      width: '100%',
      background: 'rgba(3, 7, 18, 0.95)',
      borderBottom: '1px solid rgba(0, 242, 254, 0.2)',
      height: '34px',
      display: 'flex',
      alignItems: 'center',
      overflow: 'hidden',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      backdropFilter: 'blur(12px)'
    }}>
      <div style={{
        background: 'linear-gradient(90deg, #00f2fe 0%, #a855f7 100%)',
        color: '#030712',
        fontSize: '10px',
        fontWeight: '900',
        padding: '0 14px',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        letterSpacing: '1px',
        flexShrink: 0,
        boxShadow: '0 0 15px rgba(0, 242, 254, 0.5)'
      }}>
        <Activity size={13} className="spin-anim" />
        <span>FINPULSE LIVE HUD</span>
      </div>

      <div style={{
        display: 'flex',
        alignItems: 'center',
        whiteSpace: 'nowrap',
        animation: 'ticker-scroll 45s linear infinite',
        gap: '28px',
        paddingLeft: '20px'
      }}>
        {tickerItems.concat(tickerItems).map((item, idx) => {
          const IconComponent = item.icon;
          return (
            <div
              key={idx}
              onClick={() => item.tab && onSelectTab && onSelectTab(item.tab)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
                fontSize: '11px',
                fontFamily: 'var(--font-mono)',
                cursor: item.tab ? 'pointer' : 'default',
                padding: '2px 8px',
                borderRadius: '6px',
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid rgba(255, 255, 255, 0.05)',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                if (item.tab) e.currentTarget.style.borderColor = item.color;
              }}
              onMouseLeave={(e) => {
                if (item.tab) e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.05)';
              }}
            >
              <IconComponent size={12} color={item.color} />
              <span style={{ color: '#64748b', fontWeight: '700' }}>{item.label}:</span>
              <span style={{ color: item.color, fontWeight: '800' }}>{item.value}</span>
            </div>
          );
        })}
      </div>

      <style>{`
        @keyframes ticker-scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .spin-anim {
          animation: spin 6s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
