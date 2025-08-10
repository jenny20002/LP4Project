import React from "react";
import { motion } from "framer-motion";
import { Calendar, Star } from "lucide-react";
import { useTranslation } from "react-i18next";

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("es-ES", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  });
}

export default function SuggestionHistoryCard({
  suggestion,
  onToggleFavorite,
  onConvertToHabit,
}) {
    const { t } = useTranslation();

  if (!suggestion) return null;
  return (
    <motion.div
      layout
      className="bg-white dark:bg-gray-900 rounded-lg shadow p-5 flex items-start gap-3 border border-gray-100 dark:border-gray-800 relative group"
    >
      <div className="flex flex-col items-center gap-2 mr-3">
        <div className="flex items-center gap-1 text-xs text-gray-400">
          <Calendar className="w-4 h-4" /> {formatDate(suggestion.date)}
        </div>
        {suggestion.badge && (
          <span className="text-xs px-2 py-0.5 bg-yellow-200 text-yellow-700 rounded-full">
            {suggestion.badge}
          </span>
        )}
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-bold">{suggestion.title}</h3>
          {suggestion.favorite && (
            <span className="px-2 py-0.5 rounded bg-yellow-100 text-yellow-700 text-xs font-medium">
              {t("favorite")}
            </span>
          )}
        </div>
        <div className="text-gray-600 dark:text-gray-200 mb-3">
          {suggestion.reason}
        </div>
        <button
          onClick={() => onConvertToHabit(suggestion)}
          className="transition px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md text-sm font-medium flex items-center gap-2 shadow"
        >
          <span>{t("convertToHabit")}</span>
        </button>
      </div>
      <button
        className="absolute top-3 right-4 group-hover:scale-125 transition"
        title={suggestion.favorite ? t("removeFavorite") : t("markAsFavorite")}
        onClick={() => onToggleFavorite(suggestion._id)}
        aria-label={t("markAsFavorite")}
      >
        {suggestion.favorite ? (
          <Star className="text-yellow-400 fill-yellow-400" size={22} />
        ) : (
          <Star className="text-gray-300" size={22} />
        )}
      </button>
    </motion.div>
  );
}
