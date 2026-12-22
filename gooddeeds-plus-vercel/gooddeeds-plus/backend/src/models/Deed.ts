import mongoose, { Schema, Document, Types } from 'mongoose';

export type DeedCategory =
  | 'Environment'
  | 'Cleanliness'
  | 'Education'
  | 'Elderly Care'
  | 'Health & Blood Donation'
  | 'Food Distribution'
  | 'Emergency Support'
  | 'Community';

export type DeedStatus = 'approved' | 'pending' | 'rejected';

export interface IComment {
  _id?: Types.ObjectId;
  user: Types.ObjectId;
  userName: string;
  text: string;
  createdAt: Date;
}

export interface IAIVerification {
  provider: 'gemini' | 'local-fallback';
  isRelevant: boolean;
  hasVisualEvidence: boolean;
  isSuspicious: boolean;
  confidence: number;        // 0 - 1
  fakeProbability: number;   // 0 - 1
  caption: string;
  summary: string;
  checkedAt: Date;
}

export interface IDeed extends Document {
  title: string;
  description: string;
  category: DeedCategory;
  imageUrl: string;
  imageHash: string;
  author: Types.ObjectId;
  status: DeedStatus;
  pointsAwarded: number;
  aiVerification: IAIVerification;
  adminNote?: string;
  reviewedBy?: Types.ObjectId;
  reviewedAt?: Date;
  likes: Types.ObjectId[];
  comments: IComment[];
  createdAt: Date;
}

const CommentSchema = new Schema<IComment>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    userName: { type: String, required: true },
    text: { type: String, required: true, trim: true, maxlength: 500 },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const DeedSchema = new Schema<IDeed>(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, required: true, trim: true, maxlength: 1200 },
    category: {
      type: String,
      enum: [
        'Environment',
        'Cleanliness',
        'Education',
        'Elderly Care',
        'Health & Blood Donation',
        'Food Distribution',
        'Emergency Support',
        'Community',
      ],
      required: true,
    },
    imageUrl: { type: String, required: true },
    imageHash: { type: String, required: true, unique: true, index: true },
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    status: { type: String, enum: ['approved', 'pending', 'rejected'], default: 'pending', index: true },
    pointsAwarded: { type: Number, default: 0 },
    aiVerification: {
      provider: { type: String, enum: ['gemini', 'local-fallback'], required: true },
      isRelevant: { type: Boolean, required: true },
      hasVisualEvidence: { type: Boolean, required: true },
      isSuspicious: { type: Boolean, required: true },
      confidence: { type: Number, required: true },
      fakeProbability: { type: Number, required: true },
      caption: { type: String, required: true },
      summary: { type: String, required: true },
      checkedAt: { type: Date, default: Date.now },
    },
    adminNote: { type: String, default: '' },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: { type: Date },
    likes: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    comments: [CommentSchema],
  },
  { timestamps: true }
);

export const Deed = mongoose.model<IDeed>('Deed', DeedSchema);
