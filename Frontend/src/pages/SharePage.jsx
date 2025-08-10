import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';

export default function SharePage() {
  const { token } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchShare() {
      setLoading(true);
      try {
        const res = await axios.get(`http://localhost:5000/share/${token}`);
        setData(res.data);
        setError('');
      } catch (err) {
        setError(
          err.response?.data?.error ||
          'No se pudo cargar el progreso compartido.'
        );
        setData(null);
      } finally {
        setLoading(false);
      }
    }
    if (token) fetchShare();
  }, [token]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen text-xl">
        Cargando...
      </div>
    );
  }
  if (error) {
    return (
      <div className="flex items-center justify-center h-screen text-xl text-red-600">
        {error}
      </div>
    );
  }
  if (!data) return null;

  // Muestra los datos compartidos
  return (
    <div className="flex items-center justify-center h-screen bg-gradient-to-br from-white to-emerald-50 dark:from-gray-900 dark:to-emerald-900">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl p-8 min-w-[320px] max-w-md mx-auto">
        <h1 className="text-2xl font-bold text-center mb-3 text-emerald-600 dark:text-emerald-300">
          Progreso Compartido
        </h1>
        <div className="bg-emerald-50 dark:bg-emerald-950 p-4 rounded-xl text-center mb-3">
          <div className="text-xl font-semibold mb-1">{data.habit.title}</div>
          <div className="text-sm text-gray-500 mb-2">Categoría: {data.habit.category}</div>
          <div className="mb-1">
            <span className="font-bold">Racha actual:</span> {data.streak} <br />
            <span className="font-bold">Mejor racha:</span> {data.streakBest}
          </div>
          <div className="mt-2">
            <b>Logros:</b>
            <ul className="text-left ml-4">
              {data.achievements && data.achievements.length > 0 ? (
                data.achievements.map((a, i) => (
                  <li key={i} className="mb-1">
                    <span className="font-semibold">{a.title}:</span> {a.description}
                  </li>
                ))
              ) : (
                <li>Sin logros registrados.</li>
              )}
            </ul>
          </div>
        </div>
        {data.snapshotUrl && (
          <img
            src={data.snapshotUrl}
            alt="Progreso"
            className="rounded-lg w-full border my-2"
          />
        )}
        <div className="text-center mt-4 text-sm text-gray-400">
          Habit Wise · Comparte y motiva a otros
        </div>
      </div>
    </div>
  );
}
