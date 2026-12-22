import React, { useEffect, useState } from 'react';
import { Award, Bell, CheckCheck, Flame } from 'lucide-react';
import { api } from '../api/client';
import { Deed, NotificationItem, User } from '../types';
import { StatusBadge } from '../components/StatusBadge';

export const ProfilePage: React.FC = () => {
  const [data, setData] = useState<{
    user: User;
    stats: { totalDeeds: number; verifiedDeeds: number; pendingDeeds: number; rejectedDeeds: number; totalLikes: number; rank: number | null };
    deeds: Deed[];
  } | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const load = async () => {
    const [me, notif] = await Promise.all([
      api<any>('/auth/me'),
      api<{ notifications: NotificationItem[] }>('/notifications'),
    ]);
    setData(me);
    setNotifications(notif.notifications);
  };

  useEffect(() => {
    load();
  }, []);

  const markAllRead = async () => {
    await api('/notifications/read-all', { method: 'PATCH' });
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  if (!data) return <div className="container">Loading profile...</div>;

  return (
    <div className="container">
      <div className="card profile-header">
        <div>
          <h1>{data.user.name}</h1>
          <p className="muted">{data.user.email} · {data.user.department}</p>
          <p className="muted small">{data.user.college}</p>
          <p style={{ marginTop: 8 }}>{data.user.bio}</p>
          <div className="badge-row">
            {data.user.badges.length === 0 ? (
              <span className="muted small">Complete deeds to unlock badges!</span>
            ) : (
              data.user.badges.map((b) => (
                <span key={b} className="badge-chip"><Award size={14} /> {b}</span>
              ))
            )}
          </div>
        </div>
        <div className="profile-kpi">
          <div className="kpi-value">{data.user.points}</div>
          <div className="muted small">Impact Points</div>
          <div className="streak-pill"><Flame size={14} /> {data.user.streak} day streak</div>
        </div>
      </div>

      <div className="stats-grid">
        <div className="card stat-card"><div className="stat-num">{data.stats.totalDeeds}</div><div className="muted small">Total Deeds</div></div>
        <div className="card stat-card"><div className="stat-num">{data.stats.verifiedDeeds}</div><div className="muted small">Verified</div></div>
        <div className="card stat-card"><div className="stat-num">{data.stats.pendingDeeds}</div><div className="muted small">Pending</div></div>
        <div className="card stat-card"><div className="stat-num">{data.stats.totalLikes}</div><div className="muted small">Likes</div></div>
        <div className="card stat-card"><div className="stat-num">{data.stats.rank ? `#${data.stats.rank}` : '—'}</div><div className="muted small">Leaderboard Rank</div></div>
      </div>

      <div className="two-col">
        <div className="card">
          <h2>My Activity History</h2>
          {data.deeds.length === 0 ? (
            <p className="muted">No deeds uploaded yet.</p>
          ) : (
            <div className="stack-sm">
              {data.deeds.map((d) => (
                <div key={d._id} className="list-row">
                  <div>
                    <strong>{d.title}</strong>
                    <div className="muted tiny">{d.category} · +{d.pointsAwarded} pts</div>
                  </div>
                  <StatusBadge status={d.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="row-between" style={{ marginBottom: 12 }}>
            <h2 className="row gap-sm"><Bell size={18} /> Notifications</h2>
            <button className="btn btn-ghost btn-sm" onClick={markAllRead}><CheckCheck size={15} /> Mark read</button>
          </div>
          {notifications.length === 0 ? (
            <p className="muted">All caught up!</p>
          ) : (
            <div className="stack-sm">
              {notifications.map((n) => (
                <div key={n._id} className={`notif-item ${n.read ? '' : 'unread'}`}>
                  <strong>{n.title}</strong>
                  <p className="muted small">{n.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
