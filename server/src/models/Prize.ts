import mongoose, { Schema, Document } from 'mongoose';

export interface IPrize extends Document {
  classId: mongoose.Types.ObjectId;
  name: string;
  emoji: string;
  weight: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const prizeSchema = new Schema<IPrize>(
  {
    classId: { type: Schema.Types.ObjectId, ref: 'Class', required: true },
    name: { type: String, required: true, trim: true },
    emoji: { type: String, default: '🎁' },
    weight: { type: Number, default: 1, min: 1 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

prizeSchema.index({ classId: 1, isActive: 1 });

export const Prize = mongoose.model<IPrize>('Prize', prizeSchema);
