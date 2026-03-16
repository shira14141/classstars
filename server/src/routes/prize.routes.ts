import { Router } from 'express';
import { getPrizes, createPrize, updatePrize, deletePrize } from '../controllers/prize.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { createPrizeSchema, updatePrizeSchema } from '../validators/prize.validator.js';

const router = Router();

router.use(authMiddleware);

router.get('/:classId', getPrizes);
router.post('/', requireRole('teacher'), validate(createPrizeSchema), createPrize);
router.put('/:prizeId', requireRole('teacher'), validate(updatePrizeSchema), updatePrize);
router.delete('/:prizeId', requireRole('teacher'), deletePrize);

export default router;
