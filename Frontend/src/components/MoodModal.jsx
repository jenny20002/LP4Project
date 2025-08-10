import React, { useState } from "react";
import axios from "axios";

// Emojis y colores según tu diseño
const EMOJIS = [
  { emoji: "😞", color: "bg-red-500", border: "border-red-500", label: "Muy mal" },
  { emoji: "😕", color: "bg-yellow-400", border: "border-yellow-400", label: "Mal" },
  { emoji: "😊", color: "bg-yellow-300", border: "border-blue-500", label: "Bien" },
  { emoji: "😐", color: "bg-yellow-200", border: "border-yellow-200", label: "Normal" },
  { emoji: "😃", color: "bg-green-500", border: "border-green-500", label: "Muy bien" }
];

export default function MoodModal({ open, onClose, onSuccess }) {
  const [selected, setSelected] = useState(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!selected) return setError("Selecciona cómo te sientes.");
    try {
      setLoading(true);
      await axios.post(
        "http://localhost:5000/api/moods",
        {
          emoji: EMOJIS[selected].emoji,
          note,
        },
        {
          headers: {
            Authorization: "Bearer " + localStorage.getItem("token"),
          },
        }
      );
      setLoading(false);
      onSuccess && onSuccess();
    } catch (err) {
      setLoading(false);
      setError(err.response?.data?.error || "Error al guardar");
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-30 backdrop-blur-sm animate-fade-in">
      {/* Card */}
      <div className="bg-white dark:bg-neutral-900 rounded-2xl shadow-2xl p-6 w-[330px] animate-pop relative">
        <button
          className="absolute top-3 right-3 text-gray-400 hover:text-red-500 transition-colors"
          onClick={onClose}
        >
          ×
        </button>
        <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">Registro de estado de ánimo</h2>
        <p className="text-gray-700 dark:text-gray-300 mb-3">¿Cómo te sientes hoy?</p>
        {/* Emojis */}
        <div className="flex items-center justify-between mb-4">
          {EMOJIS.map((item, idx) => (
            <button
              key={idx}
              className={`
                text-3xl mx-1 transition-all duration-150
                ${selected === idx
                  ? `ring-2 scale-125 ${item.border} bg-opacity-40`
                  : "hover:scale-110"}
                rounded-full p-1`}
              style={{ background: selected === idx ? "" : undefined }}
              aria-label={item.label}
              onClick={() => setSelected(idx)}
              type="button"
            >
              {item.emoji}
            </button>
          ))}
        </div>
        {/* Nota */}
        <form onSubmit={handleSubmit}>
          <textarea
            className="w-full p-3 border border-gray-200 dark:border-gray-700 rounded-lg resize-none focus:ring-2 focus:ring-blue-400 dark:bg-neutral-800 dark:text-white outline-none mb-2 transition"
            placeholder="Escribe una nota..."
            value={note}
            onChange={e => setNote(e.target.value.slice(0, 200))}
            maxLength={200}
            rows={3}
          />
          <div className="text-xs text-gray-400 text-right mb-2">{note.length} / 200</div>
          {error && <div className="text-red-500 mb-2">{error}</div>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 dark:bg-blue-500 hover:bg-blue-700 dark:hover:bg-blue-600 text-white font-semibold py-2 rounded-lg transition mt-1 shadow-sm"
          >
            {loading ? "Guardando..." : "Guardar"}
          </button>
        </form>
      </div>
      {/* Animación fade-in y pop */}
      <style>
        {`
          .animate-fade-in {
            animation: fade-in 0.25s ease;
          }
          @keyframes fade-in {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          .animate-pop {
            animation: pop 0.32s cubic-bezier(.68,-0.55,.27,1.55);
          }
          @keyframes pop {
            0% { transform: scale(0.8); opacity:0; }
            70% { transform: scale(1.05); }
            100% { transform: scale(1); opacity:1; }
          }
        `}
      </style>
    </div>
  );
}
