import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import KpiCards from './components/KpiCards';
import ReconciliationMatrix from './components/ReconciliationMatrix';
import SoxAuditStudio from './components/SoxAuditStudio';
import PeriodEndClose from './components/PeriodEndClose';
import DocumentInspector from './components/DocumentInspector';
import FinGraphTopology from './components/FinGraphTopology';
import DeepReconWorkbench from './components/DeepReconWorkbench';
import LiveFinancialTicker from './components/LiveFinancialTicker';
import ThreeFinancialGlobe from './components/ThreeFinancialGlobe';
import ThreeStudio from './components/ThreeStudio';
import EChartsFinancialSankey from './components/EChartsFinancialSankey';
import ECharts3DRadarRisk from './components/ECharts3DRadarRisk';
import EChartsChartOfAccountsSunburst from './components/EChartsChartOfAccountsSunburst';
import EChartsLiquidityWaterfall from './components/EChartsLiquidityWaterfall';
import FinPulseTerminal from './components/FinPulseTerminal';
import BloombergDataGrid from './components/BloombergDataGrid';
import CyberneticBackground from './components/CyberneticBackground';
import CommandPaletteModal from './components/CommandPaletteModal';
import FloatingCommandDock from './components/FloatingCommandDock';
import { sound } from './services/soundEffects';
import { 
  fetchDashboardSummary, 
  fetchReconciliation, 
  fetchBenfordData, 
  fetchMlAnomalies, 
  fetchCloseTracker, 
  fetchGraphTopology, 
  fetchUserEntropy,
  getExcelExportUrl
} from './services/api';
import { 
  Building2, 
  Sparkles, 
  ArrowRight, 
  TrendingUp, 
  Cpu, 
  GitMerge, 
  RotateCw,
  Box,
  Terminal,
  Table
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedBukrs, setSelectedBukrs] = useState('ALL');
  const [dashboardData, setDashboardData] = useState(null);
  const [reconData, setReconData] = useState(null);
  const [benfordData, setBenfordData] = useState(null);
  const [mlAnomalies, setMlAnomalies] = useState([]);
  const [closeData, setCloseData] = useState(null);
  const [graphData, setGraphData] = useState(null);
  const [userEntropy, setUserEntropy] = useState([]);
  const [inspectorDocNo, setInspectorDocNo] = useState('100000001');
  const [isLoading, setIsLoading] = useState(true);

  // Environment Controls
  const [themeMode, setThemeMode] = useState(() => {
    return localStorage.getItem('finpulse_theme_mode') || 'light';
  });
  const [theme, setTheme] = useState('cyan');
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isSoundMuted, setIsSoundMuted] = useState(sound.isMuted);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', themeMode);
    localStorage.setItem('finpulse_theme_mode', themeMode);
  }, [themeMode]);

  const handleToggleThemeMode = () => {
    sound.playClick();
    setThemeMode((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  useEffect(() => {
    loadAllData();
  }, [selectedBukrs]);

  // Global Keyboard Shortcuts: Ctrl+K (Command Palette) & ` (Cyber Terminal)
  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      } else if (e.key === '`' && !['INPUT', 'TEXTAREA'].includes(e.target.tagName)) {
        e.preventDefault();
        sound.playTabSwitch();
        setActiveTab((prev) => prev === 'terminal' ? 'overview' : 'terminal');
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  const loadAllData = async () => {
    try {
      setIsLoading(true);
      const [dash, recon, benford, anom, close, graph, entropy] = await Promise.all([
        fetchDashboardSummary(selectedBukrs),
        fetchReconciliation(selectedBukrs),
        fetchBenfordData(selectedBukrs),
        fetchMlAnomalies(selectedBukrs),
        fetchCloseTracker(),
        fetchGraphTopology(selectedBukrs),
        fetchUserEntropy()
      ]);
      setDashboardData(dash);
      setReconData(recon);
      setBenfordData(benford);
      setMlAnomalies(anom);
      setCloseData(close);
      setGraphData(graph);
      setUserEntropy(entropy);
    } catch (err) {
      console.error("Failed to load platform data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectDocument = (belnr) => {
    sound.playClick();
    setInspectorDocNo(belnr);
    setActiveTab('doc_inspector');
  };

  const handleToggleSound = () => {
    const muted = sound.toggleMute();
    setIsSoundMuted(muted);
  };

  const handleExportExcel = () => {
    sound.playSuccess();
    window.open(getExcelExportUrl(), '_blank');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      
      {/* Dynamic 3D Perspective Cyber Grid & Interactive Constellation Canvas */}
      <CyberneticBackground themeMode={themeMode} />

      {/* Universal Command Palette Terminal (Ctrl+K) */}
      <CommandPaletteModal
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onNavigateTab={(tab) => {
          sound.playTabSwitch();
          setActiveTab(tab);
        }}
        onSelectDoc={handleSelectDocument}
        onSelectBukrs={(code) => {
          sound.playClick();
          setSelectedBukrs(code);
        }}
        onToggleSound={handleToggleSound}
        isSoundMuted={isSoundMuted}
        onExportExcel={handleExportExcel}
      />

      {/* Real-Time Cybernetic Bloomberg Telemetry Ticker */}
      <LiveFinancialTicker onSelectTab={(tab) => {
        sound.playTabSwitch();
        setActiveTab(tab);
      }} />

      {/* Top Frosted Navbar Dock */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        selectedBukrs={selectedBukrs}
        setSelectedBukrs={setSelectedBukrs}
        onRefresh={loadAllData}
        isLoading={isLoading}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        isSoundMuted={isSoundMuted}
        onToggleSound={handleToggleSound}
        themeMode={themeMode}
        onToggleThemeMode={handleToggleThemeMode}
      />

      {/* Main Workspace Container */}
      <main style={{ maxWidth: '1780px', width: '100%', margin: '0 auto', padding: '28px', flex: 1 }}>
        
        {/* Workspace 1: MISSION CONTROL (Executive Overview) */}
        {activeTab === 'overview' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
            {/* Cinematic Hero Section */}
            <HeroSection
              onSelectDocument={handleSelectDocument}
              setActiveTab={setActiveTab}
              dashboardData={dashboardData}
            />

            {/* Glowing Metric Cards */}
            <KpiCards
              data={dashboardData}
              setActiveTab={setActiveTab}
            />

            {/* Dual Apache ECharts Financial Flow & Risk Radar */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(520px, 1fr))', gap: '24px' }}>
              <EChartsFinancialSankey data={dashboardData} />
              <ECharts3DRadarRisk />
            </div>

            {/* Next-Gen ECharts Sunburst & Liquidity Waterfall Suite */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(520px, 1fr))', gap: '24px' }}>
              <EChartsChartOfAccountsSunburst onSelectAccount={(acct) => handleSelectDocument('100000001')} />
              <EChartsLiquidityWaterfall />
            </div>

            {/* Novelty Spotlight Cards (FinGraph + DeepRecon teaser) */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '20px' }}>
              
              <div 
                onClick={() => {
                  sound.playTabSwitch();
                  setActiveTab('three_studio');
                }}
                className="vibrant-card p-6 card-glow-cyan"
                style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <span className="badge-neon badge-neon-cyan">STUDIO: 3D OBSERVATORY</span>
                    <Box size={18} color="#00f2fe" />
                  </div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#ffffff', marginBottom: '6px' }}>
                    3D Volumetric VaR Surface & Constellation Globe
                  </h3>
                  <p style={{ fontSize: '13px', color: '#94a3b8', lineHeight: '1.6' }}>
                    Interactive WebGL 3D spatial observatory rendering mathematical Merton jump-diffusion liquidity terrains and multilateral netting arcs.
                  </p>
                </div>

                <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#00f2fe', fontSize: '12px', fontWeight: '700' }}>
                  <span>Launch 3D WebGL Studio</span>
                  <ArrowRight size={14} />
                </div>
              </div>

              <div 
                onClick={() => {
                  sound.playTabSwitch();
                  setActiveTab('deeprecon');
                }}
                className="vibrant-card p-6 card-glow-emerald"
                style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <span className="badge-neon badge-neon-emerald">NOVELTY 2: DEEPRECON™ ENGINE</span>
                    <GitMerge size={18} color="#34d399" />
                  </div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#ffffff', marginBottom: '6px' }}>
                    M×N Bipartite & Autonomous Double-Entry Solver
                  </h3>
                  <p style={{ fontSize: '13px', color: '#94a3b8', lineHeight: '1.6' }}>
                    Resolves complex split deliveries vs aggregated invoices, synthesizing balanced correcting journal vouchers with SAP S/4HANA BAPI payloads.
                  </p>
                </div>

                <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#34d399', fontSize: '12px', fontWeight: '700' }}>
                  <span>Launch Combinatorial Workbench & SAP BAPI</span>
                  <ArrowRight size={14} />
                </div>
              </div>

              <div 
                onClick={() => {
                  sound.playTabSwitch();
                  setActiveTab('terminal');
                }}
                className="vibrant-card p-6 card-glow-amber"
                style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <span className="badge-neon badge-neon-amber">CLI: S/4HANA TERMINAL</span>
                    <Terminal size={18} color="#fbbf24" />
                  </div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#ffffff', marginBottom: '6px' }}>
                    FinPulse Cyber REPL & T-Code Engine
                  </h3>
                  <p style={{ fontSize: '13px', color: '#94a3b8', lineHeight: '1.6' }}>
                    Interactive Bloomberg shell for typing SAP T-codes (/fb50, /mr11, /se16n), quantitative VaR queries, and Merkle audits. Press ` to toggle.
                  </p>
                </div>

                <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#fbbf24', fontSize: '12px', fontWeight: '700' }}>
                  <span>Launch Interactive Shell (`)</span>
                  <ArrowRight size={14} />
                </div>
              </div>

            </div>

            {/* Middle Section: Manufacturing Facilities & Netting Globe */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '24px' }}>
              
              {/* Multinational Facility Ledger Rollup */}
              <div className="vibrant-card p-6" style={{ gridColumn: 'span 2' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <div>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: '#ffffff', display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <Building2 size={20} color="#00f2fe" />
                      Multinational Manufacturing Plants & Ledger Entities
                    </h3>
                    <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                      S/4HANA company code ledger status, reconciliation variance vectors, and auto-match fidelity.
                    </p>
                  </div>
                  <span className="badge-neon badge-neon-cyan">LIVE TELEMETRY</span>
                </div>

                {/* Interactive Three.js 3D Constellation Globe */}
                <div style={{ 
                  marginBottom: '20px', 
                  background: 'radial-gradient(circle at center, rgba(14, 28, 54, 0.45) 0%, rgba(3, 7, 18, 0.85) 100%)', 
                  borderRadius: '16px', 
                  border: '1px solid rgba(0, 242, 254, 0.2)', 
                  overflow: 'hidden',
                  boxShadow: 'inset 0 0 40px rgba(0, 242, 254, 0.05), 0 8px 32px rgba(0, 0, 0, 0.5)'
                }}>
                  <ThreeFinancialGlobe selectedBukrs={selectedBukrs} onSelectBukrs={(code) => {
                    sound.playClick();
                    setSelectedBukrs(code);
                  }} />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
                  {(dashboardData?.company_breakdown || []).map((co) => {
                    const isSelected = selectedBukrs === co.code;
                    return (
                      <div
                        key={co.code}
                        onClick={() => {
                          sound.playClick();
                          setSelectedBukrs(co.code);
                        }}
                        className={`vibrant-card ${isSelected ? 'card-glow-cyan' : ''}`}
                        style={{
                          padding: '20px',
                          cursor: 'pointer',
                          background: isSelected ? 'rgba(0, 242, 254, 0.08)' : 'rgba(10, 15, 30, 0.7)',
                          border: isSelected ? '1px solid #00f2fe' : '1px solid rgba(255, 255, 255, 0.08)'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                          <span className="badge-neon badge-neon-violet">
                            {co.code}
                          </span>
                          <span style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', color: '#94a3b8', fontWeight: '700' }}>
                            {co.currency}
                          </span>
                        </div>

                        <h4 style={{ fontSize: '13px', fontWeight: '700', color: '#ffffff', marginBottom: '14px' }}>
                          {co.name}
                        </h4>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px', fontFamily: 'var(--font-mono)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8' }}>
                            <span>GL Balance:</span>
                            <span style={{ color: '#38bdf8', fontWeight: '700' }}>${co.gl_balance?.toLocaleString()}</span>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8' }}>
                            <span>Variance:</span>
                            <span style={{ color: '#fbbf24', fontWeight: '700' }}>${co.variance?.toLocaleString()}</span>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8', paddingTop: '6px', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
                            <span>Auto-Match:</span>
                            <span style={{ color: '#34d399', fontWeight: '700' }}>{co.match_rate}%</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Digital Transformation Impact Card */}
              <div className="vibrant-card p-6 card-glow-emerald" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                    <Sparkles size={20} color="#34d399" />
                    <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: '#ffffff' }}>
                      Digital Finance Transformation
                    </h3>
                  </div>
                  <p style={{ fontSize: '13px', color: '#cbd5e1', lineHeight: '1.7', marginBottom: '20px' }}>
                    FinPulse modernizes SAP FICO Record-to-Report workflows by replacing manual VLOOKUP spreadsheets with algorithmic reconciliation.
                  </p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{
                      background: 'rgba(15, 23, 42, 0.8)',
                      padding: '14px 18px',
                      borderRadius: '14px',
                      border: '1px solid rgba(16, 185, 129, 0.3)'
                    }}>
                      <div style={{ fontWeight: '700', color: '#34d399', fontSize: '13px', marginBottom: '2px' }}>
                        ⚡ 65% Accelerated Period Close
                      </div>
                      <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                        Automates BSIK/BSAK clearing reconciliations across global entities.
                      </p>
                    </div>

                    <div style={{
                      background: 'rgba(15, 23, 42, 0.8)',
                      padding: '14px 18px',
                      borderRadius: '14px',
                      border: '1px solid rgba(168, 85, 247, 0.3)'
                    }}>
                      <div style={{ fontWeight: '700', color: '#c084fc', fontSize: '13px', marginBottom: '2px' }}>
                        🛡️ Zero-Cost SOX Anomaly ML
                      </div>
                      <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                        Benford's Law & Isolation Forest detect fraudulent or manual entries without paid APIs.
                      </p>
                    </div>
                  </div>
                </div>

                <div style={{
                  marginTop: '20px',
                  paddingTop: '16px',
                  borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <span style={{ fontSize: '12px', color: '#94a3b8', fontFamily: 'var(--font-mono)' }}>
                    Role: SAP Finance Data Analyst
                  </span>
                  <button
                    onClick={() => {
                      sound.playTabSwitch();
                      setActiveTab('datagrid');
                    }}
                    className="btn-primary-gradient"
                    style={{ padding: '6px 14px', fontSize: '12px' }}
                  >
                    <span>View BSEG Grid</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>

            </div>

            {/* Reconciliation Snapshot */}
            {reconData && (
              <ReconciliationMatrix
                data={reconData}
                onSelectDocument={handleSelectDocument}
              />
            )}
          </div>
        )}

        {/* Workspace 2: 3D CYBERNETIC OBSERVATORY */}
        {activeTab === 'three_studio' && (
          <ThreeStudio
            graphData={graphData}
            selectedBukrs={selectedBukrs}
            onSelectBukrs={(code) => {
              sound.playClick();
              setSelectedBukrs(code);
            }}
          />
        )}

        {/* Workspace 3: DEEPRECON™ AUTONOMOUS SOLVER */}
        {activeTab === 'deeprecon' && (
          <DeepReconWorkbench />
        )}

        {/* Workspace 4: FINGRAPH™ TOPOLOGY */}
        {activeTab === 'fingraph' && (
          <FinGraphTopology
            graphData={graphData}
            userEntropy={userEntropy}
            onSelectDocument={handleSelectDocument}
          />
        )}

        {/* Workspace 5: SOX FORENSIC STUDIO */}
        {activeTab === 'sox_audit' && benfordData && (
          <SoxAuditStudio
            benfordData={benfordData}
            mlAnomalies={mlAnomalies}
            onSelectDocument={handleSelectDocument}
          />
        )}

        {/* Workspace 6: PERIOD-END CLOSE RUNWAY */}
        {activeTab === 'close_tracker' && closeData && (
          <PeriodEndClose
            data={closeData}
            onTaskUpdated={loadAllData}
          />
        )}

        {/* Workspace 7: FINPULSE CYBER TERMINAL (REPL) */}
        {activeTab === 'terminal' && (
          <FinPulseTerminal
            onNavigateTab={(tab) => {
              sound.playTabSwitch();
              setActiveTab(tab);
            }}
            onSelectTheme={setTheme}
            onToggleSound={handleToggleSound}
          />
        )}

        {/* Workspace 8: BLOOMBERG HIGH-DENSITY DATA GRID */}
        {activeTab === 'datagrid' && (
          <BloombergDataGrid
            onSelectDocument={handleSelectDocument}
            selectedBukrs={selectedBukrs}
            onSelectBukrs={(code) => {
              sound.playClick();
              setSelectedBukrs(code);
            }}
          />
        )}

        {/* Document Explorer Tab */}
        {activeTab === 'doc_inspector' && (
          <DocumentInspector
            initialDocNo={inspectorDocNo}
          />
        )}

      </main>

      {/* Floating Cybernetic Bottom Dock Controller */}
      <FloatingCommandDock
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        themeMode={themeMode}
        onToggleThemeMode={handleToggleThemeMode}
        isSoundMuted={isSoundMuted}
        onToggleSound={handleToggleSound}
        onExportExcel={handleExportExcel}
      />

      {/* Modern Floating Footer */}
      <footer style={{
        borderTop: themeMode === 'light' ? '1px solid rgba(203, 213, 225, 0.8)' : '1px solid rgba(255, 255, 255, 0.08)',
        background: themeMode === 'light' ? 'rgba(255, 255, 255, 0.92)' : 'rgba(5, 8, 20, 0.95)',
        padding: '20px 32px',
        marginTop: '60px'
      }}>
        <div style={{
          maxWidth: '1780px',
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
          fontSize: '13px',
          color: themeMode === 'light' ? '#64748b' : '#94a3b8'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontWeight: '800', color: themeMode === 'light' ? '#0f172a' : '#ffffff' }}>FinPulse</span>
            <span>•</span>
            <span style={{ color: themeMode === 'light' ? '#475569' : '#94a3b8' }}>Enterprise SAP S/4HANA Record-to-Report Platform</span>
            <span>•</span>
            <span className="badge-neon badge-neon-emerald">100% Free & Local AI</span>
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: themeMode === 'light' ? '#64748b' : '#64748b' }}>
            Press ` to toggle S/4HANA Terminal • Press Ctrl+K for Command Palette
          </div>
        </div>
      </footer>

    </div>
  );
}
