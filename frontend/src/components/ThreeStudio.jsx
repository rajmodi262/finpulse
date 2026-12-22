import React, { useState } from 'react';
import ThreeVolumetricSurface from './ThreeVolumetricSurface';
import FinGraph3DView from './FinGraph3DView';
import ThreeFinancialGlobe from './ThreeFinancialGlobe';
import ThreeAnomalyCosmos from './ThreeAnomalyCosmos';
import ThreeBenfordCrystalTower from './ThreeBenfordCrystalTower';
import ThreeReconHelixBridge from './ThreeReconHelixBridge';
import ThreeCloseTimelineTunnel from './ThreeCloseTimelineTunnel';
import { 
  Box, 
  Globe, 
  Share2, 
  Layers, 
  Sparkles, 
  Zap, 
  ShieldCheck, 
  TrendingUp, 
  RotateCw,
  Atom,
  BarChart3,
  Dna,
  Rocket
} from 'lucide-react';
import { sound } from '../services/soundEffects';

export default function ThreeStudio({ graphData, selectedBukrs, onSelectBukrs }) {
  const [studioMode, setStudioMode] = useState('volumetric_surface');

  const modes = [
    {
      id: 'volumetric_surface',
      label: 'VaR Surface',
      icon: Box,
      badge: 'QUANT METRIC',
      desc: 'Merton jump-diffusion liquidity deficit terrain across FX shock & horizon',
      color: '#00f2fe'
    },
    {
      id: 'account_force',
      label: 'Force Topology',
      icon: Share2,
      badge: 'TOPOLOGY GRAPH',
      desc: '3D WebGL node-link graph with circular wash-trade cycle CYC-001 orbit',
      color: '#f43f5e'
    },
    {
      id: 'global_globe',
      label: 'Netting Globe',
      icon: Globe,
      badge: 'MULTINATIONAL',
      desc: 'Multilateral Avis intercompany clearing streams and plant beacons',
      color: '#a855f7'
    },
    {
      id: 'anomaly_cosmos',
      label: 'Anomaly Cosmos',
      icon: Atom,
      badge: 'ML FORENSICS',
      desc: '420 journal entries as particles — anomalous orbs orbit the crimson danger vortex',
      color: '#f43f5e'
    },
    {
      id: 'benford_crystal',
      label: 'Benford Crystals',
      icon: BarChart3,
      badge: 'DIGIT ANALYSIS',
      desc: '9 glowing crystal columns — observed vs expected Benford distribution with deviation fountains',
      color: '#fbbf24'
    },
    {
      id: 'recon_helix',
      label: 'Recon Helix',
      icon: Dna,
      badge: 'GL ↔ SUBLEDGER',
      desc: 'Double-helix DNA bridge — GL & Subledger strands with color-coded matching rungs',
      color: '#a855f7'
    },
    {
      id: 'close_tunnel',
      label: 'Close Tunnel',
      icon: Rocket,
      badge: 'PERIOD-END',
      desc: 'Fly through the close corridor — each SAP milestone is a glowing archway gate',
      color: '#34d399'
    }
  ];

  const handleModeChange = (modeId) => {
    sound.playTabSwitch();
    setStudioMode(modeId);
  };

  const activeMode = modes.find(m => m.id === studioMode);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Studio Header & Mode Switcher Dock */}
      <div className="vibrant-card p-6" style={{
        background: 'var(--bg-surface)',
        border: '1px solid var(--border-glass)',
        boxShadow: 'var(--card-shadow)',
        borderRadius: '20px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '18px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
              <span className="badge-neon badge-neon-cyan">
                <Sparkles size={12} /> THREE.JS WEBGL OBSERVATORY
              </span>
              <span className="badge-neon badge-neon-violet">
                <Zap size={12} /> HARDWARE ACCELERATED
              </span>
              <span className="badge-neon badge-neon-emerald">
                <Layers size={12} /> 7 PROJECTIONS
              </span>
            </div>
            <h2 style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
              FinPulse 3D Cybernetic Observatory
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              Institutional 3D spatial analytics engineered for high-density SAP financial telemetry and topological inspection.
            </p>
          </div>
        </div>

        {/* Mode Switcher Grid */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', 
          gap: '8px', 
          marginBottom: '14px' 
        }}>
          {modes.map((m) => {
            const Icon = m.icon;
            const isActive = studioMode === m.id;
            return (
              <button
                key={m.id}
                onClick={() => handleModeChange(m.id)}
                style={{
                  padding: '12px 14px',
                  borderRadius: '12px',
                  background: isActive 
                    ? `linear-gradient(135deg, ${m.color}22 0%, ${m.color}11 100%)` 
                    : 'var(--bg-surface-elevated)',
                  border: isActive ? `1.5px solid ${m.color}` : '1px solid var(--border-glass)',
                  color: isActive ? m.color : 'var(--text-secondary)',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  gap: '6px',
                  fontSize: '12px',
                  fontWeight: '700',
                  fontFamily: 'var(--font-mono)',
                  boxShadow: isActive ? `0 4px 20px ${m.color}25` : 'none',
                  transition: 'all 0.25s ease',
                  textAlign: 'left'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', width: '100%' }}>
                  <Icon size={15} color={isActive ? m.color : 'var(--text-muted)'} />
                  <span style={{ fontSize: '11px', fontWeight: '800' }}>{m.label}</span>
                </div>
                <span style={{ 
                  fontSize: '9px', 
                  fontWeight: '700', 
                  color: isActive ? m.color : 'var(--text-subtle)', 
                  opacity: isActive ? 1 : 0.7,
                  letterSpacing: '0.04em'
                }}>
                  {m.badge}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Mode Summary Ribbon */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '10px 16px',
          borderRadius: '12px',
          background: 'var(--bg-surface-elevated)',
          border: '1px solid var(--border-glass)',
          fontSize: '12px',
          color: 'var(--text-secondary)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ color: activeMode?.color || 'var(--cyan-neon)', fontWeight: '700', fontFamily: 'var(--font-mono)' }}>ACTIVE PROJECTION:</span>
            <span>{activeMode?.desc}</span>
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', color: 'var(--emerald-neon)', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--emerald-neon)' }} />
            <span>WebGL 2.0 Active • 60 FPS</span>
          </div>
        </div>
      </div>

      {/* Main 3D Canvas Projection Viewport */}
      <div>
        {studioMode === 'volumetric_surface' && (
          <ThreeVolumetricSurface />
        )}

        {studioMode === 'account_force' && (
          <FinGraph3DView graphData={graphData} />
        )}

        {studioMode === 'global_globe' && (
          <div style={{
            background: 'var(--bg-surface)',
            borderRadius: '20px',
            border: '1px solid var(--border-glass)',
            boxShadow: 'var(--card-shadow)',
            overflow: 'hidden'
          }}>
            <ThreeFinancialGlobe selectedBukrs={selectedBukrs} onSelectBukrs={onSelectBukrs} />
          </div>
        )}

        {studioMode === 'anomaly_cosmos' && (
          <ThreeAnomalyCosmos />
        )}

        {studioMode === 'benford_crystal' && (
          <ThreeBenfordCrystalTower />
        )}

        {studioMode === 'recon_helix' && (
          <ThreeReconHelixBridge />
        )}

        {studioMode === 'close_tunnel' && (
          <ThreeCloseTimelineTunnel />
        )}
      </div>

    </div>
  );
}
