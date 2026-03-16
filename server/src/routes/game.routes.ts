import { Router } from 'express';
import { checkEligibility, playGame, getGameHistory } from '../controllers/game.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';

const router = Router();

router.use(authMiddleware, requireRole('student'));

router.get('/eligibility', checkEligibility);
router.post('/play', playGame);
router.get('/history', getGameHistory);

export default router;
