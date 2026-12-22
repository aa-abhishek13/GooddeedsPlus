import mongoose, { Schema, Document, Types } from 'mongoose';

export interface INotification extends Document {
  user: Types.ObjectId;
  type: 'deed_approved' | 'deed_rejected' | 'deed_pending' | 'points' | 'like' | 'comment' | 'badge' | 'group' | 'reward' | 'sos';
  title: string;
  message: string;
  read: boolean;
  createdAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: {
      type: String,
      enum: ['deed_approved', 'deed_rejected', 'deed_pending', 'points', 'like', 'comment', 'badge', 'group', 'reward', 'sos'],
      required: true,
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Notification = mongoose.model<INotification>('Notification', NotificationSchema);
