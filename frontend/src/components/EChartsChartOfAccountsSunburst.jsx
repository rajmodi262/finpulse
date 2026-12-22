import React, { useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { Layers, PieChart, Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';
import { sound } from '../services/soundEffects';

export default function EChartsChartOfAccountsSunburst({ onSelectAccount }) {
  const [selectedNode, setSelectedNode] = useState(null);
  const isLight = typeof document !== 'undefined' && document.documentElement.getAttribute('data-theme') !== 'dark';

  const sunburstData = [
    {
      name: 'Assets (100000-199999)',
      itemStyle: { color: '#00f2fe' },
      children: [
        {
          name: 'Current Assets',
          itemStyle: { color: '#38bdf8' },
          children: [
            { name: '100100 Cash & Bank', value: 4850200, itemStyle: { color: '#7dd3fc' }, desc: 'Liquid reserves in JPMorgan Chase USD' },
            { name: '110100 Trade AR', value: 1420500, itemStyle: { color: '#bae6fd' }, desc: 'Accounts receivable trade customer billings' },
            { name: '130100 Raw Inventory', value: 920000, itemStyle: { color: '#e0f2fe' }, desc: 'Optical glass blanks & silica inventory' }
          ]
        },
        {
          name: 'Intercompany Assets',
          itemStyle: { color: '#818cf8' },
          children: [
            { name: '199000 Interco Clearing', value: 180000, itemStyle: { color: '#a5b4fc' }, desc: 'Cross-subsidiary netting suspense' }
          ]
        }
      ]
    },
    {
      name: 'Liabilities (200000-299999)',
      itemStyle: { color: '#a855f7' },
      children: [
        {
          name: 'Trade Liabilities',
          itemStyle: { color: '#c084fc' },
          children: [
            { name: '210100 Accounts Payable', value: 2480300, itemStyle: { color: '#d8b4fe' }, desc: 'BSIK open items due to approved vendors' },
            { name: '211200 GR/IR Clearing', value: 355270, itemStyle: { color: '#f43f5e' }, desc: 'Goods Receipt / Invoice Receipt clearing gap' }
          ]
        },
        {
          name: 'Suspense Accounts',
          itemStyle: { color: '#f472b6' },
          children: [
            { name: '299900 Suspense Clearing', value: 45000, itemStyle: { color: '#fbcfe8' }, desc: 'Unassigned manual journal suspense' }
          ]
        }
      ]
    },
    {
      name: 'Expenses & P&L (500000-699999)',
      itemStyle: { color: '#fbbf24' },
      children: [
        {
          name: 'Direct COGS',
          itemStyle: { color: '#f59e0b' },
          children: [
            { name: '500100 Raw Material COGS', value: 1850000, itemStyle: { color: '#fde68a' }, desc: 'High-purity silica & chemical raw costs' },
            { name: '500200 Direct Manufacturing', value: 620000, itemStyle: { color: '#fef3c7' }, desc: 'Melting furnace electricity & machinery' }
          ]
        },
        {
          name: 'SG&A OPEX',
          itemStyle: { color: '#34d399' },
          children: [
            { name: '600100 Logistics & Freight', value: 380000, itemStyle: { color: '#6ee7b7' }, desc: 'Global transatlantic maritime logistics' },
            { name: '600200 Plant Maintenance', value: 240000, itemStyle: { color: '#a7f3d0' }, desc: 'Facility preventative maintenance' }
          ]
        }
      ]
    }
  ];

  const option = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      backgroundColor: isLight ? '#ffffff' : 'rgba(5, 10, 25, 0.95)',
      borderColor: isLight ? '#cbd5e1' : 'rgba(0, 242, 254, 0.4)',
      textStyle: { color: isLight ? '#0f172a' : '#ffffff', fontFamily: 'var(--font-mono)', fontSize: 12 },
      formatter: (params) => {
        const valStr = params.value ? `$${params.value.toLocaleString()}` : '';
        return `
          <div style="font-weight: 800; color: ${isLight ? '#2563eb' : '#00f2fe'}; margin-bottom: 4px;">${params.name}</div>
          <div style="color: ${isLight ? '#475569' : '#94a3b8'}; font-size: 11px;">${params.data.desc || 'Chart of Accounts Tier'}</div>
          ${valStr ? `<div style="font-weight: 700; color: ${isLight ? '#059669' : '#34d399'}; margin-top: 6px; font-size: 13px;">Balance: ${valStr}</div>` : ''}
        `;
      }
    },
    series: [
      {
        type: 'sunburst',
        data: sunburstData,
        radius: ['14%', '92%'],
        sort: null,
        emphasis: {
          focus: 'ancestor',
          itemStyle: {
            shadowBlur: 20,
            shadowColor: isLight ? 'rgba(37, 99, 235, 0.3)' : 'rgba(0, 242, 254, 0.6)'
          }
        },
        levels: [
          {},
          {
            r0: '14%',
            r: '38%',
            itemStyle: { borderWidth: 2, borderColor: isLight ? '#ffffff' : 'rgba(5, 8, 20, 0.9)' },
            label: { rotate: 'radial', color: '#ffffff', fontWeight: '800', fontSize: 11 }
          },
          {
            r0: '38%',
            r: '66%',
            itemStyle: { borderWidth: 2, borderColor: isLight ? '#ffffff' : 'rgba(5, 8, 20, 0.9)' },
            label: { rotate: 'radial', color: '#ffffff', fontSize: 10, fontWeight: '600' }
          },
          {
            r0: '66%',
            r: '92%',
            itemStyle: { borderWidth: 2, borderColor: isLight ? '#ffffff' : 'rgba(5, 8, 20, 0.9)' },
            label: { color: '#ffffff', fontSize: 10, minAngle: 12 }
          }
        ]
      }
    ]
  };

  const onChartClick = (params) => {
    sound.playClick();
    setSelectedNode(params.data);
    if (onSelectAccount && params.data.name.match(/\d{6}/)) {
      const acct = params.data.name.match(/\d{6}/)[0];
      onSelectAccount(acct);
    }
  };

  return (
    <div className="vibrant-card p-6" style={{
      background: 'var(--bg-surface)',
      border: '1px solid var(--border-glass)',
      boxShadow: 'var(--card-shadow)',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between'
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span className="badge-neon badge-neon-cyan">
              <PieChart size={12} /> SAP CHART OF ACCOUNTS (SKA1)
            </span>
            <span className="badge-neon badge-neon-violet">
              <Layers size={12} /> 3-TIER SUNBURST
            </span>
          </div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--text-primary)' }}>
            Multi-Tier G/L Account Hierarchy & Capital Absorption
          </h3>
          <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            Click sectors to zoom into nested subledgers • Red sector highlights GR/IR variance suspense.
          </p>
        </div>

        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>TOTAL LEDGER REACH</div>
          <div style={{ fontSize: '1.3rem', fontWeight: '800', color: 'var(--blue-electric)', fontFamily: 'var(--font-mono)' }}>$12,471,270</div>
        </div>
      </div>

      {/* Sunburst Canvas */}
      <div style={{ height: '420px', width: '100%' }}>
        <ReactECharts
          option={option}
          style={{ height: '100%', width: '100%' }}
          onEvents={{ click: onChartClick }}
        />
      </div>

      {/* Selected Account Drilldown Bar */}
      <div style={{
        marginTop: '12px',
        padding: '10px 16px',
        borderRadius: '12px',
        background: 'var(--bg-surface-elevated)',
        border: '1px solid var(--border-glass)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontSize: '12px',
        fontFamily: 'var(--font-mono)'
      }}>
        {selectedNode ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ color: '#00f2fe', fontWeight: '700' }}>INSPECTING: {selectedNode.name}</span>
            <span style={{ color: '#94a3b8' }}>— {selectedNode.desc || 'Category'}</span>
            {selectedNode.value && (
              <span style={{ color: '#34d399', fontWeight: '700' }}>(${selectedNode.value.toLocaleString()})</span>
            )}
          </div>
        ) : (
          <div style={{ color: '#64748b' }}>
            Click any account wedge above to inspect S/4HANA journal balance and variance status
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#c084fc' }}>
          <ShieldCheck size={14} />
          <span>Universal Journal BKPF Synchronized</span>
        </div>
      </div>
    </div>
  );
}
