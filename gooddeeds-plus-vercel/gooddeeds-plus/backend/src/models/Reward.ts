import mongoose, { Schema, Document } from 'mongoose';

export interface IReward extends Document {
  title: string;
  vendor: string;
  category: 'Canteen' | 'Stationery' | 'Printing' | 'Merchandise' | 'Events';
  description: string;
  pointsRequired: number;
  discountText: string;
  capNote: string;
  active: boolean;
}

const RewardSchema = new Schema<IReward>(
  {
    title: { type: String, required: true },
    vendor: { type: String, required: true },
    category: {
      type: String,
      enum: ['Canteen', 'Stationery', 'Printing', 'Merchandise', 'Events'],
      required: true,
    },
    description: { type: String, required: true },
    pointsRequired: { type: Number, required: true },
    discountText: { type: String, required: true },
    capNote: { type: String, default: 'Non-cash loyalty benefit. Subject to campus vendor terms.' },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Reward = mongoose.model<IReward>('Reward', RewardSchema);
