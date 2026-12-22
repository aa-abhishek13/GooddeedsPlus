import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IRedemption extends Document {
  user: Types.ObjectId;
  reward: Types.ObjectId;
  voucherCode: string;
  pointsSpent: number;
  status: 'issued' | 'used';
  createdAt: Date;
}

const RedemptionSchema = new Schema<IRedemption>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    reward: { type: Schema.Types.ObjectId, ref: 'Reward', required: true },
    voucherCode: { type: String, required: true, unique: true },
    pointsSpent: { type: Number, required: true },
    status: { type: String, enum: ['issued', 'used'], default: 'issued' },
  },
  { timestamps: true }
);

export const Redemption = mongoose.model<IRedemption>('Redemption', RedemptionSchema);
