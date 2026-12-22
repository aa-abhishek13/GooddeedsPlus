import crypto from 'crypto';
import { Router, Response } from 'express';
import { Reward } from '../models/Reward';
import { Redemption } from '../models/Redemption';
import { User } from '../models/User';
import { Notification } from '../models/Notification';
import { requireAuth, AuthRequest } from '../middleware/auth';

const router = Router();

router.get('/', async (_req, res: Response) => {
  try {
    const rewards = await Reward.find({ active: true }).sort({ pointsRequired: 1 });
    res.json({ rewards });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.get('/my-redemptions', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const redemptions = await Redemption.find({ user: req.user!._id })
      .populate('reward')
      .sort({ createdAt: -1 });
    res.json({ redemptions });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.post('/:id/redeem', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const reward = await Reward.findById(req.params.id);
    if (!reward || !reward.active) {
      res.status(404).json({ error: 'Reward not found' });
      return;
    }
    const user = await User.findById(req.user!._id);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    if (user.points < reward.pointsRequired) {
      res.status(400).json({
        error: `You need ${reward.pointsRequired} points to unlock this reward (currently ${user.points}).`,
      });
      return;
    }

    user.points -= reward.pointsRequired;
    await user.save();

    const code = `GD-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const redemption = await Redemption.create({
      user: user._id,
      reward: reward._id,
      voucherCode: code,
      pointsSpent: reward.pointsRequired,
    });

    await Notification.create({
      user: user._id,
      type: 'reward',
      title: 'Reward Unlocked!',
      message: `Redeemed "${reward.title}" for ${reward.pointsRequired} pts. Voucher code: ${code}`,
    });

    const populated = await Redemption.findById(redemption._id).populate('reward');
    res.status(201).json({ redemption: populated, remainingPoints: user.points });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

export default router;
