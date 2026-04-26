import { useNavigate } from 'react-router-dom';
import { CheckCircle, Sparkles } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

export default function OnboardingComplete() {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  return (
    <div style={{
      minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex',
      alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden', padding: '24px',
    }}>
      <div className="hero-bg">
        <div className="hero-orb hero-orb-1" style={{ opacity: 0.15 }} />
        <div className="hero-orb hero-orb-2" style={{ opacity: 0.1 }} />
        <div className="hero-orb hero-orb-3" style={{ opacity: 0.1 }} />
      </div>

      <div style={{ textAlign: 'center', position: 'relative', zIndex: 1, maxWidth: '520px' }}>
        {/* Success icon */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '32px' }}>
          <div style={{
            width: '120px', height: '120px', borderRadius: '50%',
            background: 'linear-gradient(135deg, rgba(16,185,129,0.2), rgba(16,185,129,0.05))',
            border: '2px solid var(--accent-emerald)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 60px rgba(16, 185, 129, 0.3)',
            animation: 'float 4s ease-in-out infinite',
          }}>
            <CheckCircle size={56} color="var(--accent-emerald)" />
          </div>
        </div>

        <div className="badge badge-gold" style={{ marginBottom: '20px', display: 'inline-flex', fontSize: '0.875rem', padding: '6px 16px' }}>
          <Sparkles size={14} /> Your AI Coach is Ready
        </div>

        <h1 className="display-md animate-fadeInUp" style={{ marginBottom: '16px' }}>
          You're all set,
          <span className="gradient-text"> {user?.first_name}! 🎉</span>
        </h1>

        <p className="body-lg animate-fadeInUp delay-100" style={{ marginBottom: '40px' }}>
          Your personal AI life coach is configured and ready. It knows your story, your goals, your challenges — and it speaks in your voice.
        </p>

        {/* What's ready */}
        <div className="card animate-fadeInUp delay-200" style={{ padding: '28px', marginBottom: '32px', textAlign: 'left' }}>
          <p className="heading-sm" style={{ marginBottom: '16px', color: 'var(--text-muted)' }}>WHAT'S CONFIGURED</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {[
              { icon: '🧠', title: 'Personality Profile', desc: 'Your values, goals, and life context mapped' },
              { icon: '🎙️', title: 'Voice Clone', desc: 'AI responses in your exact voice and style' },
              { icon: '💬', title: 'Coaching Engine', desc: 'Powered by GPT-4o, personalized to you' },
              { icon: '📊', title: 'Progress Tracking', desc: 'Mood trends and insights activated' },
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                <div style={{
                  width: '40px', height: '40px', borderRadius: '10px', flexShrink: 0,
                  background: 'rgba(124, 58, 237, 0.15)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem'
                }}>
                  {item.icon}
                </div>
                <div>
                  <p style={{ fontWeight: 600, marginBottom: '2px' }}>{item.title}</p>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{item.desc}</p>
                </div>
                <CheckCircle size={18} color="var(--accent-emerald)" style={{ marginLeft: 'auto', marginTop: '4px', flexShrink: 0 }} />
              </div>
            ))}
          </div>
        </div>

        <button
          id="complete-go-to-dashboard"
          className="btn btn-primary btn-lg w-full animate-fadeInUp delay-300"
          onClick={() => navigate('/dashboard')}
          style={{ padding: '18px', fontSize: '1.0625rem', borderRadius: '16px' }}
        >
          Start My First Session →
        </button>

        <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem', marginTop: '16px' }}>
          You can update your profile and re-record your voice anytime in Settings.
        </p>
      </div>
    </div>
  );
}
