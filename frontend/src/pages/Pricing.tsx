import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Check, Zap, Star, Infinity } from 'lucide-react';
import api from '../lib/api';
import { useAuthStore } from '../store/authStore';

const PLANS = [
  {
    tier: 'free',
    name: 'Starter',
    price: 0,
    period: '/month',
    description: 'Perfect for exploring VoiceGuide AI',
    icon: '🌱',
    features: [
      '5 coaching sessions per month',
      '3-minute session limit',
      'Basic dashboard',
      'Text responses only',
      'Community support',
    ],
    limitations: ['No voice cloning', 'No conversation history', 'No insights'],
    cta: 'Start Free',
    ctaAction: 'register',
    featured: false,
  },
  {
    tier: 'pro',
    name: 'Pro',
    price: 9.99,
    period: '/month',
    description: 'For serious personal growth',
    icon: '🚀',
    features: [
      '50 coaching sessions per month',
      '30-minute session limit',
      'Voice cloning (your own voice!)',
      'Full conversation history',
      'Mood tracking & analytics',
      'AI-generated insights',
      'PDF export',
      'Email support',
    ],
    limitations: [],
    cta: 'Start Pro',
    ctaAction: 'upgrade',
    featured: true,
    badge: 'Most Popular',
  },
  {
    tier: 'premium',
    name: 'Premium',
    price: 29.99,
    period: '/month',
    description: 'Unlimited coaching, unlimited growth',
    icon: '⚡',
    features: [
      'Unlimited coaching sessions',
      'Unlimited session length',
      'Everything in Pro',
      'Priority AI processing',
      'Custom AI personality tuning',
      'Advanced growth analytics',
      'Calendar integration',
      'Priority support',
      'API access',
    ],
    limitations: [],
    cta: 'Go Premium',
    ctaAction: 'upgrade',
    featured: false,
  },
];

const FAQS = [
  { q: "Can I try VoiceGuide for free?", a: "Yes! The Starter plan is always free with 5 sessions per month." },
  { q: "How does voice cloning work?", a: "You record 60-90 seconds of natural speech, and our ElevenLabs integration creates a high-fidelity clone that your AI coach speaks with." },
  { q: "Is my voice data secure?", a: "Absolutely. Voice files are encrypted at rest on AWS S3. We never share your data with third parties." },
  { q: "Can I cancel anytime?", a: "Yes, cancel at any time. Your subscription will remain active until the end of the billing period." },
  { q: "What AI model powers the coaching?", a: "VoiceGuide uses GPT-4o (OpenAI's most capable model) with a deeply personalized system prompt built from your onboarding profile." },
];

export default function Pricing() {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const { isAuthenticated, user } = useAuthStore();
  const navigate = useNavigate();

  const upgradeMutation = useMutation({
    mutationFn: (plan: string) => api.post('/subscription/upgrade', { plan }),
    onSuccess: (res) => window.location.href = res.data.checkout_url,
    onError: (err: any) => toast.error(err?.response?.data?.detail || 'Upgrade failed. Please try again.'),
  });

  const handleCTA = (plan: typeof PLANS[0]) => {
    if (plan.ctaAction === 'register') {
      navigate(isAuthenticated ? '/dashboard' : '/register');
    } else {
      if (!isAuthenticated) { navigate('/register'); return; }
      upgradeMutation.mutate(plan.tier);
    }
  };

  const discountedPrice = (price: number) => billingCycle === 'yearly' ? (price * 0.8).toFixed(2) : price.toFixed(2);

  return (
    <div style={{ background: 'var(--bg-primary)', minHeight: '100vh' }}>
      {/* Navbar */}
      <nav className="navbar">
        <div className="container navbar-inner">
          <Link to="/" className="navbar-logo">
            <div className="navbar-logo-icon">🎙️</div>
            <span className="gradient-text">VoiceGuide AI</span>
          </Link>
          <div className="navbar-actions">
            {isAuthenticated ? (
              <Link to="/dashboard" className="btn btn-primary btn-sm">Dashboard</Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm">Sign In</Link>
                <Link to="/register" className="btn btn-primary btn-sm">Start Free</Link>
              </>
            )}
          </div>
        </div>
      </nav>

      <div style={{ paddingTop: '68px' }}>
        {/* Hero */}
        <div style={{ textAlign: 'center', padding: '80px 24px 48px' }}>
          <h1 className="display-lg" style={{ marginBottom: '16px' }}>
            Simple, <span className="gradient-text">transparent</span> pricing
          </h1>
          <p className="body-lg" style={{ maxWidth: '500px', margin: '0 auto 32px' }}>
            Start free, upgrade when you're ready. No hidden fees, cancel anytime.
          </p>

          {/* Billing toggle */}
          <div style={{
            display: 'inline-flex', background: 'var(--bg-card)', border: '1px solid var(--border-card)',
            borderRadius: '50px', padding: '4px', gap: '4px',
          }}>
            <button
              id="billing-monthly"
              onClick={() => setBillingCycle('monthly')}
              className={`btn btn-sm ${billingCycle === 'monthly' ? 'btn-primary' : 'btn-ghost'}`}
              style={{ borderRadius: '50px' }}
            >
              Monthly
            </button>
            <button
              id="billing-yearly"
              onClick={() => setBillingCycle('yearly')}
              className={`btn btn-sm ${billingCycle === 'yearly' ? 'btn-primary' : 'btn-ghost'}`}
              style={{ borderRadius: '50px', gap: '6px' }}
            >
              Yearly <span className="badge badge-gold" style={{ padding: '2px 8px', fontSize: '0.65rem' }}>Save 20%</span>
            </button>
          </div>
        </div>

        {/* Pricing cards */}
        <div className="container" style={{ padding: '0 24px 80px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', maxWidth: '1000px', margin: '0 auto', alignItems: 'start' }}>
            {PLANS.map((plan) => (
              <div
                key={plan.tier}
                className={`pricing-card ${plan.featured ? 'pricing-card-featured' : ''}`}
                style={{ position: 'relative' }}
              >
                {plan.badge && (
                  <div style={{
                    position: 'absolute', top: '-14px', left: '50%', transform: 'translateX(-50%)',
                    background: 'var(--gradient-hero)', color: 'white',
                    padding: '4px 16px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700,
                    whiteSpace: 'nowrap',
                  }}>
                    {plan.badge}
                  </div>
                )}

                <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                  <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>{plan.icon}</div>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 700, marginBottom: '6px' }}>{plan.name}</h2>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{plan.description}</p>
                </div>

                <div style={{ textAlign: 'center', marginBottom: '28px' }}>
                  <div className="pricing-price" style={{ color: plan.featured ? 'var(--accent-violet-light)' : 'var(--text-primary)' }}>
                    {plan.price === 0 ? 'Free' : `$${discountedPrice(plan.price)}`}
                  </div>
                  {plan.price > 0 && (
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                      {billingCycle === 'yearly' ? '/month, billed yearly' : '/month'}
                    </span>
                  )}
                </div>

                <button
                  id={`pricing-cta-${plan.tier}`}
                  className={`btn w-full ${plan.featured ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ marginBottom: '24px', padding: '14px', justifyContent: 'center' }}
                  onClick={() => handleCTA(plan)}
                  disabled={upgradeMutation.isPending && upgradeMutation.variables === plan.tier}
                >
                  {upgradeMutation.isPending && upgradeMutation.variables === plan.tier
                    ? <><div className="loading-spinner" style={{ width: '14px', height: '14px' }} /> Processing...</>
                    : plan.tier === user?.subscription_tier ? '✓ Current Plan'
                    : plan.cta
                  }
                </button>

                <div style={{ height: '1px', background: 'var(--border-subtle)', marginBottom: '20px' }} />

                <div className="pricing-features">
                  {plan.features.map((feature, i) => (
                    <div key={i} className="pricing-feature">
                      <Check size={16} className="pricing-feature-icon" />
                      <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{feature}</span>
                    </div>
                  ))}
                  {plan.limitations.map((limitation, i) => (
                    <div key={i} className="pricing-feature" style={{ opacity: 0.4 }}>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>— {limitation}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* FAQ */}
        <div style={{ background: 'var(--bg-secondary)', padding: '80px 24px' }}>
          <div className="container">
            <h2 className="display-md" style={{ textAlign: 'center', marginBottom: '48px' }}>
              Frequently Asked <span className="gradient-text">Questions</span>
            </h2>
            <div style={{ maxWidth: '700px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {FAQS.map((faq, i) => (
                <div key={i} className="card card-p">
                  <p style={{ fontWeight: 600, marginBottom: '8px' }}>{faq.q}</p>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', lineHeight: 1.7 }}>{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Trust signals */}
        <div style={{ padding: '64px 24px', textAlign: 'center' }}>
          <p className="label" style={{ marginBottom: '20px' }}>Trusted by 50,000+ users worldwide</p>
          <div style={{ display: 'flex', gap: '40px', justifyContent: 'center', flexWrap: 'wrap', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            {['🔒 256-bit Encryption', '🛡️ GDPR Compliant', '☁️ 99.9% Uptime', '🚀 Instant Setup', '💳 Secure Payments'].map((t, i) => (
              <span key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>{t}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
