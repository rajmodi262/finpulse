import React, { useState } from 'react';
import { 
  Zap, 
  Command, 
  Volume2, 
  VolumeX, 
  Palette, 
  FileSpreadsheet, 
  CheckCircle2, 
  Activity, 
  Sparkles,
  Sun,
  Moon
} from 'lucide-react';
import { sound } from '../services/soundEffects';

export default function FloatingCommandDock({ 
  onOpenCommandPalette, 
  themeMode = 'light', 
  onToggleThemeMode, 
  isSoundMuted, 
  onToggleSound, 
  onExportExcel 
}) {
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationToast, setSimulationToast] = useState(null);

  const isLight = themeMode === 'light';

  const handleSimulateLiveBatch = () => {
    sound.playScan();
    setIsSimulating(true);

    setTimeout(() => {
      sound.playSuccess();
      setIsSimulating(false);
      const randomBelnr = '100000' + Math.floor(100 + Math.random() * 900);
      const amount = (Math.random() * 85000 + 15000).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      setSimulationToast(`⚡ Live SAP Inflow: Doc #${randomBelnr} posted for $${amount} (Cleared)`);

      setTimeout(() => {
        setSimulationToast(null);
      }, 4000);
    }, 900);
  };

  return (
    <>
      {/* Dynamic Toast Notification for Live Ingestion */}
      {simulationToast && (
        <div style={{
          position: 'fixed',
          bottom: '84px',
          right: '32px',
          zIndex: 9990,
          background: isLight ? '#ffffff' : 'rgba(5, 15, 35, 0.95)',
          border: isLight ? '1px solid #2563eb' : '1px solid #00f2fe',
          boxShadow: isLight ? '0 10px 30px rgba(37, 99, 235, 0.15)' : '0 10px 40px rgba(0, 242, 254, 0.3)',
          borderRadius: '14px',
          padding: '12px 20px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          color: isLight ? '#0f172a' : '#ffffff',
          fontSize: '13px',
          fontWeight: '600',
          fontFamily: 'var(--font-mono)',
          animation: 'fadeInUp 0.3s ease'
        }}>
          <CheckCircle2 size={18} color={isLight ? '#2563eb' : '#00f2fe'} />
          <span>{simulationToast}</span>
        </div>
      )}

      {/* Floating Bottom Dock */}
      <div style={{
        position: 'fixed',
        bottom: '20px',
        right: '28px',
        zIndex: 9980,
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        background: isLight ? 'rgba(255, 255, 255, 0.94)' : 'rgba(5, 10, 26, 0.88)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        border: isLight ? '1px solid rgba(203, 213, 225, 0.9)' : '1px solid rgba(255, 255, 255, 0.14)',
        boxShadow: isLight ? '0 10px 30px rgba(0, 0, 0, 0.08)' : '0 15px 45px rgba(0, 0, 0, 0.7), 0 0 25px rgba(0, 242, 254, 0.12)',
        borderRadius: '16px',
        padding: '8px 14px'
      }}>
        
        {/* Live Pipeline Telemetry Indicator */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          paddingRight: '12px',
          borderRight: isLight ? '1px solid rgba(203, 213, 225, 0.8)' : '1px solid rgba(255, 255, 255, 0.1)'
        }}>
          <span style={{
            position: 'relative',
            display: 'flex',
            height: '10px',
            width: '10px'
          }}>
            <span style={{
              animation: 'ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite',
              position: 'absolute',
              display: 'inline-flex',
              height: '100%',
              width: '100%',
              borderRadius: '9999px',
              backgroundColor: '#10b981',
              opacity: 0.75
            }} />
            <span style={{
              position: 'relative',
              display: 'inline-flex',
              borderRadius: '9999px',
              height: '10px',
              width: '10px',
              backgroundColor: '#059669'
            }} />
          </span>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '10px', fontWeight: '800', color: isLight ? '#0f172a' : '#ffffff', fontFamily: 'var(--font-mono)' }}>
              S/4HANA RFC ACTIVE
            </span>
            <span style={{ fontSize: '9px', color: isLight ? '#64748b' : '#94a3b8', fontFamily: 'var(--font-mono)' }}>
              338 TX • 12ms Latency
            </span>
          </div>
        </div>

        {/* Action: Simulate Real-time S/4HANA Inflow */}
        <button
          onClick={handleSimulateLiveBatch}
          disabled={isSimulating}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: isLight ? 'rgba(37, 99, 235, 0.08)' : 'linear-gradient(135deg, rgba(0, 242, 254, 0.2) 0%, rgba(79, 172, 254, 0.1) 100%)',
            border: isLight ? '1px solid rgba(37, 99, 235, 0.3)' : '1px solid rgba(0, 242, 254, 0.4)',
            color: isLight ? '#2563eb' : '#00f2fe',
            padding: '6px 12px',
            borderRadius: '10px',
            fontSize: '11px',
            fontWeight: '700',
            fontFamily: 'var(--font-mono)',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
          title="Simulate live incoming SAP IDoc/RFC postings"
        >
          <Zap size={13} className={isSimulating ? 'animate-spin' : ''} />
          <span>{isSimulating ? 'Ingesting...' : 'Simulate Feed'}</span>
        </button>

        {/* Action: Command Palette Launcher */}
        <button
          onClick={() => {
            sound.playClick();
            onOpenCommandPalette();
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: isLight ? '#f1f5f9' : 'rgba(255, 255, 255, 0.05)',
            border: isLight ? '1px solid #cbd5e1' : '1px solid rgba(255, 255, 255, 0.1)',
            color: isLight ? '#334155' : '#e2e8f0',
            padding: '6px 10px',
            borderRadius: '10px',
            fontSize: '11px',
            fontFamily: 'var(--font-mono)',
            cursor: 'pointer'
          }}
          title="Open Universal Command Palette (Ctrl+K)"
        >
          <Command size={13} color={isLight ? '#2563eb' : '#38bdf8'} />
          <span>Ctrl+K</span>
        </button>

        {/* Action: Light/Dark Mode Switcher */}
        <button
          onClick={() => {
            sound.playClick();
            onToggleThemeMode && onToggleThemeMode();
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            background: isLight ? '#f1f5f9' : 'rgba(255, 255, 255, 0.05)',
            border: isLight ? '1px solid #cbd5e1' : '1px solid rgba(255, 255, 255, 0.1)',
            color: isLight ? '#2563eb' : '#fbbf24',
            cursor: 'pointer'
          }}
          title={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
        >
          {isLight ? <Moon size={14} /> : <Sun size={14} />}
        </button>

        {/* Action: Sound Synthesizer Toggle */}
        <button
          onClick={() => {
            onToggleSound();
            sound.playClick();
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            background: isSoundMuted ? 'rgba(225, 29, 72, 0.1)' : 'rgba(5, 150, 105, 0.1)',
            border: isSoundMuted ? '1px solid rgba(225, 29, 72, 0.3)' : '1px solid rgba(5, 150, 105, 0.3)',
            color: isSoundMuted ? '#e11d48' : '#059669',
            cursor: 'pointer'
          }}
          title={isSoundMuted ? 'Unmute Cyber Audio' : 'Mute Cyber Audio'}
        >
          {isSoundMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
        </button>

        {/* Action: Full Corporate Excel Export */}
        <button
          onClick={() => {
            sound.playSuccess();
            onExportExcel();
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            background: 'rgba(5, 150, 105, 0.1)',
            border: '1px solid rgba(5, 150, 105, 0.3)',
            color: '#059669',
            cursor: 'pointer'
          }}
          title="Download Corporate Multi-Tab Audit Excel"
        >
          <FileSpreadsheet size={14} />
        </button>

      </div>
    </>
  );
}
