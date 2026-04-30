import mongoose, { Schema, Document } from 'mongoose';

export interface UserProgressData {
  id: string;
  userId: string;
  completedLevels: string[];
  customLevels: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface UserProgressDocument extends Document, UserProgressData {}

const UserProgressSchema = new Schema({
  id: { type: String, required: true, unique: true, index: true },
  userId: { type: String, required: true, unique: true, index: true },
  completedLevels: { type: [String], default: [] },
  customLevels: { type: [String], default: [] }
}, {
  timestamps: true,
  versionKey: false
});

UserProgressSchema.index({ userId: 1 });

export const UserProgressModel = mongoose.model<UserProgressDocument>('UserProgress', UserProgressSchema);
