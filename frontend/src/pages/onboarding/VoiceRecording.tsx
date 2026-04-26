import { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Mic, Square, Play, Pause, RotateCcw, Upload, CheckCircle } from 'lucide-react';
import api from '../../lib/api';

type RecordingState = 'idle' | 'recording' | 'recorded' | 'uploading' | 'done';

export default function VoiceRecording() {
  const navigate = useNavigate();
  const [state, setState] = useState<RecordingState>('idle');
  const [duration, setDuration] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [waveData, setWaveData] = useState<number[]>(Array(40).fill(0.3));

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const animFrameRef = useRef<number | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);

  const uploadMutation = useMutation({
    mutationFn: async (blob: Blob) => {
      const formData = new FormData();
      formData.append('file', blob, 'voice_sample.webm');
      return api.post('/voice/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
    },
    onSuccess: () => {
      setState('done');
      setTimeout(() => navigate('/onboarding/verify'), 1500);
    },
    onError: () => {
      toast.error('Upload failed. Please try again.');
      setState('recorded');
    },
  });

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const audioCtx = new AudioContext();
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 128;
      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);
      analyserRef.current = analyser;

      const mr = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mediaRecorderRef.current = mr;
      chunksRef.current = [];

      mr.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        setState('recorded');
        stream.getTracks().forEach(t => t.stop());
        if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      };

      mr.start(100);
      setState('recording');
      setDuration(0);
      setWaveData(Array(40).fill(0.3));

      timerRef.current = window.setInterval(() => {
        setDuration(d => {
          if (d >= 90) { stopRecording(); return d; }
          return d + 1;
        });
      }, 1000);

      // Animate waveform from analyser
      const animate = () => {
        const data = new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteFrequencyData(data);
        const normalized = Array.from(data).slice(0, 40).map(v => (v / 255) * 0.9 + 0.1);
        setWaveData(normalized);
        animFrameRef.current = requestAnimationFrame(animate);
      };
      animate();

    } catch (err) {
      toast.error('Microphone access denied. Please allow microphone access and try again.');
    }
  }, []);

  const stopRecording = useCallback(() => {
    mediaRecorderRef.current?.stop();
    if (timerRef.current) clearInterval(timerRef.current);
  }, []);

  const resetRecording = () => {
    setAudioBlob(null);
    setAudioUrl(null);
    setDuration(0);
    setIsPlaying(false);
    setWaveData(Array(40).fill(0.3));
    setState('idle');
  };

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleUpload = () => {
    if (!audioBlob) return;
    if (duration < 30) {
      toast.error('Please record at least 30 seconds for best voice quality.');
      return;
    }
    setState('uploading');
    uploadMutation.mutate(audioBlob);
  };

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  const SCRIPTS = [
    "Tell me about a challenge you overcame recently and what it taught you about yourself.",
    "Describe your ideal perfect day — where are you, who are you with, and what are you doing?",
    "What does success genuinely mean to you, beyond what society says it should look like?",
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>
      <div className="hero-bg">
        <div className="hero-orb hero-orb-1" style={{ opacity: 0.07 }} />
        <div className="hero-orb hero-orb-2" style={{ opacity: 0.05 }} />
      </div>

      {/* Header */}
      <div style={{
        borderBottom: '1px solid var(--border-subtle)', padding: '16px 24px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: 'rgba(8,8,18,0.8)', backdropFilter: 'blur(20px)', position: 'sticky', top: 0, zIndex: 50,
      }}>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span>🎙️</span> <span className="gradient-text">VoiceGuide AI</span>
        </div>
        <div style={{ display: 'flex', gap: '8px', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
          {['Questionnaire', 'Voice', 'Verify', 'Done'].map((s, i) => (
            <span key={s} style={{ color: i === 1 ? 'var(--accent-violet-light)' : i < 1 ? 'var(--accent-emerald)' : 'var(--text-muted)', fontWeight: i === 1 ? 600 : 400 }}>
              {i < 1 ? '✓' : ''} {s}
            </span>
          ))}
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 24px', position: 'relative', zIndex: 1 }}>
        <div style={{ width: '100%', maxWidth: '600px' }}>
          {/* Title */}
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <h1 className="display-md animate-fadeInUp" style={{ marginBottom: '12px' }}>
              Record Your <span className="gradient-text">Voice</span>
            </h1>
            <p className="body-md animate-fadeInUp delay-100">
              Speak naturally for 60-90 seconds. Your AI coach will sound exactly like you.
            </p>
          </div>

          {/* Recorder card */}
          <div className="card animate-fadeInUp delay-200" style={{ padding: '40px', textAlign: 'center' }}>
            {/* Timer */}
            <div style={{ marginBottom: '24px' }}>
              <div style={{
                fontFamily: 'var(--font-display)', fontSize: '3.5rem', fontWeight: 800,
                color: state === 'recording' ? 'var(--accent-violet-light)' : 'var(--text-primary)',
                letterSpacing: '0.05em', lineHeight: 1,
                textShadow: state === 'recording' ? '0 0 30px rgba(124,58,237,0.5)' : 'none'
              }}>
                {formatTime(duration)}
              </div>
              {state === 'recording' && (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '8px' }}>
                  {duration < 30 ? `${30 - duration}s until minimum met` : duration < 60 ? 'Good! Keep going...' : '✅ Excellent length!'}
                </p>
              )}
            </div>

            {/* Waveform */}
            <div className="waveform-container" style={{ marginBottom: '32px', justifyContent: 'center' }}>
              {waveData.map((h, i) => (
                <div
                  key={i}
                  style={{
                    width: '4px', borderRadius: '2px',
                    height: `${h * 60}px`,
                    background: state === 'recording'
                      ? `linear-gradient(to top, var(--accent-violet), var(--accent-violet-light))`
                      : 'var(--bg-card)',
                    border: state !== 'recording' ? '1px solid var(--border-card)' : 'none',
                    transition: 'height 0.1s ease',
                    minHeight: '4px',
                  }}
                />
              ))}
            </div>

            {/* Controls */}
            {state === 'idle' && (
              <button
                id="start-recording"
                onClick={startRecording}
                className="btn btn-primary"
                style={{ padding: '20px 40px', fontSize: '1.0625rem', gap: '12px', borderRadius: '50px' }}
              >
                <Mic size={22} style={{ animation: 'pulse-glow 2s ease-in-out infinite' }} /> Start Recording
              </button>
            )}

            {state === 'recording' && (
              <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', alignItems: 'center' }}>
                <div style={{
                  width: '12px', height: '12px', borderRadius: '50%',
                  background: '#ef4444', animation: 'pulse-glow 1s ease-in-out infinite',
                  flexShrink: 0,
                }} />
                <button
                  id="stop-recording"
                  onClick={stopRecording}
                  className="btn btn-danger"
                  style={{ padding: '16px 32px', fontSize: '1rem', gap: '10px' }}
                >
                  <Square size={18} fill="currentColor" /> Stop Recording
                </button>
              </div>
            )}

            {state === 'recorded' && (
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <button id="playback-toggle" onClick={togglePlay} className="btn btn-secondary" style={{ gap: '8px' }}>
                  {isPlaying ? <><Pause size={18} /> Pause</> : <><Play size={18} /> Play Back</>}
                </button>
                <button id="re-record" onClick={resetRecording} className="btn btn-ghost" style={{ gap: '8px' }}>
                  <RotateCcw size={16} /> Re-record
                </button>
                <button id="upload-voice" onClick={handleUpload} className="btn btn-primary" style={{ gap: '8px' }}>
                  <Upload size={18} /> Use This Recording
                </button>
              </div>
            )}

            {state === 'uploading' && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
                <div className="loading-spinner" style={{ width: '32px', height: '32px', borderWidth: '3px' }} />
                <p style={{ color: 'var(--text-secondary)' }}>Uploading and cloning your voice...</p>
              </div>
            )}

            {state === 'done' && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                <CheckCircle size={48} color="var(--accent-emerald)" />
                <p style={{ color: 'var(--accent-emerald)', fontWeight: 600 }}>Voice uploaded! Processing...</p>
              </div>
            )}

            {audioUrl && <audio ref={audioRef} src={audioUrl} onEnded={() => setIsPlaying(false)} />}
          </div>

          {/* Duration guide */}
          <div style={{ marginTop: '20px', display: 'flex', gap: '4px' }}>
            {['0s', '30s', '60s', '90s'].map((label, i) => (
              <div key={i} style={{ flex: 1, textAlign: i === 3 ? 'right' : i === 0 ? 'left' : 'center' }}>
                <div style={{
                  height: '4px', borderRadius: '2px', marginBottom: '6px',
                  background: i === 0 ? '#ef4444' : i === 1 ? '#f59e0b' : 'var(--accent-emerald)',
                }} />
                <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{label}</span>
              </div>
            ))}
          </div>

          {/* Script suggestions */}
          <div style={{ marginTop: '32px' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '12px', textAlign: 'center' }}>
              Not sure what to say? Try one of these:
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {SCRIPTS.map((s, i) => (
                <div key={i} className="card" style={{ padding: '12px 16px' }}>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.5, fontStyle: 'italic' }}>
                    "{s}"
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
