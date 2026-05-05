import mongoose, { Schema, Document } from 'mongoose';

export interface IAccount extends Document {
  id: string; // The canonical UID from mobile
  type: string;
  name: string;
  orgId?: string; // Link to an NGO or School account
  email?: string;
  phone?: string;
  passwordHash: string;
  countryCode: string;
  createdAt: number;
  updatedAt: number;
}

const AccountSchema: Schema = new Schema({
  id: { type: String, required: true, unique: true },
  type: { type: String, required: true, enum: ['parent', 'teacher', 'school', 'ngo'] },
  name: { type: String, required: true },
  orgId: { type: String, index: true },
  email: { type: String, sparse: true },
  phone: { type: String, sparse: true },
  passwordHash: { type: String, required: true },
  countryCode: { type: String, required: true },
  createdAt: { type: Number, required: true },
  updatedAt: { type: Number, required: true },
}, { timestamps: false });

export default mongoose.models.Account || mongoose.model<IAccount>('Account', AccountSchema);
