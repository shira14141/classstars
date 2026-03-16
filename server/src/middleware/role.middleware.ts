import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/ApiError.js';

export function requireRole(...roles: string[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new ApiError(401, 'אנא התחבר'));
    }
    if (!roles.includes(req.user.role)) {
      return next(new ApiError(403, 'אין לך הרשאה לבצע פעולה זו'));
    }
    next();
  };
}
