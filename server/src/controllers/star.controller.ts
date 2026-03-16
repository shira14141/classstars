import { Request, Response, NextFunction } from 'express';
import { Star } from '../models/Star.js';
import { User } from '../models/User.js';
import { Class } from '../models/Class.js';
import { ApiError } from '../utils/ApiError.js';

export async function giveStar(req: Request, res: Response, next: NextFunction) {
  try {
    const { studentId, amount, reason } = req.body;
    const teacher = req.user!;

    const student = await User.findById(studentId);
    if (!student || student.role !== 'student') {
      throw new ApiError(404, 'התלמיד לא נמצא');
    }

    const classDoc = await Class.findById(student.classId);
    if (!classDoc || classDoc.teacherId.toString() !== teacher._id.toString()) {
      throw new ApiError(403, 'אין לך הרשאה לתת כוכבים לתלמיד זה');
    }

    const star = await Star.create({
      studentId,
      teacherId: teacher._id,
      classId: classDoc._id,
      amount,
      reason,
    });

    await User.findByIdAndUpdate(studentId, { $inc: { starCount: amount } });

    const updatedStudent = await User.findById(studentId);

    res.status(201).json({ star, student: updatedStudent });
  } catch (error) {
    next(error);
  }
}

export async function getStudentStars(req: Request, res: Response, next: NextFunction) {
  try {
    const { studentId } = req.params;
    const user = req.user!;

    if (user.role === 'student' && user._id.toString() !== studentId) {
      throw new ApiError(403, 'אין לך הרשאה לצפות בכוכבים של תלמיד אחר');
    }

    const stars = await Star.find({ studentId })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate('teacherId', 'name');

    res.json({ stars });
  } catch (error) {
    next(error);
  }
}

export async function getClassStars(req: Request, res: Response, next: NextFunction) {
  try {
    const { classId } = req.params;
    const classDoc = await Class.findById(classId);

    if (!classDoc || classDoc.teacherId.toString() !== req.user!._id.toString()) {
      throw new ApiError(403, 'אין לך הרשאה לכיתה זו');
    }

    const stars = await Star.find({ classId })
      .sort({ createdAt: -1 })
      .limit(100)
      .populate('studentId', 'name')
      .populate('teacherId', 'name');

    res.json({ stars });
  } catch (error) {
    next(error);
  }
}
