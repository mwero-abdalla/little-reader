import mongoose, { Schema, Document } from 'mongoose';

export interface IClassKid extends Document {
  classId: string;
  kidId: string;
}

const ClassKidSchema: Schema = new Schema({
  classId: { type: String, required: true },
  kidId: { type: String, required: true },
}, { timestamps: false });

ClassKidSchema.index({ classId: 1, kidId: 1 }, { unique: true });

export default mongoose.models.ClassKid || mongoose.model<IClassKid>('ClassKid', ClassKidSchema);
