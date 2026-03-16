import { Request, Response, NextFunction } from 'express';
import { Class } from '../models/Class.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';

export async function getMyClasses(req: Request, res: Response, next: NextFunction) {
  try {
    const classes = await Class.find({ teacherId: req.user!._id });
    res.json({ classes });
  } catch (error) {
    next(error);
  }
}

export async function getClassStudents(req: Request, res: Response, next: NextFunction) {
  try {
    const { classId } = req.params;
    const classDoc = await Class.findById(classId);

    if (!classDoc) throw new ApiError(404, 'הכיתה לא נמצאה');
    if (classDoc.teacherId.toString() !== req.user!._id.toString()) {
      throw new ApiError(403, 'אין לך הרשאה לכיתה זו');
    }

    const students = await User.find({ classId, role: 'student' }).sort({ name: 1 });
    res.json({ students, classInfo: classDoc });
  } catch (error) {
    next(error);
  }
}

export async function updateClassSettings(req: Request, res: Response, next: NextFunction) {
  try {
    const { classId } = req.params;
    const { prizeGameEnabled } = req.body;

    const classDoc = await Class.findById(classId);
    if (!classDoc) throw new ApiError(404, 'הכיתה לא נמצאה');
    if (classDoc.teacherId.toString() !== req.user!._id.toString()) {
      throw new ApiError(403, 'אין לך הרשאה לכיתה זו');
    }

    if (prizeGameEnabled !== undefined) {
      classDoc.prizeGameEnabled = prizeGameEnabled;
    }

    await classDoc.save();
    res.json({ class: classDoc });
  } catch (error) {
    next(error);
  }
}

export async function resetWeek(req: Request, res: Response, next: NextFunction) {
  try {
    const { classId } = req.params;
    const { resetStars } = req.body;

    const classDoc = await Class.findById(classId);
    if (!classDoc) throw new ApiError(404, 'הכיתה לא נמצאה');
    if (classDoc.teacherId.toString() !== req.user!._id.toString()) {
      throw new ApiError(403, 'אין לך הרשאה לכיתה זו');
    }

    classDoc.weekStartDate = new Date();
    await classDoc.save();

    if (resetStars) {
      await User.updateMany({ classId, role: 'student' }, { starCount: 0 });
    }

    res.json({ message: 'השבוע אופס בהצלחה', class: classDoc });
  } catch (error) {
    next(error);
  }
}
