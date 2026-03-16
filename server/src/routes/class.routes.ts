import { Router } from 'express';
import { getMyClasses, getClassStudents, updateClassSettings, resetWeek } from '../controllers/class.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';

const router = Router();

router.use(authMiddleware);

router.get('/mine', requireRole('teacher'), getMyClasses);
router.get('/:classId/students', requireRole('teacher'), getClassStudents);
router.patch('/:classId/settings', requireRole('teacher'), updateClassSettings);
router.patch('/:classId/reset-week', requireRole('teacher'), resetWeek);

export default router;
