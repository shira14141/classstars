import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../../api/axios';
import { useSound } from '../../context/SoundContext';
import type { Prize } from '../../types';
import PrizeReveal from './PrizeReveal';

const COLORS = [
  '#6c5ce7', '#f9a825', '#e74c3c', '#00b894',
  '#fdcb6e', '#a5a5fc', '#ff7675', '#55efc4',
];

export default function SpinWheel() {
  const [prizes, setPrizes] = useState<Prize[]>([]);
  const [wonPrize, setWonPrize] = useState<{ name: string; emoji: string } | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [loading, setLoading] = useState(true);
  const { playSound } = useSound();

  useEffect(() => {
    api.get('/prizes').then((res) => {
      const p = res.data.prizes || res.data;
      setPrizes(p.filter((pr: Prize) => pr.isActive));
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const spin = async () => {
    if (spinning || prizes.length === 0) return;
    setSpinning(true);
    playSound('wheel');

    try {
      const { data } = await api.post('/games/play', { gameType: 'wheel' });
      const prize = data.prizeWon || data.prize;
      setWonPrize(prize);

      // Find prize index
      const prizeIdx = prizes.findIndex((p) => p.name === prize.name);
      const idx = prizeIdx >= 0 ? prizeIdx : 0;

      // Calculate landing angle
      const segmentAngle = 360 / prizes.length;
      const targetAngle = 360 - (idx * segmentAngle + segmentAngle / 2);
      const fullSpins = 5 * 360;
      const finalRotation = rotation + fullSpins + targetAngle - (rotation % 360);

      setRotation(finalRotation);

      // Reveal after animation
      setTimeout(() => {
        setRevealed(true);
      }, 4500);
    } catch {
      setWonPrize({ name: 'פרס מפתיע', emoji: '🎁' });
      setRotation(rotation + 5 * 360);
      setTimeout(() => setRevealed(true), 4500);
    }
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

  if (revealed && wonPrize) {
    return <PrizeReveal prizeName={wonPrize.name} prizeEmoji={wonPrize.emoji} />;
  }

  const segments = prizes.length || 4;
  const segAngle = 360 / segments;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center"
    >
      <h2 className="text-2xl font-bold text-gray-800 mb-6">גלגל המזל</h2>

      <div className="relative w-72 h-72 mb-8">
        {/* Pointer */}
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10">
          <div className="w-0 h-0 border-l-[12px] border-r-[12px] border-t-[20px] border-l-transparent border-r-transparent border-t-accent-500 drop-shadow-lg" />
        </div>

        {/* Wheel */}
        <motion.div
          animate={{ rotate: rotation }}
          transition={{ duration: 4, ease: [0.25, 0.1, 0.01, 1] }}
          className="w-full h-full rounded-full overflow-hidden shadow-2xl border-4 border-white"
        >
          <svg viewBox="0 0 200 200" className="w-full h-full">
            {(prizes.length > 0 ? prizes : [{ name: '?', emoji: '🎁', _id: '1' }]).map(
              (p, i) => {
                const startAngle = (i * segAngle * Math.PI) / 180;
                const endAngle = ((i + 1) * segAngle * Math.PI) / 180;
                const midAngle = (startAngle + endAngle) / 2;
                const x1 = 100 + 100 * Math.cos(startAngle);
                const y1 = 100 + 100 * Math.sin(startAngle);
                const x2 = 100 + 100 * Math.cos(endAngle);
                const y2 = 100 + 100 * Math.sin(endAngle);
                const largeArc = segAngle > 180 ? 1 : 0;
                const textX = 100 + 60 * Math.cos(midAngle);
                const textY = 100 + 60 * Math.sin(midAngle);
                const textRotation = (midAngle * 180) / Math.PI;

                return (
                  <g key={p._id}>
                    <path
                      d={`M100,100 L${x1},${y1} A100,100 0 ${largeArc},1 ${x2},${y2} Z`}
                      fill={COLORS[i % COLORS.length]}
                    />
                    <text
                      x={textX}
                      y={textY}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      transform={`rotate(${textRotation}, ${textX}, ${textY})`}
                      className="text-[10px] fill-white font-bold"
                      style={{ fontFamily: 'Heebo' }}
                    >
                      {p.emoji}
                    </text>
                  </g>
                );
              },
            )}
          </svg>
        </motion.div>

        {/* Center button */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-14 h-14 bg-white rounded-full shadow-xl flex items-center justify-center">
            <span className="text-2xl">🌟</span>
          </div>
        </div>
      </div>

      <motion.button
        whileHover={!spinning ? { scale: 1.05 } : {}}
        whileTap={!spinning ? { scale: 0.95 } : {}}
        onClick={spin}
        disabled={spinning}
        className={`px-10 py-4 font-bold text-lg rounded-2xl shadow-xl flex items-center gap-2 cursor-pointer ${
          spinning
            ? 'bg-gray-300 text-gray-500'
            : 'bg-gradient-to-l from-accent-500 to-red-400 text-white hover:shadow-2xl'
        }`}
      >
        {spinning ? 'הגלגל מסתובב...' : 'סובבו את הגלגל!'}
      </motion.button>
    </motion.div>
  );
}
