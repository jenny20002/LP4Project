import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { auth } from '../firebase';
import { isSameDay, isSameWeek } from 'date-fns';
import { CalendarPlus, PenLine, Trash2, Share2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import AchievementUnlockedModal from './AchievementUnlockedModal';
import ShareModal from './ShareModal';

// NUEVO:
import QuantitativeProgressBar from './QuantitativeProgressBar';
import QuantitativeCheckinInput from './QuantitativeCheckinInput';

export default function HabitList({ habits, onEditHabit, onDeleteHabit }) {
  const [checkins, setCheckins] = useState({});
  const [habitToDelete, setHabitToDelete] = useState(null);
  const [achievementsByHabit, setAchievementsByHabit] = useState({});
  const [showUnlockedModal, setShowUnlockedModal] = useState(false);
  const [lastUnlocked, setLastUnlocked] = useState(null);
  const { t } = useTranslation();
  const [showShareModal, setShowShareModal] = useState(false);
  const [habitToShare, setHabitToShare] = useState(null);

  // NUEVO para cuantitativos:
  const [objectiveStats, setObjectiveStats] = useState([]);
  const [numericLoading, setNumericLoading] = useState({});

  // Toast bonito solo para exportar
  const [exportToast, setExportToast] = useState(null);
  const showExportToast = (message) => {
    const id = Date.now();
    setExportToast({ id, message });
    setTimeout(() => setExportToast(null), 4000);
  };

  useEffect(() => {
    fetchCheckins();
    fetchAchievements();
    fetchObjectiveStats();
    // eslint-disable-next-line
  }, [habits]);

  const fetchCheckins = async () => {
    const user = auth.currentUser;
    if (!user) return;
    const token = await user.getIdToken();
    const res = await axios.get('http://localhost:5000/checkins', {
      headers: { Authorization: `Bearer ${token}` },
    });

    const grouped = {};
    res.data.checkins.forEach((c) => {
      if (!grouped[c.habitId]) grouped[c.habitId] = [];
      grouped[c.habitId].push(new Date(c.date));
    });

    setCheckins(grouped);
  };

  // NUEVO: fetch progreso cuantitativo HU-19
  const fetchObjectiveStats = async () => {
    const user = auth.currentUser;
    if (!user) return;
    const token = await user.getIdToken();
    const res = await axios.get('http://localhost:5000/api/stats/objectives', {
      headers: { Authorization: `Bearer ${token}` },
    });
    setObjectiveStats(res.data || []);
  };

  const fetchAchievements = async () => {
    const user = auth.currentUser;
    if (!user) return;
    const token = await user.getIdToken();
    const res = await axios.get('http://localhost:5000/achievements', {
      headers: { Authorization: `Bearer ${token}` },
    });
    const byHabit = {};
    res.data.forEach(a => {
      if (a.habitId) byHabit[a.habitId] = a;
    });
    setAchievementsByHabit(byHabit);
  };

  const handleCheckin = async (habit) => {
    const user = auth.currentUser;
    const token = await user.getIdToken();

    try {
      await axios.post(
        `http://localhost:5000/habits/${habit._id}/checkins`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      await fetchCheckins();
      await fetchObjectiveStats();

      const res = await axios.get('http://localhost:5000/achievements', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const byHabit = {};
      res.data.forEach(a => { if (a.habitId) byHabit[a.habitId] = a; });

      const now = Date.now();
      const last = res.data.find(
        a => a.habitId === habit._id && a.date && new Date(a.date).getTime() > now - 60000
      );
      if (last) {
        setLastUnlocked(last);
        setShowUnlockedModal(true);
      }
      setAchievementsByHabit(byHabit);

    } catch (err) {
      alert(t('alreadyCheckedIn', '⚠️ Ya hiciste check-in para este período.'));
    }
  };

  // NUEVO: registrar checkin cuantitativo
  const handleNumericCheckin = async (habit, value) => {
    setNumericLoading((prev) => ({ ...prev, [habit._id]: true }));
    const user = auth.currentUser;
    const token = await user.getIdToken();
    try {
      await axios.post(
        `http://localhost:5000/api/habits/${habit._id}/checkins/number`,
        { value },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      await fetchObjectiveStats();
      await fetchCheckins();
      setNumericLoading((prev) => ({ ...prev, [habit._id]: false }));
    } catch (err) {
      setNumericLoading((prev) => ({ ...prev, [habit._id]: false }));
      alert('Error al registrar progreso numérico.');
    }
  };

  const handleExportToGoogle = async (habit) => {
    const user = auth.currentUser;
    if (!user) return showExportToast(t('notAuthenticated'));

    try {
      const token = await user.getIdToken();
      await axios.post(
        `http://localhost:5000/integrations/google/habits/${habit._id}/sync-calendar`, 
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      showExportToast(t('habitExported', { title: habit.title }));
    } catch (err) {
      console.error(err);
      showExportToast(t('exportError'));
    }
  };

  const translateFrequency = (freq) => {
    if (freq === 'Diario') return t('daily');
    if (freq === 'Semanal') return t('weekly');
    return freq;
  };

  const today = new Date();

  //Listar habitos 
  const sortedHabits = [...habits].sort((a, b) => {
  const isQuantA = a.goal && a.goal > 0;
  const isQuantB = b.goal && b.goal > 0;
  if (isQuantA === isQuantB) return 0;
  return isQuantA ? -1 : 1;
});


  function MedallaSemanaPerfecta() {
  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.7, x: 8 }}
      animate={{ opacity: 1, scale: 1, x: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
      className="ml-1"
      title="Semana Perfecta"
    >
      <svg
        className="w-6 h-6 inline drop-shadow-md"
        viewBox="0 0 64 64"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Cinta superior */}
        <path d="M20 0 L28 0 L28 18 L20 14 Z" fill="#3B82F6" />
        <path d="M36 0 L44 0 L44 14 L36 18 Z" fill="#10B981" />

        {/* Medalla redonda */}
        <circle cx="32" cy="40" r="20" fill="#FFD700" stroke="#B8860B" strokeWidth="3" />

        {/* Borde decorativo */}
        <circle cx="32" cy="40" r="16" fill="none" stroke="#fff8dc" strokeWidth="2" />

        {/* Estrella central */}
        <path
          d="M32 28 L34 35 H41 L35.5 39 L37.5 46 L32 42 L26.5 46 L28.5 39 L23 35 H30 Z"
          fill="#fff"
        />
      </svg>
    </motion.span>
  );
}



  return (
    <div className="overflow-x-auto">
      {/* Toast bonito solo para exportar hábito */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end space-y-2 pointer-events-none">
        <AnimatePresence>
          {exportToast && (
            <motion.div
              key={exportToast.id}
              initial={{ x: 100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 100, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className="mb-3 p-4 rounded-lg shadow-xl text-sm font-medium w-72 bg-white dark:bg-gray-800 text-gray-800 dark:text-white pointer-events-auto"
            >
              {exportToast.message}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {/* FIN TOAST */}

      <table className="w-full border-collapse text-gray-900 dark:text-white">
        <thead className="bg-gray-100 dark:bg-gray-800">
          <tr>
            <th className="px-4 py-2 text-left">{t('habit')}</th>
            <th className="px-4 py-2 text-left">{t('frequency')}</th>
            <th className="px-4 py-2 text-left">{t('category')}</th>
            <th className="px-4 py-2 text-left">{t('actions')}</th>
            <th className="px-4 py-2 text-left">{t('checkin')}</th>
          </tr>
        </thead>
        <tbody>
          {sortedHabits.map((habit) => {
            // Buscar progreso de objetivo cuantitativo
            const objStat = objectiveStats.find(o => o.habitId === habit._id);
            const esCuantitativo = habit.goal && habit.goal > 0;

            // Lo de check-in clásico
            const habitChecks = checkins?.[habit._id] || [];
            const hasCheckin =
              habit.frequency === 'Diario'
                ? habitChecks.some((d) => isSameDay(today, d))
                : habitChecks.some((d) => isSameWeek(today, d, { weekStartsOn: 1 }));

            const label = habit.frequency === 'Diario' ? t('today')
              : t('thisWeek');

            const tieneSemanaPerfecta = !!achievementsByHabit[habit._id];

            return (
              <tr key={habit._id} className="border-b border-gray-300 dark:border-gray-700">
                <td className="px-4 py-2 font-semibold">{habit.title}</td>
                <td className="px-4 py-2">{translateFrequency(habit.frequency)}</td>
                <td className="px-4 py-2">
                  {Array.isArray(habit.categories) && habit.categories.length > 0 ? (
                    habit.categories.map(cat =>
                      <span
                        key={cat}
                        className="inline-block px-2 py-1 mx-1 rounded-full text-sm bg-indigo-100 dark:bg-indigo-800 text-indigo-700 dark:text-indigo-200"
                      >
                        {cat}
                      </span>
                    )
                  ) : habit.category ? (
                    <span className="inline-block px-2 py-1 mx-1 rounded-full text-sm bg-indigo-100 dark:bg-indigo-800 text-indigo-700 dark:text-indigo-200">
                      {habit.category}
                    </span>
                  ) : (
                    <span className="inline-block px-2 py-1 rounded-full text-sm bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-100">
                      Sin categoría
                    </span>
                  )}
                </td>
                <td className="px-4 py-2 flex items-center gap-2">
                  <button
                    onClick={() => handleExportToGoogle(habit)}
                    className="hover:text-green-600 dark:hover:text-green-400"
                    title={t('exportToGoogle')}
                  >
                    <CalendarPlus size={20} color="#22c55e" />
                  </button>
                  <button
                    onClick={() => onEditHabit(habit)}
                    className="hover:text-indigo-600 dark:hover:text-indigo-400"
                    title={t('edit')}
                  >
                    <PenLine size={20} color="#2563eb" />
                  </button>
                  <button
                    onClick={() => setHabitToDelete(habit)}
                    className="hover:text-red-600 dark:hover:text-red-400"
                    title={t('delete')}
                  >
                    <Trash2 size={20} color="#ef4444" />
                  </button>
                  <button
                    onClick={() => {
                      setHabitToShare(habit);
                      setShowShareModal(true);
                    }}
                    className="hover:text-emerald-600 dark:hover:text-emerald-400"
                    title="Compartir progreso"
                  >
                    <Share2 size={20} />
                  </button>
                </td>
                <td className="px-4 py-2">
                  {esCuantitativo ? (
                    <div className="flex flex-col gap-2 min-w-[200px]">
                      <QuantitativeProgressBar
                        value={objStat?.total || 0}
                        goal={habit.goal}
                        unit={habit.goalUnit}
                        achieved={objStat?.achieved}
                      />
                      <QuantitativeCheckinInput
                        goal={habit.goal}
                        unit={habit.goalUnit}
                        lastValue={objStat?.total || ''}
                        loading={!!numericLoading[habit._id]}
                        onSubmit={(val) => handleNumericCheckin(habit, val)}
                      />
                    </div>
                  ) : (
                    hasCheckin ? (
                      <span className="text-green-600 dark:text-green-400 flex items-center">
                        ✅ {label}
                        {tieneSemanaPerfecta && <MedallaSemanaPerfecta />}
                      </span>
                    ) : (
                      <span
                        onClick={() => handleCheckin(habit)}
                        className="text-indigo-600 dark:text-indigo-400 underline cursor-pointer"
                      >
                        {label}
                      </span>
                    )
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
        {habits.length > 0 ? t('showingCount', { count: habits.length })
          : t('noHabits')}
      </p>

      {habitToDelete && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl text-center shadow-xl">
            <h2 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">
              {t('deleteConfirm')}
            </h2>
            <div className="flex justify-center gap-4">
              <button
                onClick={() => {
                  onDeleteHabit(habitToDelete);
                  setHabitToDelete(null);
                }}
                className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
              >
                {t('yes')}
              </button>
              <button
                onClick={() => setHabitToDelete(null)}
                className="bg-gray-300 dark:bg-gray-600 text-gray-800 dark:text-white px-4 py-2 rounded hover:bg-gray-400 dark:hover:bg-gray-700"
              >
                {t('no')}
              </button>
            </div>
          </div>
        </div>
      )}

      <AchievementUnlockedModal
        open={showUnlockedModal}
        achievement={lastUnlocked}
        onClose={() => setShowUnlockedModal(false)}
      />

      {showShareModal && habitToShare && (
        <ShareModal
          habit={habitToShare}
          open={showShareModal}
          onClose={() => setShowShareModal(false)}
        />
      )}
    </div>
  );
}
