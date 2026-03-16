import { Request, Response, NextFunction } from 'express';
import { User } from '../models/User.js';
import { Class } from '../models/Class.js';
import { signToken } from '../utils/jwt.js';
import { ApiError } from '../utils/ApiError.js';
import { nanoid } from 'nanoid';

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const { name, email, password, role, joinCode } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new ApiError(400, 'כתובת האימייל כבר בשימוש');
    }

    let classId = undefined;

    if (role === 'student') {
      if (!joinCode) {
        throw new ApiError(400, 'תלמיד חייב להזין קוד כיתה');
      }
      const classDoc = await Class.findOne({ joinCode });
      if (!classDoc) {
        throw new ApiError(400, 'קוד כיתה לא תקין');
      }
      classId = classDoc._id;
    }

    const user = await User.create({ name, email, password, role, classId });

    if (role === 'teacher') {
      const code = nanoid(6).toUpperCase();
      await Class.create({
        name: `הכיתה של ${name}`,
        joinCode: code,
        teacherId: user._id,
      });
    }

    const token = signToken(String(user._id), user.role);
    res.status(201).json({ token, user });
  } catch (error) {
    next(error);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      throw new ApiError(401, 'אימייל או סיסמה שגויים');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new ApiError(401, 'אימייל או סיסמה שגויים');
    }

    const token = signToken(String(user._id), user.role);
    res.json({ token, user });
  } catch (error) {
    next(error);
  }
}

export async function getMe(req: Request, res: Response) {
  const user = await User.findById(req.user!._id).populate('classId');
  res.json({ user });
}
