'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Activity,
  Users,
  Repeat,
  Eye,
  EyeOff,
  Clock,
  MessageCircle,
  UserCheck,
  RefreshCw,
  LogOut,
  Lock,
  Globe,
  Monitor,
  Smartphone,
  Tablet,
  X,
  ArrowUpRight,
  AlertTriangle,
  Database,
  Sparkles,
  MousePointerClick,
} from 'lucide-react';

function formatDuration(seconds) {
  const sec = Math.max(0, Math.round(Number(seconds) || 0));
  if (sec < 60) return `${sec}s`;
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  if (mins < 60) return `${mins}m ${rem}s`;
  const hrs = Math.floor(mins / 60);
  return `${hrs}h ${mins % 60}m`;
}

function formatIst(isoStr) {
  if (!isoStr) return '-';
  try {
    return new Date(isoStr).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return isoStr;
  }
}

function DeviceIcon({ device }) {
  if (device === 'Mobile') return <Smartphone size={14} color="#f5d77f" />;
  if (device === 'Tablet') return <Tablet size={14} color="#f5d77f" />;
  return <Monitor size={14} color="#f5d77f" />;
}

export default function AdminAnalyticsPage() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [range, setRange] = useState('7d');
  const [loading, setLoading] = useState(false);
  const [setupRequired, setSetupRequired] = useState(false);
  const [dataError, setDataError] = useState('');
  const [analytics, setAnalytics] = useState(null);

  const [selectedVisitorId, setSelectedVisitorId] = useState(null);
  const [journeyLoading, setJourneyLoading] = useState(false);
  const [journeyData, setJourneyData] = useState(null);

  const loadAnalytics = useCallback(async (targetRange) => {
    setLoading(true);
    setDataError('');
    try {
      const res = await fetch(
        `/api/admin/analytics?range=${encodeURIComponent(targetRange)}`,
        { cache: 'no-store', credentials: 'same-origin' }
      );
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      const json = await res.json();
      if (json.setupRequired) {
        setSetupRequired(true);
        setAnalytics(null);
      } else if (!res.ok || !json.ok) {
        setDataError(json.error || 'Failed to load analytics.');
      } else {
        setSetupRequired(false);
        setAnalytics(json);
      }
    } catch {
      setDataError('Network error while loading analytics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/admin/analytics/auth', {
          cache: 'no-store',
          credentials: 'same-origin',
        });
        const json = await res.json();
        setAuthenticated(Boolean(json.authenticated));
        setConfigured(json.configured !== false);
      } catch {
        setAuthError('Unable to check login status.');
      } finally {
        setAuthChecked(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (authenticated) {
      loadAnalytics(range);
    }
  }, [authenticated, range, loadAnalytics]);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (loggingIn) return;
    setLoggingIn(true);
    setAuthError('');
    try {
      const res = await fetch('/api/admin/analytics/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ password }),
      });
      const json = await res.json();
      if (res.ok && json.authenticated) {
        setAuthenticated(true);
        setPassword('');
      } else {
        setAuthError(json.error || 'Login failed.');
      }
    } catch {
      setAuthError('Network error while logging in.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/analytics/auth', {
      method: 'DELETE',
      credentials: 'same-origin',
    });
    setAuthenticated(false);
    setAnalytics(null);
    setSelectedVisitorId(null);
    setJourneyData(null);
  };

  const openVisitorJourney = async (visitorId) => {
    setSelectedVisitorId(visitorId);
    setJourneyLoading(true);
    setJourneyData(null);
    try {
      const res = await fetch(
        `/api/admin/analytics?visitorId=${encodeURIComponent(visitorId)}`,
        { cache: 'no-store', credentials: 'same-origin' }
      );
      const json = await res.json();
      if (res.ok && json.ok) {
        setJourneyData(json);
      }
    } catch {
    } finally {
      setJourneyLoading(false);
    }
  };

  if (!authChecked) {
    return (
      <div style={{ maxWidth: '480px', margin: '6rem auto', padding: '1.5rem', textAlign: 'center', color: '#a1a1aa' }}>
        Loading Analytics Console...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div style={{ maxWidth: '440px', margin: '5rem auto', padding: '1.5rem' }}>
        <div className="glass-card" style={{ padding: '2.25rem 2rem', border: '1px solid rgba(212, 175, 55, 0.35)' }}>
          <div className="page-badge" style={{ marginBottom: '1rem' }}>
            <Lock size={13} color="#f5d77f" />
            <span>Private Admin Console</span>
          </div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#ffffff', margin: '0 0 0.45rem 0' }}>
            Visitor <span className="gold-gradient-text">Analytics</span>
          </h1>
          <p style={{ fontSize: '0.88rem', color: '#a1a1aa', margin: '0 0 1.4rem 0', lineHeight: 1.5 }}>
            Enter your admin analytics password to view live visitors, repeat visits, page dwell time, and lead journeys.
          </p>

          {!configured && (
            <div style={{ background: 'rgba(234, 179, 8, 0.14)', border: '1px solid #eab308', color: '#fde047', padding: '0.8rem', borderRadius: '10px', fontSize: '0.82rem', marginBottom: '1rem' }}>
              Set <code>ADMIN_ANALYTICS_PASSWORD</code> in your server environment variables to enable login.
            </div>
          )}

          {authError && (
            <div style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid #ef4444', color: '#fca5a5', padding: '0.75rem 0.9rem', borderRadius: '10px', fontSize: '0.84rem', marginBottom: '1rem' }}>
              {authError}
            </div>
          )}

          <form onSubmit={handleLogin}>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#f5d77f', marginBottom: '0.4rem' }}>
              Admin Password
            </label>
            <div style={{ position: 'relative', marginBottom: '1rem' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="off"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="form-input"
                style={{ paddingRight: '2.75rem' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                style={{
                  position: 'absolute',
                  right: '0.7rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: '#a1a1aa',
                  cursor: 'pointer',
                  padding: '0.25rem',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            <button type="submit" disabled={loggingIn} className="btn-primary" style={{ width: '100%' }}>
              <Lock size={16} />
              {loggingIn ? 'Verifying...' : 'Open Dashboard'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const summary = analytics?.summary || {};
  const maxTrendViews = Math.max(
    1,
    ...(analytics?.dailyTrend || []).map((d) => d.views)
  );

  return (
    <div style={{ maxWidth: 'var(--site-max-width)', width: '100%', margin: '0 auto', padding: '3rem var(--site-gutter) 5rem var(--site-gutter)' }}>
      {/* Header Bar */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginBottom: '2rem' }}>
        <div>
          <div className="page-badge" style={{ marginBottom: '0.6rem' }}>
            <Sparkles size={13} color="#f5d77f" />
            <span>1st-Party Supabase Telemetry</span>
          </div>
          <h1 style={{ fontSize: 'clamp(1.65rem, 3.5vw, 2.35rem)', fontWeight: 800, color: '#ffffff', margin: 0 }}>
            SuPuja Creations <span className="gold-gradient-text">Visitor Intelligence</span>
          </h1>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.55rem' }}>
          {[
            { id: 'today', label: 'Today' },
            { id: '7d', label: '7 Days' },
            { id: '30d', label: '30 Days' },
            { id: 'all', label: 'All Time' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setRange(item.id)}
              style={{
                padding: '0.5rem 0.9rem',
                borderRadius: '8px',
                border:
                  range === item.id
                    ? '1px solid #f5d77f'
                    : '1px solid rgba(255,255,255,0.14)',
                background:
                  range === item.id
                    ? 'rgba(212, 175, 55, 0.2)'
                    : 'rgba(255,255,255,0.04)',
                color: range === item.id ? '#f5d77f' : '#d4d4d8',
                fontWeight: 700,
                fontSize: '0.82rem',
                cursor: 'pointer',
              }}
            >
              {item.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => loadAnalytics(range)}
            disabled={loading}
            className="btn-secondary"
            style={{ padding: '0.5rem 0.9rem', fontSize: '0.82rem' }}
          >
            <RefreshCw size={15} />
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="btn-secondary"
            style={{ padding: '0.5rem 0.85rem', fontSize: '0.82rem' }}
          >
            <LogOut size={15} />
            Logout
          </button>
        </div>
      </div>

      {setupRequired && (
        <div className="glass-card" style={{ padding: '2rem', border: '1.5px solid #eab308', marginBottom: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', color: '#fde047', fontWeight: 800, fontSize: '1.1rem', marginBottom: '0.65rem' }}>
            <Database size={22} />
            <span>One-Time Supabase Table Setup Required</span>
          </div>
          <p style={{ color: '#e4e4e7', fontSize: '0.92rem', lineHeight: 1.6, margin: '0 0 0.8rem 0' }}>
            Tracking tables (<code>website_visitors</code>, <code>website_page_views</code>, <code>website_events</code>) are not created in Supabase yet.
          </p>
          <p style={{ color: '#a1a1aa', fontSize: '0.86rem', margin: 0 }}>
            Open your Supabase Dashboard → <strong>SQL Editor</strong> → paste and run the contents of <code>supabase/visitor_tracking.sql</code> from this repository, then click <strong>Refresh</strong>.
          </p>
        </div>
      )}

      {dataError && (
        <div style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid #ef4444', color: '#fca5a5', padding: '1rem', borderRadius: '12px', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <AlertTriangle size={18} />
          <span>{dataError}</span>
        </div>
      )}

      {analytics && (
        <>
          {/* KPI Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(195px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
            {[
              {
                label: 'Active Now (5m)',
                value: summary.activeNow ?? 0,
                sub: 'Live on site',
                icon: <Activity size={18} color="#22c55e" />,
                accent: '#22c55e',
              },
              {
                label: 'Unique Visitors',
                value: summary.uniqueVisitors ?? 0,
                sub: `${summary.newVisitors ?? 0} New`,
                icon: <Users size={18} color="#f5d77f" />,
                accent: '#f5d77f',
              },
              {
                label: 'Repeat Visitors',
                value: summary.repeatVisitors ?? 0,
                sub:
                  summary.uniqueVisitors > 0
                    ? `${Math.round(
                        ((summary.repeatVisitors || 0) / summary.uniqueVisitors) * 100
                      )}% return rate`
                    : '0% return rate',
                icon: <Repeat size={18} color="#38bdf8" />,
                accent: '#38bdf8',
              },
              {
                label: 'Total Page Views',
                value: summary.totalPageViews ?? 0,
                sub: `Avg scroll ${summary.avgScrollPercent ?? 0}%`,
                icon: <Eye size={18} color="#f5d77f" />,
                accent: '#ffffff',
              },
              {
                label: 'Avg Active Time / Page',
                value: formatDuration(summary.avgDurationSeconds),
                sub: 'Tab-visible dwell time',
                icon: <Clock size={18} color="#c084fc" />,
                accent: '#c084fc',
              },
              {
                label: 'WhatsApp & Leads',
                value: `${summary.whatsappClicks ?? 0} / ${summary.leadsCount ?? 0}`,
                sub: `${summary.ctaClicks ?? 0} total CTA clicks`,
                icon: <MessageCircle size={18} color="#22c55e" />,
                accent: '#22c55e',
              },
            ].map((card) => (
              <div
                key={card.label}
                className="glass-card"
                style={{ padding: '1.2rem 1.25rem', border: '1px solid rgba(212, 175, 55, 0.22)' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.55rem' }}>
                  <span style={{ fontSize: '0.76rem', color: '#a1a1aa', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {card.label}
                  </span>
                  {card.icon}
                </div>
                <div style={{ fontSize: '1.75rem', fontWeight: 900, color: card.accent, lineHeight: 1.15 }}>
                  {card.value}
                </div>
                <div style={{ fontSize: '0.76rem', color: '#71717a', marginTop: '0.35rem' }}>
                  {card.sub}
                </div>
              </div>
            ))}
          </div>

          {/* Daily Trend */}
          {(analytics.dailyTrend || []).length > 0 && (
            <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '2rem', border: '1px solid rgba(212, 175, 55, 0.2)' }}>
              <h2 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#ffffff', margin: '0 0 1.25rem 0' }}>
                Daily Traffic Trend (IST)
              </h2>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.65rem', height: '150px', overflowX: 'auto', paddingBottom: '0.35rem' }}>
                {analytics.dailyTrend.map((day) => {
                  const pct = Math.max(8, Math.round((day.views / maxTrendViews) * 100));
                  return (
                    <div
                      key={day.date}
                      style={{ flex: '1 0 46px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.35rem', height: '100%', justifyContent: 'flex-end' }}
                      title={`${day.date}: ${day.views} views, ${day.uniqueVisitors} unique visitors`}
                    >
                      <span style={{ fontSize: '0.72rem', color: '#f5d77f', fontWeight: 700 }}>
                        {day.views}
                      </span>
                      <div
                        style={{
                          width: '100%',
                          maxWidth: '38px',
                          height: `${pct}%`,
                          borderRadius: '6px 6px 2px 2px',
                          background: 'linear-gradient(180deg, #f5d77f 0%, #997a15 100%)',
                        }}
                      />
                      <span style={{ fontSize: '0.68rem', color: '#a1a1aa' }}>
                        {day.date.slice(5)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Top Pages + Breakdown Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
            {/* Top Pages */}
            <div className="glass-card" style={{ padding: '1.4rem', border: '1px solid rgba(212, 175, 55, 0.2)', gridColumn: 'span 1' }}>
              <h2 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#ffffff', margin: '0 0 1rem 0' }}>
                Page-Wise Time & Engagement
              </h2>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
                  <thead>
                    <tr style={{ color: '#a1a1aa', borderBottom: '1px solid rgba(255,255,255,0.1)', textAlign: 'left' }}>
                      <th style={{ padding: '0.55rem 0.4rem' }}>Page</th>
                      <th style={{ padding: '0.55rem 0.4rem' }}>Views</th>
                      <th style={{ padding: '0.55rem 0.4rem' }}>Users</th>
                      <th style={{ padding: '0.55rem 0.4rem' }}>Avg Time</th>
                      <th style={{ padding: '0.55rem 0.4rem' }}>Scroll</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(analytics.topPages || []).map((row) => (
                      <tr key={row.pagePath} style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                        <td style={{ padding: '0.6rem 0.4rem', color: '#f5d77f', fontWeight: 700 }}>{row.pagePath}</td>
                        <td style={{ padding: '0.6rem 0.4rem', color: '#ffffff' }}>{row.views}</td>
                        <td style={{ padding: '0.6rem 0.4rem', color: '#d4d4d8' }}>{row.uniqueVisitors}</td>
                        <td style={{ padding: '0.6rem 0.4rem', color: '#c084fc', fontWeight: 700 }}>{formatDuration(row.avgDurationSeconds)}</td>
                        <td style={{ padding: '0.6rem 0.4rem', color: '#22c55e' }}>{row.avgScrollPercent}%</td>
                      </tr>
                    ))}
                    {(analytics.topPages || []).length === 0 && (
                      <tr>
                        <td colSpan={5} style={{ padding: '1rem 0.4rem', color: '#71717a' }}>No page views recorded yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Cities, Sources, Devices */}
            <div style={{ display: 'grid', gap: '1.25rem' }}>
              <div className="glass-card" style={{ padding: '1.35rem', border: '1px solid rgba(212, 175, 55, 0.2)' }}>
                <h2 style={{ fontSize: '1rem', fontWeight: 800, color: '#ffffff', margin: '0 0 0.85rem 0', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Globe size={16} color="#f5d77f" />
                  Top Cities & Traffic Sources
                </h2>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', fontSize: '0.82rem' }}>
                  <div>
                    <div style={{ color: '#f5d77f', fontWeight: 700, marginBottom: '0.45rem' }}>Cities</div>
                    {(analytics.topCities || []).slice(0, 6).map((c, idx) => (
                      <div key={`${c.city}-${idx}`} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.25rem 0', color: '#e4e4e7' }}>
                        <span>{c.city}{c.country ? `, ${c.country}` : ''}</span>
                        <strong>{c.views}</strong>
                      </div>
                    ))}
                    {(analytics.topCities || []).length === 0 && <div style={{ color: '#71717a' }}>No data yet</div>}
                  </div>
                  <div>
                    <div style={{ color: '#f5d77f', fontWeight: 700, marginBottom: '0.45rem' }}>Sources</div>
                    {(analytics.trafficSources || []).slice(0, 6).map((s) => (
                      <div key={s.source} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.25rem 0', color: '#e4e4e7' }}>
                        <span>{s.source}</span>
                        <strong>{s.views}</strong>
                      </div>
                    ))}
                    {(analytics.trafficSources || []).length === 0 && <div style={{ color: '#71717a' }}>No data yet</div>}
                  </div>
                </div>
              </div>

              <div className="glass-card" style={{ padding: '1.35rem', border: '1px solid rgba(212, 175, 55, 0.2)' }}>
                <h2 style={{ fontSize: '1rem', fontWeight: 800, color: '#ffffff', margin: '0 0 0.75rem 0' }}>
                  Device Breakdown
                </h2>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                  {(analytics.deviceSplit || []).map((d) => (
                    <div
                      key={d.device}
                      style={{
                        flex: '1 1 110px',
                        padding: '0.75rem 0.9rem',
                        borderRadius: '10px',
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid rgba(255,255,255,0.08)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: '#a1a1aa' }}>
                        <DeviceIcon device={d.device} />
                        <span>{d.device}</span>
                      </div>
                      <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#ffffff', marginTop: '0.25rem' }}>
                        {d.percent}% <span style={{ fontSize: '0.75rem', color: '#71717a', fontWeight: 500 }}>({d.views})</span>
                      </div>
                    </div>
                  ))}
                  {(analytics.deviceSplit || []).length === 0 && <div style={{ color: '#71717a', fontSize: '0.84rem' }}>No device data yet.</div>}
                </div>
              </div>
            </div>
          </div>

          {/* Recent Visitors Table */}
          <div className="glass-card" style={{ padding: '1.5rem', border: '1px solid rgba(212, 175, 55, 0.25)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#ffffff', margin: 0 }}>
                Recent Visitors & Lead Journeys
              </h2>
              <span style={{ fontSize: '0.78rem', color: '#a1a1aa' }}>
                Click any visitor row to inspect page-by-page time & clicks
              </span>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.83rem' }}>
                <thead>
                  <tr style={{ color: '#a1a1aa', borderBottom: '1px solid rgba(255,255,255,0.1)', textAlign: 'left' }}>
                    <th style={{ padding: '0.6rem 0.5rem' }}>Visitor / Status</th>
                    <th style={{ padding: '0.6rem 0.5rem' }}>Location & Device</th>
                    <th style={{ padding: '0.6rem 0.5rem' }}>Recent Pages</th>
                    <th style={{ padding: '0.6rem 0.5rem' }}>Views / Time</th>
                    <th style={{ padding: '0.6rem 0.5rem' }}>Last Seen (IST)</th>
                    <th style={{ padding: '0.6rem 0.5rem' }}>Journey</th>
                  </tr>
                </thead>
                <tbody>
                  {(analytics.recentVisitors || []).map((v) => {
                    const isRepeat = (v.visit_count || 1) > 1;
                    return (
                      <tr
                        key={v.visitor_id}
                        onClick={() => openVisitorJourney(v.visitor_id)}
                        style={{
                          borderBottom: '1px solid rgba(255,255,255,0.06)',
                          cursor: 'pointer',
                        }}
                      >
                        <td style={{ padding: '0.7rem 0.5rem' }}>
                          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.35rem' }}>
                            <span
                              style={{
                                fontSize: '0.68rem',
                                fontWeight: 800,
                                padding: '0.15rem 0.45rem',
                                borderRadius: '999px',
                                background: isRepeat ? 'rgba(56, 189, 248, 0.16)' : 'rgba(255,255,255,0.08)',
                                color: isRepeat ? '#38bdf8' : '#d4d4d8',
                                border: isRepeat ? '1px solid rgba(56, 189, 248, 0.4)' : '1px solid rgba(255,255,255,0.15)',
                              }}
                            >
                              {isRepeat ? `REPEAT #${v.visit_count}` : 'NEW'}
                            </span>
                            {v.last_lead_id && (
                              <span
                                style={{
                                  fontSize: '0.68rem',
                                  fontWeight: 800,
                                  padding: '0.15rem 0.45rem',
                                  borderRadius: '999px',
                                  background: 'rgba(34, 197, 94, 0.16)',
                                  color: '#4ade80',
                                  border: '1px solid rgba(34, 197, 94, 0.4)',
                                }}
                              >
                                LEAD
                              </span>
                            )}
                          </div>
                          <div style={{ color: '#ffffff', fontWeight: 700, marginTop: '0.25rem' }}>
                            {v.lead_name || `Visitor ${v.visitor_id.slice(0, 8)}`}
                          </div>
                          {v.lead_phone && (
                            <div style={{ fontSize: '0.75rem', color: '#4ade80' }}>{v.lead_phone}</div>
                          )}
                        </td>

                        <td style={{ padding: '0.7rem 0.5rem', color: '#e4e4e7' }}>
                          <div>
                            {v.last_city || 'Unknown'}
                            {v.last_country ? `, ${v.last_country}` : ''}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: '#a1a1aa', display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.15rem' }}>
                            <DeviceIcon device={v.last_device} />
                            <span>
                              {v.last_device || 'Desktop'} · {v.last_browser || '-'} · {v.last_os || '-'}
                            </span>
                          </div>
                        </td>

                        <td style={{ padding: '0.7rem 0.5rem', color: '#f5d77f', maxWidth: '240px' }}>
                          {(v.recentPaths || []).length > 0
                            ? v.recentPaths.join(' ← ')
                            : '-'}
                        </td>

                        <td style={{ padding: '0.7rem 0.5rem' }}>
                          <div style={{ color: '#ffffff', fontWeight: 700 }}>
                            {v.total_page_views || 0} pages
                          </div>
                          <div style={{ fontSize: '0.75rem', color: '#c084fc' }}>
                            {formatDuration(v.total_duration_seconds)}
                          </div>
                        </td>

                        <td style={{ padding: '0.7rem 0.5rem', color: '#a1a1aa' }}>
                          {formatIst(v.last_seen_at)}
                        </td>

                        <td style={{ padding: '0.7rem 0.5rem' }}>
                          <span style={{ color: '#f5d77f', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                            Inspect <ArrowUpRight size={14} />
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                  {(analytics.recentVisitors || []).length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ padding: '1.25rem 0.5rem', color: '#71717a' }}>
                        No visitor sessions logged yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Visitor Journey Drawer */}
      {selectedVisitorId && (
        <div
          onClick={() => setSelectedVisitorId(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.8)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            justifyContent: 'flex-end',
            zIndex: 999999,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '520px',
              height: '100%',
              background: '#0b0e15',
              borderLeft: '1.5px solid rgba(245, 215, 127, 0.45)',
              padding: '1.75rem 1.5rem',
              overflowY: 'auto',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <div>
                <div style={{ fontSize: '0.72rem', color: '#f5d77f', fontWeight: 800, textTransform: 'uppercase' }}>
                  Visitor Journey Timeline
                </div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#ffffff', margin: '0.2rem 0 0 0' }}>
                  {journeyData?.visitor?.lead_name || `Visitor ${selectedVisitorId.slice(0, 8)}`}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedVisitorId(null)}
                style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', borderRadius: '50%', width: '34px', height: '34px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
              >
                <X size={17} />
              </button>
            </div>

            {journeyLoading && (
              <div style={{ color: '#a1a1aa', padding: '1rem 0' }}>Loading visitor timeline...</div>
            )}

            {journeyData?.visitor && (
              <>
                <div className="glass-card" style={{ padding: '1rem', marginBottom: '1.25rem', border: '1px solid rgba(212,175,55,0.25)', fontSize: '0.84rem' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.55rem', color: '#d4d4d8' }}>
                    <div>Visits: <strong style={{ color: '#38bdf8' }}>#{journeyData.visitor.visit_count}</strong></div>
                    <div>Total Time: <strong style={{ color: '#c084fc' }}>{formatDuration(journeyData.visitor.total_duration_seconds)}</strong></div>
                    <div>First Seen: <strong>{formatIst(journeyData.visitor.first_seen_at)}</strong></div>
                    <div>Location: <strong>{journeyData.visitor.last_city || 'Unknown'} {journeyData.visitor.last_country || ''}</strong></div>
                    {journeyData.visitor.last_lead_id && (
                      <div style={{ gridColumn: '1 / -1', color: '#4ade80', display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.25rem' }}>
                        <UserCheck size={15} />
                        <span>Lead Ref: <strong>{journeyData.visitor.last_lead_id}</strong> ({journeyData.visitor.lead_phone})</span>
                      </div>
                    )}
                  </div>
                </div>

                <h4 style={{ fontSize: '0.9rem', fontWeight: 800, color: '#f5d77f', margin: '0 0 0.75rem 0' }}>
                  Pages Viewed ({journeyData.pageViews.length})
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1.5rem' }}>
                  {journeyData.pageViews.map((pv) => (
                    <div
                      key={pv.id}
                      style={{
                        padding: '0.75rem 0.9rem',
                        borderRadius: '10px',
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid rgba(255,255,255,0.08)',
                        fontSize: '0.82rem',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                        <strong style={{ color: '#ffffff' }}>{pv.page_path}</strong>
                        <span style={{ color: '#a1a1aa', fontSize: '0.74rem' }}>{formatIst(pv.created_at)}</span>
                      </div>
                      <div style={{ display: 'flex', gap: '1rem', marginTop: '0.35rem', fontSize: '0.76rem' }}>
                        <span style={{ color: '#c084fc' }}>Time: <strong>{formatDuration(pv.duration_seconds)}</strong></span>
                        <span style={{ color: '#22c55e' }}>Scroll: <strong>{pv.max_scroll_percent}%</strong></span>
                        {pv.city && <span style={{ color: '#a1a1aa' }}>{pv.city}</span>}
                      </div>
                    </div>
                  ))}
                </div>

                <h4 style={{ fontSize: '0.9rem', fontWeight: 800, color: '#f5d77f', margin: '0 0 0.75rem 0', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <MousePointerClick size={15} />
                  Actions & Clicks ({journeyData.events.length})
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                  {journeyData.events.map((ev) => (
                    <div
                      key={ev.id}
                      style={{
                        padding: '0.65rem 0.85rem',
                        borderRadius: '10px',
                        background: 'rgba(34, 197, 94, 0.08)',
                        border: '1px solid rgba(34, 197, 94, 0.25)',
                        fontSize: '0.8rem',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <strong style={{ color: '#4ade80' }}>{ev.event_name}</strong>
                        <span style={{ color: '#a1a1aa', fontSize: '0.72rem' }}>{formatIst(ev.created_at)}</span>
                      </div>
                      <div style={{ color: '#d4d4d8', marginTop: '0.2rem' }}>
                        {ev.page_path} {ev.event_label ? `· ${ev.event_label}` : ''}
                      </div>
                    </div>
                  ))}
                  {journeyData.events.length === 0 && (
                    <div style={{ color: '#71717a', fontSize: '0.82rem' }}>No button clicks or lead events recorded for this visitor.</div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
