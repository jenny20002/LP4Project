import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import axios from "axios";
import { motion } from "framer-motion";

// Icono SVG: Bombilla
function BulbIcon({ className }) {
  return (
    <svg className={className} width={44} height={44} fill="none" viewBox="0 0 44 44">
      <circle cx="22" cy="22" r="22" fill="#FDE68A" />
      <path
        d="M22 10a10 10 0 00-3 19.5V32a1 1 0 002 0v-2h2v2a1 1 0 002 0v-2.5A10 10 0 0022 10zm0 2a8 8 0 014.77 14.36A1 1 0 0026 27h-8a1 1 0 00-.77-1.64A8 8 0 0122 12zm-1 17h2v1h-2v-1zm-2-2h6v1h-6v-1z"
        fill="#F59E0B"
      />
    </svg>
  );
}

const SuggestionCard = () => {
  const { t } = useTranslation();
  const [suggestion, setSuggestion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSuggestion = async () => {
      setLoading(true);
      setError("");
      const token = localStorage.getItem("token");

      // Fechas para el rango de moods recientes (últimos 3 días)
      const today = new Date();
      const days = 3;
      const fromDate = new Date(today);
      fromDate.setDate(today.getDate() - days + 1);

      const startStr = fromDate.toISOString().split("T")[0];
      const endStr = today.toISOString().split("T")[0];

      let moods = [];
      try {
        const moodsRes = await axios.get(
          `http://localhost:5000/api/moods?range=${startStr}_${endStr}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        moods = moodsRes.data.data || [];
      } catch (e) {
        moods = [];
      }

      // Decide el endpoint según moods recientes
      const url =
        moods.length > 0
          ? "http://localhost:5000/ai/suggest-mood"
          : "http://localhost:5000/ai/suggest";

      try {
        const res = await axios.get(url, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setSuggestion(res.data);
      } catch (err) {
        setError("No se pudo obtener la sugerencia. Intenta más tarde.");
      } finally {
        setLoading(false);
      }
    };

    fetchSuggestion();
  }, []);

  return (
    <motion.div
      className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-5 flex gap-4 items-center h-full"
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
    >
      <div className="flex-shrink-0">
        <BulbIcon className="w-11 h-11" />
      </div>
      <div className="flex-1">
        <div className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1 flex gap-2 items-center">
          {t("suggestionForYou")}
          {suggestion?.badge && (
            <span className="ml-2 px-2 py-0.5 bg-yellow-200 text-yellow-700 rounded-full text-xs">
              {suggestion.badge}
            </span>
          )}
        </div>
        {loading ? (
          <div className="text-gray-400 dark:text-gray-500 text-base">
            {t("loading")}
          </div>
        ) : error ? (
          <div className="text-red-500">{error}</div>
        ) : suggestion ? (
          <>
            <div className="font-semibold text-lg text-yellow-700 dark:text-yellow-300 mb-1">
              {suggestion.title}
            </div>
            <div className="text-gray-600 dark:text-gray-300 text-sm">
              {suggestion.reason}
            </div>
          </>
        ) : null}
      </div>
    </motion.div>
  );
};

export default SuggestionCard;
