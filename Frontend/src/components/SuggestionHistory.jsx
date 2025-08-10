// src/components/SuggestionHistory.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { auth } from "../firebase";
import { motion, AnimatePresence } from "framer-motion";
import { Lightbulb } from "lucide-react";
import HabitForm from "./HabitForm";
import SuggestionHistoryCard from "./SuggestionHistoryCard";
import { useTranslation } from "react-i18next";

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("es-ES", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}

export default function SuggestionHistory() {
  const { t } = useTranslation();
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFavorites, setShowFavorites] = useState(false);
  const [timeRange, setTimeRange] = useState("7");
  const [modalHabit, setModalHabit] = useState(null);

  const timeRanges = [
    { label: t("last7days"), value: "7" },
    { label: t("lastMonth"), value: "30" },
    { label: t("last3Months"), value: "90" },
  ];

  useEffect(() => {
    fetchSuggestions();
  }, [showFavorites, timeRange]);

  const fetchSuggestions = async () => {
    setLoading(true);
    try {
      const user = auth.currentUser;
      const token = await user.getIdToken();

      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(endDate.getDate() - parseInt(timeRange));

      const params = {
        favorite: showFavorites,
        startDate: startDate.toISOString().split("T")[0],
        endDate: endDate.toISOString().split("T")[0],
      };

      const res = await axios.get("http://localhost:5000/api/suggestions/history", {
        headers: { Authorization: `Bearer ${token}` },
        params,
      });

      setSuggestions(res.data.data);
    } catch (err) {
      setSuggestions([]);
    }
    setLoading(false);
  };

  const handleToggleFavorite = async (id) => {
    try {
      const user = auth.currentUser;
      const token = await user.getIdToken();
      await axios.patch(
        `http://localhost:5000/api/suggestions/favorite/${id}`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setSuggestions((prev) =>
        prev.map((s) => (s._id === id ? { ...s, favorite: !s.favorite } : s))
      );
    } catch (err) {}
  };

  const handleConvertToHabit = async (suggestion) => {
    try {
      const user = auth.currentUser;
      const token = await user.getIdToken();
      const res = await axios.post(
        `http://localhost:5000/api/suggestions/convert/${suggestion._id}`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setModalHabit({
        _id: suggestion._id,
        title: res.data.title,
        reason: res.data.reason,
      });
    } catch (err) {}
  };

  // ✅ Devuelve una sugerencia por día, pero asegura que la de hoy siempre esté
  function uniqueSuggestionsByDay(suggestions) {
  const byDay = {};
  const today = new Date().toISOString().split("T")[0];
  let todayIncluded = false;

  for (let s of suggestions) {
    const day = new Date(s.date).toISOString().split("T")[0];

    if (!byDay[day] || s._id > byDay[day]._id) {
      byDay[day] = s;
    }

    if (day === today) {
      todayIncluded = true;
    }
  }

  // Si no se incluyó ninguna para hoy, buscar la más reciente y agregarla
  if (!todayIncluded) {
    const latestToday = suggestions
      .filter((s) => new Date(s.date).toISOString().split("T")[0] === today)
      .sort((a, b) => new Date(b.date) - new Date(a.date))[0];
    if (latestToday) byDay[today] = latestToday;
  }

  return Object.values(byDay).sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  );
}


  return (
    <div className="max-w-2xl mx-auto p-4">
      <div className="flex items-center gap-2 mb-6">
        <span className="p-2 rounded-full bg-yellow-100">
          <Lightbulb className="text-yellow-500" size={26} />
        </span>
        <h2 className="text-2xl font-bold">{t("suggestionHistoryTitle")}</h2>
      </div>
      <p className="mb-6 text-gray-600 dark:text-gray-300">
        {t("suggestionHistoryDescription")}
      </p>

      <div className="flex items-center gap-3 mb-5">
        <div className="bg-gray-100 dark:bg-gray-800 rounded">
          <button
            onClick={() => setShowFavorites(false)}
            className={`px-4 py-2 rounded-l focus:outline-none ${
              !showFavorites ? "bg-white dark:bg-gray-900 shadow font-semibold" : ""
            }`}
          >
            {t("all")}
          </button>
          <button
            onClick={() => setShowFavorites(true)}
            className={`px-4 py-2 rounded-r focus:outline-none ${
              showFavorites ? "bg-white dark:bg-gray-900 shadow font-semibold" : ""
            }`}
          >
            {t("favorites")}
          </button>
        </div>
        <select
          value={timeRange}
          onChange={(e) => setTimeRange(e.target.value)}
          className="ml-auto px-3 py-2 rounded border border-gray-200 dark:bg-gray-800 dark:border-gray-700"
        >
          {timeRanges.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-4 min-h-[300px]">
        {loading ? (
          <div className="text-center text-gray-400 py-10">
            <motion.div
              initial={{ opacity: 0.5, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ repeat: Infinity, duration: 1, yoyo: Infinity }}
              className="flex justify-center mb-2"
            >
              <Lightbulb className="animate-pulse text-yellow-400" size={32} />
            </motion.div>
            {t("loadingSuggestions")}
          </div>
        ) : suggestions.length === 0 ? (
          <div className="text-center text-gray-400 py-10">
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1.2 }}
              transition={{ repeat: Infinity, duration: 1.2, yoyo: Infinity }}
              className="flex justify-center mb-2"
            >
              <Lightbulb className="text-yellow-200" size={40} />
            </motion.div>
            <div className="text-lg font-semibold">{t("noSuggestions")}</div>
            <div className="text-sm text-gray-400">{t("comeBackSoon")}</div>
          </div>
        ) : (
          <AnimatePresence>
            {uniqueSuggestionsByDay(suggestions).map((s) => (
              <SuggestionHistoryCard
                key={s._id}
                suggestion={s}
                onToggleFavorite={handleToggleFavorite}
                onConvertToHabit={handleConvertToHabit}
              />
            ))}
          </AnimatePresence>
        )}
      </div>

      {modalHabit && (
        <motion.div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center">
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-xl max-w-md w-full p-6 relative">
            <button
              onClick={() => setModalHabit(null)}
              className="absolute top-3 right-3 text-gray-500 hover:text-red-600"
              title="Cerrar"
            >
              ×
            </button>
            <HabitForm
              habitToEdit={modalHabit}
              setHabitToEdit={() => setModalHabit(null)}
            />
          </div>
        </motion.div>
      )}
    </div>
  );
}
