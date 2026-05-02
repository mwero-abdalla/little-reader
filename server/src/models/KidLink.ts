import mongoose, { Schema, Document } from 'mongoose';

export interface IKidLink extends Document {
  kidId: string;
  supervisorId: string;
  supervisorType: string;
  classId?: string;
  addedAt: number;
}

const KidLinkSchema: Schema = new Schema({
  kidId: { type: String, required: true },
  supervisorId: { type: String, required: true },
  supervisorType: { type: String, required: true },
  classId: { type: String },
  addedAt: { type: Number, required: true },
}, { timestamps: false });

KidLinkSchema.index({ kidId: 1, supervisorId: 1, classId: 1 }, { unique: true });

export default mongoose.models.KidLink || mongoose.model<IKidLink>('KidLink', KidLinkSchema);
