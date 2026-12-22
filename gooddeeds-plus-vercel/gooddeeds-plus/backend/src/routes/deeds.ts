import { Router, Response } from 'express';
import { Deed, DeedCategory } from '../models/Deed';
import { Notification } from '../models/Notification';
import { requireAuth, AuthRequest } from '../middleware/auth';
import { uploadImage } from '../middleware/upload';
import { computeBufferSha256 } from '../services/hashService';
import { analyzeDeedWithAI, determineInitialStatus } from '../services/geminiService';
import { calculateDeedPoints, awardPointsAndBadges } from '../services/gamificationService';

const router = Router();

router.get('/', async (req, res: Response) => {
  try {
    const { category, status, mine } = req.query;
    const filter: Record<string, any> = {};
    if (category && category !== 'All') filter.category = category;
    if (status && status !== 'All') filter.status = status;
    else filter.status = { $ne: 'rejected' };

    if (mine && typeof mine === 'string') filter.author = mine;

    const deeds = await Deed.find(filter)
      .populate('author', 'name email department college role points badges')
      .sort({ createdAt: -1 })
      .limit(100);

    res.json({ deeds });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.post('/', requireAuth, uploadImage.single('image'), async (req: AuthRequest, res: Response) => {
  try {
    const { title, description, category } = req.body;
    const file = req.file;

    if (!title || !description || !category) {
      res.status(400).json({ error: 'Title, description, and category are required' });
      return;
    }
    if (!file || !file.buffer) {
      res.status(400).json({ error: 'Image proof is required to submit a good deed' });
      return;
    }

    // Step 1: SHA-256 exact duplicate detection directly from Buffer
    const imageHash = computeBufferSha256(file.buffer);
    const duplicate = await Deed.findOne({ imageHash });
    if (duplicate) {
      res.status(409).json({
        error: 'Duplicate image detected (SHA-256 match). Please upload an original photo proof of a new activity.',
        code: 'DUPLICATE_IMAGE',
        imageHash,
      });
      return;
    }

    // Step 2: AI initial screening (Gemini API or local fallback)
    const aiVerification = await analyzeDeedWithAI({
      buffer: file.buffer,
      mimeType: file.mimetype,
      title: String(title).trim(),
      description: String(description).trim(),
      category: String(category),
    });

    // Step 3: Store image as a persistent data URI (works seamlessly on Vercel + MongoDB Atlas)
    const imageUrl = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;

    const status = determineInitialStatus(aiVerification);
    const potentialPoints = calculateDeedPoints(category as DeedCategory);
    const pointsAwarded = status === 'approved' ? potentialPoints : 0;

    const deed = await Deed.create({
      title: String(title).trim(),
      description: String(description).trim(),
      category,
      imageUrl,
      imageHash,
      author: req.user!._id,
      status,
      pointsAwarded,
      aiVerification,
    });

    let unlockedBadges: string[] = [];
    if (status === 'approved') {
      unlockedBadges = await awardPointsAndBadges(String(req.user!._id), category as DeedCategory, pointsAwarded, deed.title);
    } else {
      await Notification.create({
        user: req.user!._id,
        type: 'deed_pending',
        title: 'Deed Sent for Admin Review',
        message: `"${deed.title}" passed duplicate screening and is awaiting admin verification.`,
      });
    }

    const populated = await Deed.findById(deed._id).populate('author', 'name email department college role points badges');
    res.status(201).json({ deed: populated, unlockedBadges });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.post('/:id/like', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const deed = await Deed.findById(req.params.id);
    if (!deed) {
      res.status(404).json({ error: 'Deed not found' });
      return;
    }
    const uid = String(req.user!._id);
    const already = deed.likes.some((id) => String(id) === uid);
    if (already) {
      deed.likes = deed.likes.filter((id) => String(id) !== uid);
    } else {
      deed.likes.push(req.user!._id as any);
      if (String(deed.author) !== uid) {
        await Notification.create({
          user: deed.author,
          type: 'like',
          title: 'New Like on Your Deed',
          message: `${req.user!.name} liked "${deed.title}".`,
        });
      }
    }
    await deed.save();
    res.json({ likes: deed.likes, liked: !already });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.post('/:id/comment', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const text = String(req.body.text || '').trim();
    if (!text) {
      res.status(400).json({ error: 'Comment text is required' });
      return;
    }
    const deed = await Deed.findById(req.params.id);
    if (!deed) {
      res.status(404).json({ error: 'Deed not found' });
      return;
    }
    deed.comments.push({
      user: req.user!._id as any,
      userName: req.user!.name,
      text,
      createdAt: new Date(),
    });
    await deed.save();

    if (String(deed.author) !== String(req.user!._id)) {
      await Notification.create({
        user: deed.author,
        type: 'comment',
        title: 'New Comment on Your Deed',
        message: `${req.user!.name} commented on "${deed.title}".`,
      });
    }
    res.status(201).json({ comments: deed.comments });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

export default router;
