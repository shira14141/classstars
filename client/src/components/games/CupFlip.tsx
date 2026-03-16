import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../api/axios';
import { useSound } from '../../context/SoundContext';
import PrizeReveal from './PrizeReveal';

export default function CupFlip() {
  const [prize, setPrize] = useState<{ name: string; emoji: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedCup, setSelectedCup] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [showPrize, setShowPrize] = useState(false);
  const [prizeCup, setPrizeCup] = useState(0);
  const { playSound } = useSound();

  useEffect(() => {
    const fetchPrize = async () => {
      try {
        const { data } = await api.post('/games/play', { gameType: 'cups' });
        setPrize(data.prizeWon || data.prize);
      } catch {
        setPrize({ name: 'פרס מפתיע', emoji: '🎁' });
      } finally {
        setLoading(false);
        setPrizeCup(Math.floor(Math.random() * 3));
      }
    };
    fetchPrize();
  }, []);

  const selectCup = (idx: number) => {
    if (selectedCup !== null || loading) return;
    playSound('cup');
    setSelectedCup(idx);

    // Animate reveal
    setTimeout(() => {
      setRevealed(true);
    }, 600);

    setTimeout(() => {
      setShowPrize(true);
    }, 2000);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (showPrize && prize) {
    return <PrizeReveal prizeName={prize.name} prizeEmoji={prize.emoji} />;
  }

  const cups = [0, 1, 2];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center"
    >
      <h2 className="text-2xl font-bold text-gray-800 mb-2">משחק הכוסות</h2>
      <p className="text-gray-500 mb-10">
        {selectedCup === null ? 'בחרו כוס אחת!' : 'מגלים...'}
      </p>

      <div className="flex gap-6 justify-center mb-10">
        {cups.map((idx) => {
          const isSelected = selectedCup === idx;
          const hasPrize = idx === prizeCup;
          const isLifted = revealed && isSelected;

          return (
            <motion.div
              key={idx}
              className="flex flex-col items-center cursor-pointer"
              onClick={() => selectCup(idx)}
              whileHover={selectedCup === null ? { y: -10 } : {}}
              whileTap={selectedCup === null ? { scale: 0.95 } : {}}
            >
              {/* Cup container */}
              <div className="relative w-24 h-28">
                {/* Prize underneath */}
                <AnimatePresence>
                  {isLifted && hasPrize && prize && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.3, type: 'spring' }}
                      className="absolute bottom-0 left-1/2 -translate-x-1/2 text-4xl"
                    >
                      {prize.emoji}
                    </motion.div>
                  )}
                  {isLifted && !hasPrize && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.3 }}
                      className="absolute bottom-0 left-1/2 -translate-x-1/2 text-gray-300 text-sm"
                    >
                      ריק
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Cup */}
                <motion.div
                  animate={
                    isLifted
                      ? { y: -50, rotateX: 15, opacity: 0.7 }
                      : { y: 0, rotateX: 0, opacity: 1 }
                  }
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                  className={`absolute inset-0 flex items-center justify-center text-6xl select-none transition-all ${
                    selectedCup !== null && !isSelected ? 'opacity-50' : ''
                  }`}
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  <div
                    className={`w-24 h-28 rounded-b-3xl rounded-t-lg flex items-end justify-center pb-2 shadow-xl ${
                      isSelected
                        ? 'bg-gradient-to-b from-secondary-500 to-yellow-600'
                        : 'bg-gradient-to-b from-primary-400 to-primary-600'
                    }`}
                  >
                    <span className="text-white/80 text-4xl">🥤</span>
                  </div>
                </motion.div>
              </div>

              {/* Cup number */}
              <motion.div
                animate={isSelected ? { scale: 1.2, color: '#f9a825' } : {}}
                className="mt-3 font-bold text-gray-600"
              >
                {idx + 1}
              </motion.div>
            </motion.div>
          );
        })}
      </div>

      {revealed && (
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-lg font-bold text-secondary-500"
        >
          {selectedCup === prizeCup ? 'מצאתם! 🎉' : `הפרס היה בכוס ${prizeCup + 1}, אבל מגיע לכם בכל מקרה!`}
        </motion.p>
      )}
    </motion.div>
  );
}
