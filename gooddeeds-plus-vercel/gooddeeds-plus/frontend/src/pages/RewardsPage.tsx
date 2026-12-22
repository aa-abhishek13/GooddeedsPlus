import React, { useEffect, useState } from 'react';
import { Gift, Ticket } from 'lucide-react';
import { api } from '../api/client';
import { Redemption, Reward } from '../types';
import { useAuth } from '../context/AuthContext';

export const RewardsPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [redemptions, setRedemptions] = useState<Redemption[]>([]);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    const r = await api<{ rewards: Reward[] }>('/rewards');
    setRewards(r.rewards);
    if (user) {
      const m = await api<{ redemptions: Redemption[] }>('/rewards/my-redemptions');
      setRedemptions(m.redemptions);
    }
  };

  useEffect(() => {
    load();
  }, [user?.id]);

  const redeem = async (rewardId: string) => {
    setError('');
    setMsg('');
    try {
      const res = await api<{ redemption: Redemption }>(`/rewards/${rewardId}/redeem`, { method: 'POST' });
      setMsg(`Voucher unlocked! Code: ${res.redemption.voucherCode}`);
      setRedemptions((prev) => [res.redemption, ...prev]);
      await refreshUser();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <div className="container">
      <div className="hero-banner">
        <div>
          <h1>Campus Reward Economy</h1>
          <p>Redeem Impact Points for non-cash loyalty discounts at participating campus vendors.</p>
        </div>
        {user && <div className="pts-pill big">{user.points} pts available</div>}
      </div>

      {msg && <div className="alert alert-success">{msg}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="feed-grid">
        {rewards.map((rw) => (
          <div key={rw._id} className="card reward-card">
            <div className="row-between">
              <span className="cat-pill">{rw.category}</span>
              <strong className="discount-text">{rw.discountText}</strong>
            </div>
            <h3 className="row gap-xs" style={{ marginTop: 10 }}><Gift size={18} /> {rw.title}</h3>
            <p className="muted small">{rw.vendor}</p>
            <p className="deed-desc">{rw.description}</p>
            <p className="muted tiny">{rw.capNote}</p>
            <button
              className="btn btn-primary btn-block"
              style={{ marginTop: 12 }}
              disabled={!user || user.points < rw.pointsRequired}
              onClick={() => redeem(rw._id)}
            >
              Redeem for {rw.pointsRequired} pts
            </button>
          </div>
        ))}
      </div>

      {user && (
        <div className="card" style={{ marginTop: 24 }}>
          <h2 className="row gap-xs"><Ticket size={18} /> My Redeemed Vouchers</h2>
          {redemptions.length === 0 ? (
            <p className="muted">You haven’t redeemed any campus rewards yet.</p>
          ) : (
            <div className="stack-sm">
              {redemptions.map((rd) => (
                <div key={rd._id} className="list-row">
                  <div>
                    <strong>{rd.reward?.title}</strong>
                    <div className="muted tiny">{rd.reward?.vendor} · {rd.pointsSpent} pts</div>
                  </div>
                  <code className="voucher-code">{rd.voucherCode}</code>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
