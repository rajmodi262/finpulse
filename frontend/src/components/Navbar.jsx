import React from 'react';
import { 
  Activity, 
  ShieldCheck, 
  FileSpreadsheet, 
  RefreshCw, 
  Layers, 
  Clock,
  FileText, 
  Building, 
  Sparkles, 
  Cpu, 
  GitMerge,
  Search,
  Volume2,
  VolumeX,
  Box,
  Terminal,
  Table,
  Sun,
  Moon
} from 'lucide-react';
import { getExcelExportUrl } from '../services/api';
import { sound } from '../services/soundEffects';

export default function Navbar({ 
  activeTab, 
  setActiveTab, 
  selectedBukrs, 
  setSelectedBukrs, 
  onRefresh, 
  isLoading,
  onOpenCommandPalette,
  isSoundMuted,
  onToggleSound,
  themeMode = 'light',
  onToggleThemeMode
}) {
  const tabs = [
    { id: 'overview', label: 'Mission Control', icon: Activity, color: '#2563eb' },
    { id: 'three_studio', label: '3D Observatory', icon: Box, color: '#7c3aed', badge: '3D WEBGL' },
    { id: 'deeprecon', label: 'DeepRecon™ M×N', icon: GitMerge, color: '#059669', badge: 'NOVELTY 2' },
    { id: 'fingraph', label: 'FinGraph™', icon: Cpu, color: '#6366f1', badge: 'NOVELTY 1' },
    { id: 'sox_audit', label: 'SOX Studio', icon: ShieldCheck, color: '#e11d48' },
    { id: 'close_tracker', label: 'Period Runway', icon: Clock, color: '#9333ea' },
    { id: 'terminal', label: 'Cyber Terminal', icon: Terminal, color: '#d97706', badge: 'REPL' },
    { id: 'datagrid', label: 'BSEG Master Grid', icon: Table, color: '#0284c7' },
  ];

  const handleExportExcel = () => {
    sound.playSuccess();
    window.open(getExcelExportUrl(), '_blank');
  };

  const handleTabClick = (tabId) => {
    sound.playTabSwitch();
    setActiveTab(tabId);
  };

  const handleBukrsChange = (e) => {
    sound.playClick();
    setSelectedBukrs(e.target.value);
  };

  const isLight = themeMode === 'light';

  return (
    <header className="floating-dock sticky top-0 z-50 px-6 py-3.5" style={{
      borderBottom: isLight ? '1px solid rgba(226, 232, 240, 0.9)' : '1px solid rgba(255, 255, 255, 0.12)',
      background: isLight ? 'rgba(255, 255, 255, 0.92)' : 'rgba(5, 10, 24, 0.88)',
      backdropFilter: 'blur(24px)',
      WebkitBackdropFilter: 'blur(24px)',
      boxShadow: isLight ? '0 2px 10px rgba(0, 0, 0, 0.04)' : '0 10px 40px rgba(0, 0, 0, 0.6)'
    }}>
      <div style={{
        maxWidth: '1780px',
        margin: '0 auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        
        {/* Brand & Telemetry Badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div 
            onClick={() => { sound.playClick(); onOpenCommandPalette && onOpenCommandPalette(); }}
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 16px rgba(37, 99, 235, 0.3)',
              cursor: 'pointer'
            }}
            title="Open Universal Command Palette (Ctrl+K)"
          >
            <Sparkles size={20} color="#ffffff" />
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '1.3rem', fontWeight: '900', letterSpacing: '-0.02em', color: isLight ? '#0f172a' : '#ffffff' }}>
                Fin<span style={{ color: '#2563eb' }}>Pulse</span>
              </span>
              <span className="badge-neon badge-neon-violet" style={{ fontSize: '9px' }}>
                S/4HANA RTR 3.0
              </span>
            </div>
            <div style={{ fontSize: '11px', color: isLight ? '#64748b' : '#94a3b8', fontWeight: '500' }}>
              Autonomous Financial Intelligence Platform
            </div>
          </div>
        </div>

        {/* Central Navigation Workspaces */}
        <nav style={{
          display: 'flex',
          alignItems: 'center',
          gap: '3px',
          background: isLight ? 'rgba(241, 245, 249, 0.85)' : 'rgba(10, 16, 32, 0.9)',
          padding: '4px',
          borderRadius: '16px',
          border: isLight ? '1px solid rgba(203, 213, 225, 0.6)' : '1px solid rgba(255, 255, 255, 0.1)'
        }}>
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleTabClick(tab.id)}
                className={`tab-pill ${isActive ? 'active' : ''}`}
                style={{
                  color: isActive ? (isLight ? '#2563eb' : '#ffffff') : (isLight ? '#475569' : '#94a3b8'),
                  padding: '7px 12px',
                  fontSize: '12px',
                  fontWeight: isActive ? '700' : '600'
                }}
              >
                <Icon size={14} color={isActive ? tab.color : (isLight ? '#64748b' : '#64748b')} />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span style={{
                    fontSize: '8px',
                    fontFamily: 'var(--font-mono)',
                    padding: '2px 5px',
                    borderRadius: '4px',
                    background: tab.id === 'three_studio' ? 'rgba(124, 58, 237, 0.15)' : (tab.id === 'terminal' ? 'rgba(217, 119, 6, 0.15)' : 'rgba(5, 150, 105, 0.15)'),
                    color: tab.id === 'three_studio' ? '#7c3aed' : (tab.id === 'terminal' ? '#d97706' : '#059669'),
                    border: `1px solid ${tab.id === 'three_studio' ? '#c4b5fd' : (tab.id === 'terminal' ? '#fde68a' : '#a7f3d0')}`
                  }}>
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Controls: Light/Dark Switcher + Search + CoCode + Audio + Excel + Refresh */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          
          {/* Light / Dark Mode Toggle */}
          <button
            onClick={() => {
              sound.playClick();
              onToggleThemeMode && onToggleThemeMode();
            }}
            style={{
              padding: '8px 12px',
              borderRadius: '10px',
              background: isLight ? '#f1f5f9' : 'rgba(255, 255, 255, 0.08)',
              border: isLight ? '1px solid #cbd5e1' : '1px solid rgba(255, 255, 255, 0.15)',
              color: isLight ? '#0f172a' : '#ffffff',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '11px',
              fontWeight: '700',
              fontFamily: 'var(--font-mono)'
            }}
            title={isLight ? "Switch to Dark Mode" : "Switch to Light Mode"}
          >
            {isLight ? <Moon size={14} color="#2563eb" /> : <Sun size={14} color="#fbbf24" />}
            <span>{isLight ? 'Light Mode' : 'Dark Mode'}</span>
          </button>

          {/* Quick Search Bar (Ctrl+K) */}
          <button
            onClick={() => { sound.playClick(); onOpenCommandPalette && onOpenCommandPalette(); }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: isLight ? '#f1f5f9' : 'rgba(15, 23, 42, 0.85)',
              border: isLight ? '1px solid #cbd5e1' : '1px solid rgba(0, 242, 254, 0.3)',
              padding: '6px 12px',
              borderRadius: '10px',
              color: isLight ? '#475569' : '#94a3b8',
              fontSize: '11px',
              fontFamily: 'var(--font-mono)',
              cursor: 'pointer'
            }}
            title="Search accounts, documents, actions (Ctrl+K)"
          >
            <Search size={13} color="#2563eb" />
            <span>Ctrl+K</span>
          </button>

          {/* Facility Selector */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: isLight ? '#f1f5f9' : 'rgba(15, 23, 42, 0.85)',
            border: isLight ? '1px solid #cbd5e1' : '1px solid rgba(255, 255, 255, 0.1)',
            padding: '6px 10px',
            borderRadius: '10px'
          }}>
            <Building size={13} color="#2563eb" />
            <select
              value={selectedBukrs}
              onChange={handleBukrsChange}
              style={{
                background: 'transparent',
                color: '#2563eb',
                fontWeight: '700',
                fontSize: '11px',
                fontFamily: 'var(--font-mono)',
                border: 'none',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="ALL">ALL (Global)</option>
              <option value="US01">US01 (USA - USD)</option>
              <option value="EU02">EU02 (EUR - EUR)</option>
              <option value="AP03">AP03 (JPN - JPY)</option>
            </select>
          </div>

          {/* Audio Synthesizer Toggle */}
          <button
            onClick={() => {
              onToggleSound && onToggleSound();
              sound.playClick();
            }}
            style={{
              padding: '8px',
              borderRadius: '10px',
              background: isSoundMuted ? 'rgba(225, 29, 72, 0.1)' : 'rgba(5, 150, 105, 0.1)',
              border: isSoundMuted ? '1px solid rgba(225, 29, 72, 0.3)' : '1px solid rgba(5, 150, 105, 0.3)',
              color: isSoundMuted ? '#e11d48' : '#059669',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            title={isSoundMuted ? 'Unmute Cyber Audio' : 'Mute Cyber Audio'}
          >
            {isSoundMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
          </button>

          {/* Download Corporate Excel */}
          <button
            onClick={handleExportExcel}
            className="btn-emerald-gradient"
            style={{ padding: '6px 12px', fontSize: '11px' }}
            title="Download Corporate Multi-Tab Excel Audit Report"
          >
            <FileSpreadsheet size={13} />
            <span>Excel</span>
          </button>

          {/* Refresh Pipeline */}
          <button
            onClick={() => {
              sound.playScan();
              onRefresh();
            }}
            disabled={isLoading}
            style={{
              padding: '8px',
              borderRadius: '10px',
              background: isLight ? '#f1f5f9' : 'rgba(15, 23, 42, 0.85)',
              border: isLight ? '1px solid #cbd5e1' : '1px solid rgba(255, 255, 255, 0.1)',
              color: isLight ? '#0f172a' : '#f8fafc',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            title="Refresh Ingestion Stream"
          >
            <RefreshCw size={14} color={isLoading ? '#2563eb' : '#64748b'} className={isLoading ? 'animate-spin' : ''} />
          </button>

        </div>

      </div>
    </header>
  );
}
