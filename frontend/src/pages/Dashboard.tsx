import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  MessageSquare, TrendingUp, Mic, AlertCircle,
  ArrowRight, Sparkles, Clock, Zap, Plus
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import Sidebar from '../components/Sidebar';
import api from '../lib/api';
import { useAuthStore } from '../store/authStore';

const MOOD_COLORS: Record<string, string> = {
  happy: '#10b981', motivated: '#a78bfa', calm: '#06b6d4',
  hopeful: '#f59e0b', grateful: '#ec4899',
  sad: '#64748b', anxious: '#f43f5e', frustrated: '#ef4444',
  confused: '#94a3b8', overwhelmed: '#f97316',
};

const MOOD_EMOJIS: Record<string, string> = {
  happy: '😊', motivated: '💪', calm: '😌', hopeful: '🌟', grateful: '🙏',
  sad: '😔', anxious: '😰', frustrated: '😤', confused: '🤔', overwhelmed: '😩',
};

function StatCard({ value, label, icon, color, sub }: { value: string | number; label: string; icon: React.ReactNode; color: string; sub?: string }) {
  return (
    <div className="card card-p" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <p className="label" style={{ marginBottom: '6px' }}>{label}</p>
          <p style={{ fontSize: '2rem', fontWeight: 800, color, lineHeight: 1 }}>{value}</p>
          {sub && <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem', marginTop: '4px' }}>{sub}</p>}
        </div>
        <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: `${color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', color, border: `1px solid ${color}30` }}>
          {icon}
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const { data, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => api.get('/dashboard/stats').then(r => r.data),
    refetchInterval: 60000,
  });

  const stats = data?.stats;
  const recentConvos = data?.recent_conversations || [];

  const moodData = Object.entries(stats?.mood_distribution || {}).map(([mood, count]) => ({
    mood: `${MOOD_EMOJIS[mood] || '•'} ${mood}`,
    count,
    fill: MOOD_COLORS[mood] || '#94a3b8',
  }));

  return (
    <Sidebar>
      <div style={{ padding: '32px', maxWidth: '1100px' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 className="display-md" style={{ marginBottom: '4px' }}>
              Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'},{' '}
              <span className="gradient-text">{user?.first_name}</span> 👋
            </h1>
            <p className="body-md">Here's your coaching overview</p>
          </div>
          <button
            id="dashboard-new-session"
            className="btn btn-primary"
            onClick={() => navigate('/session')}
            style={{ gap: '8px' }}
          >
            <Plus size={18} /> New Session
          </button>
        </div>

        {/* Onboarding alert */}
        {stats && !stats.onboarding_complete && (
          <div style={{
            padding: '16px 20px', borderRadius: '12px', marginBottom: '24px',
            background: 'linear-gradient(135deg, rgba(245,158,11,0.1), rgba(245,158,11,0.05))',
            border: '1px solid rgba(245, 158, 11, 0.3)',
            display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap',
          }}>
            <AlertCircle size={20} color="var(--accent-gold)" />
            <div style={{ flex: 1 }}>
              <p style={{ fontWeight: 600, color: 'var(--accent-gold)', marginBottom: '2px' }}>Complete Your Setup</p>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                {!stats.questionnaire_complete ? 'Complete your profile questionnaire' : 'Set up your voice clone'} to unlock personalized coaching.
              </p>
            </div>
            <button
              className="btn btn-primary btn-sm"
              onClick={() => navigate(stats.questionnaire_complete ? '/onboarding/voice' : '/onboarding')}
            >
              Continue Setup <ArrowRight size={14} />
            </button>
          </div>
        )}

        {/* Stats grid */}
        {isLoading ? (
          <div className="grid-4" style={{ marginBottom: '32px' }}>
            {[...Array(4)].map((_, i) => <div key={i} className="skeleton" style={{ height: '100px' }} />)}
          </div>
        ) : (
          <div className="grid-4" style={{ marginBottom: '32px' }}>
            <StatCard
              value={stats?.total_conversations ?? 0}
              label="Total Sessions"
              icon={<MessageSquare size={20} />}
              color="var(--accent-violet-light)"
            />
            <StatCard
              value={stats?.conversations_this_month ?? 0}
              label="This Month"
              icon={<Zap size={20} />}
              color="var(--accent-gold)"
              sub={stats?.conversations_remaining != null ? `${stats.conversations_remaining} remaining` : 'Unlimited'}
            />
            <StatCard
              value={stats?.voice_verified ? '✓ Active' : 'Not Set'}
              label="Voice Clone"
              icon={<Mic size={20} />}
              color={stats?.voice_verified ? 'var(--accent-emerald)' : 'var(--text-muted)'}
            />
            <StatCard
              value={user?.subscription_tier?.toUpperCase() ?? 'FREE'}
              label="Plan"
              icon={<Sparkles size={20} />}
              color="var(--accent-cyan)"
            />
          </div>
        )}

        <div className="grid-2" style={{ marginBottom: '32px' }}>
          {/* Mood Chart */}
          <div className="card card-p" style={{ minHeight: '280px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 className="heading-md">Mood Distribution</h2>
              <TrendingUp size={18} color="var(--text-muted)" />
            </div>
            {moodData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={moodData} margin={{ top: 0, right: 0, left: -30, bottom: 0 }}>
                  <XAxis dataKey="mood" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-card)', borderRadius: '8px', color: 'var(--text-primary)' }}
                    cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                  />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {moodData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '160px', color: 'var(--text-muted)' }}>
                <TrendingUp size={36} style={{ marginBottom: '12px', opacity: 0.3 }} />
                <p>Start coaching sessions to see mood trends</p>
              </div>
            )}
          </div>

          {/* Recent conversations */}
          <div className="card card-p">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 className="heading-md">Recent Sessions</h2>
              <button className="btn btn-ghost btn-sm" onClick={() => navigate('/history')}>View all</button>
            </div>
            {recentConvos.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {recentConvos.map((c: any, i: number) => (
                  <div
                    key={i}
                    className="card"
                    style={{ padding: '12px 16px', cursor: 'pointer' }}
                    onClick={() => navigate(`/session/${c.id}`)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontWeight: 600, fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {c.title}
                        </p>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem', marginTop: '2px' }}>
                          <Clock size={11} style={{ display: 'inline', marginRight: '4px' }} />
                          {new Date(c.updated_at).toLocaleDateString()}
                          {c.mood_detected && (
                            <span style={{ marginLeft: '8px' }}>
                              {MOOD_EMOJIS[c.mood_detected]} {c.mood_detected}
                            </span>
                          )}
                        </p>
                      </div>
                      <ArrowRight size={16} color="var(--text-muted)" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '32px', color: 'var(--text-muted)' }}>
                <MessageSquare size={36} style={{ marginBottom: '12px', opacity: 0.3 }} />
                <p style={{ marginBottom: '16px' }}>No sessions yet</p>
                <button id="dashboard-start-first" className="btn btn-primary btn-sm" onClick={() => navigate('/session')}>
                  Start Your First Session
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Quick actions */}
        <div className="card card-p" style={{
          background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.1), rgba(168, 85, 247, 0.05))',
          border: '1px solid rgba(124, 58, 237, 0.2)',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <h3 className="heading-md" style={{ marginBottom: '4px' }}>Ready for your next session?</h3>
              <p className="body-md" style={{ fontSize: '0.9rem' }}>Your coach knows your story and is waiting to hear from you.</p>
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button className="btn btn-secondary btn-sm" id="dashboard-view-insights" onClick={() => navigate('/insights')}>View Insights</button>
              <button className="btn btn-primary" id="dashboard-start-session" onClick={() => navigate('/session')}>
                Start Session <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </Sidebar>
  );
}
