import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User';
import { Deed } from '../models/Deed';
import { requireAuth, AuthRequest, signToken } from '../middleware/auth';

const router = Router();

function serializeUser(user: any) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    college: user.college,
    department: user.department,
    avatarUrl: user.avatarUrl,
    bio: user.bio,
    points: user.points,
    streak: user.streak,
    badges: user.badges,
    createdAt: user.createdAt,
  };
}

router.post('/register', async (req: Request, res: Response) => {
  try {
    const { name, email, password, college, department } = req.body;
    if (!name || !email || !password) {
      res.status(400).json({ error: 'Name, email, and password are required' });
      return;
    }
    if (String(password).length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters' });
      return;
    }
    const existing = await User.findOne({ email: String(email).toLowerCase() });
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists' });
      return;
    }
    const passwordHash = await bcrypt.hash(String(password), 10);
    const user = await User.create({
      name: String(name).trim(),
      email: String(email).toLowerCase().trim(),
      passwordHash,
      role: 'student',
      college: college || 'SRM Institute of Science and Technology',
      department: department || 'Computer Science & Engineering',
    });
    const token = signToken(String(user._id), user.role);
    res.status(201).json({ token, user: serializeUser(user) });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required' });
      return;
    }
    const user = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (!user) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }
    const valid = await bcrypt.compare(String(password), user.passwordHash);
    if (!valid) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }
    const token = signToken(String(user._id), user.role);
    res.json({ token, user: serializeUser(user) });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.get('/me', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const user = req.user!;
    const deeds = await Deed.find({ author: user._id }).sort({ createdAt: -1 });
    const verifiedCount = deeds.filter((d) => d.status === 'approved').length;
    const pendingCount = deeds.filter((d) => d.status === 'pending').length;
    const rejectedCount = deeds.filter((d) => d.status === 'rejected').length;
    const totalLikes = deeds.reduce((acc, d) => acc + d.likes.length, 0);

    const higherRanked = await User.countDocuments({ role: 'student', points: { $gt: user.points } });
    const rank = user.role === 'student' ? higherRanked + 1 : null;

    res.json({
      user: serializeUser(user),
      stats: {
        totalDeeds: deeds.length,
        verifiedDeeds: verifiedCount,
        pendingDeeds: pendingCount,
        rejectedDeeds: rejectedCount,
        totalLikes,
        rank,
      },
      deeds,
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.patch('/profile', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { name, college, department, bio } = req.body;
    const user = await User.findById(req.user!._id);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    if (name) user.name = String(name).trim();
    if (college) user.college = String(college).trim();
    if (department) user.department = String(department).trim();
    if (typeof bio === 'string') user.bio = bio.trim();
    await user.save();
    res.json({ user: serializeUser(user) });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

export default router;
