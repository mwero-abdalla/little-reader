import mongoose, { Schema, Document } from 'mongoose';

export interface ILessonState extends Document {
  kidId: string;
  skill: string;
  currentLevel: number;
  unitsCompleted: string[];
  xpEarned: number;
  lastActivityAt: number;
  updatedAt: number;
}

const LessonStateSchema: Schema = new Schema({
  kidId: { type: String, required: true },
  skill: { type: String, required: true },
  currentLevel: { type: Number, required: true },
  unitsCompleted: [{ type: String }],
  xpEarned: { type: Number, default: 0 },
  lastActivityAt: { type: Number, required: true },
  updatedAt: { type: Number, required: true },
}, { timestamps: false });

// Compound index to match the SQLite Primary Key
LessonStateSchema.index({ kidId: 1, skill: 1 }, { unique: true });

export default mongoose.models.LessonState || mongoose.model<ILessonState>('LessonState', LessonStateSchema);
