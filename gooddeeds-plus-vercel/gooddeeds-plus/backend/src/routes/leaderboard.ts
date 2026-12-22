import { Router, Response } from 'express';
import { User } from '../models/User';
import { Deed } from '../models/Deed';

const router = Router();

router.get('/', async (_req, res: Response) => {
  try {
    const students = await User.find({ role: 'student' })
      .select('name college department points streak badges createdAt')
      .sort({ points: -1, createdAt: 1 })
      .limit(50);

    const deedCounts = await Deed.aggregate([
      { $match: { status: 'approved' } },
      { $group: { _id: '$author', count: { $sum: 1 } } },
    ]);
    const countMap = new Map<string, number>();
    for (const row of deedCounts) countMap.set(String(row._id), row.count);

    const leaderboard = students.map((s, idx) => ({
      rank: idx + 1,
      id: s._id,
      name: s.name,
      college: s.college,
      department: s.department,
      points: s.points,
      streak: s.streak,
      badges: s.badges,
      verifiedDeeds: countMap.get(String(s._id)) || 0,
    }));

    res.json({ leaderboard });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

export default router;
