import { Router, Response } from 'express';
import { SosAlert } from '../models/SosAlert';
import { Notification } from '../models/Notification';
import { requireAuth, AuthRequest } from '../middleware/auth';

const router = Router();

router.post('/', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { emergencyType, message, location } = req.body;
    const alert = await SosAlert.create({
      user: req.user!._id,
      emergencyType: emergencyType || 'Medical',
      message: String(message || 'Emergency assistance requested via GoodDeeds+ SOS button.').trim(),
      location:
        location && typeof location.lat === 'number' && typeof location.lng === 'number'
          ? { lat: location.lat, lng: location.lng, accuracy: location.accuracy }
          : undefined,
      status: 'alert_generated',
    });

    await Notification.create({
      user: req.user!._id,
      type: 'sos',
      title: 'SOS Alert Generated',
      message: 'Your SOS request has been logged and flagged in the admin queue. Live dispatch is not yet connected — call emergency services directly if in immediate danger.',
    });

    res.status(201).json({ alert });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.get('/my', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const alerts = await SosAlert.find({ user: req.user!._id }).sort({ createdAt: -1 });
    res.json({ alerts });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

export default router;
