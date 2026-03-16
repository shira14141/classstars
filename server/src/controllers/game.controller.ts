import { Request, Response, NextFunction } from 'express';
import { GamePlay } from '../models/GamePlay.js';
import { Prize } from '../models/Prize.js';
import { User } from '../models/User.js';
import { Class } from '../models/Class.js';
import { ApiError } from '../utils/ApiError.js';
import { selectRandomPrize } from '../utils/selectRandomPrize.js';

const STARS_REQUIRED = 10;

export async function checkEligibility(req: Request, res: Response, next: NextFunction) {
  try {
    const user = req.user!;
    const classDoc = await Class.findById(user.classId);

    if (!classDoc) {
      return res.json({ eligible: false, reason: 'לא משויך לכיתה' });
    }

    if (!classDoc.prizeGameEnabled) {
      return res.json({ eligible: false, reason: 'משחקי הפרסים סגורים כרגע', starCount: user.starCount, starsRequired: STARS_REQUIRED });
    }

    if (user.starCount < STARS_REQUIRED) {
      return res.json({
        eligible: false,
        reason: `צריך ${STARS_REQUIRED} כוכבים, יש לך ${user.starCount}`,
        starCount: user.starCount,
        starsRequired: STARS_REQUIRED,
      });
    }

    const existingPlay = await GamePlay.findOne({
      studentId: user._id,
      weekOf: classDoc.weekStartDate,
    });

    if (existingPlay) {
      return res.json({ eligible: false, reason: 'כבר שיחקת השבוע! חכה לשבוע הבא', starCount: user.starCount, starsRequired: STARS_REQUIRED });
    }

    res.json({ eligible: true, starCount: user.starCount, starsRequired: STARS_REQUIRED });
  } catch (error) {
    next(error);
  }
}

export async function playGame(req: Request, res: Response, next: NextFunction) {
  try {
    const { gameType } = req.body;
    const user = req.user!;

    if (!['scratch', 'wheel', 'cups'].includes(gameType)) {
      throw new ApiError(400, 'סוג משחק לא תקין');
    }

    const classDoc = await Class.findById(user.classId);
    if (!classDoc) throw new ApiError(400, 'לא משויך לכיתה');
    if (!classDoc.prizeGameEnabled) throw new ApiError(400, 'משחקי הפרסים סגורים כרגע');

    const existingPlay = await GamePlay.findOne({
      studentId: user._id,
      weekOf: classDoc.weekStartDate,
    });
    if (existingPlay) throw new ApiError(400, 'כבר שיחקת השבוע');

    // Atomically deduct stars - only if user still has enough
    const updated = await User.findOneAndUpdate(
      { _id: user._id, starCount: { $gte: STARS_REQUIRED } },
      { $inc: { starCount: -STARS_REQUIRED } },
      { new: true }
    );

    if (!updated) throw new ApiError(400, 'אין מספיק כוכבים');

    const prizes = await Prize.find({ classId: classDoc._id, isActive: true });
    if (prizes.length === 0) throw new ApiError(400, 'אין פרסים זמינים');

    const wonPrize = selectRandomPrize(prizes);

    await GamePlay.create({
      studentId: user._id,
      classId: classDoc._id,
      gameType,
      prizeWon: wonPrize._id,
      weekOf: classDoc.weekStartDate,
    });

    res.json({
      prize: { name: wonPrize.name, emoji: wonPrize.emoji },
      newStarCount: updated.starCount,
    });
  } catch (error) {
    next(error);
  }
}

export async function getGameHistory(req: Request, res: Response, next: NextFunction) {
  try {
    const games = await GamePlay.find({ studentId: req.user!._id })
      .sort({ createdAt: -1 })
      .limit(20)
      .populate('prizeWon', 'name emoji');

    res.json({ games });
  } catch (error) {
    next(error);
  }
}
