import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ISosAlert extends Document {
  user: Types.ObjectId;
  emergencyType: 'Medical' | 'Safety' | 'Accident' | 'Other';
  message: string;
  location?: {
    lat: number;
    lng: number;
    accuracy?: number;
  };
  status: 'alert_generated' | 'acknowledged' | 'resolved';
  dispatchStatus: string;
  notifiedContacts: string[];
  adminNote?: string;
  createdAt: Date;
}

const SosAlertSchema = new Schema<ISosAlert>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    emergencyType: {
      type: String,
      enum: ['Medical', 'Safety', 'Accident', 'Other'],
      default: 'Medical',
    },
    message: { type: String, required: true, trim: true },
    location: {
      lat: Number,
      lng: Number,
      accuracy: Number,
    },
    status: {
      type: String,
      enum: ['alert_generated', 'acknowledged', 'resolved'],
      default: 'alert_generated',
    },
    dispatchStatus: {
      type: String,
      default: 'Alert generated locally. Live emergency dispatch integration is planned (call local emergency services directly if urgent).',
    },
    notifiedContacts: { type: [String], default: ['Campus Security (Simulated)', 'SRM Global Hospital Desk (Planned Integration)'] },
    adminNote: { type: String, default: '' },
  },
  { timestamps: true }
);

export const SosAlert = mongoose.model<ISosAlert>('SosAlert', SosAlertSchema);
