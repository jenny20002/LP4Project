import React, { useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import { auth } from '../firebase'; 
import axios from 'axios';
import { useTranslation } from 'react-i18next';


export default function ShareModal({ habit, open, onClose }) {
  const cardRef = useRef();
  const { t } = useTranslation();
  const [shareLink, setShareLink] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const handleGenerateAndShare = async () => {
    setLoading(true);
    setError('');
    try {
      // 1. Genera imagen con html2canvas
      const canvas = await html2canvas(cardRef.current, { backgroundColor: null });
      const imgData = canvas.toDataURL('image/png');

      // 2. Saca el token del usuario actual
      if (!auth.currentUser) throw new Error('Usuario no autenticado');
      const idToken = await auth.currentUser.getIdToken();

      // 3. Envia al backend para crear el link público
      const res = await axios.post(
        'http://localhost:5000/api/share',
        { habitId: habit._id, snapshotUrl: imgData },
        { headers: { Authorization: `Bearer ${idToken}` } }
      );

      setShareLink(res.data.link);
    } catch (err) {
      setError(err.response?.data?.error || err.message || t("unknownError", "Error desconocido"));
      setShareLink(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-xl min-w-[340px] max-w-[96vw]">
        <h2 className="text-xl font-bold mb-3 text-center text-gray-800 dark:text-gray-100">
          {t("shareProgress")}
        </h2>

        {/* Tarjeta que se convierte en imagen */}
        <div
          ref={cardRef}
          className="bg-gradient-to-br from-sky-100 to-emerald-100 dark:from-gray-800 dark:to-emerald-900 rounded-xl p-6 mb-4 text-center shadow"
        >
          <div className="text-2xl font-semibold mb-1">{habit.title}</div>
          <div className="text-sm text-gray-700 dark:text-gray-300 mb-2">
            {t("category")}: {habit.category}
          </div>
          <div className="text-lg font-bold text-emerald-600 dark:text-emerald-300 mb-2">
            {t("keepAchieving")}
          </div>
        </div>

        {error && (
          <div className="text-red-500 text-sm mb-2 text-center">
            {error}
          </div>
        )}

        {shareLink ? (
          <div>
            <input
              type="text"
              value={shareLink}
              readOnly
              className="w-full p-2 border rounded bg-gray-50 mb-2"
              onFocus={e => e.target.select()}
            />
            <button
              className="w-full bg-emerald-600 text-white py-2 rounded hover:bg-emerald-700 transition"
              onClick={() => {
                navigator.clipboard.writeText(shareLink);
                alert('¡Link copiado!');
              }}
            >
              {t("copyLink")}
            </button>
            <a
              href={shareLink}
              className="block mt-2 text-emerald-700 text-sm text-center underline"
              target="_blank" rel="noopener noreferrer"
            >
              {t("viewPublicCard")}
            </a>
          </div>
        ) : (
          <button
            className="w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 transition"
            onClick={handleGenerateAndShare}
            disabled={loading}
          >
            {loading ? t("generating") : t("generateImageAndLink")}
          </button>
        )}

        <button
          className="w-full mt-4 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 py-2 rounded hover:bg-gray-300 dark:hover:bg-gray-600 transition"
          onClick={onClose}
        >
          {t("close")}
        </button>
      </div>
    </div>
  );
}
