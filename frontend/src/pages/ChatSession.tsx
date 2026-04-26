import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Send, Volume2, VolumeX, Mic, Square, Pause, Play, Plus, Loader } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import api from '../lib/api';
import { useAuthStore } from '../store/authStore';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  audio_url?: string;
  timestamp: string;
}

const MOOD_EMOJIS: Record<string, string> = {
  happy: '😊', motivated: '💪', calm: '😌', hopeful: '🌟', grateful: '🙏',
  sad: '😔', anxious: '😰', frustrated: '😤', confused: '🤔', overwhelmed: '😩',
};

export default function ChatSession() {
  const { id: sessionId } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { user } = useAuthStore();
  const [conversationId, setConversationId] = useState<string | null>(sessionId || null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [autoPlay, setAutoPlay] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [currentAudio, setCurrentAudio] = useState<HTMLAudioElement | null>(null);
  const [playingIndex, setPlayingIndex] = useState<number | null>(null);
  const [mood, setMood] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);

  // Load existing conversation
  const { data: conversationData } = useQuery({
    queryKey: ['conversation', conversationId],
    queryFn: () => api.get(`/conversations/${conversationId}`).then(r => r.data),
    enabled: !!conversationId && !sessionId,
  });

  useEffect(() => {
    if (conversationData) {
      setMessages(conversationData.messages || []);
      setMood(conversationData.mood_detected);
    }
  }, [conversationData]);

  // Start new conversation
  const startMutation = useMutation({
    mutationFn: () => api.post('/conversations/start'),
    onSuccess: (res) => setConversationId(res.data.conversation_id),
    onError: (err: any) => toast.error(err?.response?.data?.detail || 'Failed to start session'),
  });

  // Send message
  const sendMutation = useMutation({
    mutationFn: ({ convId, content }: { convId: string; content: string }) =>
      api.post(`/conversations/${convId}/message`, { content, include_voice: autoPlay }),
    onSuccess: (res) => {
      const { message, mood_detected } = res.data;
      setMessages(prev => [...prev, message]);
      setMood(mood_detected);
      if (autoPlay && message.audio_url) playAudio(message.audio_url, messages.length);
      qc.invalidateQueries({ queryKey: ['dashboard-stats'] });
    },
    onError: (err: any) => toast.error(err?.response?.data?.detail || 'Failed to send message'),
  });

  useEffect(() => {
    if (!sessionId) startMutation.mutate();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const playAudio = (url: string, idx: number) => {
    currentAudio?.pause();
    const audio = new Audio(url);
    audio.onended = () => { setPlayingIndex(null); setCurrentAudio(null); };
    audio.play().catch(() => {});
    setCurrentAudio(audio);
    setPlayingIndex(idx);
  };

  const toggleAudio = (url: string, idx: number) => {
    if (playingIndex === idx && currentAudio) {
      currentAudio.paused ? currentAudio.play() : currentAudio.pause();
    } else {
      playAudio(url, idx);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || sendMutation.isPending) return;
    const text = input.trim();
    setInput('');

    // Optimistic user message
    const userMsg: Message = { role: 'user', content: text, timestamp: new Date().toISOString() };
    setMessages(prev => [...prev, userMsg]);

    if (!conversationId) {
      const res = await api.post('/conversations/start');
      const newId = res.data.conversation_id;
      setConversationId(newId);
      sendMutation.mutate({ convId: newId, content: text });
    } else {
      sendMutation.mutate({ convId: conversationId, content: text });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const startVoiceInput = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      mediaRecorderRef.current = mr;
      chunksRef.current = [];
      mr.ondataavailable = e => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      mr.onstop = async () => {
        stream.getTracks().forEach(t => t.stop());
        setIsRecording(false);
        // For MVP: use browser speech recognition
        toast('Voice input recorded — speech-to-text coming soon!');
      };
      mr.start();
      setIsRecording(true);
    } catch {
      toast.error('Microphone access denied');
    }
  };

  const stopVoiceInput = () => { mediaRecorderRef.current?.stop(); };

  const STARTERS = [
    "I've been feeling overwhelmed lately. Where should I start?",
    "Help me break down my biggest goal into actionable steps.",
    "I need motivation to stay consistent with my habits.",
    "What should my focus be this week based on my goals?",
  ];

  return (
    <Sidebar>
      <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
        {/* Chat header */}
        <div style={{
          padding: '16px 24px', borderBottom: '1px solid var(--border-subtle)',
          background: 'rgba(8,8,18,0.8)', backdropFilter: 'blur(20px)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '40px', height: '40px', borderRadius: '50%',
              background: 'var(--gradient-hero)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.2rem', flexShrink: 0,
            }}>🎙️</div>
            <div>
              <p style={{ fontWeight: 600, fontSize: '0.9375rem' }}>Your AI Coach</p>
              <p style={{ color: 'var(--accent-emerald)', fontSize: '0.8125rem' }}>● Online</p>
            </div>
            {mood && (
              <span className="badge badge-violet" style={{ marginLeft: '8px' }}>
                {MOOD_EMOJIS[mood]} {mood}
              </span>
            )}
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button
              id="toggle-autoplay"
              className={`btn btn-sm ${autoPlay ? 'btn-secondary' : 'btn-ghost'}`}
              onClick={() => setAutoPlay(!autoPlay)}
              title={autoPlay ? 'Disable voice responses' : 'Enable voice responses'}
              style={{ gap: '6px' }}
            >
              {autoPlay ? <Volume2 size={16} /> : <VolumeX size={16} />}
              {autoPlay ? 'Voice On' : 'Voice Off'}
            </button>
            <button
              id="new-session-btn"
              className="btn btn-ghost btn-sm"
              onClick={() => { setMessages([]); setConversationId(null); startMutation.mutate(); }}
            >
              <Plus size={16} /> New
            </button>
          </div>
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
          {messages.length === 0 && !sendMutation.isPending && (
            <div style={{ textAlign: 'center', padding: '48px 24px' }}>
              <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🎙️</div>
              <h2 className="heading-lg" style={{ marginBottom: '8px' }}>
                Hello, <span className="gradient-text">{user?.first_name}</span>
              </h2>
              <p className="body-md" style={{ marginBottom: '32px', maxWidth: '380px', margin: '0 auto 32px' }}>
                I'm your personal AI coach, speaking in your voice. What's on your mind today?
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px', maxWidth: '520px', margin: '0 auto' }}>
                {STARTERS.map((s, i) => (
                  <button
                    key={i}
                    id={`starter-${i}`}
                    className="card"
                    style={{ padding: '14px', fontSize: '0.875rem', textAlign: 'left', cursor: 'pointer', color: 'var(--text-secondary)', lineHeight: 1.5 }}
                    onClick={() => { setInput(s); inputRef.current?.focus(); }}
                  >
                    "{s}"
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <div
              key={i}
              style={{ display: 'flex', flexDirection: 'column', alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start', marginBottom: '16px' }}
              className="animate-fadeInUp"
            >
              {msg.role === 'assistant' && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                  <div style={{
                    width: '28px', height: '28px', borderRadius: '50%',
                    background: 'var(--gradient-hero)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem'
                  }}>🎙️</div>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>Your Coach</span>
                </div>
              )}
              <div className={`chat-bubble ${msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'}`}>
                {msg.content}
              </div>
              {msg.role === 'assistant' && msg.audio_url && (
                <button
                  id={`play-audio-${i}`}
                  onClick={() => toggleAudio(msg.audio_url!, i)}
                  style={{
                    marginTop: '6px', padding: '6px 12px', borderRadius: '20px',
                    background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.3)',
                    color: 'var(--accent-violet-light)', cursor: 'pointer', fontSize: '0.8125rem',
                    display: 'flex', alignItems: 'center', gap: '6px',
                  }}
                >
                  {playingIndex === i ? <Pause size={12} /> : <Play size={12} />}
                  {playingIndex === i ? 'Pause' : 'Play Voice Response'}
                </button>
              )}
              <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '4px' }}>
                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          ))}

          {sendMutation.isPending && (
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '16px' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'var(--gradient-hero)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem' }}>🎙️</div>
              <div className="chat-bubble chat-bubble-ai" style={{ display: 'flex', gap: '6px', alignItems: 'center', padding: '16px 20px' }}>
                <div className="loading-spinner" style={{ width: '14px', height: '14px' }} />
                <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Thinking...</span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border-subtle)', background: 'var(--bg-secondary)' }}>
          <div style={{
            display: 'flex', gap: '10px', alignItems: 'flex-end',
            background: 'var(--bg-card)', border: '1px solid var(--border-card)',
            borderRadius: '16px', padding: '8px 8px 8px 16px',
          }}>
            <textarea
              ref={inputRef}
              id="chat-input"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Share what's on your mind..."
              style={{
                flex: 1, background: 'none', border: 'none', outline: 'none',
                color: 'var(--text-primary)', resize: 'none', maxHeight: '160px',
                fontSize: '0.9375rem', lineHeight: 1.6, padding: '6px 0', fontFamily: 'inherit',
              }}
              rows={1}
              onInput={(e) => {
                const t = e.target as HTMLTextAreaElement;
                t.style.height = 'auto';
                t.style.height = Math.min(t.scrollHeight, 160) + 'px';
              }}
            />
            <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
              <button
                id="voice-input-btn"
                onClick={isRecording ? stopVoiceInput : startVoiceInput}
                className={`btn btn-icon ${isRecording ? 'btn-danger' : 'btn-ghost'}`}
                title={isRecording ? 'Stop recording' : 'Use voice input'}
              >
                {isRecording ? <Square size={18} /> : <Mic size={18} />}
              </button>
              <button
                id="send-message"
                className="btn btn-primary btn-icon"
                onClick={handleSend}
                disabled={!input.trim() || sendMutation.isPending}
              >
                {sendMutation.isPending ? <Loader size={18} className="animate-spin" /> : <Send size={18} />}
              </button>
            </div>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '8px', textAlign: 'center' }}>
            Press Enter to send · Shift+Enter for new line
          </p>
        </div>
      </div>
    </Sidebar>
  );
}
