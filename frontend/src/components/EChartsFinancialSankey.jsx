import React from 'react';
import ReactECharts from 'echarts-for-react';
import { GitCommit, Sparkles, Layers } from 'lucide-react';

export default function EChartsFinancialSankey({ data }) {
  const isLight = typeof document !== 'undefined' && document.documentElement.getAttribute('data-theme') !== 'dark';

  const option = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      triggerOn: 'mousemove',
      backgroundColor: isLight ? '#ffffff' : '#0b1329',
      borderColor: isLight ? '#cbd5e1' : 'rgba(0, 242, 254, 0.4)',
      textStyle: {
        color: isLight ? '#0f172a' : '#f8fafc',
        fontFamily: 'JetBrains Mono',
        fontSize: 12
      },
      formatter: (params) => {
        if (params.dataType === 'edge') {
          return `<strong style="color: ${isLight ? '#2563eb' : '#00f2fe'}">${params.data.source}</strong> → <strong style="color: ${isLight ? '#7c3aed' : '#c084fc'}">${params.data.target}</strong><br/>Flow Volume: <strong>$${params.data.value?.toLocaleString()}M</strong>`;
        }
        return `<strong>${params.name}</strong><br/>Ledger Pool: $${params.value?.toLocaleString()}M`;
      }
    },
    series: [
      {
        type: 'sankey',
        layout: 'none',
        emphasis: {
          focus: 'adjacency'
        },
        nodeAlign: 'justify',
        orient: 'horizontal',
        draggable: false,
        lineStyle: {
          color: 'gradient',
          curveness: 0.5,
          opacity: isLight ? 0.65 : 0.45
        },
        label: {
          color: isLight ? '#0f172a' : '#ffffff',
          fontFamily: 'Plus Jakarta Sans',
          fontWeight: 'bold',
          fontSize: 11
        },
        data: [
          { name: 'Commercial Revenue ($48.5M)', itemStyle: { color: '#00f2fe' }, value: 48.5 },
          { name: 'Gross Intercompany Liabilities ($14.0M)', itemStyle: { color: '#a855f7' }, value: 14.0 },
          { name: 'Treasury Liquidity Pool ($18.5M)', itemStyle: { color: '#38bdf8' }, value: 18.5 },
          
          { name: 'Manufacturing COGS ($22.4M)', itemStyle: { color: '#fbbf24' }, value: 22.4 },
          { name: 'R&D / Operating Expenses ($9.8M)', itemStyle: { color: '#fb7185' }, value: 9.8 },
          { name: 'Intercompany In-Transit 215000 ($14.0M)', itemStyle: { color: '#c084fc' }, value: 14.0 },

          { name: 'GR/IR Clearing 211200 ($15.8M)', itemStyle: { color: '#f59e0b' }, value: 15.8 },
          { name: 'AP Vendor Settlements 211000 ($16.4M)', itemStyle: { color: '#f43f5e' }, value: 16.4 },
          { name: 'Avis Netting Eliminations ($12.8M)', itemStyle: { color: '#10b981' }, value: 12.8 },

          { name: 'Reconciled Bank Cash ($38.5M)', itemStyle: { color: '#34d399' }, value: 38.5 },
          { name: 'Net Multilateral Settlement ($1.17M)', itemStyle: { color: '#3b82f6' }, value: 1.17 },
          { name: 'Unresolved Variance Accrual ($0.35M)', itemStyle: { color: '#ef4444' }, value: 0.35 }
        ],
        links: [
          { source: 'Commercial Revenue ($48.5M)', target: 'Manufacturing COGS ($22.4M)', value: 22.4 },
          { source: 'Commercial Revenue ($48.5M)', target: 'R&D / Operating Expenses ($9.8M)', value: 9.8 },
          { source: 'Commercial Revenue ($48.5M)', target: 'Reconciled Bank Cash ($38.5M)', value: 16.3 },

          { source: 'Gross Intercompany Liabilities ($14.0M)', target: 'Intercompany In-Transit 215000 ($14.0M)', value: 14.0 },
          { source: 'Treasury Liquidity Pool ($18.5M)', target: 'Reconciled Bank Cash ($38.5M)', value: 18.5 },

          { source: 'Manufacturing COGS ($22.4M)', target: 'GR/IR Clearing 211200 ($15.8M)', value: 15.8 },
          { source: 'Manufacturing COGS ($22.4M)', target: 'AP Vendor Settlements 211000 ($16.4M)', value: 6.6 },
          { source: 'R&D / Operating Expenses ($9.8M)', target: 'AP Vendor Settlements 211000 ($16.4M)', value: 9.8 },

          { source: 'Intercompany In-Transit 215000 ($14.0M)', target: 'Avis Netting Eliminations ($12.8M)', value: 12.8 },
          { source: 'Intercompany In-Transit 215000 ($14.0M)', target: 'Net Multilateral Settlement ($1.17M)', value: 1.17 },
          { source: 'Intercompany In-Transit 215000 ($14.0M)', target: 'Unresolved Variance Accrual ($0.35M)', value: 0.03 },

          { source: 'GR/IR Clearing 211200 ($15.8M)', target: 'Reconciled Bank Cash ($38.5M)', value: 15.5 },
          { source: 'GR/IR Clearing 211200 ($15.8M)', target: 'Unresolved Variance Accrual ($0.35M)', value: 0.3 }
        ]
      }
    ]
  };

  return (
    <div className="vibrant-card p-6" style={{ minHeight: '420px', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span className="badge-neon badge-neon-emerald">
              <GitCommit size={12} /> APACHE ECHARTS
            </span>
            <span className="badge-neon badge-neon-cyan">
              SANKEY MULTI-STAGE FLOW
            </span>
          </div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--text-primary)' }}>
            Enterprise Capital & Reconciliation Sankey Transmission
          </h3>
          <p style={{ fontSize: '12px', color: '#94a3b8' }}>
            End-to-end multi-dimensional tracking of corporate revenues, subledger clearing, and Avis multilateral netting eliminations.
          </p>
        </div>
        <span className="badge-neon badge-neon-violet">100% INTERACTIVE</span>
      </div>

      <div style={{ flex: 1, minHeight: '340px' }}>
        <ReactECharts option={option} style={{ width: '100%', height: '340px' }} />
      </div>
    </div>
  );
}
