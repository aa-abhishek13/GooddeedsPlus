import React, { useEffect, useState } from 'react';
import { Trophy, Flame } from 'lucide-react';
import { api } from '../api/client';

interface Entry {
  rank: number;
  id: string;
  name: string;
  department: string;
  college: string;
  points: number;
  streak: number;
  badges: string[];
  verifiedDeeds: number;
}

export const LeaderboardPage: React.FC = () => {
  const [rows, setRows] = useState<Entry[]>([]);

  useEffect(() => {
    api<{ leaderboard: Entry[] }>('/leaderboard').then((res) => setRows(res.leaderboard));
  }, []);

  return (
    <div className="container">
      <div className="page-head">
        <h1 className="row gap-sm"><Trophy size={26} color="#d97706" /> Impact Leaderboard</h1>
        <p>Top student contributors ranked by verified Impact Points and consistency streaks.</p>
      </div>

      <div className="card table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Rank</th>
              <th>Student</th>
              <th>Department</th>
              <th>Verified Deeds</th>
              <th>Streak</th>
              <th>Badges</th>
              <th style={{ textAlign: 'right' }}>Impact Points</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td><strong>#{r.rank}</strong></td>
                <td><strong>{r.name}</strong></td>
                <td className="muted">{r.department}</td>
                <td>{r.verifiedDeeds}</td>
                <td><span className="row gap-xs"><Flame size={14} color="#ea580c" /> {r.streak}d</span></td>
                <td>
                  <div className="row gap-xs wrap">
                    {r.badges.slice(0, 3).map((b) => <span key={b} className="cat-pill">{b}</span>)}
                  </div>
                </td>
                <td style={{ textAlign: 'right' }}><span className="pts-pill">{r.points} pts</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
