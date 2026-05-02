import mongoose, { Schema, Document } from 'mongoose';

export interface IKid extends Document {
  id: string; // The canonical UID from mobile
  name: string;
  countryCode: string;
  dateOfBirth?: string;
  avatar?: string;
  grade?: string;
  createdAt: number;
  updatedAt: number;
}

const KidSchema: Schema = new Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  countryCode: { type: String, required: true },
  dateOfBirth: { type: String },
  avatar: { type: String },
  grade: { type: String },
  createdAt: { type: Number, required: true },
  updatedAt: { type: Number, required: true },
}, { timestamps: false });

export default mongoose.models.Kid || mongoose.model<IKid>('Kid', KidSchema);
