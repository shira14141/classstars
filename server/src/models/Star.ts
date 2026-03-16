import mongoose, { Schema, Document } from 'mongoose';

export interface IStar extends Document {
  studentId: mongoose.Types.ObjectId;
  teacherId: mongoose.Types.ObjectId;
  classId: mongoose.Types.ObjectId;
  amount: number;
  reason: string;
  createdAt: Date;
}

const starSchema = new Schema<IStar>(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    teacherId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    classId: { type: Schema.Types.ObjectId, ref: 'Class', required: true },
    amount: { type: Number, required: true, min: 1, max: 5 },
    reason: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

starSchema.index({ studentId: 1, createdAt: -1 });
starSchema.index({ classId: 1, createdAt: -1 });

export const Star = mongoose.model<IStar>('Star', starSchema);
