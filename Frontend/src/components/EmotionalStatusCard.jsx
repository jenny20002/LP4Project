import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import axios from "axios";

export default function EmotionalStatusCard() {
  const { t } = useTranslation();
  const [sentiment, setSentiment] = useState("neu");
  const [stats, setStats] = useState({ pos: 0, neu: 0, neg: 0, total: 0 });
  const [loading, setLoading] = useState(true);

  // SENTIMENT_LABELS DEBE IR AQUÍ
  const SENTIMENT_LABELS = {
    pos: { text: t("sentimentPositive", "Positivo"), icon: "😊", color: "text-green-500" },
    neu: { text: t("sentimentNeutral", "Neutral"), icon: "😐", color: "text-yellow-500" },
    neg: { text: t("sentimentNegative", "Negativo"), icon: "😞", color: "text-red-500" },
  };

  useEffect(() => {
    const fetchSentiment = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get("http://localhost:5000/api/moods/sentiment-status", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setSentiment(res.data.sentiment || "neu");
        setStats(res.data.stats || { pos: 0, neu: 0, neg: 0, total: 0 });
      } catch (err) {
        // puede ser que no haya notas, queda en neutral
      }
      setLoading(false);
    };
    fetchSentiment();
  }, []);

  return (
    <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-lg">
      <div className="font-semibold mb-1 flex items-center gap-2">
        <span className="text-lg">{t("emotionalStatus", "Estado emocional general")}</span>
      </div>
      <div className="flex items-center gap-2 mb-2">
        <span className={`text-2xl ${SENTIMENT_LABELS[sentiment].color}`}>
          {SENTIMENT_LABELS[sentiment].icon}
        </span>
        <span className="font-bold">{t("predominantSentiment", "Sentimiento predominante:")}</span>
        <span className={`${SENTIMENT_LABELS[sentiment].color} font-semibold`}>
          {SENTIMENT_LABELS[sentiment].text}
        </span>
      </div>
      {loading ? (
        <div className="text-sm text-gray-400">{t("loading", "Cargando...")}</div>
      ) : (
        <div className="space-y-1 text-sm">
          <div>
            <span className="text-green-500">😊 {t("sentimentPositive", "Positivo")}</span>: {stats.pos} {t("days", "días")}
          </div>
          <div>
            <span className="text-yellow-500">😐 {t("sentimentNeutral", "Neutral")}</span>: {stats.neu} {t("days", "días")}
          </div>
          <div>
            <span className="text-red-500">😞 {t("sentimentNegative", "Negativo")}</span>: {stats.neg} {t("days", "días")}
          </div>
        </div>
      )}
      <div className="text-xs text-gray-400 mt-2">
        {t("autoClassified", "Clasificado automáticamente a partir de tus notas recientes")}
      </div>
    </div>
  );
}
