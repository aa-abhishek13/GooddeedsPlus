import mongoose, { Schema, Document } from 'mongoose';

export type UserRole = 'student' | 'admin';

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  college: string;
  department: string;
  avatarUrl: string;
  bio: string;
  points: number;
  streak: number;
  lastActiveDate?: Date;
  badges: string[];
  createdAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['student', 'admin'], default: 'student' },
    college: { type: String, default: 'SRM Institute of Science and Technology' },
    department: { type: String, default: 'Computer Science & Engineering' },
    avatarUrl: { type: String, default: '' },
    bio: { type: String, default: 'Passionate about community service and sustainability.' },
    points: { type: Number, default: 0 },
    streak: { type: Number, default: 0 },
    lastActiveDate: { type: Date },
    badges: { type: [String], default: [] },
  },
  { timestamps: true }
);

export const User = mongoose.model<IUser>('User', UserSchema);
