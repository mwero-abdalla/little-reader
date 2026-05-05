import mongoose, { Schema, Document } from 'mongoose';

export interface IClass extends Document {
  id: string;
  teacherId: string;
  schoolId?: string;
  name: string;
  grade?: string;
  academicYear?: string;
  createdAt: number;
  updatedAt: number;
}

const ClassSchema: Schema = new Schema({
  id: { type: String, required: true, unique: true },
  teacherId: { type: String, required: true },
  schoolId: { type: String },
  name: { type: String, required: true },
  grade: { type: String },
  academicYear: { type: String },
  createdAt: { type: Number, required: true },
  updatedAt: { type: Number, required: true },
}, { timestamps: false });

export default mongoose.models.Class || mongoose.model<IClass>('Class', ClassSchema);
