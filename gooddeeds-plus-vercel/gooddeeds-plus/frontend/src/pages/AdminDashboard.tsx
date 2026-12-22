import React, { useEffect, useState } from 'react';
import { ShieldCheck, Check, X } from 'lucide-react';
import { api } from '../api/client';
import { Deed, SosAlert, User } from '../types';
import { StatusBadge } from '../components/StatusBadge';

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [deeds, setDeeds] = useState<Deed[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [sosAlerts, setSosAlerts] = useState<SosAlert[]>([]);
  const [statusFilter, setStatusFilter] = useState('pending');
  const [notes, setNotes] = useState<Record<string, string>>({});

  const loadAll = async () => {
    const [s, d, u, sos] = await Promise.all([
      api<any>('/admin/stats'),
      api<{ deeds: Deed[] }>(`/admin/deeds?status=${statusFilter}`),
      api<{ users: User[] }>('/admin/users'),
      api<{ alerts: SosAlert[] }>('/admin/sos'),
    ]);
    setStats(s);
    setDeeds(d.deeds);
    setUsers(u.users);
    setSosAlerts(sos.alerts);
  };

  useEffect(() => {
    loadAll();
  }, [statusFilter]);

  const reviewDeed = async (id: string, status: 'approved' | 'rejected') => {
    await api(`/admin/deeds/${id}/review`, {
      method: 'PATCH',
      body: JSON.stringify({ status, adminNote: notes[id] || '' }),
    });
    await loadAll();
  };

  const updateSos = async (id: string, status: 'acknowledged' | 'resolved') => {
    await api(`/admin/sos/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, adminNote: `Marked ${status} by admin.` }),
    });
    await loadAll();
  };

  return (
    <div className="container">
      <div className="page-head">
        <h1 className="row gap-sm"><ShieldCheck size={26} color="#0f766e" /> Admin Moderation Dashboard</h1>
        <p>Review AI-screened submissions, verify pending deeds, monitor users, and respond to SOS alerts.</p>
      </div>

      {stats && (
        <div className="stats-grid">
          <div className="card stat-card"><div className="stat-num">{stats.totalUsers}</div><div className="muted small">Students</div></div>
          <div className="card stat-card"><div className="stat-num">{stats.approvedDeeds}</div><div className="muted small">Approved Deeds</div></div>
          <div className="card stat-card"><div className="stat-num">{stats.pendingDeeds}</div><div className="muted small">Pending Queue</div></div>
          <div className="card stat-card"><div className="stat-num">{stats.rejectedDeeds}</div><div className="muted small">Rejected</div></div>
          <div className="card stat-card"><div className="stat-num">{stats.activeSos}</div><div className="muted small">Active SOS</div></div>
        </div>
      )}

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="row-between" style={{ marginBottom: 12 }}>
          <h2>Verification Queue</h2>
          <div className="chip-bar" style={{ margin: 0 }}>
            {['pending', 'approved', 'rejected', 'All'].map((s) => (
              <button key={s} className={`chip ${statusFilter === s ? 'active' : ''}`} onClick={() => setStatusFilter(s)}>
                {s}
              </button>
            ))}
          </div>
        </div>

        {deeds.length === 0 ? (
          <p className="muted">No deeds matching "{statusFilter}".</p>
        ) : (
          <div className="stack">
            {deeds.map((d) => (
              <div key={d._id} className="admin-deed-row">
                <img src={d.imageUrl} alt={d.title} className="admin-thumb" />
                <div className="flex-1">
                  <div className="row-between">
                    <strong>{d.title}</strong>
                    <StatusBadge status={d.status} />
                  </div>
                  <p className="muted small">{d.author?.name} · {d.category}</p>
                  <p className="small">{d.description}</p>
                  <p className="muted tiny">
                    AI Screening ({d.aiVerification.provider}): {Math.round(d.aiVerification.confidence * 100)}% confidence · {Math.round(d.aiVerification.fakeProbability * 100)}% fake risk — {d.aiVerification.summary}
                  </p>
                  <div className="row gap-sm" style={{ marginTop: 8 }}>
                    <input
                      className="comment-input"
                      placeholder="Optional admin note..."
                      value={notes[d._id] || ''}
                      onChange={(e) => setNotes((p) => ({ ...p, [d._id]: e.target.value }))}
                    />
                    <button className="btn btn-primary btn-sm" onClick={() => reviewDeed(d._id, 'approved')}>
                      <Check size={14} /> Approve
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => reviewDeed(d._id, 'rejected')}>
                      <X size={14} /> Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="two-col">
        <div className="card">
          <h2>SOS Emergency Queue</h2>
          {sosAlerts.length === 0 ? (
            <p className="muted">No SOS requests logged.</p>
          ) : (
            <div className="stack-sm">
              {sosAlerts.map((a) => (
                <div key={a._id} className="list-row">
                  <div>
                    <strong>{a.user?.name} — {a.emergencyType}</strong>
                    <div className="muted tiny">{a.message}</div>
                  </div>
                  <div className="row gap-xs">
                    <StatusBadge status={a.status} />
                    {a.status !== 'resolved' && (
                      <>
                        <button className="btn btn-outline btn-sm" onClick={() => updateSos(a._id, 'acknowledged')}>Ack</button>
                        <button className="btn btn-primary btn-sm" onClick={() => updateSos(a._id, 'resolved')}>Resolve</button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h2>Registered Users</h2>
          <div className="stack-sm">
            {users.map((u) => (
              <div key={u.id || u._id} className="list-row">
                <div>
                  <strong>{u.name}</strong>
                  <div className="muted tiny">{u.email} · {u.role}</div>
                </div>
                <span className="pts-pill">{u.points} pts</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
