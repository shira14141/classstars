import { Request, Response, NextFunction } from 'express';
import { Prize } from '../models/Prize.js';
import { Class } from '../models/Class.js';
import { ApiError } from '../utils/ApiError.js';

export async function getPrizes(req: Request, res: Response, next: NextFunction) {
  try {
    const { classId } = req.params;
    const prizes = await Prize.find({ classId, isActive: true }).sort({ createdAt: -1 });
    res.json({ prizes });
  } catch (error) {
    next(error);
  }
}

export async function createPrize(req: Request, res: Response, next: NextFunction) {
  try {
    const { classId, name, emoji, weight } = req.body;

    const classDoc = await Class.findById(classId);
    if (!classDoc || classDoc.teacherId.toString() !== req.user!._id.toString()) {
      throw new ApiError(403, 'אין לך הרשאה לכיתה זו');
    }

    const prize = await Prize.create({ classId, name, emoji, weight });
    res.status(201).json({ prize });
  } catch (error) {
    next(error);
  }
}

export async function updatePrize(req: Request, res: Response, next: NextFunction) {
  try {
    const { prizeId } = req.params;
    const prize = await Prize.findById(prizeId);

    if (!prize) throw new ApiError(404, 'הפרס לא נמצא');

    const classDoc = await Class.findById(prize.classId);
    if (!classDoc || classDoc.teacherId.toString() !== req.user!._id.toString()) {
      throw new ApiError(403, 'אין לך הרשאה לעדכן פרס זה');
    }

    Object.assign(prize, req.body);
    await prize.save();
    res.json({ prize });
  } catch (error) {
    next(error);
  }
}

export async function deletePrize(req: Request, res: Response, next: NextFunction) {
  try {
    const { prizeId } = req.params;
    const prize = await Prize.findById(prizeId);

    if (!prize) throw new ApiError(404, 'הפרס לא נמצא');

    const classDoc = await Class.findById(prize.classId);
    if (!classDoc || classDoc.teacherId.toString() !== req.user!._id.toString()) {
      throw new ApiError(403, 'אין לך הרשאה למחוק פרס זה');
    }

    prize.isActive = false;
    await prize.save();
    res.json({ message: 'הפרס הוסר בהצלחה' });
  } catch (error) {
    next(error);
  }
}
