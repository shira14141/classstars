import mongoose, { Schema, Document } from 'mongoose';

export interface IGamePlay extends Document {
  studentId: mongoose.Types.ObjectId;
  classId: mongoose.Types.ObjectId;
  gameType: 'scratch' | 'wheel' | 'cups';
  prizeWon: mongoose.Types.ObjectId;
  weekOf: Date;
  createdAt: Date;
}

const gamePlaySchema = new Schema<IGamePlay>(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    classId: { type: Schema.Types.ObjectId, ref: 'Class', required: true },
    gameType: { type: String, enum: ['scratch', 'wheel', 'cups'], required: true },
    prizeWon: { type: Schema.Types.ObjectId, ref: 'Prize', required: true },
    weekOf: { type: Date, required: true },
  },
  { timestamps: true }
);

gamePlaySchema.index({ studentId: 1, weekOf: 1 });

export const GamePlay = mongoose.model<IGamePlay>('GamePlay', gamePlaySchema);
