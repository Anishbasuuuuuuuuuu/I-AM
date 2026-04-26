import { Link } from 'react-router-dom';
import {
  Mic, Brain, Shield, Zap, Users, Star, ArrowRight,
  Check, ChevronRight, Play, MessageSquare, BarChart3, Sparkles
} from 'lucide-react';

const FEATURES = [
  { icon: <Mic size={24} />, title: 'Your Voice, Your Coach', desc: 'We clone your unique voice so your AI coach literally sounds like you — delivering insights in your own tone and style.' },
  { icon: <Brain size={24} />, title: 'Deep Personalization', desc: 'A 25-question onboarding builds your complete personality profile, shaping every response to your life context.' },
  { icon: <MessageSquare size={24} />, title: 'Unlimited Conversations', desc: 'Talk through challenges, set goals, and get motivation anytime. Your coach is available 24/7, never tired.' },
  { icon: <BarChart3 size={24} />, title: 'Progress Tracking', desc: 'Mood trends, session history, and AI-generated insights reveal your growth journey at a glance.' },
  { icon: <Shield size={24} />, title: 'Private & Encrypted', desc: 'Your voice and conversations are encrypted at rest. We never share your data. GDPR compliant.' },
  { icon: <Zap size={24} />, title: 'Powered by GPT-4o', desc: 'State-of-the-art AI reasoning combined with ElevenLabs voice synthesis creates an unparalleled coaching experience.' },
];

const TESTIMONIALS = [
  { name: 'Sarah Chen', role: 'Entrepreneur', avatar: 'SC', text: "Hearing my own voice guide me through challenges was surreal at first — now I can't imagine starting my day without it.", rating: 5 },
  { name: 'Marcus Williams', role: 'Software Engineer', avatar: 'MW', text: "VoiceGuide helped me tackle my imposter syndrome. Three months later, I got promoted and negotiated a 40% raise.", rating: 5 },
  { name: 'Priya Patel', role: 'Medical Resident', avatar: 'PP', text: "When you're overwhelmed at 2AM, having a coach that sounds like you and understands your world is genuinely life-changing.", rating: 5 },
];

const STATS = [
  { value: '50,000+', label: 'Active Users' },
  { value: '2.4M+', label: 'Sessions Completed' },
  { value: '94%', label: 'Report Growth' },
  { value: '4.9★', label: 'Average Rating' },
];

export default function Landing() {
  return (
    <div style={{ background: 'var(--bg-primary)' }}>
      {/* Navbar */}
      <nav className="navbar">
        <div className="container navbar-inner">
          <Link to="/" className="navbar-logo">
            <div className="navbar-logo-icon">🎙️</div>
            <span className="gradient-text">VoiceGuide</span>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 400 }}>AI</span>
          </Link>
          <div className="navbar-nav">
            <a href="#features" className="navbar-link">Features</a>
            <a href="#how-it-works" className="navbar-link">How It Works</a>
            <Link to="/pricing" className="navbar-link">Pricing</Link>
          </div>
          <div className="navbar-actions">
            <Link to="/login" className="btn btn-ghost btn-sm">Sign In</Link>
            <Link to="/register" className="btn btn-primary btn-sm">Start Free</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', position: 'relative', paddingTop: '68px' }}>
        <div className="hero-bg">
          <div className="hero-orb hero-orb-1" />
          <div className="hero-orb hero-orb-2" />
          <div className="hero-orb hero-orb-3" />
          {/* Grid pattern */}
          <div style={{
            position: 'absolute', inset: 0, opacity: 0.03,
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
            backgroundSize: '50px 50px',
          }} />
        </div>

        <div className="container" style={{ position: 'relative', textAlign: 'center', padding: '80px 24px' }}>
          <div className="animate-fadeInUp" style={{ marginBottom: '24px' }}>
            <span className="badge badge-violet" style={{ fontSize: '0.875rem', padding: '6px 16px' }}>
              <Sparkles size={14} /> Powered by GPT-4o + ElevenLabs
            </span>
          </div>

          <h1 className="display-xl animate-fadeInUp delay-100" style={{ marginBottom: '24px', maxWidth: '900px', margin: '0 auto 24px' }}>
            Your Personal Coach,
            <br />
            <span className="gradient-text">In Your Own Voice</span>
          </h1>

          <p className="body-lg animate-fadeInUp delay-200" style={{ maxWidth: '580px', margin: '0 auto 40px', fontSize: '1.2rem' }}>
            VoiceGuide AI clones your voice and creates a deeply personalized life coach that speaks in your tone, understands your world, and guides you to your best self.
          </p>

          <div className="animate-fadeInUp delay-300" style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '48px' }}>
            <Link to="/register" className="btn btn-primary btn-lg" id="hero-cta-register">
              Start Your Journey <ArrowRight size={18} />
            </Link>
            <button className="btn btn-secondary btn-lg" id="hero-cta-demo" style={{ gap: '10px' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--gradient-hero)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Play size={12} fill="white" color="white" />
              </div>
              Watch Demo
            </button>
          </div>

          {/* Waveform visualization */}
          <div className="animate-fadeInUp delay-400" style={{ display: 'flex', justifyContent: 'center', marginBottom: '64px' }}>
            <div style={{
              background: 'var(--bg-card)', border: '1px solid var(--border-card)',
              borderRadius: '20px', padding: '32px 48px',
              backdropFilter: 'blur(20px)', display: 'flex', flexDirection: 'column',
              alignItems: 'center', gap: '16px', maxWidth: '500px', width: '100%'
            }}>
              <div className="waveform-container" style={{ width: '100%', justifyContent: 'center' }}>
                {Array.from({ length: 30 }).map((_, i) => (
                  <div
                    key={i}
                    className="waveform-bar"
                    style={{
                      height: `${Math.sin(i * 0.5) * 30 + 40}%`,
                      animationDelay: `${i * 0.05}s`,
                      opacity: i > 10 && i < 20 ? 1 : 0.4,
                    }}
                  />
                ))}
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                🎙️ Your AI coach, speaking in your voice
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="animate-fadeInUp delay-500" style={{ display: 'flex', gap: '48px', justifyContent: 'center', flexWrap: 'wrap' }}>
            {STATS.map((stat) => (
              <div key={stat.label} style={{ textAlign: 'center' }}>
                <div className="display-md gradient-text">{stat.value}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '4px' }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="section" style={{ borderTop: '1px solid var(--border-subtle)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '64px' }}>
            <p className="label" style={{ marginBottom: '12px' }}>Why VoiceGuide</p>
            <h2 className="display-md" style={{ marginBottom: '16px' }}>
              Coaching that's genuinely <span className="gradient-text">yours</span>
            </h2>
            <p className="body-lg" style={{ maxWidth: '500px', margin: '0 auto' }}>
              Built on cutting-edge AI and voice technology, VoiceGuide creates an experience unlike any other coaching platform.
            </p>
          </div>
          <div className="grid-3">
            {FEATURES.map((f, i) => (
              <div key={i} className="card card-p" style={{ animationDelay: `${i * 0.1}s` }}>
                <div style={{
                  width: '48px', height: '48px', borderRadius: '12px',
                  background: 'rgba(124, 58, 237, 0.15)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'var(--accent-violet-light)', marginBottom: '16px'
                }}>
                  {f.icon}
                </div>
                <h3 className="heading-md" style={{ marginBottom: '8px' }}>{f.title}</h3>
                <p className="body-md" style={{ fontSize: '0.9375rem', lineHeight: '1.7' }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="section" style={{ background: 'var(--bg-secondary)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '64px' }}>
            <p className="label" style={{ marginBottom: '12px' }}>Simple Setup</p>
            <h2 className="display-md">Up and coaching in <span className="gradient-text">10 minutes</span></h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0', maxWidth: '700px', margin: '0 auto', position: 'relative' }}>
            {[
              { num: 1, title: 'Answer 25 questions', desc: "We learn your life, goals, challenges, values, and how you naturally speak. The more you share, the better your coach." },
              { num: 2, title: 'Record your voice', desc: "Speak naturally for 60-90 seconds. Our system captures your unique tone, rhythm, and speaking style." },
              { num: 3, title: 'Voice is verified & cloned', desc: "ElevenLabs creates a perfect replica of your voice. We verify quality before activating your coach." },
              { num: 4, title: 'Start your coaching journey', desc: "Ask anything. Get guidance, motivation, and clarity — in the most familiar voice you know." },
            ].map((step, i) => (
              <div key={i} style={{ display: 'flex', gap: '24px', position: 'relative', paddingBottom: i < 3 ? '48px' : 0 }}>
                {i < 3 && (
                  <div style={{
                    position: 'absolute', left: '23px', top: '48px',
                    width: '2px', height: 'calc(100% - 48px)',
                    background: 'linear-gradient(to bottom, var(--accent-violet), transparent)'
                  }} />
                )}
                <div style={{
                  width: '48px', height: '48px', borderRadius: '50%', flexShrink: 0,
                  background: 'var(--gradient-hero)', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', fontWeight: 700, fontSize: '1.1rem',
                  boxShadow: '0 0 20px rgba(124, 58, 237, 0.4)'
                }}>
                  {step.num}
                </div>
                <div style={{ paddingTop: '8px' }}>
                  <h3 className="heading-md" style={{ marginBottom: '8px' }}>{step.title}</h3>
                  <p className="body-md">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="section">
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '64px' }}>
            <p className="label" style={{ marginBottom: '12px' }}>Testimonials</p>
            <h2 className="display-md">Real people. <span className="gradient-text">Real growth.</span></h2>
          </div>
          <div className="grid-3">
            {TESTIMONIALS.map((t, i) => (
              <div key={i} className="card card-p">
                <div style={{ display: 'flex', gap: '4px', marginBottom: '16px' }}>
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star key={j} size={16} fill="#f59e0b" color="#f59e0b" />
                  ))}
                </div>
                <p style={{ color: 'var(--text-primary)', lineHeight: 1.7, marginBottom: '20px', fontSize: '0.9375rem', fontStyle: 'italic' }}>
                  "{t.text}"
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{
                    width: '44px', height: '44px', borderRadius: '50%',
                    background: 'var(--gradient-hero)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 700, fontSize: '0.875rem'
                  }}>
                    {t.avatar}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9375rem' }}>{t.name}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="section-sm">
        <div className="container">
          <div style={{
            borderRadius: '24px', padding: '64px',
            background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.2), rgba(168, 85, 247, 0.1))',
            border: '1px solid rgba(124, 58, 237, 0.3)',
            textAlign: 'center', position: 'relative', overflow: 'hidden'
          }}>
            <div style={{
              position: 'absolute', top: '-50%', left: '50%', transform: 'translateX(-50%)',
              width: '500px', height: '500px', borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(124,58,237,0.15), transparent)',
              pointerEvents: 'none'
            }} />
            <h2 className="display-md" style={{ marginBottom: '16px', position: 'relative' }}>
              Ready to hear your <span className="gradient-text">best self?</span>
            </h2>
            <p className="body-lg" style={{ marginBottom: '32px', position: 'relative' }}>
              Join 50,000+ people growing with VoiceGuide AI. Start free, no credit card required.
            </p>
            <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', position: 'relative' }}>
              <Link to="/register" className="btn btn-primary btn-lg" id="bottom-cta-register">
                Start Free Today <ArrowRight size={18} />
              </Link>
              <Link to="/pricing" className="btn btn-secondary btn-lg">View Pricing</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--border-subtle)', padding: '48px 0' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '24px' }}>
          <div className="navbar-logo">
            <div className="navbar-logo-icon">🎙️</div>
            <span className="gradient-text">VoiceGuide AI</span>
          </div>
          <div style={{ display: 'flex', gap: '24px', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            <a href="#" style={{ color: 'var(--text-muted)' }} className="navbar-link">Privacy</a>
            <a href="#" style={{ color: 'var(--text-muted)' }} className="navbar-link">Terms</a>
            <a href="#" style={{ color: 'var(--text-muted)' }} className="navbar-link">Contact</a>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            © 2025 VoiceGuide AI. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
