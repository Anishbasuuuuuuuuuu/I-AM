import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  Users, Activity, BarChart3, ShieldCheck, Search,
  UserX, RefreshCw, TrendingUp, MessageSquare, Mic
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import Sidebar from '../components/Sidebar';
import api from '../lib/api';

type AdminTab = 'analytics' | 'users' | 'health';

export default function AdminPanel() {
  const [tab, setTab] = useState<AdminTab>('analytics');
  const [search, setSearch] = useState('');
  const qc = useQueryClient();

  const { data: analytics, isLoading: analyticsLoading, refetch: refetchAnalytics } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: () => api.get('/admin/analytics').then(r => r.data),
    enabled: tab === 'analytics',
  });

  const { data: usersData, isLoading: usersLoading } = useQuery({
    queryKey: ['admin-users', search],
    queryFn: () => api.get(`/admin/users?search=${search}&limit=50`).then(r => r.data),
    enabled: tab === 'users',
  });

  const { data: healthData, refetch: refetchHealth } = useQuery({
    queryKey: ['admin-health'],
    queryFn: () => api.get('/admin/system-health').then(r => r.data),
    enabled: tab === 'health',
    refetchInterval: 30000,
  });

  const deactivateMutation = useMutation({
    mutationFn: (userId: string) => api.put(`/admin/users/${userId}/deactivate`),
    onSuccess: () => { toast.success('User deactivated'); qc.invalidateQueries({ queryKey: ['admin-users'] }); },
    onError: () => toast.error('Action failed'),
  });

  const overview = analytics?.overview;

  const METRIC_CARDS = [
    { label: 'Total Users', value: overview?.total_users ?? '—', icon: <Users size={20} />, color: 'var(--accent-violet-light)' },
    { label: 'Active Users', value: overview?.active_users ?? '—', icon: <TrendingUp size={20} />, color: 'var(--accent-emerald)' },
    { label: 'Total Sessions', value: overview?.total_conversations ?? '—', icon: <MessageSquare size={20} />, color: 'var(--accent-gold)' },
    { label: 'Voice Profiles', value: overview?.verified_voice_profiles ?? '—', icon: <Mic size={20} />, color: 'var(--accent-cyan)' },
  ];

  const subBreakdown = analytics?.subscription_breakdown
    ? Object.entries(analytics.subscription_breakdown).map(([name, value]) => ({ name: name.toUpperCase(), value }))
    : [];

  const dailySignups = analytics?.daily_signups || [];

  const TIER_COLORS: Record<string, string> = { FREE: '#94a3b8', PRO: '#a78bfa', PREMIUM: '#f59e0b' };

  const TABS = [
    { id: 'analytics', icon: <BarChart3 size={18} />, label: 'Analytics' },
    { id: 'users', icon: <Users size={18} />, label: 'Users' },
    { id: 'health', icon: <Activity size={18} />, label: 'System Health' },
  ];

  return (
    <Sidebar>
      <div style={{ padding: '32px', maxWidth: '1100px' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
              <ShieldCheck size={24} color="var(--accent-violet-light)" />
              <h1 className="display-md">Admin Panel</h1>
            </div>
            <p className="body-md">Platform management and monitoring</p>
          </div>
          <button id="admin-refresh" className="btn btn-secondary btn-sm" onClick={() => { refetchAnalytics(); refetchHealth(); }} style={{ gap: '6px' }}>
            <RefreshCw size={14} /> Refresh
          </button>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '4px', marginBottom: '28px', background: 'var(--bg-card)', padding: '4px', borderRadius: '12px', border: '1px solid var(--border-card)', width: 'fit-content' }}>
          {TABS.map(t => (
            <button
              key={t.id}
              id={`admin-tab-${t.id}`}
              className={`btn btn-sm ${tab === t.id ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setTab(t.id as AdminTab)}
              style={{ gap: '6px', borderRadius: '8px' }}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* Analytics */}
        {tab === 'analytics' && (
          <div>
            {/* Metrics */}
            <div className="grid-4" style={{ marginBottom: '24px' }}>
              {METRIC_CARDS.map((m, i) => (
                <div key={i} className="card card-p">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <p className="label" style={{ marginBottom: '6px' }}>{m.label}</p>
                      <p style={{ fontSize: '2rem', fontWeight: 800, color: m.color, lineHeight: 1 }}>
                        {analyticsLoading ? '—' : m.value.toLocaleString()}
                      </p>
                    </div>
                    <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: `${m.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: m.color }}>
                      {m.icon}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid-2" style={{ marginBottom: '24px' }}>
              {/* Daily signups */}
              <div className="card card-p">
                <h3 className="heading-md" style={{ marginBottom: '20px' }}>Daily Signups (7 days)</h3>
                {dailySignups.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={dailySignups}>
                      <XAxis dataKey="date" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={d => d.slice(5)} />
                      <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-card)', borderRadius: '8px', color: 'var(--text-primary)' }} />
                      <Bar dataKey="count" fill="var(--accent-violet)" radius={[4,4,0,0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : <div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>No data</div>}
              </div>

              {/* Subscription breakdown */}
              <div className="card card-p">
                <h3 className="heading-md" style={{ marginBottom: '20px' }}>Subscription Breakdown</h3>
                {subBreakdown.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={subBreakdown} layout="vertical">
                      <XAxis type="number" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis type="category" dataKey="name" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-card)', borderRadius: '8px', color: 'var(--text-primary)' }} />
                      <Bar dataKey="value" radius={[0,4,4,0]}>
                        {subBreakdown.map((entry: any, i: number) => (
                          <Cell key={i} fill={TIER_COLORS[entry.name] || '#94a3b8'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : <div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>No data</div>}
              </div>
            </div>

            {/* Avg sessions */}
            {overview && (
              <div className="card card-p" style={{ display: 'flex', gap: '32px', flexWrap: 'wrap' }}>
                <div>
                  <p className="label" style={{ marginBottom: '4px' }}>Avg Sessions/User</p>
                  <p style={{ fontWeight: 700, fontSize: '1.5rem', color: 'var(--accent-violet-light)' }}>{overview.avg_conversations_per_user}</p>
                </div>
                <div style={{ width: '1px', background: 'var(--border-subtle)' }} />
                {analytics?.mood_distribution && Object.entries(analytics.mood_distribution).slice(0, 4).map(([mood, count]: any) => (
                  <div key={mood}>
                    <p className="label" style={{ marginBottom: '4px' }}>#{mood}</p>
                    <p style={{ fontWeight: 700, fontSize: '1.5rem' }}>{count}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Users */}
        {tab === 'users' && (
          <div>
            <div style={{ marginBottom: '20px', position: 'relative', maxWidth: '400px' }}>
              <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                id="admin-user-search"
                type="text"
                className="form-input"
                placeholder="Search by name or email..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{ paddingLeft: '38px', width: '100%' }}
              />
            </div>

            <div className="table-container">
              {usersLoading ? (
                <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  <div className="loading-spinner" style={{ width: '24px', height: '24px', margin: '0 auto 12px' }} />
                  Loading users...
                </div>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Plan</th>
                      <th>Status</th>
                      <th>Joined</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usersData?.users?.map((u: any) => (
                      <tr key={u.id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--gradient-hero)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700, flexShrink: 0 }}>
                              {u.name?.[0]}
                            </div>
                            <div>
                              <p style={{ fontWeight: 500, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{u.name}</p>
                              <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className={`badge ${u.subscription_tier === 'premium' ? 'badge-gold' : u.subscription_tier === 'pro' ? 'badge-violet' : 'badge-cyan'}`} style={{ fontSize: '0.7rem' }}>
                            {u.subscription_tier?.toUpperCase()}
                          </span>
                        </td>
                        <td>
                          <span style={{ color: u.is_active ? 'var(--accent-emerald)' : 'var(--accent-rose)', fontSize: '0.875rem' }}>
                            {u.is_active ? '● Active' : '● Inactive'}
                          </span>
                        </td>
                        <td style={{ fontSize: '0.8125rem' }}>
                          {u.created_at ? new Date(u.created_at).toLocaleDateString() : '—'}
                        </td>
                        <td>
                          {u.is_active && !u.is_admin && (
                            <button
                              id={`deactivate-${u.id}`}
                              className="btn btn-danger btn-sm"
                              onClick={() => deactivateMutation.mutate(u.id)}
                              title="Deactivate user"
                            >
                              <UserX size={14} />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem', marginTop: '12px' }}>
              {usersData?.total || 0} total users
            </p>
          </div>
        )}

        {/* Health */}
        {tab === 'health' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="card card-p" style={{
              background: healthData?.status === 'healthy'
                ? 'rgba(16, 185, 129, 0.06)' : 'rgba(244, 63, 94, 0.06)',
              border: `1px solid ${healthData?.status === 'healthy' ? 'rgba(16,185,129,0.2)' : 'rgba(244,63,94,0.2)'}`,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '48px', height: '48px', borderRadius: '50%',
                  background: healthData?.status === 'healthy' ? 'rgba(16,185,129,0.15)' : 'rgba(244,63,94,0.15)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Activity size={22} color={healthData?.status === 'healthy' ? 'var(--accent-emerald)' : 'var(--accent-rose)'} />
                </div>
                <div>
                  <p style={{ fontWeight: 700, fontSize: '1.1rem', color: healthData?.status === 'healthy' ? 'var(--accent-emerald)' : 'var(--accent-rose)' }}>
                    System {healthData?.status === 'healthy' ? 'Healthy' : 'Degraded'}
                  </p>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
                    Last checked: {healthData?.timestamp ? new Date(healthData.timestamp).toLocaleTimeString() : 'N/A'}
                  </p>
                </div>
              </div>
            </div>

            {healthData?.services && Object.entries(healthData.services).map(([service, status]: any) => (
              <div key={service} className="card card-p" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{
                    width: '10px', height: '10px', borderRadius: '50%',
                    background: status === 'ok' ? 'var(--accent-emerald)' : 'var(--accent-rose)',
                    boxShadow: status === 'ok' ? '0 0 8px rgba(16,185,129,0.5)' : '0 0 8px rgba(244,63,94,0.5)',
                  }} />
                  <p style={{ fontWeight: 600, textTransform: 'capitalize' }}>{service}</p>
                </div>
                <span style={{ color: status === 'ok' ? 'var(--accent-emerald)' : 'var(--accent-rose)', fontSize: '0.875rem', fontWeight: status === 'ok' ? 400 : 600 }}>
                  {status === 'ok' ? 'Operational' : status}
                </span>
              </div>
            ))}

            <button id="admin-health-refresh" className="btn btn-secondary" onClick={() => refetchHealth()} style={{ alignSelf: 'flex-start', gap: '8px' }}>
              <RefreshCw size={15} /> Refresh Health
            </button>
          </div>
        )}
      </div>
    </Sidebar>
  );
}
