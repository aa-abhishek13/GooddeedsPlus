import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HeartHandshake, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const AuthPage: React.FC = () => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('arjun@srmist.edu.in');
  const [password, setPassword] = useState('Student@123');
  const [department, setDepartment] = useState('Computer Science & Engineering');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register({ name, email, password, department });
      }
      navigate('/');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const quickFill = (role: 'student' | 'admin') => {
    setMode('login');
    if (role === 'student') {
      setEmail('arjun@srmist.edu.in');
      setPassword('Student@123');
    } else {
      setEmail('admin@gooddeeds.edu');
      setPassword('Admin@123');
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-hero">
        <div className="auth-brand">
          <HeartHandshake size={32} />
          <h1>GoodDeeds+</h1>
        </div>
        <p className="auth-tagline">“A Smarter Way to Help and Be Helped.”</p>
        <p className="auth-desc">
          Perform meaningful social impact activities, pass AI-assisted screening and SHA-256 duplicate checks,
          earn Impact Points, climb campus leaderboards, and unlock vendor rewards.
        </p>
        <div className="auth-features">
          <div><Sparkles size={16} /> AI-based initial deed screening (Gemini API)</div>
          <div><Sparkles size={16} /> SHA-256 exact duplicate image protection</div>
          <div><Sparkles size={16} /> Leaderboards, badges, groups & campus rewards</div>
          <div><Sparkles size={16} /> SOS emergency alert workflow</div>
        </div>
      </div>

      <div className="card auth-card">
        <div className="tab-row">
          <button className={`tab-btn ${mode === 'login' ? 'active' : ''}`} onClick={() => setMode('login')}>Sign In</button>
          <button className={`tab-btn ${mode === 'register' ? 'active' : ''}`} onClick={() => setMode('register')}>Create Account</button>
        </div>

        <form onSubmit={handleSubmit} className="stack">
          {mode === 'register' && (
            <>
              <label className="field">
                <span>Full Name</span>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Priya Nair" required />
              </label>
              <label className="field">
                <span>Department</span>
                <input value={department} onChange={(e) => setDepartment(e.target.value)} />
              </label>
            </>
          )}
          <label className="field">
            <span>Email</span>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label className="field">
            <span>Password</span>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
          </label>

          {error && <div className="alert alert-error">{error}</div>}

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Student Account'}
          </button>
        </form>

        <div className="demo-box">
          <p className="muted small">Quick-fill pre-seeded demo accounts:</p>
          <div className="row gap-sm">
            <button type="button" className="btn btn-outline btn-sm" onClick={() => quickFill('student')}>Student Demo</button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => quickFill('admin')}>Admin Demo</button>
          </div>
        </div>
      </div>
    </div>
  );
};
