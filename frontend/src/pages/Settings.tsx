import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { User, Mic, CreditCard, Bell, Shield, Trash2, Save } from 'lucide-react';
import { useForm } from 'react-hook-form';
import Sidebar from '../components/Sidebar';
import api from '../lib/api';
import { useAuthStore } from '../store/authStore';
import { useNavigate } from 'react-router-dom';

type Section = 'profile' | 'voice' | 'subscription' | 'privacy';

export default function Settings() {
  const [section, setSection] = useState<Section>('profile');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: profileData } = useQuery({
    queryKey: ['user-profile'],
    queryFn: () => api.get('/users/me').then(r => r.data),
  });

  const { data: voiceData } = useQuery({
    queryKey: ['voice-profile'],
    queryFn: () => api.get('/voice/profile').then(r => r.data),
  });

  const { data: subData } = useQuery({
    queryKey: ['subscription'],
    queryFn: () => api.get('/subscription/status').then(r => r.data),
  });

  const { register, handleSubmit } = useForm({ defaultValues: { first_name: user?.first_name, last_name: user?.last_name } });

  const updateMutation = useMutation({
    mutationFn: (data: any) => api.put('/users/me', data),
    onSuccess: () => toast.success('Profile updated!'),
    onError: () => toast.error('Update failed'),
  });

  const cancelMutation = useMutation({
    mutationFn: () => api.post('/subscription/cancel'),
    onSuccess: () => { toast.success('Subscription will cancel at period end'); qc.invalidateQueries({ queryKey: ['subscription'] }); },
    onError: () => toast.error('Cancellation failed'),
  });

  const deleteMutation = useMutation({
    mutationFn: () => api.delete('/users/me'),
    onSuccess: () => { logout(); toast.success('Account deleted'); navigate('/'); },
    onError: () => toast.error('Deletion failed'),
  });

  const SECTIONS = [
    { id: 'profile', icon: <User size={18} />, label: 'Profile' },
    { id: 'voice', icon: <Mic size={18} />, label: 'Voice Clone' },
    { id: 'subscription', icon: <CreditCard size={18} />, label: 'Subscription' },
    { id: 'privacy', icon: <Shield size={18} />, label: 'Privacy & Data' },
  ];

  return (
    <Sidebar>
      <div style={{ padding: '32px', maxWidth: '900px' }}>
        <div style={{ marginBottom: '32px' }}>
          <h1 className="display-md" style={{ marginBottom: '8px' }}>Settings</h1>
          <p className="body-md">Manage your account and preferences</p>
        </div>

        <div style={{ display: 'flex', gap: '24px' }}>
          {/* Nav */}
          <div style={{ width: '200px', flexShrink: 0 }}>
            <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {SECTIONS.map(s => (
                <button
                  key={s.id}
                  id={`settings-tab-${s.id}`}
                  className={`sidebar-link ${section === s.id ? 'active' : ''}`}
                  onClick={() => setSection(s.id as Section)}
                  style={{ textAlign: 'left', background: 'none', border: section === s.id ? '1px solid rgba(124,58,237,0.2)' : '1px solid transparent' }}
                >
                  {s.icon}
                  {s.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Content */}
          <div style={{ flex: 1 }}>
            {section === 'profile' && (
              <div className="card card-p">
                <h2 className="heading-lg" style={{ marginBottom: '24px' }}>Profile Settings</h2>
                <form onSubmit={handleSubmit(d => updateMutation.mutate(d))} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {/* Avatar */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{
                      width: '72px', height: '72px', borderRadius: '50%',
                      background: 'var(--gradient-hero)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '1.5rem', fontWeight: 700,
                    }}>
                      {user?.first_name?.[0]}{user?.last_name?.[0]}
                    </div>
                    <div>
                      <p style={{ fontWeight: 600 }}>{user?.first_name} {user?.last_name}</p>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{user?.email}</p>
                    </div>
                  </div>

                  <div style={{ height: '1px', background: 'var(--border-subtle)' }} />

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div className="form-group">
                      <label className="form-label">First Name</label>
                      <input id="settings-firstname" type="text" className="form-input" {...register('first_name')} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Last Name</label>
                      <input id="settings-lastname" type="text" className="form-input" {...register('last_name')} />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Email</label>
                    <input type="email" className="form-input" value={user?.email} disabled style={{ opacity: 0.5 }} />
                    <span className="form-error" style={{ color: 'var(--text-muted)' }}>Email cannot be changed after registration</span>
                  </div>

                  <button type="submit" id="settings-save-profile" className="btn btn-primary" style={{ alignSelf: 'flex-start', gap: '8px' }} disabled={updateMutation.isPending}>
                    {updateMutation.isPending ? <><div className="loading-spinner" style={{ width: '14px', height: '14px' }} /> Saving...</> : <><Save size={16} /> Save Changes</>}
                  </button>
                </form>
              </div>
            )}

            {section === 'voice' && (
              <div className="card card-p">
                <h2 className="heading-lg" style={{ marginBottom: '24px' }}>Voice Clone</h2>
                {voiceData?.has_voice ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div style={{ padding: '20px', borderRadius: '12px', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: 'rgba(16,185,129,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Mic size={20} color="var(--accent-emerald)" />
                        </div>
                        <div>
                          <p style={{ fontWeight: 600, color: 'var(--accent-emerald)' }}>Voice Clone Active</p>
                          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Quality score: {voiceData.quality_score?.toFixed(1) || 'N/A'}/100</p>
                        </div>
                        <span className="badge badge-green" style={{ marginLeft: 'auto' }}>Verified</span>
                      </div>
                    </div>
                    <div>
                      <p style={{ marginBottom: '12px', color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
                        Want to improve your voice quality or re-record?
                      </p>
                      <button id="settings-re-record" className="btn btn-secondary" onClick={() => navigate('/onboarding/voice')}>
                        <Mic size={16} /> Re-record Voice
                      </button>
                    </div>
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '32px' }}>
                    <Mic size={48} color="var(--text-muted)" style={{ marginBottom: '16px', opacity: 0.4 }} />
                    <p className="body-md" style={{ marginBottom: '20px' }}>No voice clone set up yet.</p>
                    <button id="settings-setup-voice" className="btn btn-primary" onClick={() => navigate('/onboarding/voice')}>
                      Set Up Voice Clone
                    </button>
                  </div>
                )}
              </div>
            )}

            {section === 'subscription' && (
              <div className="card card-p">
                <h2 className="heading-lg" style={{ marginBottom: '24px' }}>Subscription</h2>
                <div style={{
                  padding: '20px', borderRadius: '12px', marginBottom: '24px',
                  background: 'rgba(124, 58, 237, 0.08)', border: '1px solid rgba(124, 58, 237, 0.2)',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px',
                }}>
                  <div>
                    <p className="label" style={{ marginBottom: '4px' }}>Current Plan</p>
                    <p style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--accent-violet-light)' }}>
                      {(subData?.tier || 'free').toUpperCase()}
                    </p>
                    {subData?.current_period_end && (
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '4px' }}>
                        Renews on {new Date(subData.current_period_end).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                  {subData?.tier !== 'premium' && (
                    <button id="settings-upgrade" className="btn btn-primary" onClick={() => navigate('/pricing')}>
                      Upgrade Plan
                    </button>
                  )}
                </div>

                {subData?.plan_details?.features && (
                  <div style={{ marginBottom: '24px' }}>
                    <p className="label" style={{ marginBottom: '12px' }}>Plan Features</p>
                    <ul style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {subData.plan_details.features.map((f: string, i: number) => (
                        <li key={i} style={{ display: 'flex', gap: '8px', alignItems: 'center', color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
                          <span style={{ color: 'var(--accent-emerald)' }}>✓</span> {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {subData?.tier !== 'free' && !subData?.cancel_at_period_end && (
                  <button
                    id="settings-cancel-sub"
                    className="btn btn-danger btn-sm"
                    onClick={() => cancelMutation.mutate()}
                    disabled={cancelMutation.isPending}
                  >
                    {cancelMutation.isPending ? 'Cancelling...' : 'Cancel Subscription'}
                  </button>
                )}
                {subData?.cancel_at_period_end && (
                  <div style={{ padding: '12px 16px', borderRadius: '10px', background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)' }}>
                    <p style={{ color: 'var(--accent-gold)', fontSize: '0.875rem' }}>
                      ⚠️ Your subscription is set to cancel at the end of the billing period.
                    </p>
                  </div>
                )}
              </div>
            )}

            {section === 'privacy' && (
              <div className="card card-p">
                <h2 className="heading-lg" style={{ marginBottom: '24px' }}>Privacy & Data</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {[
                    { title: 'Data Export', desc: 'Download all your conversations, insights, and profile data as a JSON file.', btn: 'Export Data', action: () => toast('Data export coming soon') },
                    { title: 'Voice Data', desc: 'Your voice recordings are encrypted at rest and never shared with third parties.', btn: null, action: null },
                  ].map((item, i) => (
                    <div key={i} style={{ padding: '20px', borderRadius: '12px', background: 'var(--bg-card)', border: '1px solid var(--border-card)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
                      <div>
                        <p style={{ fontWeight: 600, marginBottom: '4px' }}>{item.title}</p>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{item.desc}</p>
                      </div>
                      {item.btn && <button id={`settings-${item.btn.toLowerCase().replace(' ', '-')}`} className="btn btn-secondary btn-sm" onClick={item.action!}>{item.btn}</button>}
                    </div>
                  ))}

                  <div style={{ height: '1px', background: 'var(--border-subtle)' }} />

                  {/* Delete account */}
                  <div style={{ padding: '20px', borderRadius: '12px', background: 'rgba(244,63,94,0.06)', border: '1px solid rgba(244,63,94,0.2)' }}>
                    <p style={{ fontWeight: 600, color: 'var(--accent-rose)', marginBottom: '4px' }}>Delete Account</p>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '16px' }}>
                      Permanently delete your account and all associated data. This cannot be undone.
                    </p>
                    <button id="settings-delete-account" className="btn btn-danger btn-sm" onClick={() => setShowDeleteConfirm(true)}>
                      <Trash2 size={14} /> Delete My Account
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Delete confirm modal */}
        {showDeleteConfirm && (
          <div className="modal-overlay" onClick={() => setShowDeleteConfirm(false)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <h2 className="heading-lg" style={{ marginBottom: '8px', color: 'var(--accent-rose)' }}>Delete Account?</h2>
              <p className="body-md" style={{ marginBottom: '24px' }}>
                This will permanently delete your account, voice clone, all conversations, and insights. This action <strong>cannot be undone</strong>.
              </p>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button id="cancel-delete-account" className="btn btn-secondary" onClick={() => setShowDeleteConfirm(false)}>Cancel</button>
                <button
                  id="confirm-delete-account"
                  className="btn btn-danger"
                  onClick={() => deleteMutation.mutate()}
                  disabled={deleteMutation.isPending}
                >
                  {deleteMutation.isPending ? 'Deleting...' : '⚠️ Yes, Delete Everything'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Sidebar>
  );
}
