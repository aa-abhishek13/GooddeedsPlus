export interface User {
  id: string;
  _id?: string;
  name: string;
  email: string;
  role: 'student' | 'admin';
  college: string;
  department: string;
  avatarUrl?: string;
  bio?: string;
  points: number;
  streak: number;
  badges: string[];
  createdAt?: string;
}

export interface AIVerification {
  provider: 'gemini' | 'local-fallback';
  isRelevant: boolean;
  hasVisualEvidence: boolean;
  isSuspicious: boolean;
  confidence: number;
  fakeProbability: number;
  caption: string;
  summary: string;
  checkedAt: string;
}

export interface DeedComment {
  _id?: string;
  user: string;
  userName: string;
  text: string;
  createdAt: string;
}

export interface Deed {
  _id: string;
  title: string;
  description: string;
  category: string;
  imageUrl: string;
  imageHash: string;
  author: User;
  status: 'approved' | 'pending' | 'rejected';
  pointsAwarded: number;
  aiVerification: AIVerification;
  adminNote?: string;
  likes: string[];
  comments: DeedComment[];
  createdAt: string;
}

export interface GroupActivity {
  _id: string;
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  organizer: { _id: string; name: string; department: string };
  participants: Array<{ _id: string; name: string; department: string }>;
  maxParticipants: number;
  pointsReward: number;
}

export interface Reward {
  _id: string;
  title: string;
  vendor: string;
  category: string;
  description: string;
  pointsRequired: number;
  discountText: string;
  capNote: string;
}

export interface Redemption {
  _id: string;
  reward: Reward;
  voucherCode: string;
  pointsSpent: number;
  status: string;
  createdAt: string;
}

export interface NotificationItem {
  _id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface SosAlert {
  _id: string;
  user: { _id: string; name: string; email: string; department?: string };
  emergencyType: string;
  message: string;
  location?: { lat: number; lng: number; accuracy?: number };
  status: 'alert_generated' | 'acknowledged' | 'resolved';
  dispatchStatus: string;
  notifiedContacts: string[];
  adminNote?: string;
  createdAt: string;
}
