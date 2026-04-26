import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle, AlertCircle, RefreshCw, ArrowRight, Mic } from 'lucide-react';
import api from '../../lib/api';

export default function VoiceVerification() {
  const navigate = useNavigate();
  const [elapsed, setElapsed] = useState(0);

  const { data, refetch } = useQuery({
    queryKey: ['voice-status'],
    queryFn: () => api.get('/voice/verify-status').then(r => r.data),
    refetchInterval: (data) => {
      const status = (data?.state?.data as any)?.status;
      return status === 'processing' ? 5000 : false;
    },
  });

  useEffect(() => {
    const timer = setInterval(() => setElapsed(e => e + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const status = data?.status;
  const qualityScore = data?.quality_score;

  const getStatusDisplay = () => {
    switch (status) {
      case 'processing':
        return {
          icon: <div style={{ position: 'relative' }}>
            <div style={{ width: '80px', height: '80px', borderRadius: '50%', border: '4px solid rgba(124,58,237,0.2)', borderTop: '4px solid var(--accent-violet)', animation: 'spin 1s linear infinite' }} />
            <Mic size={28} style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color: 'var(--accent-violet-light)' }} />
          </div>,
          title: 'Cloning your voice...',
          desc: "ElevenLabs is creating a perfect replica of your voice. This takes about 30-60 seconds.",
          color: 'var(--accent-violet-light)',
        };
      case 'verified':
        return {
          icon: <CheckCircle size={80} color="var(--accent-emerald)" style={{ filter: 'drop-shadow(0 0 20px var(--accent-emerald))' }} />,
          title: 'Voice clone verified! ✨',
          desc: "Your AI coach is ready. It will speak in your exact voice and style.",
          color: 'var(--accent-emerald)',
        };
      case 'low_quality':
        return {
          icon: <AlertCircle size={80} color="var(--accent-gold)" style={{ filter: 'drop-shadow(0 0 20px var(--accent-gold))' }} />,
          title: 'Voice quality too low',
          desc: data?.message || "Please re-record with clearer audio in a quiet environment.",
          color: 'var(--accent-gold)',
        };
      case 'failed':
        return {
          icon: <AlertCircle size={80} color="var(--accent-rose)" />,
          title: 'Cloning failed',
          desc: "Something went wrong. Please try recording again.",
          color: 'var(--accent-rose)',
        };
      default:
        return {
          icon: <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'var(--bg-card)' }} />,
          title: 'Checking status...',
          desc: 'Loading...',
          color: 'var(--text-muted)',
        };
    }
  };

  const { icon, title, desc, color } = getStatusDisplay();

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>
      <div className="hero-bg">
        <div className="hero-orb hero-orb-1" style={{ opacity: 0.07 }} />
      </div>

      {/* Header */}
      <div style={{
        borderBottom: '1px solid var(--border-subtle)', padding: '16px 24px',
        background: 'rgba(8,8,18,0.8)', backdropFilter: 'blur(20px)', position: 'sticky', top: 0, zIndex: 50,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span>🎙️</span> <span className="gradient-text">VoiceGuide AI</span>
        </div>
        <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', display: 'flex', gap: '12px' }}>
          <span style={{ color: 'var(--accent-emerald)' }}>✓ Questionnaire</span>
          <span style={{ color: 'var(--accent-emerald)' }}>✓ Voice</span>
          <span style={{ color: 'var(--accent-violet-light)', fontWeight: 600 }}>Verifying</span>
          <span>Done</span>
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 24px', position: 'relative', zIndex: 1 }}>
        <div style={{ width: '100%', maxWidth: '520px', textAlign: 'center' }}>
          {/* Animated icon */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '32px' }}>
            {icon}
          </div>

          <h1 style={{ fontSize: '1.875rem', fontWeight: 700, marginBottom: '16px', color }}>
            {title}
          </h1>
          <p className="body-md" style={{ marginBottom: '32px', maxWidth: '400px', margin: '0 auto 32px' }}>
            {desc}
          </p>

          {/* Quality score */}
          {qualityScore && (
            <div className="card card-p" style={{ marginBottom: '24px', display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: '12px', minWidth: '200px' }}>
              <p className="label">Voice Quality Score</p>
              <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="100" height="100" className="progress-ring">
                  <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
                  <circle
                    cx="50" cy="50" r="42" className="progress-ring-circle"
                    stroke={qualityScore >= 70 ? 'var(--accent-emerald)' : 'var(--accent-gold)'}
                    strokeWidth="8"
                    strokeDasharray={`${2 * Math.PI * 42}`}
                    strokeDashoffset={`${2 * Math.PI * 42 * (1 - qualityScore / 100)}`}
                  />
                </svg>
                <span style={{ position: 'absolute', fontSize: '1.5rem', fontWeight: 800, color: qualityScore >= 70 ? 'var(--accent-emerald)' : 'var(--accent-gold)' }}>
                  {Math.round(qualityScore)}
                </span>
              </div>
              <p style={{ fontSize: '0.8125rem', color: qualityScore >= 70 ? 'var(--accent-emerald)' : 'var(--accent-gold)' }}>
                {qualityScore >= 80 ? 'Excellent' : qualityScore >= 70 ? 'Good' : 'Needs improvement'}
              </p>
            </div>
          )}

          {/* Actions */}
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            {status === 'verified' && (
              <button
                id="verify-continue"
                className="btn btn-primary btn-lg"
                onClick={() => navigate('/onboarding/complete')}
              >
                Meet Your Coach <ArrowRight size={18} />
              </button>
            )}
            {(status === 'low_quality' || status === 'failed') && (
              <>
                <button
                  id="re-record-btn"
                  className="btn btn-primary"
                  onClick={() => navigate('/onboarding/voice')}
                >
                  <Mic size={16} /> Re-record Voice
                </button>
                {status === 'low_quality' && (
                  <button
                    id="continue-anyway"
                    className="btn btn-secondary"
                    onClick={() => navigate('/onboarding/complete')}
                  >
                    Continue Anyway
                  </button>
                )}
              </>
            )}
            {status === 'processing' && (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                Auto-refreshing every 5 seconds... ({elapsed}s elapsed)
              </div>
            )}
            {status !== 'processing' && (
              <button id="refresh-status" className="btn btn-ghost" onClick={() => refetch()} style={{ gap: '6px' }}>
                <RefreshCw size={14} /> Refresh
              </button>
            )}
          </div>

          {/* Tips for re-recording */}
          {(status === 'low_quality' || status === 'failed') && (
            <div style={{
              marginTop: '32px', padding: '20px 24px', borderRadius: '12px',
              background: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.2)',
              textAlign: 'left',
            }}>
              <p style={{ fontWeight: 600, color: 'var(--accent-gold)', marginBottom: '12px' }}>Tips for a better recording:</p>
              <ul style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {[
                  'Use a quiet room with minimal background noise',
                  'Speak clearly and naturally, not too fast or slow',
                  'Keep your microphone 15-30cm from your mouth',
                  'Avoid music, fans, or AC running in the background',
                  'Record for 60-90 seconds minimum',
                ].map((tip, i) => (
                  <li key={i} style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', display: 'flex', gap: '8px' }}>
                    <span style={{ color: 'var(--accent-gold)' }}>•</span> {tip}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
