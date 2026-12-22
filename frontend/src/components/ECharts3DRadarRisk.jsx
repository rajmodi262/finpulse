import React from 'react';
import ReactECharts from 'echarts-for-react';
import { ShieldCheck, Cpu, AlertTriangle } from 'lucide-react';

export default function ECharts3DRadarRisk() {
  const isLight = typeof document !== 'undefined' && document.documentElement.getAttribute('data-theme') !== 'dark';

  const option = {
    backgroundColor: 'transparent',
    tooltip: {
      backgroundColor: isLight ? '#ffffff' : '#0b1329',
      borderColor: isLight ? '#cbd5e1' : 'rgba(168, 85, 247, 0.4)',
      textStyle: {
        color: isLight ? '#0f172a' : '#f8fafc',
        fontFamily: 'JetBrains Mono',
        fontSize: 12
      }
    },
    radar: {
      indicator: [
        { name: 'Spectral Bipartitioning (λ₂)', max: 100 },
        { name: 'Nigrini 2-Digit MAD', max: 100 },
        { name: 'Shannon SoD Entropy', max: 100 },
        { name: 'Petri-Net Replay Fitness', max: 100 },
        { name: 'RPCA Subspace Energy', max: 100 },
        { name: 'Monte Carlo Solvency', max: 100 },
        { name: 'Merkle-DAG Immutability', max: 100 }
      ],
      shape: 'circle',
      splitNumber: 4,
      axisName: {
        color: isLight ? '#334155' : '#94a3b8',
        fontFamily: 'Plus Jakarta Sans',
        fontSize: 10,
        fontWeight: 'bold'
      },
      splitLine: {
        lineStyle: {
          color: isLight ? [
            'rgba(203, 213, 225, 0.4)',
            'rgba(203, 213, 225, 0.6)',
            'rgba(203, 213, 225, 0.8)',
            'rgba(37, 99, 235, 0.3)'
          ] : [
            'rgba(255, 255, 255, 0.05)',
            'rgba(255, 255, 255, 0.08)',
            'rgba(255, 255, 255, 0.12)',
            'rgba(0, 242, 254, 0.25)'
          ]
        }
      },
      splitArea: {
        show: true,
        areaStyle: {
          color: isLight 
            ? ['rgba(241, 245, 249, 0.6)', 'rgba(255, 255, 255, 0.4)'] 
            : ['rgba(13, 19, 38, 0.4)', 'rgba(22, 31, 60, 0.2)']
        }
      },
      axisLine: {
        lineStyle: {
          color: isLight ? 'rgba(203, 213, 225, 0.8)' : 'rgba(255, 255, 255, 0.15)'
        }
      }
    },
    series: [
      {
        name: 'FinPulse S/4HANA Forensic Radar',
        type: 'radar',
        data: [
          {
            value: [92, 88, 76, 86, 99, 100, 100],
            name: 'Active Platform Health (FY2026)',
            symbol: 'circle',
            symbolSize: 6,
            lineStyle: {
              width: 2.5,
              color: '#00f2fe'
            },
            itemStyle: {
              color: '#00f2fe',
              borderColor: '#ffffff',
              borderWidth: 1.5
            },
            areaStyle: {
              color: {
                type: 'radial',
                x: 0.5,
                y: 0.5,
                r: 0.5,
                colorStops: [
                  { offset: 0, color: 'rgba(0, 242, 254, 0.1)' },
                  { offset: 1, color: 'rgba(168, 85, 247, 0.35)' }
                ]
              }
            }
          },
          {
            value: [50, 45, 55, 60, 70, 75, 50],
            name: 'Legacy ERP Baseline (Target)',
            symbol: 'none',
            lineStyle: {
              width: 1.5,
              type: 'dashed',
              color: '#64748b'
            },
            areaStyle: {
              color: 'rgba(100, 116, 139, 0.08)'
            }
          }
        ]
      }
    ]
  };

  return (
    <div className="vibrant-card p-6" style={{ minHeight: '420px', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span className="badge-neon badge-neon-violet">
              <Cpu size={12} /> APACHE ECHARTS RADAR
            </span>
            <span className="badge-neon badge-neon-cyan">
              MULTI-AXIS AUDIT
            </span>
          </div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--text-primary)' }}>
            7-Axis Forensic Integrity & SOX Topology
          </h3>
          <p style={{ fontSize: '12px', color: '#94a3b8' }}>
            Multi-axial comparison of spectral graph connectivity, Benford MAD, Petri conformance, and Merkle immutability.
          </p>
        </div>
        
        <div style={{
          background: 'rgba(16, 185, 129, 0.1)',
          border: '1px solid rgba(16, 185, 129, 0.3)',
          borderRadius: '10px',
          padding: '6px 14px',
          textAlign: 'right'
        }}>
          <span style={{ fontSize: '10px', color: '#94a3b8', display: 'block', textTransform: 'uppercase' }}>OVERALL AUDIT SCORE</span>
          <span style={{ fontSize: '1.2rem', fontWeight: '800', color: '#34d399', fontFamily: 'var(--font-mono)' }}>98.4 / 100 (AAA)</span>
        </div>
      </div>

      <div style={{ flex: 1, minHeight: '340px' }}>
        <ReactECharts option={option} style={{ width: '100%', height: '340px' }} />
      </div>
    </div>
  );
}
