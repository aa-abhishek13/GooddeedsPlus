import React, { useEffect, useState } from 'react';
import { Calendar, MapPin, Users, Plus } from 'lucide-react';
import { api } from '../api/client';
import { GroupActivity } from '../types';
import { useAuth } from '../context/AuthContext';

export const GroupsPage: React.FC = () => {
  const { user } = useAuth();
  const [groups, setGroups] = useState<GroupActivity[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Environment');
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');

  const load = async () => {
    const res = await api<{ groups: GroupActivity[] }>('/groups');
    setGroups(res.groups);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await api<{ group: GroupActivity }>('/groups', {
      method: 'POST',
      body: JSON.stringify({ title, description, category, date, location }),
    });
    setGroups((prev) => [...prev, res.group]);
    setShowForm(false);
    setTitle('');
    setDescription('');
    setDate('');
    setLocation('');
  };

  const toggleJoin = async (g: GroupActivity) => {
    if (!user) return;
    const joined = g.participants.some((p) => p._id === user.id);
    const res = await api<{ group: GroupActivity }>(`/groups/${g._id}/${joined ? 'leave' : 'join'}`, { method: 'POST' });
    setGroups((prev) => prev.map((x) => (x._id === g._id ? res.group : x)));
  };

  return (
    <div className="container">
      <div className="hero-banner">
        <div>
          <h1>Group Volunteering Drives</h1>
          <p>Team up for campus cleanups, tree plantations, food drives, and teaching sessions.</p>
        </div>
        {user && (
          <button className="btn btn-primary" onClick={() => setShowForm((s) => !s)}>
            <Plus size={18} /> {showForm ? 'Close' : 'Organize Drive'}
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="card stack" style={{ marginBottom: 20 }}>
          <h3>Create a New Group Activity</h3>
          <div className="two-col">
            <label className="field"><span>Title</span><input value={title} onChange={(e) => setTitle(e.target.value)} required /></label>
            <label className="field">
              <span>Category</span>
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option>Environment</option>
                <option>Cleanliness</option>
                <option>Education</option>
                <option>Food Distribution</option>
                <option>Health & Blood Donation</option>
              </select>
            </label>
          </div>
          <label className="field"><span>Description</span><textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} required /></label>
          <div className="two-col">
            <label className="field"><span>Date & Time</span><input type="datetime-local" value={date} onChange={(e) => setDate(e.target.value)} required /></label>
            <label className="field"><span>Location</span><input value={location} onChange={(e) => setLocation(e.target.value)} required /></label>
          </div>
          <button type="submit" className="btn btn-primary">Publish Group Drive</button>
        </form>
      )}

      <div className="feed-grid">
        {groups.map((g) => {
          const joined = user ? g.participants.some((p) => p._id === user.id) : false;
          return (
            <div key={g._id} className="card deed-card">
              <div className="deed-body">
                <div className="row-between">
                  <span className="cat-pill">{g.category}</span>
                  <span className="pts-pill">+{g.pointsReward} pts</span>
                </div>
                <h3>{g.title}</h3>
                <p className="deed-desc">{g.description}</p>
                <div className="stack-xs muted small">
                  <div className="row gap-xs"><Calendar size={14} /> {new Date(g.date).toLocaleString()}</div>
                  <div className="row gap-xs"><MapPin size={14} /> {g.location}</div>
                  <div className="row gap-xs"><Users size={14} /> {g.participants.length} / {g.maxParticipants} volunteers</div>
                </div>
                <div style={{ marginTop: 14 }}>
                  <button
                    className={`btn btn-block ${joined ? 'btn-outline' : 'btn-primary'}`}
                    onClick={() => toggleJoin(g)}
                    disabled={!user}
                  >
                    {joined ? 'Leave Drive' : 'Join Group Drive'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
