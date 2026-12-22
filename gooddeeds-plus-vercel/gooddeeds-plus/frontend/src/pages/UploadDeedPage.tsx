import React, { useState } from 'react';
import { UploadCloud, Sparkles, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { api } from '../api/client';
import { Deed } from '../types';
import { useAuth } from '../context/AuthContext';
import { StatusBadge } from '../components/StatusBadge';

const CATEGORIES = [
  'Environment',
  'Cleanliness',
  'Education',
  'Elderly Care',
  'Health & Blood Donation',
  'Food Distribution',
  'Emergency Support',
  'Community',
];

export const UploadDeedPage: React.FC = () => {
  const { refreshUser } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Environment');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ deed: Deed; unlockedBadges: string[] } | null>(null);

  const handleFile = (f: File | null) => {
    setFile(f);
    setError('');
    if (f) {
      const url = URL.createObjectURL(f);
      setPreview(url);
    } else {
      setPreview('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('Please select an image proof to upload.');
      return;
    }
    setSubmitting(true);
    setError('');
    setResult(null);
    try {
      const fd = new FormData();
      fd.append('title', title);
      fd.append('description', description);
      fd.append('category', category);
      fd.append('image', file);

      const res = await api<{ deed: Deed; unlockedBadges: string[] }>('/deeds', {
        method: 'POST',
        body: fd,
      });
      setResult(res);
      setTitle('');
      setDescription('');
      setFile(null);
      setPreview('');
      await refreshUser();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container narrow">
      <div className="page-head">
        <h1>Upload a Good Deed</h1>
        <p>Every submission passes <strong>SHA-256 exact duplicate detection</strong> and <strong>AI initial screening</strong> before entering the feed or admin review queue.</p>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit} className="stack">
          <label className="field">
            <span>Deed Title</span>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Tree Plantation Drive" required />
          </label>

          <label className="field">
            <span>Category</span>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>

          <label className="field">
            <span>Description</span>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what you did, where it happened, and its impact..."
              required
            />
          </label>

          <label className="upload-drop">
            <UploadCloud size={28} />
            <span>{file ? file.name : 'Click to attach photo proof (JPG, PNG, WebP)'}</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleFile(e.target.files?.[0] || null)}
              hidden
            />
          </label>

          {preview && <img src={preview} alt="Preview" className="preview-img" />}

          {error && (
            <div className="alert alert-error row gap-sm">
              <ShieldAlert size={18} />
              <span>{error}</span>
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Running SHA-256 & AI Screening...' : 'Submit Good Deed'}
          </button>
        </form>
      </div>

      {result && (
        <div className="card result-card">
          <div className="row-between">
            <div className="row gap-sm">
              <CheckCircle2 size={20} color="#059669" />
              <h3>Submission Processed</h3>
            </div>
            <StatusBadge status={result.deed.status} />
          </div>
          <p className="muted small" style={{ marginTop: 8 }}>
            <Sparkles size={14} /> <strong>{result.deed.aiVerification.caption}</strong>
          </p>
          <p className="small">{result.deed.aiVerification.summary}</p>
          <div className="stats-mini-row">
            <div><span className="muted tiny">Confidence</span><strong>{Math.round(result.deed.aiVerification.confidence * 100)}%</strong></div>
            <div><span className="muted tiny">Risk Score</span><strong>{Math.round(result.deed.aiVerification.fakeProbability * 100)}%</strong></div>
            <div><span className="muted tiny">Points Awarded</span><strong>+{result.deed.pointsAwarded}</strong></div>
          </div>
          <div className="muted tiny" style={{ wordBreak: 'break-all' }}>
            SHA-256 Hash: <code>{result.deed.imageHash}</code>
          </div>
          {result.unlockedBadges.length > 0 && (
            <div className="alert alert-success" style={{ marginTop: 12 }}>
              New badges unlocked: {result.unlockedBadges.join(', ')}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
