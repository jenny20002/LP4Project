import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { useTranslation, Trans } from "react-i18next";

export default function AchievementUnlockedModal({ open, achievement, onClose }) {
    const { t } = useTranslation();


  useEffect(() => {
    if (open && achievement) {
      confetti({
        zIndex: 9999,
        particleCount: 180,
        spread: 70,
        origin: { y: 0.7 }
      });
    }
  }, [open, achievement]);

  if (!open || !achievement) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center"
      >
        <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.8, opacity: 0 }}
          transition={{ type: "spring", stiffness: 180, damping: 15 }}
          className="relative z-10 bg-white dark:bg-gray-900 rounded-2xl shadow-2xl p-8 max-w-xs w-full flex flex-col items-center"
        >
          <div className="mb-4">{/* Puedes personalizar el SVG según achievement.type */}
            <svg className="w-20 h-20" fill="none" viewBox="0 0 48 48">
              <circle cx="24" cy="24" r="22" stroke="#FFD700" strokeWidth="4" fill="#FFFDE6" />
              <path d="M18 32l6-16 6 16" stroke="#F59E42" strokeWidth="3" strokeLinecap="round" />
              <circle cx="24" cy="24" r="4" fill="#FFD700" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-emerald-700 dark:text-emerald-400 mb-2">{t('congrats')}</h2>
          <p className="text-center mb-2">
           <Trans i18nKey="achievementUnlocked" values={{ title: achievement.title }} components={[<b />]} />
          </p>
          <div className="mb-3 text-xs text-gray-600 dark:text-gray-300">{achievement.description}</div>
          <button onClick={onClose} className="mt-4 px-6 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 dark:bg-emerald-700 dark:hover:bg-emerald-800 font-semibold">
            {t('achievementOk')}
          </button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
