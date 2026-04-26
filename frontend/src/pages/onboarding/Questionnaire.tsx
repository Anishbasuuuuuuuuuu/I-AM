import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ArrowRight, ArrowLeft, ChevronRight } from 'lucide-react';
import api from '../../lib/api';

const CATEGORIES = ['Life Overview', 'Challenges', 'Goals', 'Values', 'Strengths', 'Mindset', 'Communication Style', 'Motivation', 'Relationships', 'Health & Wellbeing', 'Career', 'Growth', 'Coaching Preferences'];

function OnboardingProgress({ current, total }: { current: number; total: number }) {
  const pct = Math.round((current / total) * 100);
  return (
    <div style={{ marginBottom: '32px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
        <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Question {current} of {total}</span>
        <span style={{ color: 'var(--accent-violet-light)', fontSize: '0.875rem', fontWeight: 600 }}>{pct}%</span>
      </div>
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function OnboardingQuestionnaire() {
  const navigate = useNavigate();
  const [currentIdx, setCurrentIdx] = useState(0);
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [current, setCurrent] = useState('');

  const { data: questionsData, isLoading } = useQuery({
    queryKey: ['questions'],
    queryFn: () => api.get('/questionnaire/questions').then(r => r.data),
  });

  const submitMutation = useMutation({
    mutationFn: (data: { responses: Record<string, string> }) => api.post('/questionnaire/submit', data),
    onSuccess: () => {
      toast.success('Profile built! Now let\'s clone your voice.');
      navigate('/onboarding/voice');
    },
    onError: () => toast.error('Failed to save. Please try again.'),
  });

  const questions = questionsData?.questions || [];
  const question = questions[currentIdx];

  if (isLoading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)' }}>
      <div className="loading-spinner" style={{ width: '40px', height: '40px', borderWidth: '3px' }} />
    </div>
  );

  const handleNext = () => {
    if (!current.trim()) { toast.error('Please answer this question'); return; }
    const newResponses = { ...responses, [question.id]: current };
    setResponses(newResponses);

    if (currentIdx < questions.length - 1) {
      setCurrent(newResponses[questions[currentIdx + 1]?.id] || '');
      setCurrentIdx(currentIdx + 1);
    } else {
      submitMutation.mutate({ responses: newResponses });
    }
  };

  const handleBack = () => {
    if (currentIdx > 0) {
      const prevQ = questions[currentIdx - 1];
      setCurrent(responses[prevQ.id] || '');
      setCurrentIdx(currentIdx - 1);
    }
  };

  const handleSkip = () => {
    const newResponses = { ...responses, [question.id]: '' };
    setResponses(newResponses);
    if (currentIdx < questions.length - 1) {
      setCurrent(newResponses[questions[currentIdx + 1]?.id] || '');
      setCurrentIdx(currentIdx + 1);
    }
  };

  if (!question) return null;

  return (
    <div style={{
      minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex',
      flexDirection: 'column', position: 'relative',
    }}>
      {/* Orbs */}
      <div className="hero-bg">
        <div className="hero-orb hero-orb-1" style={{ opacity: 0.06 }} />
        <div className="hero-orb hero-orb-3" style={{ opacity: 0.05 }} />
      </div>

      {/* Header */}
      <div style={{
        borderBottom: '1px solid var(--border-subtle)', padding: '16px 24px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: 'rgba(8, 8, 18, 0.8)', backdropFilter: 'blur(20px)',
        position: 'sticky', top: 0, zIndex: 50,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.1rem' }}>
          <span>🎙️</span> <span className="gradient-text">VoiceGuide AI</span>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          {['Questionnaire', 'Voice', 'Verify', 'Done'].map((step, i) => (
            <div key={step} style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '4px 12px', borderRadius: '20px', fontSize: '0.8125rem',
              background: i === 0 ? 'rgba(124,58,237,0.2)' : 'transparent',
              color: i === 0 ? 'var(--accent-violet-light)' : 'var(--text-muted)',
              border: i === 0 ? '1px solid rgba(124,58,237,0.3)' : 'none',
            }}>
              <div style={{
                width: '18px', height: '18px', borderRadius: '50%', fontSize: '0.65rem', fontWeight: 700,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: i === 0 ? 'var(--gradient-hero)' : 'var(--bg-card)',
                color: i === 0 ? '#fff' : 'var(--text-muted)',
              }}>{i + 1}</div>
              <span style={{ display: window.innerWidth > 640 ? 'block' : 'none' }}>{step}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Content */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 24px' }}>
        <div style={{ width: '100%', maxWidth: '620px', position: 'relative', zIndex: 1 }}>
          <OnboardingProgress current={currentIdx + 1} total={questions.length} />

          <div className="card animate-fadeInUp" style={{ padding: '40px' }}>
            {/* Category badge */}
            <span className="badge badge-violet" style={{ marginBottom: '20px', display: 'inline-flex' }}>
              {question.category}
            </span>

            {/* Question */}
            <h2 style={{ fontSize: '1.375rem', fontWeight: 700, marginBottom: '28px', lineHeight: 1.4, color: 'var(--text-primary)' }}>
              {question.question}
            </h2>

            {/* Answer */}
            <textarea
              id="questionnaire-answer"
              className="form-input form-textarea"
              placeholder="Be as detailed as you'd like — this shapes your personal AI coach..."
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
              style={{ minHeight: '140px', resize: 'vertical', width: '100%' }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleNext();
              }}
            />
            <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '6px' }}>
              Press Ctrl+Enter to continue
            </p>

            {/* Navigation */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '32px' }}>
              <div style={{ display: 'flex', gap: '8px' }}>
                {currentIdx > 0 && (
                  <button id="onboarding-back" className="btn btn-ghost" onClick={handleBack}>
                    <ArrowLeft size={16} /> Back
                  </button>
                )}
                <button id="onboarding-skip" className="btn btn-ghost btn-sm" onClick={handleSkip} style={{ color: 'var(--text-muted)' }}>
                  Skip
                </button>
              </div>
              <button
                id="onboarding-next"
                className="btn btn-primary"
                onClick={handleNext}
                disabled={submitMutation.isPending}
              >
                {submitMutation.isPending ? (
                  <><div className="loading-spinner" /> Saving...</>
                ) : currentIdx === questions.length - 1 ? (
                  <>Finish ✓</>
                ) : (
                  <>Next <ArrowRight size={16} /></>
                )}
              </button>
            </div>
          </div>

          {/* Helpful tip */}
          {currentIdx === 0 && (
            <div style={{
              marginTop: '20px', padding: '16px 20px', borderRadius: '12px',
              background: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.2)',
            }}>
              <p style={{ color: 'var(--accent-gold)', fontSize: '0.875rem', lineHeight: 1.6 }}>
                💡 <strong>Tip:</strong> Be authentic and detailed. The more context you share, the more personalized and powerful your AI coach becomes.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
