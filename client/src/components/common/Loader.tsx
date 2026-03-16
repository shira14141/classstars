import { motion } from 'framer-motion';
import { Star } from 'lucide-react';

export default function Loader() {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gradient-to-br from-primary-500 to-primary-700 z-50">
      <motion.div
        animate={{ rotate: 360, scale: [1, 1.2, 1] }}
        transition={{ rotate: { duration: 2, repeat: Infinity, ease: 'linear' }, scale: { duration: 1, repeat: Infinity } }}
        className="flex flex-col items-center gap-4"
      >
        <Star className="w-16 h-16 text-secondary-500 fill-secondary-500 drop-shadow-lg" />
        <motion.p
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="text-white text-xl font-bold"
        >
          טוען...
        </motion.p>
      </motion.div>
    </div>
  );
}
