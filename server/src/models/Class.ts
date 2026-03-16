import mongoose, { Schema, Document } from 'mongoose';

export interface IClass extends Document {
  name: string;
  joinCode: string;
  teacherId: mongoose.Types.ObjectId;
  prizeGameEnabled: boolean;
  weekStartDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

const classSchema = new Schema<IClass>(
  {
    name: { type: String, required: true, trim: true },
    joinCode: { type: String, required: true, unique: true },
    teacherId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    prizeGameEnabled: { type: Boolean, default: false },
    weekStartDate: { type: Date, default: () => new Date() },
  },
  { timestamps: true }
);

classSchema.index({ teacherId: 1 });

export const Class = mongoose.model<IClass>('Class', classSchema);
