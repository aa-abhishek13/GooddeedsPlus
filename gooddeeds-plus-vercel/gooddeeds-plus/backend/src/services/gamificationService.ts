import { Deed, DeedCategory } from '../models/Deed';
import { User } from '../models/User';
import { Notification } from '../models/Notification';

const CATEGORY_POINTS: Record<DeedCategory, number> = {
  Environment: 25,
  Cleanliness: 25,
  Education: 35,
  'Elderly Care': 30,
  'Health & Blood Donation': 45,
  'Food Distribution': 30,
  'Emergency Support': 40,
  Community: 20,
};

export function calculateDeedPoints(category: DeedCategory): number {
  return CATEGORY_POINTS[category] || 20;
}

export async function awardPointsAndBadges(userId: string, category: DeedCategory, points: number, deedTitle: string): Promise<string[]> {
  const user = await User.findById(userId);
  if (!user) return [];

  const now = new Date();
  const prev = user.lastActiveDate;
  if (!prev) {
    user.streak = 1;
  } else {
    const diffDays = Math.floor((now.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) user.streak += 1;
    else if (diffDays > 1) user.streak = 1;
  }
  user.lastActiveDate = now;
  user.points += points;

  const approvedDeeds = await Deed.find({ author: user._id, status: 'approved' }).select('category');
  const countByCat = new Map<string, number>();
  for (const d of approvedDeeds) {
    countByCat.set(d.category, (countByCat.get(d.category) || 0) + 1);
  }

  const newlyUnlocked: string[] = [];
  const grantBadge = (badge: string) => {
    if (!user.badges.includes(badge)) {
      user.badges.push(badge);
      newlyUnlocked.push(badge);
    }
  };

  if ((countByCat.get('Environment') || 0) >= 1 || (countByCat.get('Cleanliness') || 0) >= 1) grantBadge('Green Warrior');
  if ((countByCat.get('Education') || 0) >= 1) grantBadge('Education Champion');
  if ((countByCat.get('Health & Blood Donation') || 0) >= 1) grantBadge('Life Saver');
  if ((countByCat.get('Elderly Care') || 0) >= 1 || (countByCat.get('Food Distribution') || 0) >= 1 || (countByCat.get('Community') || 0) >= 1) grantBadge('Helping Hand');
  if (approvedDeeds.length >= 3 || user.streak >= 3) grantBadge('Consistency Star');

  await user.save();

  await Notification.create({
    user: user._id,
    type: 'points',
    title: `+${points} Impact Points Earned`,
    message: `Your deed "${deedTitle}" (${category}) is approved!`,
  });

  for (const badge of newlyUnlocked) {
    await Notification.create({
      user: user._id,
      type: 'badge',
      title: `Badge Unlocked: ${badge}`,
      message: `Congratulations! You earned the "${badge}" achievement badge.`,
    });
  }

  return newlyUnlocked;
}
