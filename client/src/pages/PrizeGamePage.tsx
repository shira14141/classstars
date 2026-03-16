import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Ticket, CircleDot, CupSoda, Sparkles } from 'lucide-react';
import api from '../api/axios';
import type { Eligibility } from '../types';
import Loader from '../components/common/Loader';
import GameLocked from '../components/games/GameLocked';
import ScratchCard from '../components/games/ScratchCard';
import SpinWheel from '../components/games/SpinWheel';
import CupFlip from '../components/games/CupFlip';

type GameType = 'scratch' | 'wheel' | 'cups';

const GAMES: { type: GameType; label: string; icon: React.ReactNode; color: string }[] = [
  { type: 'scratch', label: 'כרטיס גירוד', icon: <Ticket className="w-8 h-8" />, color: 'from-secondary-500 to-yellow-500' },
  { type: 'wheel', label: 'גלגל המזל', icon: <CircleDot className="w-8 h-8" />, color: 'from-accent-500 to-red-400' },
  { type: 'cups', label: 'משחק הכוסות', icon: <CupSoda className="w-8 h-8" />, color: 'from-success-500 to-green-400' },
];

export default function PrizeGamePage() {
  const [eligibility, setEligibility] = useState<Eligibility | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedGame, setSelectedGame] = useState<GameType | null>(null);

  useEffect(() => {
    api.get('/games/eligibility')
      .then((res) => {
        setEligibility(res.data);
      })
      .catch(() => {
        setEligibility({ eligible: false, reason: 'שגיאה בבדיקת זכאות', starCount: 0, starsRequired: 10 });
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  if (!eligibility?.eligible) {
    return (
      <GameLocked
        starCount={eligibility?.starCount ?? 0}
        starsRequired={eligibility?.starsRequired ?? 10}
        reason={eligibility?.reason}
      />
    );
  }

  // If game is selected, show the game component
  if (selectedGame === 'scratch') return <ScratchCard />;
  if (selectedGame === 'wheel') return <SpinWheel />;
  if (selectedGame === 'cups') return <CupFlip />;

  // Game selector
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center py-8"
    >
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 2.5, repeat: Infinity }}
        className="mb-4"
      >
        <Sparkles className="w-10 h-10 text-secondary-500" />
      </motion.div>

      <h1 className="text-3xl font-black text-gray-800 mb-2">בחרו משחק!</h1>
      <p className="text-gray-500 mb-10">כל משחק מסתיר פרס מיוחד</p>

      <div className="grid gap-6 w-full max-w-md">
        {GAMES.map((game, i) => (
          <motion.button
            key={game.type}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.15 }}
            whileHover={{ scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setSelectedGame(game.type)}
            className={`bg-gradient-to-l ${game.color} text-white p-6 rounded-2xl shadow-xl hover:shadow-2xl transition-shadow flex items-center gap-5 cursor-pointer`}
          >
            <div className="bg-white/20 rounded-xl p-3">{game.icon}</div>
            <span className="text-xl font-bold">{game.label}</span>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}
