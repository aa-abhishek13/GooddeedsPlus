import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IGroupActivity extends Document {
  title: string;
  description: string;
  category: string;
  date: Date;
  location: string;
  organizer: Types.ObjectId;
  participants: Types.ObjectId[];
  maxParticipants: number;
  pointsReward: number;
  createdAt: Date;
}

const GroupActivitySchema = new Schema<IGroupActivity>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: { type: String, required: true },
    date: { type: Date, required: true },
    location: { type: String, required: true, trim: true },
    organizer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    participants: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    maxParticipants: { type: Number, default: 40 },
    pointsReward: { type: Number, default: 30 },
  },
  { timestamps: true }
);

export const GroupActivity = mongoose.model<IGroupActivity>('GroupActivity', GroupActivitySchema);
