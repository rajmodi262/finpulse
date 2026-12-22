import React from 'react';
import { 
  DollarSign, 
  Layers, 
  AlertTriangle, 
  CheckCircle2, 
  TrendingUp, 
  ShieldAlert,
  ArrowUpRight,
  Clock,
  Sparkles
} from 'lucide-react';
import { sound } from '../services/soundEffects';

export default function KpiCards({ data, setActiveTab }) {
  if (!data || !data.kpis) return null;
  const { kpis } = data;

  const cards = [
    {
      title: "GL Control Balance (210000)",
      value: `$${(kpis.total_gl_balance || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      subtitle: "Trade Accounts Payable General Ledger",
      icon: DollarSign,
      cardClass: "card-glow-cyan",
      badge: "SAP S/4HANA",
      badgeColor: "badge-neon-cyan",
      textColor: "gradient-cyan-blue",
      iconColor: "#00f2fe",
      actionTab: "reconciliation"
    },
    {
      title: "Subledger Open Items (BSIK)",
      value: `$${(kpis.total_subledger_open || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      subtitle: "Active vendor open payables",
      icon: Layers,
      cardClass: "card-glow-violet",
      badge: "Subledger Feed",
      badgeColor: "badge-neon-violet",
      textColor: "gradient-violet-pink",
      iconColor: "#c084fc",
      actionTab: "reconciliation"
    },
    {
      title: "Reconciliation Variance",
      value: `$${(kpis.variance_amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      subtitle: "GR/IR gaps & invoice blocks",
      icon: AlertTriangle,
      cardClass: "card-glow-amber",
      badge: "Action Required",
      badgeColor: "badge-neon-amber",
      textColor: "gradient-gold-amber",
      iconColor: "#f59e0b",
      actionTab: "reconciliation"
    },
    {
      title: "Auto-Match Integrity",
      value: `${kpis.match_rate || 96.8}%`,
      subtitle: "3-way automated matching ratio",
      icon: CheckCircle2,
      cardClass: "card-glow-emerald",
      badge: "Target >95%",
      badgeColor: "badge-neon-emerald",
      textColor: "gradient-emerald-mint",
      iconColor: "#10b981",
      actionTab: "reconciliation"
    },
    {
      title: "Close Runway Velocity",
      value: `${kpis.close_velocity_pct || 75.0}%`,
      subtitle: "Period 09 RTR Close completion",
      icon: Clock,
      cardClass: "card-glow-violet",
      badge: "WD +1 Stage",
      badgeColor: "badge-neon-violet",
      textColor: "gradient-violet-pink",
      iconColor: "#a855f7",
      actionTab: "close_tracker"
    },
    {
      title: "SOX Threat Radar",
      value: `${kpis.high_risk_sox_count || 0} Critical`,
      subtitle: `Benford χ²: ${kpis.benford_chi2 || '92.6'} (${kpis.benford_status})`,
      icon: ShieldAlert,
      cardClass: "card-glow-rose",
      badge: "Forensic ML",
      badgeColor: "badge-neon-rose",
      textColor: "gradient-violet-pink",
      iconColor: "#f43f5e",
      actionTab: "sox_audit"
    }
  ];

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
      gap: '20px',
      marginBottom: '28px'
    }}>
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            onClick={() => {
              sound.playClick();
              setActiveTab && setActiveTab(card.actionTab);
            }}
            className={`vibrant-card ${card.cardClass}`}
            style={{
              padding: '24px',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              minHeight: '190px'
            }}
          >
            {/* Top Row */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <span className={`badge-neon ${card.badgeColor}`}>
                {card.badge}
              </span>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: 'rgba(255, 255, 255, 0.05)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Icon size={18} color={card.iconColor} />
              </div>
            </div>

            {/* Content */}
            <div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600', marginBottom: '6px' }}>
                {card.title}
              </div>
              <div style={{ fontSize: '1.75rem', fontWeight: '800', fontFamily: 'var(--font-mono)', letterSpacing: '-0.02em', marginBottom: '6px' }}>
                <span className={card.textColor}>{card.value}</span>
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                {card.subtitle}
              </div>
            </div>

            {/* Bottom Row */}
            <div style={{
              marginTop: '16px',
              paddingTop: '12px',
              borderTop: '1px solid var(--border-glass)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: '12px',
              color: 'var(--blue-electric)',
              fontWeight: '700'
            }}>
              <span>Launch Drilldown</span>
              <ArrowUpRight size={14} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
