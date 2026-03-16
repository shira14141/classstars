import { motion } from 'framer-motion';
import { Star, LogIn, UserPlus, Sparkles } from 'lucide-react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/common/Loader';

function FloatingStar({ delay, x, size }: { delay: number; x: number; size: number }) {
  return (
    <motion.div
      className="absolute text-secondary-500/30 pointer-events-none"
      style={{ left: `${x}%` }}
      initial={{ y: '110vh', opacity: 0, rotate: 0 }}
      animate={{
        y: '-10vh',
        opacity: [0, 0.8, 0.8, 0],
        rotate: 360,
      }}
      transition={{
        duration: 8 + Math.random() * 4,
        delay,
        repeat: Infinity,
        ease: 'linear',
      }}
    >
      <Star className="fill-current" style={{ width: size, height: size }} />
    </motion.div>
  );
}

export default function Landing() {
  const { user, loading } = useAuth();

  if (loading) return <Loader />;
  if (user) {
    return <Navigate to={user.role === 'teacher' ? '/teacher' : '/student'} replace />;
  }

  const stars = Array.from({ length: 15 }, (_, i) => ({
    id: i,
    delay: i * 0.7,
    x: Math.random() * 100,
    size: 16 + Math.random() * 24,
  }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-600 via-primary-500 to-primary-800 flex items-center justify-center relative overflow-hidden">
      {/* Floating stars background */}
      {stars.map((s) => (
        <FloatingStar key={s.id} delay={s.delay} x={s.x} size={s.size} />
      ))}

      {/* Decorative circles */}
      <div className="absolute top-10 left-10 w-64 h-64 bg-secondary-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-primary-300/10 rounded-full blur-3xl" />

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7 }}
        className="text-center z-10 px-6"
      >
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 3, repeat: Infinity }}
          className="flex justify-center mb-6"
        >
          <div className="relative">
            <Star className="w-24 h-24 text-secondary-500 fill-secondary-500 drop-shadow-2xl" />
            <motion.div
              animate={{ scale: [1, 1.3, 1], opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute -top-1 -left-1"
            >
              <Sparkles className="w-8 h-8 text-yellow-300" />
            </motion.div>
          </div>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-5xl md:text-6xl font-black text-white mb-4 drop-shadow-lg"
        >
          כוכבי הכיתה
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-xl text-white/80 mb-10 max-w-lg mx-auto leading-relaxed"
        >
          אספו כוכבים, שחקו משחקים וזכו בפרסים!
          <br />
          הדרך הכי כיפית ללמוד ולהצליח
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="flex flex-col sm:flex-row gap-4 justify-center"
        >
          <Link to="/login">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="w-full sm:w-auto px-8 py-4 bg-white text-primary-600 font-bold rounded-2xl shadow-xl hover:shadow-2xl transition-all flex items-center justify-center gap-2 text-lg cursor-pointer"
            >
              <LogIn className="w-5 h-5" />
              התחברות
            </motion.button>
          </Link>
          <Link to="/register">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="w-full sm:w-auto px-8 py-4 bg-secondary-500 text-white font-bold rounded-2xl shadow-xl hover:shadow-2xl transition-all flex items-center justify-center gap-2 text-lg cursor-pointer"
            >
              <UserPlus className="w-5 h-5" />
              הרשמה
            </motion.button>
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
}
