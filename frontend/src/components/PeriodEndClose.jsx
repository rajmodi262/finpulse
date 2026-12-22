import React, { useState, useEffect } from 'react';
import { 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight, 
  Play, 
  Calendar, 
  TrendingUp, 
  User, 
  FileText,
  Activity,
  Sliders,
  RefreshCw,
  ShieldCheck,
  DollarSign
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, CartesianGrid } from 'recharts';
import { fetchCloseRunway, updateCloseTask, fetchMonteCarloLiquidity } from '../services/api';
import { sound } from '../services/soundEffects';

export default function PeriodEndClose({ onSelectDocument }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingTaskId, setUpdatingTaskId] = useState(null);
  const [closeMode, setCloseMode] = useState('task_runway'); // 'task_runway' | 'monte_carlo_liquidity'

  // Monte Carlo parameters state
  const [mcData, setMcData] = useState(null);
  const [mcLoading, setMcLoading] = useState(false);
  const [mcDays, setMcDays] = useState(30);
  const [mcFxMultiplier, setMcFxMultiplier] = useState(1.0);
  const [mcJumpIntensity, setMcJumpIntensity] = useState(0.05);

  useEffect(() => {
    loadData();
    loadMonteCarlo();
  }, []);

  useEffect(() => {
    if (closeMode === 'monte_carlo_liquidity') {
      loadMonteCarlo();
    }
  }, [mcDays, mcFxMultiplier, mcJumpIntensity]);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await fetchCloseRunway();
      setData(res);
    } catch (err) {
      console.error("Failed to load close runway:", err);
    } finally {
      setLoading(false);
    }
  };

  const loadMonteCarlo = async () => {
    try {
      setMcLoading(true);
      const res = await fetchMonteCarloLiquidity(mcDays, mcFxMultiplier, mcJumpIntensity);
      setMcData(res);
    } catch (err) {
      console.error("Failed to load Monte Carlo simulation:", err);
    } finally {
      setMcLoading(false);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      setUpdatingTaskId(taskId);
      sound.playClick();
      const updated = await updateCloseTask(taskId, newStatus);
      setData(updated);
      if (newStatus === 'COMPLETED') sound.playSuccess();
    } catch (err) {
      console.error("Failed to update task status:", err);
    } finally {
      setUpdatingTaskId(null);
    }
  };

  if (loading || !data) {
    return (
      <div className="vibrant-card p-12 text-center" style={{ background: 'var(--bg-surface)' }}>
        <div style={{ color: 'var(--cyan-neon)', fontFamily: 'var(--font-mono)' }}>Loading S/4HANA Close Runway Orchestrator...</div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      
      {/* Runway Header Banner */}
      <div className="vibrant-card p-6" style={{
        background: 'var(--bg-surface)',
        border: '1px solid var(--border-glass)',
        boxShadow: 'var(--card-shadow)',
        borderRadius: '20px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', marginBottom: '20px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <span className="badge-neon badge-neon-violet">
                <Clock size={12} /> SAP RTR MONTH-END RUNWAY
              </span>
              <span className="badge-neon badge-neon-emerald">
                {data.period}
              </span>
            </div>
            <h2 style={{ fontSize: '1.6rem', fontWeight: '800', color: 'var(--text-primary)' }}>
              Period-End Close <span className="gradient-violet-pink">Orchestrator & Milestones</span>
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
              Eliminates manual tracker spreadsheets with live dependency tracking across standard SAP transaction codes.
            </p>

            <div style={{ display: 'flex', gap: '10px', marginTop: '16px', flexWrap: 'wrap' }}>
              <button
                onClick={() => setCloseMode('task_runway')}
                className="tab-pill"
                style={{
                  background: closeMode === 'task_runway' ? 'linear-gradient(135deg, var(--blue-electric) 0%, var(--cyan-neon) 100%)' : 'var(--bg-surface-elevated)',
                  color: closeMode === 'task_runway' ? '#ffffff' : 'var(--text-secondary)',
                  fontWeight: '700',
                  border: '1px solid var(--border-glass)'
                }}
              >
                <Clock size={14} /> S/4HANA Close Tasks Runway ({data.tasks.length} Tasks)
              </button>
              <button
                onClick={() => setCloseMode('monte_carlo_liquidity')}
                className="tab-pill"
                style={{
                  background: closeMode === 'monte_carlo_liquidity' ? 'linear-gradient(135deg, #d97706 0%, #e11d48 100%)' : 'var(--bg-surface-elevated)',
                  color: closeMode === 'monte_carlo_liquidity' ? '#ffffff' : 'var(--text-secondary)',
                  fontWeight: '700',
                  border: '1px solid var(--border-glass)'
                }}
              >
                <Activity size={14} /> Stochastic Monte Carlo Liquidity Stress (10k Paths)
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
            <div style={{
              background: 'var(--bg-surface-elevated)',
              padding: '12px 20px',
              borderRadius: '14px',
              border: '1px solid var(--border-glass)',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '700' }}>
                Runway Progress
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: '800', fontFamily: 'var(--font-mono)', color: 'var(--violet-neon)' }}>
                {data.overall_progress_pct}%
              </div>
            </div>

            <div style={{
              background: 'var(--bg-surface-elevated)',
              padding: '12px 20px',
              borderRadius: '14px',
              border: '1px solid var(--border-glass)',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', color: 'var(--emerald-neon)', textTransform: 'uppercase', fontWeight: '700' }}>
                Completed
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: '800', fontFamily: 'var(--font-mono)', color: 'var(--emerald-neon)' }}>
                {data.completed} / {data.total_tasks}
              </div>
            </div>

            <div style={{
              background: 'var(--bg-surface-elevated)',
              padding: '12px 20px',
              borderRadius: '14px',
              border: '1px solid var(--border-glass)',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', color: 'var(--amber-gold)', textTransform: 'uppercase', fontWeight: '700' }}>
                In Flight
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: '800', fontFamily: 'var(--font-mono)', color: 'var(--amber-gold)' }}>
                {data.in_progress}
              </div>
            </div>
          </div>
        </div>

        {/* Glowing Progress Runway Bar */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '8px', color: 'var(--text-secondary)' }}>
            <span>Milestone Velocity Track</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontWeight: '700', color: 'var(--cyan-neon)' }}>
              Readiness: {data.readiness_verdict}
            </span>
          </div>
          <div style={{ width: '100%', height: '8px', background: 'var(--bg-surface-elevated)', borderRadius: '9999px', overflow: 'hidden', border: '1px solid var(--border-glass)' }}>
            <div style={{
              width: `${data.overall_progress_pct}%`,
              height: '100%',
              background: 'linear-gradient(90deg, var(--cyan-neon) 0%, var(--violet-neon) 50%, var(--emerald-neon) 100%)',
              borderRadius: '9999px',
              boxShadow: '0 0 15px rgba(37, 99, 235, 0.4)'
            }} />
          </div>
        </div>
      </div>

      {/* Task Cards Runway Grid */}
      {closeMode === 'task_runway' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
          {(data.tasks || []).map((task) => {
            const isDone = task.status === 'COMPLETED';
            const isWorking = task.status === 'IN_PROGRESS';
            
            return (
              <div
                key={task.id}
                className={`vibrant-card ${isDone ? 'card-glow-emerald' : (isWorking ? 'card-glow-cyan' : 'card-glow-violet')}`}
                style={{
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  minHeight: '220px',
                  background: 'var(--bg-surface)'
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <span className="badge-neon badge-neon-cyan">
                      SAP {task.code}
                    </span>
                    <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', fontWeight: '700' }}>
                      {task.due_day}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '8px' }}>
                    {task.title}
                  </h3>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px', lineHeight: '1.6' }}>
                    {task.notes}
                  </p>
                </div>

                <div>
                  {/* Progress Line */}
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '4px', fontFamily: 'var(--font-mono)' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Completion</span>
                      <span style={{ color: isDone ? 'var(--emerald-neon)' : (isWorking ? 'var(--blue-electric)' : 'var(--text-subtle)'), fontWeight: '700' }}>
                        {task.progress_pct}%
                      </span>
                    </div>
                    <div style={{ width: '100%', height: '4px', background: 'var(--bg-surface-elevated)', borderRadius: '9999px', overflow: 'hidden' }}>
                      <div style={{
                        width: `${task.progress_pct}%`,
                        height: '100%',
                        background: isDone ? 'var(--emerald-neon)' : (isWorking ? 'var(--cyan-neon)' : 'var(--text-subtle)'),
                        borderRadius: '9999px'
                      }} />
                    </div>
                  </div>

                  {/* Footer Controls */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-glass)', paddingTop: '12px' }}>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <User size={13} color="var(--text-muted)" />
                      <span>{task.owner}</span>
                    </div>

                    {/* Interactive Toggle Pills */}
                    <div style={{ display: 'flex', gap: '4px' }}>
                      {['PENDING', 'IN_PROGRESS', 'COMPLETED'].map((st) => (
                        <button
                          key={st}
                          onClick={() => handleStatusChange(task.id, st)}
                          disabled={updatingTaskId === task.id}
                          className="badge-neon"
                          style={{
                            cursor: 'pointer',
                            background: task.status === st 
                              ? (st === 'COMPLETED' ? 'var(--emerald-neon)' : (st === 'IN_PROGRESS' ? 'var(--blue-electric)' : 'var(--text-muted)'))
                              : 'var(--bg-surface-elevated)',
                            color: task.status === st ? '#ffffff' : 'var(--text-secondary)',
                            borderColor: task.status === st ? 'transparent' : 'var(--border-glass)'
                          }}
                        >
                          {st === 'COMPLETED' ? 'DONE' : (st === 'IN_PROGRESS' ? 'RUN' : 'HOLD')}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Sub-mode: Stochastic Monte Carlo Liquidity Stress */}
      {closeMode === 'monte_carlo_liquidity' && mcData && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Executive Risk Ribbon */}
          <div className="vibrant-card p-6" style={{
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-glass)',
            boxShadow: 'var(--card-shadow)',
            borderRadius: '20px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '16px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                  <span className="badge-neon badge-neon-amber">
                    <Activity size={12} /> MERTON JUMP-DIFFUSION (1976)
                  </span>
                  <span className="badge-neon badge-neon-cyan">
                    <ShieldCheck size={12} /> CHOLESKY FX CORRELATED
                  </span>
                </div>
                <h3 style={{ fontSize: '1.3rem', fontWeight: '800', color: 'var(--text-primary)' }}>
                  Stochastic Treasury Liquidity Stress & Capital Solvency Engine
                </h3>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  Simulates 10,000 multi-asset Brownian paths with Poisson macro liquidity jumps to calculate Value-at-Risk (VaR) and Expected Shortfall (CVaR).
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  onClick={loadMonteCarlo}
                  disabled={mcLoading}
                  className="btn-primary-gradient"
                  style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', padding: '10px 18px', fontWeight: '700' }}
                >
                  <RefreshCw size={14} className={mcLoading ? 'spin-anim' : ''} />
                  {mcLoading ? 'Simulating 5,000 Paths...' : 'Rerun Monte Carlo Simulation'}
                </button>
              </div>
            </div>

            {/* Metrics Ribbon */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px', marginBottom: '20px' }}>
              <div style={{ background: 'var(--bg-surface-elevated)', padding: '12px 16px', borderRadius: '12px', border: '1px solid var(--border-glass)' }}>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>95% Value-at-Risk (VaR)</span>
                <div style={{ fontSize: '1.3rem', fontWeight: '800', color: 'var(--amber-gold)', fontFamily: 'var(--font-mono)' }}>
                  ${mcData.aggregate_metrics.var_95_usd?.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </div>
              </div>
              <div style={{ background: 'var(--bg-surface-elevated)', padding: '12px 16px', borderRadius: '12px', border: '1px solid var(--border-glass)' }}>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>99% Value-at-Risk (VaR)</span>
                <div style={{ fontSize: '1.3rem', fontWeight: '800', color: 'var(--coral-sunset)', fontFamily: 'var(--font-mono)' }}>
                  ${mcData.aggregate_metrics.var_99_usd?.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </div>
              </div>
              <div style={{ background: 'var(--bg-surface-elevated)', padding: '12px 16px', borderRadius: '12px', border: '1px solid var(--border-glass)' }}>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>95% Expected Shortfall (CVaR)</span>
                <div style={{ fontSize: '1.3rem', fontWeight: '800', color: '#e11d48', fontFamily: 'var(--font-mono)' }}>
                  ${mcData.aggregate_metrics.cvar_95_expected_shortfall?.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </div>
              </div>
              <div style={{ background: 'var(--bg-surface-elevated)', padding: '12px 16px', borderRadius: '12px', border: '1px solid var(--border-glass)' }}>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Capital Solvency Rate</span>
                <div style={{ fontSize: '1.3rem', fontWeight: '800', color: 'var(--emerald-neon)', fontFamily: 'var(--font-mono)' }}>
                  {mcData.aggregate_metrics.portfolio_solvency_rate_pct}%
                </div>
              </div>
            </div>

            {/* Parameter Adjustment Bar */}
            <div style={{
              background: 'var(--bg-surface-elevated)',
              padding: '14px 18px',
              borderRadius: '12px',
              border: '1px solid var(--border-glass)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '16px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Sliders size={16} color="var(--cyan-neon)" />
                <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-primary)' }}>Stress Test Controls:</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap', fontSize: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Time Horizon:</span>
                  {[15, 30, 60].map((d) => (
                    <button
                      key={d}
                      onClick={() => setMcDays(d)}
                      style={{
                        padding: '4px 10px',
                        borderRadius: '6px',
                        background: mcDays === d ? 'var(--blue-electric)' : 'var(--bg-surface)',
                        border: '1px solid var(--border-glass)',
                        color: mcDays === d ? '#ffffff' : 'var(--text-secondary)',
                        cursor: 'pointer',
                        fontWeight: '700'
                      }}
                    >
                      {d} Days
                    </button>
                  ))}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ color: 'var(--text-muted)' }}>FX Volatility:</span>
                  {[1.0, 1.5, 2.0].map((m) => (
                    <button
                      key={m}
                      onClick={() => setMcFxMultiplier(m)}
                      style={{
                        padding: '4px 10px',
                        borderRadius: '6px',
                        background: mcFxMultiplier === m ? 'var(--amber-gold)' : 'var(--bg-surface)',
                        border: '1px solid var(--border-glass)',
                        color: mcFxMultiplier === m ? '#ffffff' : 'var(--text-secondary)',
                        cursor: 'pointer',
                        fontWeight: '700'
                      }}
                    >
                      {m}x Shock
                    </button>
                  ))}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Jump Shock:</span>
                  {[0.02, 0.05, 0.10].map((j) => (
                    <button
                      key={j}
                      onClick={() => setMcJumpIntensity(j)}
                      style={{
                        padding: '4px 10px',
                        borderRadius: '6px',
                        background: mcJumpIntensity === j ? 'var(--coral-sunset)' : 'var(--bg-surface)',
                        border: '1px solid var(--border-glass)',
                        color: mcJumpIntensity === j ? '#ffffff' : 'var(--text-secondary)',
                        cursor: 'pointer',
                        fontWeight: '700'
                      }}
                    >
                      {(j * 100).toFixed(0)}%
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Distribution Histogram Card */}
          <div className="vibrant-card p-6" style={{ minHeight: '380px', background: 'var(--bg-surface)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h4 style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Activity size={18} color="var(--blue-electric)" />
                  Terminal Liquidity Monte Carlo Distribution (Millions USD)
                </h4>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  Frequency of simulated outcomes at day {mcDays}. Threshold marks total enterprise safety buffer ($13.5M).
                </p>
              </div>
              <span className="badge-neon badge-neon-cyan">5,000 PATH FREQUENCY</span>
            </div>

            <div style={{ height: '280px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={mcData.distribution_curve} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-glass)" />
                  <XAxis dataKey="bin_start_mil" stroke="var(--text-muted)" tick={{ fontSize: 11, fontFamily: 'JetBrains Mono' }} unit="M" />
                  <YAxis stroke="var(--text-muted)" tick={{ fontSize: 11, fontFamily: 'JetBrains Mono' }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-glass-bright)', borderRadius: '12px', fontSize: '12px', color: 'var(--text-primary)' }}
                    formatter={(value) => [`${value} simulations`, 'Frequency']}
                    labelFormatter={(label) => `Range: $${label}M+`}
                  />
                  <Bar dataKey="frequency" radius={[6, 6, 0, 0]}>
                    {mcData.distribution_curve.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.is_below_buffer ? '#ef4444' : '#2563eb'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Subsidiary Breakdown Grid */}
          <div className="vibrant-card p-6" style={{ background: 'var(--bg-surface)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h4 style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <DollarSign size={18} color="var(--emerald-neon)" />
                  Multinational Subsidiary Cash Solvency Breakdown
                </h4>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  Entity-level liquidity buffers, simulated terminal cash distributions, and VaR 95% exposures.
                </p>
              </div>
              <span className="badge-neon badge-neon-violet">4 SUBSIDIARIES</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
              {mcData.entity_breakdown.map((entity) => (
                <div key={entity.code} style={{
                  background: 'var(--bg-surface-elevated)',
                  border: entity.status === 'HEALTHY' ? '1px solid var(--border-glass-bright)' : '1px solid rgba(225, 29, 72, 0.4)',
                  borderRadius: '14px',
                  padding: '16px'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <span className="badge-neon badge-neon-violet" style={{ fontFamily: 'var(--font-mono)' }}>
                      {entity.code} ({entity.currency})
                    </span>
                    <span className={`badge-neon ${entity.status === 'HEALTHY' ? 'badge-neon-emerald' : 'badge-neon-rose'}`}>
                      {entity.status}
                    </span>
                  </div>

                  <div style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '12px' }}>
                    {entity.name}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px', fontFamily: 'var(--font-mono)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                      <span>Base Cash:</span>
                      <span style={{ color: 'var(--text-primary)', fontWeight: '700' }}>${entity.base_cash?.toLocaleString()}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                      <span>Safety Buffer:</span>
                      <span style={{ color: 'var(--amber-gold)', fontWeight: '700' }}>${entity.min_buffer?.toLocaleString()}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                      <span>Projected Mean:</span>
                      <span style={{ color: 'var(--blue-electric)', fontWeight: '700' }}>${entity.mean_projected_cash?.toLocaleString()}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                      <span>95% VaR:</span>
                      <span style={{ color: 'var(--coral-sunset)', fontWeight: '700' }}>${entity.var_95?.toLocaleString()}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', paddingTop: '6px', borderTop: '1px solid var(--border-glass)' }}>
                      <span>Buffer Breach Risk:</span>
                      <span style={{ color: entity.prob_breach_buffer > 5 ? 'var(--coral-sunset)' : 'var(--emerald-neon)', fontWeight: '800' }}>
                        {entity.prob_breach_buffer}%
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Treasury Rebalancing Actions */}
          {mcData.rebalancing_actions.length > 0 && (
            <div className="vibrant-card p-6" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-glass)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <div>
                  <h4 style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <ShieldCheck size={18} color="var(--blue-electric)" />
                    Optimal Treasury Rebalancing Recommendations
                  </h4>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    Linear-programming capital sweep instructions to eliminate period-close subsidiary liquidity shortfall.
                  </p>
                </div>
                <span className="badge-neon badge-neon-cyan">AUTOMATED SWEEP</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {mcData.rebalancing_actions.map((act, aIdx) => (
                  <div key={aIdx} style={{
                    background: 'var(--bg-surface-elevated)',
                    border: '1px solid var(--border-glass)',
                    borderRadius: '12px',
                    padding: '12px 16px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '12px'
                  }}>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '4px' }}>
                        {act.source} → {act.target}
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        {act.rationale}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontWeight: '800', color: 'var(--emerald-neon)', fontSize: '14px' }}>
                        +${act.recommended_transfer_usd?.toLocaleString()} USD
                      </span>
                      <span className="badge-neon badge-neon-violet" style={{ fontSize: '11px' }}>
                        {act.sap_tcode}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      )}

    </div>
  );
}
