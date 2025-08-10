import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Lock } from "lucide-react";
import { useTranslation } from "react-i18next";
import axios from "axios";
import { auth } from "../firebase";
import confetti from "canvas-confetti";

function getAchievementSvg(type) {
  // Puedes personalizar SVGs según el tipo, aquí un ejemplo
 if (type.startsWith("semana-perfecta")) {
  return (
    <svg
      className="w-14 h-14"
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
  );
}


  // Otros tipos de logros...
  return <Trophy className="w-14 h-14 text-gray-400" />;
}

export default function AchievementsModal({ open, onClose, newUnlocked }) {
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const { t } = useTranslation();

  useEffect(() => {
    if (!open) return;
    const fetch = async () => {
      const user = auth.currentUser;
      if (!user) return;
      const token = await user.getIdToken();
      const res = await axios.get("http://localhost:5000/achievements", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAchievements(res.data);
      setLoading(false);
    };
    fetch();
  }, [open]);

  // Confeti cuando hay un logro nuevo
  useEffect(() => {
    if (open && newUnlocked) {
      confetti({
        zIndex: 9999,
        particleCount: 120,
        spread: 80,
        origin: { y: 0.7 }
      });
    }
  }, [open, newUnlocked]);

  if (!open) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center"
      >
        <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: "spring", bounce: 0.22 }}
          className="relative z-10 bg-white dark:bg-gray-900 rounded-2xl shadow-2xl p-8 max-w-xl w-full"
        >
          <h2 className="text-2xl font-bold mb-6 text-center text-emerald-700 dark:text-emerald-400">
            {t('achievementsTitle')}
          </h2>
          {loading ? (
            <div className="text-center text-gray-500 dark:text-gray-300">{t('achievementsLoading')}</div>
          ) : (
            <div className="max-h-[60vh] overflow-y-auto pr-2 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {/* Muestra todos los logros, primero desbloqueados, luego bloqueados */}
              {achievements.length === 0 && (
                <div className="col-span-full text-center text-gray-400">
                  {t('achievementsNone')}
                </div>
              )}
              {achievements.map(a => (
                <motion.div
                  key={a._id}
                  whileHover={{ scale: 1.07, rotate: -3 }}
                  className={`flex flex-col items-center rounded-xl p-2 transition-all ${
                    a.date ? "bg-yellow-50 dark:bg-yellow-900 shadow-lg" : "opacity-40"
                  }`}
                >
                  {getAchievementSvg(a.type)}
                  <div className="mt-2 font-medium text-sm text-center text-gray-800 dark:text-gray-200">
                    {a.title}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
                    {a.date ? new Date(a.date).toLocaleDateString() : (
                      <span className="flex items-center gap-1">
                        <Lock size={14} /> {t('achievementLocked')}
                      </span>
                    )}
                  </div>
                  <div className="mt-1 text-xs text-gray-500 dark:text-gray-300">{a.description}</div>
                </motion.div>
              ))}
            </div>
          )}
          <button
            onClick={onClose}
            className="block mx-auto mt-8 px-6 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 dark:bg-emerald-700 dark:hover:bg-emerald-800 transition font-semibold"
          >
            {t('achievementClose')}
          </button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
