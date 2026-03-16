import { motion } from 'framer-motion';
import { Lock, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface GameLockedProps {
  starCount: number;
  starsRequired: number;
  reason?: string;
}

export default function GameLocked({ starCount, starsRequired, reason }: GameLockedProps) {
  const navigate = useNavigate();
  const remaining = Math.max(starsRequired - starCount, 0);
  const hasEnoughStars = starCount >= starsRequired;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center py-16 text-center"
    >
      <motion.div
        animate={{ y: [0, -8, 0], rotate: [0, 5, -5, 0] }}
        transition={{ duration: 3, repeat: Infinity }}
        className="mb-6 relative"
      >
        <div className="w-28 h-28 bg-gray-200 rounded-full flex items-center justify-center">
          <Lock className="w-14 h-14 text-gray-400" />
        </div>
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute -top-2 -left-2 bg-secondary-500 rounded-full p-1.5"
        >
          <Star className="w-5 h-5 text-white fill-white" />
        </motion.div>
      </motion.div>

      <h2 className="text-2xl font-bold text-gray-700 mb-2">המשחק נעול</h2>
      {reason && (
        <p className="text-gray-600 text-lg mb-2 font-medium">{reason}</p>
      )}
      {!hasEnoughStars && (
        <p className="text-gray-500 text-lg mb-2">
          חסרים עוד <span className="font-bold text-secondary-500">{remaining}</span> כוכבים
        </p>
      )}
      {!reason && (
        <p className="text-gray-400 mb-8">
          אספו {starsRequired} כוכבים כדי לשחק ולזכות בפרסים!
        </p>
      )}
      {reason && <div className="mb-8" />}

      {/* Progress display */}
      <div className="flex gap-1.5 mb-8">
        {Array.from({ length: starsRequired }).map((_, i) => (
          <motion.div
            key={i}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: i * 0.05 }}
          >
            <Star
              className={`w-6 h-6 ${
                i < starCount
                  ? 'text-secondary-500 fill-secondary-500'
                  : 'text-gray-300'
              }`}
            />
          </motion.div>
        ))}
      </div>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => navigate('/student')}
        className="px-8 py-3 bg-primary-500 text-white font-bold rounded-2xl shadow-lg cursor-pointer"
      >
        חזרה ללוח הבקרה
      </motion.button>
    </motion.div>
  );
}
