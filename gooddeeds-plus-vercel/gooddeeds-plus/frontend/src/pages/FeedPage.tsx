import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageCircle, Send, Sparkles, PlusCircle } from 'lucide-react';
import { api } from '../api/client';
import { Deed } from '../types';
import { useAuth } from '../context/AuthContext';
import { StatusBadge } from '../components/StatusBadge';

const CATEGORIES = [
  'All',
  'Environment',
  'Cleanliness',
  'Education',
  'Elderly Care',
  'Health & Blood Donation',
  'Food Distribution',
  'Emergency Support',
  'Community',
];

export const FeedPage: React.FC = () => {
  const { user } = useAuth();
  const [deeds, setDeeds] = useState<Deed[]>([]);
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [openComments, setOpenComments] = useState<Record<string, boolean>>({});
  const [error, setError] = useState('');

  const loadDeeds = async (cat: string) => {
    setLoading(true);
    try {
      const qs = cat !== 'All' ? `?category=${encodeURIComponent(cat)}` : '';
      const res = await api<{ deeds: Deed[] }>(`/deeds${qs}`);
      setDeeds(res.deeds);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDeeds(category);
  }, [category]);

  const handleLike = async (deedId: string) => {
    if (!user) return;
    try {
      const res = await api<{ likes: string[] }>(`/deeds/${deedId}/like`, { method: 'POST' });
      setDeeds((prev) => prev.map((d) => (d._id === deedId ? { ...d, likes: res.likes } : d)));
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleComment = async (deedId: string) => {
    const text = (commentInputs[deedId] || '').trim();
    if (!text || !user) return;
    try {
      const res = await api<{ comments: Deed['comments'] }>(`/deeds/${deedId}/comment`, {
        method: 'POST',
        body: JSON.stringify({ text }),
      });
      setDeeds((prev) => prev.map((d) => (d._id === deedId ? { ...d, comments: res.comments } : d)));
      setCommentInputs((prev) => ({ ...prev, [deedId]: '' }));
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <div className="container">
      <div className="hero-banner">
        <div>
          <h1>Social Impact Feed</h1>
          <p>Discover real student contributions verified through AI initial screening and community review.</p>
        </div>
        <Link to="/upload" className="btn btn-primary">
          <PlusCircle size={18} /> Share a Good Deed
        </Link>
      </div>

      <div className="chip-bar">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            className={`chip ${category === cat ? 'active' : ''}`}
            onClick={() => setCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="empty-state">Loading community deeds...</div>
      ) : deeds.length === 0 ? (
        <div className="empty-state">No deeds in this category yet. Be the first to share one!</div>
      ) : (
        <div className="feed-grid">
          {deeds.map((deed) => {
            const liked = user ? deed.likes.includes(user.id) : false;
            return (
              <article key={deed._id} className="card deed-card">
                <img src={deed.imageUrl} alt={deed.title} className="deed-image" />
                <div className="deed-body">
                  <div className="row-between">
                    <span className="cat-pill">{deed.category}</span>
                    <StatusBadge status={deed.status} />
                  </div>

                  <h3>{deed.title}</h3>
                  <p className="deed-desc">{deed.description}</p>

                  <div className="ai-note">
                    <Sparkles size={14} />
                    <span>
                      <strong>{deed.aiVerification.provider === 'gemini' ? 'Gemini Screening' : 'Screening (Fallback)'}:</strong>{' '}
                      {Math.round(deed.aiVerification.confidence * 100)}% confidence · {Math.round(deed.aiVerification.fakeProbability * 100)}% risk
                    </span>
                  </div>

                  <div className="deed-meta">
                    <div>
                      <strong>{deed.author?.name || 'Student'}</strong>
                      <div className="muted tiny">{deed.author?.department}</div>
                    </div>
                    {deed.pointsAwarded > 0 && <span className="pts-pill">+{deed.pointsAwarded} pts</span>}
                  </div>

                  <div className="deed-actions">
                    <button
                      className={`action-btn ${liked ? 'liked' : ''}`}
                      onClick={() => handleLike(deed._id)}
                      disabled={!user}
                    >
                      <Heart size={16} fill={liked ? 'currentColor' : 'none'} /> {deed.likes.length}
                    </button>
                    <button
                      className="action-btn"
                      onClick={() => setOpenComments((prev) => ({ ...prev, [deed._id]: !prev[deed._id] }))}
                    >
                      <MessageCircle size={16} /> {deed.comments.length}
                    </button>
                  </div>

                  {openComments[deed._id] && (
                    <div className="comments-box">
                      {deed.comments.length === 0 ? (
                        <p className="muted tiny">No comments yet.</p>
                      ) : (
                        deed.comments.map((c, idx) => (
                          <div key={c._id || idx} className="comment-item">
                            <strong>{c.userName}:</strong> {c.text}
                          </div>
                        ))
                      )}
                      {user && (
                        <div className="row gap-sm" style={{ marginTop: 8 }}>
                          <input
                            className="comment-input"
                            placeholder="Write an encouraging comment..."
                            value={commentInputs[deed._id] || ''}
                            onChange={(e) => setCommentInputs((prev) => ({ ...prev, [deed._id]: e.target.value }))}
                          />
                          <button className="btn btn-primary btn-sm" onClick={() => handleComment(deed._id)}>
                            <Send size={14} />
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
