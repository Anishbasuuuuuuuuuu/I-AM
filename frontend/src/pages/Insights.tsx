import { useQuery } from '@tanstack/react-query';
import { Sparkles, TrendingUp, Brain, Target, AlertCircle } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  AreaChart, Area, PieChart, Pie, Cell, Legend
} from 'recharts';
import Sidebar from '../components/Sidebar';
import api from '../lib/api';

const MOOD_COLORS: Record<string, string> = {
  happy: '#10b981', motivated: '#a78bfa', calm: '#06b6d4', hopeful: '#f59e0b',
  sad: '#64748b', anxious: '#f43f5e', frustrated: '#ef4444', overwhelmed: '#f97316',
  grateful: '#ec4899', confused: '#94a3b8',
};

export default function Insights() {
  const { data: insightsData, isLoading: insightsLoading } = useQuery({
    queryKey: ['insights'],
    queryFn: () => api.get('/dashboard/insights').then(r => r.data),
  });

  const { data: progressData, isLoading: progressLoading } = useQuery({
    queryKey: ['progress'],
    queryFn: () => api.get('/dashboard/progress').then(r => r.data),
  });

  const insights = insightsData?.insights;
  const moodTimeline = progressData?.mood_timeline || [];
  const weeklyActivity = progressData?.weekly_activity || [];

  // Build pie data from mood timeline
  const moodCounts: Record<string, number> = {};
  moodTimeline.forEach((m: any) => {
    if (m.mood) moodCounts[m.mood] = (moodCounts[m.mood] || 0) + 1;
  });
  const pieData = Object.entries(moodCounts).map(([name, value]) => ({ name, value }));

  const chartTooltipStyle = {
    background: 'var(--bg-secondary)', border: '1px solid var(--border-card)',
    borderRadius: '8px', color: 'var(--text-primary)',
  };

  return (
    <Sidebar>
      <div style={{ padding: '32px', maxWidth: '1000px' }}>
        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <h1 className="display-md" style={{ marginBottom: '8px' }}>
            Your <span className="gradient-text">Insights</span>
          </h1>
          <p className="body-md">AI-powered analysis of your personal growth journey</p>
        </div>

        {/* AI Insights card */}
        {insightsLoading ? (
          <div className="skeleton" style={{ height: '300px', marginBottom: '24px' }} />
        ) : insights ? (
          <div className="card card-p" style={{
            background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.1), rgba(168, 85, 247, 0.05))',
            border: '1px solid rgba(124, 58, 237, 0.25)',
            marginBottom: '24px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(124,58,237,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Sparkles size={18} color="var(--accent-violet-light)" />
              </div>
              <h2 className="heading-lg">AI Analysis</h2>
              <span style={{ marginLeft: 'auto', color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
                Based on {insightsData?.sessions_analyzed} sessions
              </span>
            </div>

            <div className="grid-2" style={{ gap: '20px' }}>
              {/* Growth score */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', padding: '20px', borderRadius: '12px', background: 'var(--bg-card)' }}>
                <p className="label">Growth Score</p>
                <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="120" height="120" style={{ transform: 'rotate(-90deg)' }}>
                    <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="10" />
                    <circle
                      cx="60" cy="60" r="50"
                      fill="none" stroke="url(#growthGrad)" strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 50}`}
                      strokeDashoffset={`${2 * Math.PI * 50 * (1 - (insights.growth_score || 50) / 100)}`}
                    />
                    <defs>
                      <linearGradient id="growthGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#7c3aed" />
                        <stop offset="100%" stopColor="#a855f7" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <span style={{ position: 'absolute', fontSize: '1.75rem', fontWeight: 800, color: 'var(--accent-violet-light)' }}>
                    {insights.growth_score || 50}
                  </span>
                </div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', textAlign: 'center' }}>
                  {insights.growth_score >= 80 ? 'Exceptional progress!' : insights.growth_score >= 60 ? 'Strong momentum' : 'Building foundation'}
                </p>
              </div>

              {/* Themes, focus */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {insights.themes?.length > 0 && (
                  <div>
                    <p className="label" style={{ marginBottom: '8px' }}>Top Themes</p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {insights.themes.map((t: string, i: number) => (
                        <span key={i} className="badge badge-violet">{t}</span>
                      ))}
                    </div>
                  </div>
                )}
                {insights.recommended_focus && (
                  <div style={{ padding: '12px 16px', borderRadius: '10px', background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245,158,11,0.2)' }}>
                    <p style={{ color: 'var(--accent-gold)', fontWeight: 600, fontSize: '0.875rem', marginBottom: '4px' }}>
                      <Target size={14} style={{ display: 'inline', marginRight: '6px' }} />
                      Next Focus Area
                    </p>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{insights.recommended_focus}</p>
                  </div>
                )}
                {insights.breakthroughs?.length > 0 && (
                  <div>
                    <p className="label" style={{ marginBottom: '8px' }}>Key Breakthroughs</p>
                    <ul style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {insights.breakthroughs.slice(0, 3).map((b: string, i: number) => (
                        <li key={i} style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', display: 'flex', gap: '6px' }}>
                          <span style={{ color: 'var(--accent-emerald)' }}>✓</span> {b}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="card card-p" style={{ textAlign: 'center', marginBottom: '24px', padding: '48px' }}>
            <AlertCircle size={40} color="var(--text-muted)" style={{ marginBottom: '12px' }} />
            <p style={{ color: 'var(--text-muted)' }}>
              {insightsData?.message || 'Complete more sessions to unlock AI insights'}
            </p>
          </div>
        )}

        {/* Charts row */}
        <div className="grid-2" style={{ marginBottom: '24px' }}>
          {/* Activity chart */}
          <div className="card card-p">
            <h3 className="heading-md" style={{ marginBottom: '20px' }}>Weekly Activity</h3>
            {weeklyActivity.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={weeklyActivity}>
                  <defs>
                    <linearGradient id="sessionGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="week" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={chartTooltipStyle} cursor={{ stroke: 'rgba(124,58,237,0.3)', strokeWidth: 1 }} />
                  <Area type="monotone" dataKey="sessions" stroke="#7c3aed" fill="url(#sessionGrad)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                No activity data yet
              </div>
            )}
          </div>

          {/* Mood distribution pie */}
          <div className="card card-p">
            <h3 className="heading-md" style={{ marginBottom: '20px' }}>Mood Distribution</h3>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value">
                    {pieData.map((entry, i) => (
                      <Cell key={i} fill={MOOD_COLORS[entry.name] || '#94a3b8'} />
                    ))}
                  </Pie>
                  <Legend formatter={(val) => <span style={{ color: 'var(--text-secondary)', fontSize: '0.8125rem' }}>{val}</span>} />
                  <Tooltip contentStyle={chartTooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                No mood data yet
              </div>
            )}
          </div>
        </div>

        {/* Journey stats */}
        <div className="card card-p">
          <h3 className="heading-md" style={{ marginBottom: '20px' }}>Your Journey</h3>
          <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap' }}>
            <div>
              <p className="label" style={{ marginBottom: '4px' }}>Journey Started</p>
              <p style={{ fontWeight: 600, color: 'var(--accent-violet-light)' }}>
                {progressData?.journey_started ? new Date(progressData.journey_started).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '—'}
              </p>
            </div>
            <div>
              <p className="label" style={{ marginBottom: '4px' }}>Total Sessions</p>
              <p style={{ fontWeight: 600 }}>{progressData?.total_sessions || 0}</p>
            </div>
            <div>
              <p className="label" style={{ marginBottom: '4px' }}>Days Active</p>
              <p style={{ fontWeight: 600 }}>
                {progressData?.journey_started
                  ? Math.ceil((Date.now() - new Date(progressData.journey_started).getTime()) / (1000 * 60 * 60 * 24))
                  : 0}
              </p>
            </div>
          </div>
        </div>
      </div>
    </Sidebar>
  );
}
