import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, MessageSquare, History, TrendingUp,
  Settings, CreditCard, Shield, LogOut, Mic
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const NAV_ITEMS = [
  { to: '/dashboard', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
  { to: '/session', icon: <MessageSquare size={20} />, label: 'New Session' },
  { to: '/history', icon: <History size={20} />, label: 'History' },
  { to: '/insights', icon: <TrendingUp size={20} />, label: 'Insights' },
  { to: '/settings', icon: <Settings size={20} />, label: 'Settings' },
  { to: '/pricing', icon: <CreditCard size={20} />, label: 'Upgrade' },
];

interface SidebarProps {
  children: React.ReactNode;
}

export default function Sidebar({ children }: SidebarProps) {
  const location = useLocation();
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Signed out');
    navigate('/login');
  };

  const tier = user?.subscription_tier || 'free';
  const tierColors = { free: 'badge-violet', pro: 'badge-gold', premium: 'badge-cyan' };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside className="sidebar">
        {/* Logo */}
        <div className="sidebar-logo">
          <div style={{
            width: '32px', height: '32px', borderRadius: '8px',
            background: 'var(--gradient-hero)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem'
          }}>🎙️</div>
          <span className="gradient-text">VoiceGuide</span>
        </div>

        {/* User info */}
        <div style={{ padding: '12px', marginBottom: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '38px', height: '38px', borderRadius: '50%', flexShrink: 0,
              background: 'var(--gradient-hero)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700, fontSize: '0.9rem'
            }}>
              {user?.first_name?.[0]}{user?.last_name?.[0]}
            </div>
            <div style={{ overflow: 'hidden' }}>
              <p style={{ fontWeight: 600, fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user?.first_name} {user?.last_name}
              </p>
              <span className={`badge ${tierColors[tier as keyof typeof tierColors] || 'badge-violet'}`} style={{ fontSize: '0.65rem', padding: '2px 8px' }}>
                {tier.toUpperCase()}
              </span>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`sidebar-link ${location.pathname === item.to ? 'active' : ''}`}
            >
              <span className="sidebar-icon">{item.icon}</span>
              {item.label}
              {item.to === '/pricing' && tier === 'free' && (
                <span className="badge badge-gold" style={{ marginLeft: 'auto', fontSize: '0.6rem', padding: '2px 6px' }}>PRO</span>
              )}
            </Link>
          ))}

          {user?.is_admin && (
            <Link
              to="/admin"
              className={`sidebar-link ${location.pathname === '/admin' ? 'active' : ''}`}
            >
              <span className="sidebar-icon"><Shield size={20} /></span>
              Admin
            </Link>
          )}
        </nav>

        {/* Footer */}
        <div className="sidebar-footer">
          <button className="sidebar-link w-full" onClick={handleLogout} id="sidebar-logout">
            <span className="sidebar-icon"><LogOut size={20} /></span>
            Sign Out
          </button>
        </div>
      </aside>

      {/* Content */}
      <main className="main-with-sidebar" style={{ flex: 1, background: 'var(--bg-primary)' }}>
        {children}
      </main>
    </div>
  );
}
