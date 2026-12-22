import bcrypt from 'bcryptjs';
import { User } from '../models/User';
import { Deed } from '../models/Deed';
import { GroupActivity } from '../models/GroupActivity';
import { Reward } from '../models/Reward';
import { Notification } from '../models/Notification';
import { computeStringSha256 } from '../services/hashService';

function makeSampleSvgDataUri(bg1: string, bg2: string, emoji: string, title: string, subtitle: string): { url: string; hash: string } {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="480" viewBox="0 0 800 480">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bg1}"/>
      <stop offset="100%" stop-color="${bg2}"/>
    </linearGradient>
  </defs>
  <rect width="800" height="480" fill="url(#g)"/>
  <circle cx="680" cy="90" r="140" fill="rgba(255,255,255,0.10)"/>
  <circle cx="110" cy="410" r="110" fill="rgba(255,255,255,0.08)"/>
  <text x="400" y="185" text-anchor="middle" font-size="88">${emoji}</text>
  <text x="400" y="290" text-anchor="middle" font-family="Arial, sans-serif" font-size="38" font-weight="700" fill="#ffffff">${title}</text>
  <text x="400" y="340" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" fill="rgba(255,255,255,0.9)">${subtitle}</text>
  <text x="400" y="425" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" fill="rgba(255,255,255,0.75)">GoodDeeds+ Prototype Sample Proof</text>
</svg>`;
  const url = `data:image/svg+xml;base64,${Buffer.from(svg, 'utf-8').toString('base64')}`;
  return { url, hash: computeStringSha256(svg) };
}

export async function seedIfEmpty(): Promise<void> {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) return;

  console.log('[Seed] Populating demo data...');

  const adminPass = await bcrypt.hash('Admin@123', 10);
  const studentPass = await bcrypt.hash('Student@123', 10);

  const admin = await User.create({
    name: 'Dr. Kavitha Nair',
    email: 'admin@gooddeeds.edu',
    passwordHash: adminPass,
    role: 'admin',
    college: 'SRM Institute of Science and Technology',
    department: 'Campus Social Impact Cell',
    bio: 'Verifying student volunteering activities and managing campus rewards.',
    points: 0,
    streak: 0,
    badges: [],
  });

  const arjun = await User.create({
    name: 'Arjun Sharma',
    email: 'arjun@srmist.edu.in',
    passwordHash: studentPass,
    role: 'student',
    college: 'SRM Institute of Science and Technology',
    department: 'Computer Science & Engineering',
    bio: 'Weekend tree planter & blood donation volunteer.',
    points: 115,
    streak: 4,
    lastActiveDate: new Date(),
    badges: ['Green Warrior', 'Life Saver', 'Consistency Star'],
  });

  const meera = await User.create({
    name: 'Meera Krishnan',
    email: 'meera@srmist.edu.in',
    passwordHash: studentPass,
    role: 'student',
    college: 'SRM Institute of Science and Technology',
    department: 'Biotechnology',
    bio: 'Teaching underprivileged children every Saturday morning.',
    points: 90,
    streak: 3,
    lastActiveDate: new Date(),
    badges: ['Education Champion', 'Helping Hand'],
  });

  const rohan = await User.create({
    name: 'Rohan Verma',
    email: 'rohan@srmist.edu.in',
    passwordHash: studentPass,
    role: 'student',
    college: 'SRM Institute of Science and Technology',
    department: 'Mechanical Engineering',
    bio: 'Beach cleanup organizer and campus sustainability advocate.',
    points: 55,
    streak: 2,
    lastActiveDate: new Date(),
    badges: ['Green Warrior'],
  });

  const imgTree = makeSampleSvgDataUri('#0f766e', '#10b981', '🌱', 'Tree Plantation Drive', '5 saplings planted near Block B');
  const imgTeach = makeSampleSvgDataUri('#1d4ed8', '#3b82f6', '📚', 'Weekend Teaching Session', 'Math & English mentoring for 18 kids');
  const imgClean = makeSampleSvgDataUri('#0369a1', '#0ea5e9', '🌊', 'Campus Lake Cleanup', 'Collected 12 bags of plastic waste');
  const imgBlood = makeSampleSvgDataUri('#991b1b', '#ef4444', '❤️', 'Blood Donation Camp', 'Volunteered at SRM Global Hospital drive');

  const d1 = await Deed.create({
    title: 'Tree Plantation Drive',
    description: 'Planted five neem saplings near the college campus pathway and watered them with reusable buckets.',
    category: 'Environment',
    imageUrl: imgTree.url,
    imageHash: imgTree.hash,
    author: arjun._id,
    status: 'approved',
    pointsAwarded: 25,
    aiVerification: {
      provider: 'local-fallback',
      isRelevant: true,
      hasVisualEvidence: true,
      isSuspicious: false,
      confidence: 0.91,
      fakeProbability: 0.08,
      caption: 'Students planting saplings along a campus green belt.',
      summary: 'Strong match between description and environment category.',
      checkedAt: new Date(),
    },
    likes: [meera._id, rohan._id],
    comments: [
      { user: meera._id, userName: meera.name, text: 'Awesome initiative Arjun! Count me in next week.', createdAt: new Date() },
    ],
  });

  await Deed.create({
    title: 'Weekend Teaching Session',
    description: 'Taught basic algebra and spoken English to 18 underprivileged children at the community learning center.',
    category: 'Education',
    imageUrl: imgTeach.url,
    imageHash: imgTeach.hash,
    author: meera._id,
    status: 'approved',
    pointsAwarded: 35,
    aiVerification: {
      provider: 'local-fallback',
      isRelevant: true,
      hasVisualEvidence: true,
      isSuspicious: false,
      confidence: 0.89,
      fakeProbability: 0.1,
      caption: 'Volunteers assisting school children with notebooks during a tutoring session.',
      summary: 'Clear alignment with Education volunteering.',
      checkedAt: new Date(),
    },
    likes: [arjun._id, rohan._id],
    comments: [],
  });

  await Deed.create({
    title: 'Blood Donation Camp Volunteering',
    description: 'Supported registration desk and post-donation refreshments during the campus blood donation drive.',
    category: 'Health & Blood Donation',
    imageUrl: imgBlood.url,
    imageHash: imgBlood.hash,
    author: arjun._id,
    status: 'approved',
    pointsAwarded: 45,
    aiVerification: {
      provider: 'local-fallback',
      isRelevant: true,
      hasVisualEvidence: true,
      isSuspicious: false,
      confidence: 0.86,
      fakeProbability: 0.14,
      caption: 'Student volunteer coordinating donors at a health drive desk.',
      summary: 'Consistent with health & blood donation activity.',
      checkedAt: new Date(),
    },
    likes: [meera._id],
    comments: [],
  });

  await Deed.create({
    title: 'Campus Lake Cleanup',
    description: 'Collected plastic bottles and wrappers near the south gate lake. Needs admin review for exact waste weight.',
    category: 'Cleanliness',
    imageUrl: imgClean.url,
    imageHash: imgClean.hash,
    author: rohan._id,
    status: 'pending',
    pointsAwarded: 0,
    aiVerification: {
      provider: 'local-fallback',
      isRelevant: true,
      hasVisualEvidence: true,
      isSuspicious: false,
      confidence: 0.68,
      fakeProbability: 0.24,
      caption: 'Volunteers holding cleanup bags along a lakeside path.',
      summary: 'Queued for admin confirmation before awarding points.',
      checkedAt: new Date(),
    },
    likes: [arjun._id],
    comments: [],
  });

  const nextWeek = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);
  const twoWeeks = new Date(Date.now() + 12 * 24 * 60 * 60 * 1000);

  await GroupActivity.create([
    {
      title: 'Marina Beach Dawn Cleanup',
      description: 'Joint student drive to clear single-use plastic along the shoreline. Gloves and bags provided.',
      category: 'Cleanliness',
      date: nextWeek,
      location: 'Marina Beach Service Road',
      organizer: rohan._id,
      participants: [rohan._id, arjun._id],
      maxParticipants: 40,
      pointsReward: 30,
    },
    {
      title: 'Campus Sapling Care & Watering',
      description: 'Adopt a sapling row near the hostel block and help mulch the soil for summer survival.',
      category: 'Environment',
      date: twoWeeks,
      location: 'SRM Main Green Belt',
      organizer: arjun._id,
      participants: [arjun._id, meera._id],
      maxParticipants: 25,
      pointsReward: 25,
    },
  ]);

  await Reward.create([
    {
      title: '5% Canteen Discount Voucher',
      vendor: 'Main Campus Food Court',
      category: 'Canteen',
      description: 'Get 5% off your next meal order across participating canteen counters.',
      pointsRequired: 50,
      discountText: '5% OFF (capped)',
      capNote: 'Loyalty reward, non-cash. Max discount cap applies per vendor policy.',
    },
    {
      title: 'Stationery & Printing Combo',
      vendor: 'SRM Reprographics & Stationery',
      category: 'Printing',
      description: '15% discount on lab record printing or spiral binding orders.',
      pointsRequired: 100,
      discountText: '15% OFF',
      capNote: 'Valid once per voucher code on campus printing orders.',
    },
    {
      title: 'College Event / Merch Pass',
      vendor: 'Student Affairs Merch Store',
      category: 'Merchandise',
      description: 'Unlock priority discount access on selected campus event passes or eco-merch.',
      pointsRequired: 200,
      discountText: '₹150 Benefit',
      capNote: 'Sponsored loyalty benefit — not redeemable for cash.',
    },
  ]);

  await Notification.create([
    {
      user: arjun._id,
      type: 'deed_approved',
      title: 'Welcome to GoodDeeds+!',
      message: `Your deed "${d1.title}" is live on the social impact feed with 25 points awarded.`,
    },
    {
      user: admin._id,
      type: 'deed_pending',
      title: 'Pending Verification Queue',
      message: '1 student deed ("Campus Lake Cleanup") is waiting for admin review.',
    },
  ]);

  console.log('[Seed] Done! Demo admin: admin@gooddeeds.edu / Admin@123 | student: arjun@srmist.edu.in / Student@123');
}
