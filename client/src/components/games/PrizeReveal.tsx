import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { PartyPopper } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { useSound } from '../../context/SoundContext';

interface PrizeRevealProps {
  prizeName: string;
  prizeEmoji: string;
}

export default function PrizeReveal({ prizeName, prizeEmoji }: PrizeRevealProps) {
  const navigate = useNavigate();
  const { playSound } = useSound();

  useEffect(() => {
    playSound('prize');

    // Fire confetti from both sides
    const duration = 3000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.6 },
        colors: ['#6c5ce7', '#f9a825', '#e74c3c', '#00b894', '#fdcb6e'],
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.6 },
        colors: ['#6c5ce7', '#f9a825', '#e74c3c', '#00b894', '#fdcb6e'],
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 bg-gradient-to-br from-primary-600/95 to-primary-800/95 flex items-center justify-center z-50 p-4"
    >
      <motion.div
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15 }}
        className="bg-white rounded-3xl shadow-2xl p-10 text-center max-w-sm w-full"
      >
        <motion.div
          animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-8xl mb-4"
        >
          {prizeEmoji}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-center justify-center gap-2 text-secondary-500 mb-2">
            <PartyPopper className="w-6 h-6" />
            <span className="text-lg font-bold">מזל טוב!</span>
            <PartyPopper className="w-6 h-6" />
          </div>

          <h2 className="text-3xl font-black text-gray-800 mb-2">זכית!</h2>
          <p className="text-xl text-primary-600 font-bold mb-8">{prizeName}</p>
        </motion.div>

        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/student')}
          className="px-8 py-3 bg-gradient-to-l from-primary-500 to-primary-600 text-white font-bold rounded-2xl shadow-lg cursor-pointer"
        >
          חזרה ללוח הבקרה
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
