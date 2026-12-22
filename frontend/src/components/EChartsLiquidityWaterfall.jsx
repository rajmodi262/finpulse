import React from 'react';
import ReactECharts from 'echarts-for-react';
import { TrendingUp, DollarSign, ArrowDownRight, ArrowUpRight, ShieldCheck } from 'lucide-react';

export default function EChartsLiquidityWaterfall() {
  const isLight = typeof document !== 'undefined' && document.documentElement.getAttribute('data-theme') !== 'dark';

  const steps = [
    { name: 'Gross Revenue Inflow', amount: 8450000, type: 'positive' },
    { name: 'Raw Material GR/IR', amount: -3210000, type: 'negative' },
    { name: 'Manufacturing OPEX', amount: -1140000, type: 'negative' },
    { name: 'Avis Netting Credits', amount: 480000, type: 'positive' },
    { name: 'GR/IR Suspense Gap', amount: -355270, type: 'negative' },
    { name: 'Net Free Cash Reserve', amount: 4224730, type: 'total' }
  ];

  // Helper arrays for ECharts waterfall (base, positive, negative, total)
  const categories = steps.map(s => s.name);
  const baseData = [0, 8450000 - 3210000, 5240000 - 1140000, 4100000, 4100000 + 480000 - 355270, 0];
  const flowData = [8450000, 3210000, 1140000, 480000, 355270, 4224730];

  const option = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: isLight ? '#ffffff' : 'rgba(5, 10, 25, 0.95)',
      borderColor: isLight ? '#cbd5e1' : 'rgba(0, 242, 254, 0.4)',
      textStyle: { color: isLight ? '#0f172a' : '#ffffff', fontFamily: 'var(--font-mono)' },
      formatter: (params) => {
        const p = params[1] || params[0];
        const step = steps[p.dataIndex];
        const isNeg = step.amount < 0;
        return `
          <div style="font-weight: 800; color: ${isLight ? '#2563eb' : '#00f2fe'}; margin-bottom: 4px;">${step.name}</div>
          <div style="font-size: 14px; font-weight: 700; color: ${isNeg ? '#e11d48' : '#059669'};">
            ${isNeg ? '-' : '+'}$${Math.abs(step.amount).toLocaleString()}
          </div>
        `;
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '12%',
      top: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: categories,
      axisLabel: {
        color: isLight ? '#475569' : '#94a3b8',
        fontSize: 11,
        fontFamily: 'var(--font-mono)',
        interval: 0,
        rotate: 15
      },
      axisLine: { lineStyle: { color: isLight ? 'rgba(203, 213, 225, 0.8)' : 'rgba(255, 255, 255, 0.1)' } }
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        color: isLight ? '#475569' : '#94a3b8',
        fontSize: 10,
        fontFamily: 'var(--font-mono)',
        formatter: (val) => `$${(val / 1000000).toFixed(1)}M`
      },
      splitLine: { lineStyle: { color: isLight ? 'rgba(203, 213, 225, 0.4)' : 'rgba(255, 255, 255, 0.05)' } }
    },
    series: [
      {
        name: 'Placeholder',
        type: 'bar',
        stack: 'Total',
        silent: true,
        itemStyle: { borderColor: 'transparent', color: 'transparent' },
        data: baseData
      },
      {
        name: 'Liquidity Flow',
        type: 'bar',
        stack: 'Total',
        data: flowData.map((val, idx) => {
          const step = steps[idx];
          if (step.type === 'positive') {
            return { value: val, itemStyle: { color: isLight ? '#2563eb' : '#00f2fe', borderRadius: [6, 6, 0, 0] } };
          } else if (step.type === 'negative') {
            return { value: val, itemStyle: { color: isLight ? '#e11d48' : '#f43f5e', borderRadius: [0, 0, 6, 6] } };
          } else {
            return { value: val, itemStyle: { color: isLight ? '#059669' : '#34d399', borderRadius: [6, 6, 0, 0] } };
          }
        }),
        label: {
          show: true,
          position: 'top',
          color: isLight ? '#0f172a' : '#ffffff',
          fontFamily: 'var(--font-mono)',
          fontSize: 11,
          fontWeight: '700',
          formatter: (params) => {
            const step = steps[params.dataIndex];
            const sign = step.amount < 0 ? '-' : '+';
            return `${sign}$${(Math.abs(step.amount) / 1000).toFixed(0)}k`;
          }
        }
      }
    ]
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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span className="badge-neon badge-neon-emerald">
              <TrendingUp size={12} /> TREASURY RUNWAY
            </span>
            <span className="badge-neon badge-neon-cyan">
              <DollarSign size={12} /> CASH WATERFALL
            </span>
          </div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--text-primary)' }}>
            Operating Liquidity Bridge & Net Working Capital
          </h3>
          <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            Deconstructs Gross S/4HANA inflows against GR/IR disbursements and netting eliminations.
          </p>
        </div>

        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>NET FREE CASH</div>
          <div style={{ fontSize: '1.3rem', fontWeight: '800', color: 'var(--emerald-neon)', fontFamily: 'var(--font-mono)' }}>$4,224,730</div>
        </div>
      </div>

      {/* Waterfall Canvas */}
      <div style={{ height: '320px', width: '100%' }}>
        <ReactECharts option={option} style={{ height: '100%', width: '100%' }} />
      </div>

      {/* Summary Chips */}
      <div style={{
        marginTop: '10px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '10px 16px',
        borderRadius: '12px',
        background: 'var(--bg-surface-elevated)',
        border: '1px solid var(--border-glass)',
        fontSize: '11px',
        fontFamily: 'var(--font-mono)'
      }}>
        <div style={{ display: 'flex', gap: '16px' }}>
          <span style={{ color: 'var(--blue-electric)' }}>▲ Inflows: +$8.93M</span>
          <span style={{ color: 'var(--coral-sunset)' }}>▼ Disbursements: -$4.71M</span>
        </div>
        <div style={{ color: 'var(--emerald-neon)', fontWeight: '700' }}>
          Liquidity Runway: 8.4 Months Post-Close
        </div>
      </div>
    </div>
  );
}
