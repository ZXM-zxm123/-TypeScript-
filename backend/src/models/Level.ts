import mongoose, { Schema, Document } from 'mongoose';

export interface LineSegment {
  start: { x: number; y: number };
  end: { x: number; y: number };
  thickness: number;
}

export interface LevelData {
  id: string;
  name: string;
  author: string;
  width: number;
  height: number;
  start: { x: number; y: number };
  end: { x: number; y: number };
  terrain: LineSegment[];
  createdAt: Date;
  updatedAt: Date;
}

export interface LevelDocument extends Document, LevelData {}

const LineSegmentSchema = new Schema({
  start: {
    x: { type: Number, required: true },
    y: { type: Number, required: true }
  },
  end: {
    x: { type: Number, required: true },
    y: { type: Number, required: true }
  },
  thickness: { type: Number, default: 10 }
}, { _id: false });

const LevelSchema = new Schema({
  id: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true },
  author: { type: String, default: 'Anonymous' },
  width: { type: Number, default: 800 },
  height: { type: Number, default: 500 },
  start: {
    x: { type: Number, required: true },
    y: { type: Number, required: true }
  },
  end: {
    x: { type: Number, required: true },
    y: { type: Number, required: true }
  },
  terrain: { type: [LineSegmentSchema], default: [] }
}, {
  timestamps: true,
  versionKey: false
});

LevelSchema.index({ createdAt: -1 });

export const LevelModel = mongoose.model<LevelDocument>('Level', LevelSchema);
