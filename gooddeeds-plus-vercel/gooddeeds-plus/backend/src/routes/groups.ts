import { Router, Response } from 'express';
import { GroupActivity } from '../models/GroupActivity';
import { Notification } from '../models/Notification';
import { requireAuth, AuthRequest } from '../middleware/auth';

const router = Router();

router.get('/', async (_req, res: Response) => {
  try {
    const groups = await GroupActivity.find()
      .populate('organizer', 'name department')
      .populate('participants', 'name department')
      .sort({ date: 1 });
    res.json({ groups });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.post('/', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { title, description, category, date, location, maxParticipants } = req.body;
    if (!title || !description || !category || !date || !location) {
      res.status(400).json({ error: 'All activity fields are required' });
      return;
    }
    const group = await GroupActivity.create({
      title: String(title).trim(),
      description: String(description).trim(),
      category: String(category),
      date: new Date(date),
      location: String(location).trim(),
      organizer: req.user!._id,
      participants: [req.user!._id],
      maxParticipants: Number(maxParticipants) || 40,
      pointsReward: 30,
    });
    const populated = await GroupActivity.findById(group._id)
      .populate('organizer', 'name department')
      .populate('participants', 'name department');
    res.status(201).json({ group: populated });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.post('/:id/join', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const group = await GroupActivity.findById(req.params.id);
    if (!group) {
      res.status(404).json({ error: 'Group activity not found' });
      return;
    }
    const uid = String(req.user!._id);
    if (group.participants.some((id) => String(id) === uid)) {
      res.json({ group });
      return;
    }
    if (group.participants.length >= group.maxParticipants) {
      res.status(400).json({ error: 'This group activity is already full' });
      return;
    }
    group.participants.push(req.user!._id as any);
    await group.save();

    await Notification.create({
      user: req.user!._id,
      type: 'group',
      title: 'Joined Group Drive',
      message: `You joined "${group.title}" at ${group.location}.`,
    });

    const populated = await GroupActivity.findById(group._id)
      .populate('organizer', 'name department')
      .populate('participants', 'name department');
    res.json({ group: populated });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.post('/:id/leave', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const group = await GroupActivity.findById(req.params.id);
    if (!group) {
      res.status(404).json({ error: 'Group activity not found' });
      return;
    }
    const uid = String(req.user!._id);
    group.participants = group.participants.filter((id) => String(id) !== uid);
    await group.save();
    const populated = await GroupActivity.findById(group._id)
      .populate('organizer', 'name department')
      .populate('participants', 'name department');
    res.json({ group: populated });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

export default router;
