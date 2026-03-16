import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Star, Gamepad2, Clock, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import type { Star as StarType } from '../types';

export default function StudentDashboard() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [stars, setStars] = useState<StarType[]>([]);

  const starCount = user?.starCount ?? 0;
  const progress = Math.min((starCount / 10) * 100, 100);
  const canPlay = starCount >= 10;

  useEffect(() => {
    refreshUser();
    if (user?._id) {
      api.get(`/stars/student/${user._id}`).then((res) => {
        setStars(res.data.stars || []);
      }).catch(() => {});
    }
  }, [user?._id]);

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString('he-IL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      {/* Star Counter Hero */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="glass-white rounded-3xl p-8 shadow-2xl text-center relative overflow-hidden"
      >
        {/* Decorative background */}
        <div className="absolute inset-0 bg-gradient-to-br from-secondary-500/5 to-primary-500/5 pointer-events-none" />

        <h2 className="text-xl font-bold text-gray-600 mb-2">הכוכבים שלי</h2>

        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 2.5, repeat: Infinity }}
          className="relative inline-block my-4"
        >
          <Star className="w-28 h-28 text-secondary-500 fill-secondary-500 drop-shadow-xl" />
          <motion.div
            animate={{ scale: [1, 1.3, 1], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="absolute -top-2 -right-2"
          >
            <Sparkles className="w-8 h-8 text-yellow-400" />
          </motion.div>
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.span
              key={starCount}
              initial={{ scale: 1.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-3xl font-black text-white drop-shadow-md"
            >
              {starCount}
            </motion.span>
          </div>
        </motion.div>

        {/* Progress Bar */}
        <div className="max-w-xs mx-auto mb-2">
          <div className="flex justify-between text-sm text-gray-500 mb-1">
            <span>{starCount} / 10 כוכבים</span>
            <span>{canPlay ? 'אפשר לשחק!' : `עוד ${10 - starCount}`}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
            <motion.div
              className="bg-gradient-to-l from-secondary-500 via-yellow-400 to-secondary-500 h-4 rounded-full relative"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
            >
              {progress > 20 && (
                <motion.div
                  animate={{ x: ['-100%', '200%'] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute inset-y-0 w-8 bg-white/30 rounded-full"
                />
              )}
            </motion.div>
          </div>
        </div>

        {/* Milestone stars */}
        <div className="flex justify-between max-w-xs mx-auto mt-2">
          {Array.from({ length: 10 }).map((_, i) => (
            <motion.div
              key={i}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: i * 0.05 }}
            >
              <Star
                className={`w-5 h-5 transition-all ${
                  i < starCount
                    ? 'text-secondary-500 fill-secondary-500'
                    : 'text-gray-300'
                }`}
              />
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Play Game Button */}
      <motion.button
        whileHover={canPlay ? { scale: 1.03 } : {}}
        whileTap={canPlay ? { scale: 0.97 } : {}}
        onClick={() => canPlay && navigate('/student/games')}
        disabled={!canPlay}
        className={`w-full py-5 rounded-2xl font-bold text-xl shadow-xl flex items-center justify-center gap-3 transition-all cursor-pointer ${
          canPlay
            ? 'bg-gradient-to-l from-success-500 to-green-400 text-white hover:shadow-2xl animate-pulse'
            : 'bg-gray-200 text-gray-400 cursor-not-allowed'
        }`}
      >
        <Gamepad2 className="w-7 h-7" />
        {canPlay ? 'שחק ותזכה בפרס!' : `עוד ${10 - starCount} כוכבים למשחק`}
      </motion.button>

      {/* Star History */}
      <div>
        <h3 className="text-lg font-bold text-gray-700 mb-3 flex items-center gap-2">
          <Clock className="w-5 h-5" />
          היסטוריית כוכבים
        </h3>
        <div className="space-y-2">
          {stars.map((s, i) => {
            const teacherName = typeof s.teacherId === 'object' ? s.teacherId.name : 'מורה';
            return (
              <motion.div
                key={s._id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="glass-white rounded-xl p-4 shadow flex items-center gap-4"
              >
                <div className="flex items-center gap-1 bg-secondary-500/10 text-secondary-500 px-3 py-1 rounded-full font-bold text-sm">
                  <Star className="w-4 h-4 fill-current" />
                  +{s.amount}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{s.reason}</p>
                  <p className="text-xs text-gray-400">מאת {teacherName}</p>
                </div>
                <span className="text-xs text-gray-400 whitespace-nowrap">{formatDate(s.createdAt)}</span>
              </motion.div>
            );
          })}
          {stars.length === 0 && (
            <div className="text-center py-8 text-gray-400">
              <Star className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p>עדיין אין כוכבים. המשיכו להשתדל!</p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
