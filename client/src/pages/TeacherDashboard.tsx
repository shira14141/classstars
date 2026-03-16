import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Star, Users, Trophy, Settings, Plus, Send, Trash2, Edit3, Copy,
  Check, RefreshCw, ToggleLeft, ToggleRight, X, Clock,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useSound } from '../context/SoundContext';
import type { User, ClassInfo, Star as StarType, Prize } from '../types';
import toast from 'react-hot-toast';

type Tab = 'students' | 'history' | 'prizes' | 'settings';

// ─── Give Star Modal ────────────────────────────────────────
function GiveStarModal({
  student,
  onClose,
  onSuccess,
}: {
  student: User;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [amount, setAmount] = useState(1);
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const { playSound } = useSound();

  const handleSubmit = async () => {
    if (!reason.trim()) {
      toast.error('נא לכתוב סיבה');
      return;
    }
    setLoading(true);
    try {
      await api.post('/stars', {
        studentId: student._id,
        amount,
        reason: reason.trim(),
      });
      playSound('star');
      toast.success(`${amount} כוכבים ניתנו ל${student.name}!`);
      onSuccess();
      onClose();
    } catch {
      toast.error('שגיאה במתן כוכבים');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl shadow-2xl p-6 w-full max-w-md"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-800">
            נתינת כוכבים ל{student.name}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-3">כמה כוכבים?</label>
          <div className="flex gap-2 justify-center">
            {[1, 2, 3, 4, 5].map((n) => (
              <motion.button
                key={n}
                whileTap={{ scale: 0.9 }}
                onClick={() => setAmount(n)}
                className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg transition-all cursor-pointer ${
                  amount === n
                    ? 'bg-secondary-500 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {n}
              </motion.button>
            ))}
          </div>
          <div className="flex justify-center mt-2">
            {Array.from({ length: amount }).map((_, i) => (
              <motion.div
                key={i}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: i * 0.1 }}
              >
                <Star className="w-6 h-6 text-secondary-500 fill-secondary-500" />
              </motion.div>
            ))}
          </div>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-1">סיבה</label>
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-400 focus:border-transparent outline-none bg-gray-50"
            placeholder="למשל: עבודה מצוינת בשיעור"
          />
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleSubmit}
          disabled={loading}
          className="w-full py-3 bg-gradient-to-l from-secondary-500 to-yellow-500 text-white font-bold rounded-xl shadow-lg flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
        >
          {loading ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
            />
          ) : (
            <>
              <Send className="w-5 h-5" />
              שלח כוכבים
            </>
          )}
        </motion.button>
      </motion.div>
    </motion.div>
  );
}

// ─── Prize Manager Modal ────────────────────────────────────
function PrizeModal({
  prize,
  classId,
  onClose,
  onSuccess,
}: {
  prize?: Prize;
  classId: string;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [name, setName] = useState(prize?.name || '');
  const [emoji, setEmoji] = useState(prize?.emoji || '🎁');
  const [weight, setWeight] = useState(prize?.weight ?? 1);
  const [loading, setLoading] = useState(false);

  const EMOJIS = ['🎁', '🍭', '🎨', '📚', '🎮', '⚽', '🎵', '🌟', '🍕', '🧸', '🎪', '🎯'];

  const handleSubmit = async () => {
    if (!name.trim()) {
      toast.error('נא לכתוב שם פרס');
      return;
    }
    setLoading(true);
    try {
      if (prize) {
        await api.put(`/prizes/${prize._id}`, { name, emoji, weight });
        toast.success('הפרס עודכן!');
      } else {
        await api.post('/prizes', { classId, name, emoji, weight });
        toast.success('פרס נוסף!');
      }
      onSuccess();
      onClose();
    } catch {
      toast.error('שגיאה בשמירת הפרס');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl shadow-2xl p-6 w-full max-w-md"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-800">
            {prize ? 'עריכת פרס' : 'פרס חדש'}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">שם הפרס</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-400 focus:border-transparent outline-none bg-gray-50"
              placeholder="למשל: זמן חופשי"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">אימוג'י</label>
            <div className="flex flex-wrap gap-2">
              {EMOJIS.map((e) => (
                <motion.button
                  key={e}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setEmoji(e)}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl transition-all cursor-pointer ${
                    emoji === e
                      ? 'bg-primary-100 ring-2 ring-primary-500'
                      : 'bg-gray-100 hover:bg-gray-200'
                  }`}
                >
                  {e}
                </motion.button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              משקל (סיכוי יחסי לזכייה)
            </label>
            <input
              type="number"
              min={1}
              max={10}
              value={weight}
              onChange={(e) => setWeight(Number(e.target.value))}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-400 focus:border-transparent outline-none bg-gray-50"
            />
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleSubmit}
          disabled={loading}
          className="w-full mt-6 py-3 bg-gradient-to-l from-primary-500 to-primary-600 text-white font-bold rounded-xl shadow-lg flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
        >
          {loading ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
            />
          ) : (
            <>
              <Check className="w-5 h-5" />
              {prize ? 'עדכן' : 'הוסף'}
            </>
          )}
        </motion.button>
      </motion.div>
    </motion.div>
  );
}

// ─── Main Dashboard ─────────────────────────────────────────
export default function TeacherDashboard() {
  const { user, refreshUser } = useAuth();
  const [tab, setTab] = useState<Tab>('students');
  const [students, setStudents] = useState<User[]>([]);
  const [stars, setStars] = useState<StarType[]>([]);
  const [prizes, setPrizes] = useState<Prize[]>([]);
  const [classInfo, setClassInfo] = useState<ClassInfo | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<User | null>(null);
  const [showPrizeModal, setShowPrizeModal] = useState(false);
  const [editingPrize, setEditingPrize] = useState<Prize | undefined>(undefined);
  const [codeCopied, setCodeCopied] = useState(false);
  const [loadingReset, setLoadingReset] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const classRes = await api.get('/classes/mine');
      const classes = classRes.data.classes;
      if (!classes || classes.length === 0) return;
      const cls = classes[0];
      setClassInfo(cls);

      const [studentsRes, starsRes, prizesRes] = await Promise.all([
        api.get(`/classes/${cls._id}/students`),
        api.get(`/stars/class/${cls._id}`),
        api.get(`/prizes/${cls._id}`),
      ]);
      setStudents(studentsRes.data.students || []);
      setStars(starsRes.data.stars || []);
      setPrizes(prizesRes.data.prizes || []);
    } catch {
      toast.error('שגיאה בטעינת נתונים');
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const copyJoinCode = async () => {
    if (!classInfo) return;
    await navigator.clipboard.writeText(classInfo.joinCode);
    setCodeCopied(true);
    toast.success('הקוד הועתק!');
    setTimeout(() => setCodeCopied(false), 2000);
  };

  const togglePrizeGame = async () => {
    if (!classInfo) return;
    try {
      await api.patch(`/classes/${classInfo._id}/settings`, { prizeGameEnabled: !classInfo.prizeGameEnabled });
      setClassInfo({ ...classInfo, prizeGameEnabled: !classInfo.prizeGameEnabled });
      toast.success(classInfo.prizeGameEnabled ? 'משחקי הפרסים כובו' : 'משחקי הפרסים הופעלו');
    } catch {
      toast.error('שגיאה בעדכון הגדרות');
    }
  };

  const resetWeek = async () => {
    setLoadingReset(true);
    try {
      await api.patch(`/classes/${classInfo!._id}/reset-week`, { resetStars: true });
      toast.success('השבוע אופס בהצלחה!');
      fetchData();
      refreshUser();
    } catch {
      toast.error('שגיאה באיפוס שבוע');
    } finally {
      setLoadingReset(false);
    }
  };

  const deletePrize = async (id: string) => {
    try {
      await api.delete(`/prizes/${id}`);
      toast.success('הפרס נמחק');
      fetchData();
    } catch {
      toast.error('שגיאה במחיקת פרס');
    }
  };

  const tabs: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: 'students', label: 'תלמידים', icon: <Users className="w-4 h-4" /> },
    { key: 'history', label: 'היסטוריה', icon: <Clock className="w-4 h-4" /> },
    { key: 'prizes', label: 'פרסים', icon: <Trophy className="w-4 h-4" /> },
    { key: 'settings', label: 'הגדרות', icon: <Settings className="w-4 h-4" /> },
  ];

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString('he-IL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      {/* Header */}
      <div className="glass-white rounded-2xl p-6 shadow-lg">
        <h2 className="text-2xl font-bold text-gray-800 mb-1">
          שלום, {user?.name}! 👋
        </h2>
        <p className="text-gray-500">
          {classInfo ? `כיתה: ${classInfo.name}` : 'טוען...'} &bull; {students.length} תלמידים
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {tabs.map((t) => (
          <motion.button
            key={t.key}
            whileTap={{ scale: 0.95 }}
            onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm whitespace-nowrap transition-all cursor-pointer ${
              tab === t.key
                ? 'bg-primary-500 text-white shadow-lg'
                : 'bg-white text-gray-600 hover:bg-gray-100 shadow'
            }`}
          >
            {t.icon}
            {t.label}
          </motion.button>
        ))}
      </div>

      {/* Students Tab */}
      {tab === 'students' && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence>
            {students.map((s, i) => (
              <motion.div
                key={s._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="glass-white rounded-2xl p-5 shadow-lg hover:shadow-xl transition-shadow"
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-gray-800 text-lg">{s.name}</h3>
                  <div className="flex items-center gap-1 bg-secondary-500/10 text-secondary-500 px-3 py-1 rounded-full font-bold">
                    <Star className="w-4 h-4 fill-current" />
                    {s.starCount}
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
                  <motion.div
                    className="bg-gradient-to-l from-secondary-500 to-yellow-400 h-2 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min((s.starCount / 10) * 100, 100)}%` }}
                    transition={{ duration: 0.8, delay: i * 0.05 }}
                  />
                </div>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedStudent(s)}
                  className="w-full py-2 bg-gradient-to-l from-secondary-500 to-yellow-500 text-white font-bold rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Star className="w-4 h-4" />
                  תן כוכבים
                </motion.button>
              </motion.div>
            ))}
          </AnimatePresence>
          {students.length === 0 && (
            <div className="col-span-full text-center py-12 text-gray-400">
              <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>אין תלמידים עדיין. שתפו את קוד הכיתה!</p>
            </div>
          )}
        </div>
      )}

      {/* History Tab */}
      {tab === 'history' && (
        <div className="space-y-3">
          {stars.map((s, i) => {
            const studentName = typeof s.studentId === 'object' ? s.studentId.name : 'תלמיד';
            return (
              <motion.div
                key={s._id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
                className="glass-white rounded-xl p-4 shadow flex items-center gap-4"
              >
                <div className="flex items-center gap-1 text-secondary-500 font-bold min-w-[50px]">
                  <Star className="w-4 h-4 fill-current" />
                  +{s.amount}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-800">{studentName}</p>
                  <p className="text-sm text-gray-500">{s.reason}</p>
                </div>
                <span className="text-xs text-gray-400 whitespace-nowrap">{formatDate(s.createdAt)}</span>
              </motion.div>
            );
          })}
          {stars.length === 0 && (
            <div className="text-center py-12 text-gray-400">
              <Star className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>אין כוכבים עדיין. התחילו לתת כוכבים!</p>
            </div>
          )}
        </div>
      )}

      {/* Prizes Tab */}
      {tab === 'prizes' && (
        <div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              setEditingPrize(undefined);
              setShowPrizeModal(true);
            }}
            className="mb-4 px-5 py-2.5 bg-gradient-to-l from-primary-500 to-primary-600 text-white font-bold rounded-xl shadow flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-5 h-5" />
            הוסף פרס
          </motion.button>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {prizes.map((p, i) => (
              <motion.div
                key={p._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="glass-white rounded-2xl p-5 shadow-lg"
              >
                <div className="text-4xl mb-2">{p.emoji}</div>
                <h3 className="font-bold text-gray-800 text-lg mb-1">{p.name}</h3>
                <p className="text-sm text-gray-500 mb-3">משקל: {p.weight}</p>
                <div className="flex gap-2">
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => {
                      setEditingPrize(p);
                      setShowPrizeModal(true);
                    }}
                    className="flex-1 py-2 bg-primary-100 text-primary-600 rounded-xl text-sm font-medium flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                    ערוך
                  </motion.button>
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => deletePrize(p._id)}
                    className="flex-1 py-2 bg-red-50 text-red-500 rounded-xl text-sm font-medium flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    מחק
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </div>
          {prizes.length === 0 && (
            <div className="text-center py-12 text-gray-400">
              <Trophy className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>אין פרסים. הוסיפו פרסים כדי שהתלמידים יוכלו לזכות!</p>
            </div>
          )}
        </div>
      )}

      {/* Settings Tab */}
      {tab === 'settings' && classInfo && (
        <div className="space-y-4 max-w-lg">
          {/* Join Code */}
          <div className="glass-white rounded-2xl p-5 shadow-lg">
            <h3 className="font-bold text-gray-800 mb-3">קוד הצטרפות לכיתה</h3>
            <div className="flex items-center gap-3">
              <div className="flex-1 bg-gray-100 rounded-xl px-4 py-3 font-mono text-xl text-center tracking-widest text-primary-600 font-bold" dir="ltr">
                {classInfo.joinCode}
              </div>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={copyJoinCode}
                className="p-3 bg-primary-100 text-primary-600 rounded-xl hover:bg-primary-200 transition-colors cursor-pointer"
              >
                {codeCopied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
              </motion.button>
            </div>
          </div>

          {/* Prize Games Toggle */}
          <div className="glass-white rounded-2xl p-5 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-gray-800">משחקי פרסים</h3>
                <p className="text-sm text-gray-500">
                  {classInfo.prizeGameEnabled ? 'מופעל - תלמידים יכולים לשחק' : 'כבוי'}
                </p>
              </div>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={togglePrizeGame}
                className="cursor-pointer"
              >
                {classInfo.prizeGameEnabled ? (
                  <ToggleRight className="w-10 h-10 text-success-500" />
                ) : (
                  <ToggleLeft className="w-10 h-10 text-gray-400" />
                )}
              </motion.button>
            </div>
          </div>

          {/* Reset Week */}
          <div className="glass-white rounded-2xl p-5 shadow-lg">
            <h3 className="font-bold text-gray-800 mb-2">איפוס שבוע</h3>
            <p className="text-sm text-gray-500 mb-3">
              איפוס כל הכוכבים והתחלת שבוע חדש
            </p>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={resetWeek}
              disabled={loadingReset}
              className="px-5 py-2.5 bg-accent-500 text-white font-bold rounded-xl shadow flex items-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              {loadingReset ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                />
              ) : (
                <RefreshCw className="w-5 h-5" />
              )}
              אפס שבוע
            </motion.button>
          </div>
        </div>
      )}

      {/* Modals */}
      <AnimatePresence>
        {selectedStudent && (
          <GiveStarModal
            student={selectedStudent}
            onClose={() => setSelectedStudent(null)}
            onSuccess={() => {
              fetchData();
              refreshUser();
            }}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {showPrizeModal && classInfo && (
          <PrizeModal
            prize={editingPrize}
            classId={classInfo._id}
            onClose={() => setShowPrizeModal(false)}
            onSuccess={fetchData}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
