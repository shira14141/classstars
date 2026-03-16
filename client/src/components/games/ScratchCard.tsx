import { useRef, useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import api from '../../api/axios';
import { useSound } from '../../context/SoundContext';
import PrizeReveal from './PrizeReveal';

export default function ScratchCard() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [prize, setPrize] = useState<{ name: string; emoji: string } | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [scratching, setScratching] = useState(false);
  const { playSound } = useSound();
  const isDrawingRef = useRef(false);
  const scratchedRef = useRef(0);

  // Fetch prize on mount
  useEffect(() => {
    const fetchPrize = async () => {
      try {
        const { data } = await api.post('/games/play', { gameType: 'scratch' });
        setPrize(data.prizeWon || data.prize);
      } catch {
        setPrize({ name: 'פרס מפתיע', emoji: '🎁' });
      } finally {
        setLoading(false);
      }
    };
    fetchPrize();
  }, []);

  // Initialize canvas overlay
  useEffect(() => {
    if (loading || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d')!;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * 2;
    canvas.height = rect.height * 2;
    ctx.scale(2, 2);

    // Gray scratch overlay with sparkle pattern
    ctx.fillStyle = '#c0c0c0';
    ctx.fillRect(0, 0, rect.width, rect.height);

    // Add shimmer circles
    for (let i = 0; i < 30; i++) {
      const x = Math.random() * rect.width;
      const y = Math.random() * rect.height;
      const r = 2 + Math.random() * 4;
      ctx.fillStyle = `rgba(255,255,255,${0.1 + Math.random() * 0.15})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // "Scratch here" text
    ctx.fillStyle = '#999';
    ctx.font = 'bold 20px Heebo';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('גרדו כאן!', rect.width / 2, rect.height / 2);
  }, [loading]);

  const scratch = useCallback(
    (x: number, y: number) => {
      const canvas = canvasRef.current;
      if (!canvas || revealed) return;
      const ctx = canvas.getContext('2d')!;
      const rect = canvas.getBoundingClientRect();
      const cx = x - rect.left;
      const cy = y - rect.top;

      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(cx, cy, 22, 0, Math.PI * 2);
      ctx.fill();

      // Calculate scratch percentage
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      let cleared = 0;
      for (let i = 3; i < imageData.data.length; i += 4) {
        if (imageData.data[i] === 0) cleared++;
      }
      const pct = cleared / (imageData.data.length / 4);
      scratchedRef.current = pct;

      if (pct > 0.5 && !revealed) {
        setRevealed(true);
      }
    },
    [revealed],
  );

  const handlePointerDown = (e: React.PointerEvent) => {
    isDrawingRef.current = true;
    if (!scratching) {
      setScratching(true);
      playSound('scratch');
    }
    scratch(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDrawingRef.current) return;
    scratch(e.clientX, e.clientY);
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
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

  if (revealed && prize) {
    return <PrizeReveal prizeName={prize.name} prizeEmoji={prize.emoji} />;
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center"
    >
      <h2 className="text-2xl font-bold text-gray-800 mb-2 flex items-center gap-2">
        <Sparkles className="w-6 h-6 text-secondary-500" />
        כרטיס גירוד
      </h2>
      <p className="text-gray-500 mb-6">גרדו את הכרטיס כדי לגלות את הפרס!</p>

      <div className="relative w-72 h-48 rounded-2xl overflow-hidden shadow-2xl select-none">
        {/* Prize underneath */}
        <div className="absolute inset-0 bg-gradient-to-br from-secondary-500 to-yellow-400 flex flex-col items-center justify-center">
          <span className="text-5xl mb-2">{prize?.emoji}</span>
          <span className="text-white font-bold text-lg">{prize?.name}</span>
        </div>

        {/* Scratch overlay */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full cursor-crosshair touch-none"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        />
      </div>

      <p className="text-sm text-gray-400 mt-4">
        {scratching ? 'ממשיכים לגרד...' : 'השתמשו בעכבר או באצבע'}
      </p>
    </motion.div>
  );
}
