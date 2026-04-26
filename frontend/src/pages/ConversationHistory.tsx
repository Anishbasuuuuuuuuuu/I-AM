import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Search, Trash2, MessageSquare, Clock, ChevronRight, Filter } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import api from '../lib/api';

const MOOD_EMOJIS: Record<string, string> = {
  happy: '😊', motivated: '💪', calm: '😌', hopeful: '🌟', grateful: '🙏',
  sad: '😔', anxious: '😰', frustrated: '😤', confused: '🤔', overwhelmed: '😩',
};
const MOOD_COLORS: Record<string, string> = {
  happy: 'var(--accent-emerald)', motivated: 'var(--accent-violet-light)',
  calm: 'var(--accent-cyan)', hopeful: 'var(--accent-gold)', sad: 'var(--text-muted)',
  anxious: 'var(--accent-rose)', frustrated: 'var(--accent-rose)',
};

export default function ConversationHistory() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [moodFilter, setMoodFilter] = useState('all');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['conversations'],
    queryFn: () => api.get('/conversations?limit=50').then(r => r.data),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/conversations/${id}`),
    onSuccess: () => {
      toast.success('Session deleted');
      qc.invalidateQueries({ queryKey: ['conversations'] });
      setDeleteId(null);
    },
    onError: () => toast.error('Failed to delete'),
  });

  const conversations = data?.conversations || [];

  const filtered = conversations.filter((c: any) => {
    const matchSearch = !search || c.title?.toLowerCase().includes(search.toLowerCase()) || c.summary?.toLowerCase().includes(search.toLowerCase());
    const matchMood = moodFilter === 'all' || c.mood_detected === moodFilter;
    return matchSearch && matchMood;
  });

  const moods = [...new Set(conversations.map((c: any) => c.mood_detected).filter(Boolean))];

  return (
    <Sidebar>
      <div style={{ padding: '32px', maxWidth: '900px' }}>
        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <h1 className="display-md" style={{ marginBottom: '8px' }}>
            Conversation <span className="gradient-text">History</span>
          </h1>
          <p className="body-md">All your coaching sessions in one place</p>
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              id="history-search"
              type="text"
              className="form-input"
              placeholder="Search sessions..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ paddingLeft: '38px', width: '100%' }}
            />
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              id="filter-all"
              className={`btn btn-sm ${moodFilter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setMoodFilter('all')}
            >
              All
            </button>
            {moods.map((mood: any) => (
              <button
                key={mood}
                id={`filter-${mood}`}
                className={`btn btn-sm ${moodFilter === mood ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setMoodFilter(mood)}
              >
                {MOOD_EMOJIS[mood]} {mood}
              </button>
            ))}
          </div>
        </div>

        {/* Stats bar */}
        <div style={{ display: 'flex', gap: '24px', padding: '16px 20px', borderRadius: '12px', background: 'var(--bg-card)', border: '1px solid var(--border-card)', marginBottom: '24px' }}>
          <div>
            <p className="label" style={{ marginBottom: '2px' }}>Total Sessions</p>
            <p style={{ fontWeight: 700, fontSize: '1.25rem', color: 'var(--accent-violet-light)' }}>{data?.total || 0}</p>
          </div>
          <div style={{ width: '1px', background: 'var(--border-subtle)' }} />
          <div>
            <p className="label" style={{ marginBottom: '2px' }}>Showing</p>
            <p style={{ fontWeight: 700, fontSize: '1.25rem' }}>{filtered.length}</p>
          </div>
          {moods.length > 0 && (
            <>
              <div style={{ width: '1px', background: 'var(--border-subtle)' }} />
              <div>
                <p className="label" style={{ marginBottom: '4px' }}>Mood Range</p>
                <div style={{ display: 'flex', gap: '4px' }}>
                  {moods.slice(0, 5).map((m: any) => (
                    <span key={m} title={m} style={{ fontSize: '1rem' }}>{MOOD_EMOJIS[m]}</span>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* List */}
        {isLoading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[...Array(5)].map((_, i) => <div key={i} className="skeleton" style={{ height: '88px' }} />)}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 24px', color: 'var(--text-muted)' }}>
            <MessageSquare size={48} style={{ marginBottom: '16px', opacity: 0.3 }} />
            <h3 className="heading-md" style={{ marginBottom: '8px' }}>No sessions found</h3>
            <p>{search ? `No results for "${search}"` : 'Start your first coaching session!'}</p>
            {!search && (
              <button id="history-new-session" className="btn btn-primary" style={{ marginTop: '20px' }} onClick={() => navigate('/session')}>
                Start New Session
              </button>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {filtered.map((c: any) => (
              <div
                key={c.id}
                className="card"
                style={{ padding: '20px', cursor: 'pointer', transition: 'var(--transition)' }}
                onClick={() => navigate(`/session/${c.id}`)}
                id={`conversation-${c.id}`}
              >
                <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                  {/* Mood icon */}
                  <div style={{
                    width: '44px', height: '44px', borderRadius: '50%', flexShrink: 0,
                    background: 'var(--bg-secondary)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '1.3rem',
                  }}>
                    {MOOD_EMOJIS[c.mood_detected] || '💬'}
                  </div>

                  {/* Content */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px' }}>
                      <p style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                        {c.title || 'Untitled Session'}
                      </p>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.8125rem', flexShrink: 0, marginLeft: '12px' }}>
                        {new Date(c.updated_at).toLocaleDateString()}
                      </span>
                    </div>
                    {c.summary && (
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {c.summary}
                      </p>
                    )}
                    <div style={{ display: 'flex', gap: '12px', marginTop: '6px', alignItems: 'center' }}>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <MessageSquare size={11} /> {c.message_count} messages
                      </span>
                      {c.mood_detected && (
                        <span style={{ fontSize: '0.75rem', color: MOOD_COLORS[c.mood_detected] || 'var(--text-muted)' }}>
                          {MOOD_EMOJIS[c.mood_detected]} {c.mood_detected}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                    <button
                      id={`delete-${c.id}`}
                      className="btn btn-icon btn-ghost"
                      onClick={e => { e.stopPropagation(); setDeleteId(c.id); }}
                      title="Delete"
                    >
                      <Trash2 size={16} color="var(--accent-rose)" />
                    </button>
                    <ChevronRight size={20} color="var(--text-muted)" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Delete confirm modal */}
        {deleteId && (
          <div className="modal-overlay" onClick={() => setDeleteId(null)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <h2 className="heading-lg" style={{ marginBottom: '12px' }}>Delete Session?</h2>
              <p className="body-md" style={{ marginBottom: '28px' }}>
                This conversation and all its messages will be permanently deleted. This cannot be undone.
              </p>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button id="cancel-delete" className="btn btn-secondary" onClick={() => setDeleteId(null)}>Cancel</button>
                <button
                  id="confirm-delete"
                  className="btn btn-danger"
                  onClick={() => deleteMutation.mutate(deleteId)}
                  disabled={deleteMutation.isPending}
                >
                  {deleteMutation.isPending ? <><div className="loading-spinner" style={{ width: '14px', height: '14px' }} /> Deleting...</> : 'Yes, Delete'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Sidebar>
  );
}
