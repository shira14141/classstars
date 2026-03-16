import { motion } from 'framer-motion';
import { Star, Home } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-600 via-primary-500 to-primary-800 flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center"
      >
        <motion.div
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{ duration: 3, repeat: Infinity }}
          className="flex justify-center mb-6"
        >
          <Star className="w-20 h-20 text-secondary-500/50 fill-secondary-500/50" />
        </motion.div>
        <h1 className="text-8xl font-black text-white/90 mb-4">404</h1>
        <p className="text-xl text-white/70 mb-8">
          אופס! הדף שחיפשת לא נמצא
        </p>
        <Link to="/">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-8 py-3 bg-white text-primary-600 font-bold rounded-2xl shadow-xl hover:shadow-2xl transition-all flex items-center gap-2 mx-auto cursor-pointer"
          >
            <Home className="w-5 h-5" />
            חזרה לדף הבית
          </motion.button>
        </Link>
      </motion.div>
    </div>
  );
}
