import { Router } from 'express';
import { giveStar, getStudentStars, getClassStars } from '../controllers/star.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { giveStarSchema } from '../validators/star.validator.js';

const router = Router();

router.use(authMiddleware);

router.post('/', requireRole('teacher'), validate(giveStarSchema), giveStar);
router.get('/student/:studentId', getStudentStars);
router.get('/class/:classId', requireRole('teacher'), getClassStars);

export default router;
