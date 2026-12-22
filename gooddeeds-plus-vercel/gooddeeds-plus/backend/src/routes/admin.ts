import { Router, Response } from 'express';
import { Deed, DeedCategory } from '../models/Deed';
import { User } from '../models/User';
import { SosAlert } from '../models/SosAlert';
import { Notification } from '../models/Notification';
import { requireAuth, requireRole, AuthRequest } from '../middleware/auth';
import { calculateDeedPoints, awardPointsAndBadges } from '../services/gamificationService';

const router = Router();
router.use(requireAuth, requireRole('admin'));

router.get('/stats', async (_req: AuthRequest, res: Response) => {
  try {
    const [totalUsers, totalDeeds, approvedDeeds, pendingDeeds, rejectedDeeds, activeSos] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      Deed.countDocuments(),
      Deed.countDocuments({ status: 'approved' }),
      Deed.countDocuments({ status: 'pending' }),
      Deed.countDocuments({ status: 'rejected' }),
      SosAlert.countDocuments({ status: { $ne: 'resolved' } }),
    ]);

    const likesAgg = await Deed.aggregate([{ $project: { count: { $size: '$likes' } } }, { $group: { _id: null, total: { $sum: '$count' } } }]);
    const totalLikes = likesAgg[0]?.total || 0;

    res.json({ totalUsers, totalDeeds, approvedDeeds, pendingDeeds, rejectedDeeds, activeSos, totalLikes });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.get('/deeds', async (req: AuthRequest, res: Response) => {
  try {
    const { status } = req.query;
    const filter: Record<string, any> = {};
    if (status && status !== 'All') filter.status = status;
    const deeds = await Deed.find(filter)
      .populate('author', 'name email department college points')
      .sort({ createdAt: -1 });
    res.json({ deeds });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.patch('/deeds/:id/review', async (req: AuthRequest, res: Response) => {
  try {
    const { status, adminNote } = req.body;
    if (!['approved', 'rejected', 'pending'].includes(status)) {
      res.status(400).json({ error: 'Invalid status' });
      return;
    }

    const deed = await Deed.findById(req.params.id);
    if (!deed) {
      res.status(404).json({ error: 'Deed not found' });
      return;
    }

    const wasApproved = deed.status === 'approved';
    deed.status = status;
    deed.adminNote = String(adminNote || '');
    deed.reviewedBy = req.user!._id as any;
    deed.reviewedAt = new Date();

    if (status === 'approved' && !wasApproved) {
      const points = calculateDeedPoints(deed.category as DeedCategory);
      deed.pointsAwarded = points;
      await deed.save();
      await awardPointsAndBadges(String(deed.author), deed.category as DeedCategory, points, deed.title);
      await Notification.create({
        user: deed.author,
        type: 'deed_approved',
        title: 'Deed Approved by Admin',
        message: `"${deed.title}" has been verified and awarded ${points} points.${deed.adminNote ? ` Note: ${deed.adminNote}` : ''}`,
      });
    } else {
      await deed.save();
      if (status === 'rejected') {
        await Notification.create({
          user: deed.author,
          type: 'deed_rejected',
          title: 'Deed Rejected',
          message: `"${deed.title}" was rejected during review.${deed.adminNote ? ` Reason: ${deed.adminNote}` : ''}`,
        });
      }
    }

    const populated = await Deed.findById(deed._id).populate('author', 'name email department college points');
    res.json({ deed: populated });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.get('/users', async (_req: AuthRequest, res: Response) => {
  try {
    const users = await User.find().select('-passwordHash').sort({ points: -1 });
    res.json({ users });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.get('/sos', async (_req: AuthRequest, res: Response) => {
  try {
    const alerts = await SosAlert.find().populate('user', 'name email college department').sort({ createdAt: -1 });
    res.json({ alerts });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.patch('/sos/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { status, adminNote } = req.body;
    const alert = await SosAlert.findById(req.params.id);
    if (!alert) {
      res.status(404).json({ error: 'SOS alert not found' });
      return;
    }
    if (['alert_generated', 'acknowledged', 'resolved'].includes(status)) {
      alert.status = status;
    }
    if (typeof adminNote === 'string') alert.adminNote = adminNote;
    await alert.save();

    await Notification.create({
      user: alert.user,
      type: 'sos',
      title: `SOS Status Updated: ${alert.status.replace('_', ' ')}`,
      message: alert.adminNote || 'An administrator updated your SOS request status.',
    });

    res.json({ alert });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

export default router;
