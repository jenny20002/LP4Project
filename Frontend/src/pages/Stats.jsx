import React, { useState, useEffect } from 'react';
import { Bar } from 'react-chartjs-2';
import axios from 'axios';
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Title,
  LineElement,
  PointElement,
} from 'chart.js';
import { motion } from 'framer-motion';
import { FaFireAlt, FaCheckCircle, FaTrophy } from 'react-icons/fa';
import { startOfWeek, addDays, format } from 'date-fns';
import SuggestionCard from '../components/SuggestionCard';
import EmotionalStatusCard from '../components/EmotionalStatusCard';
import { useTranslation } from "react-i18next";
import MenuPaginas from '../components/MenuPaginas';


ChartJS.register(
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Title,
  LineElement,
  PointElement
);

export default function Stats() {
  const { t, i18n } = useTranslation();
  const [selectedHabitId, setSelectedHabitId] = useState('todos');
  const [habitOptions, setHabitOptions] = useState([{ _id: 'todos', title: t('allHabits', 'Todos') }]);
  const [dailyCounts, setDailyCounts] = useState([]);
  const [percentage, setPercentage] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [weekPerfect, setWeekPerfect] = useState(false);
  const [earlyCheckins, setEarlyCheckins] = useState(0);
  const [weeklyFeedback, setWeeklyFeedback] = useState('');

  const fetchOverview = async (habitId) => {
    try {
      const token = localStorage.getItem('token');
      const query = habitId && habitId !== 'todos' ? `?habitId=${habitId}` : '';
      const res = await axios.get(`http://localhost:5000/api/stats/overview${query}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = res.data.data;
      setDailyCounts(data.dailyCounts);
      setPercentage(data.percentage);
      setMaxStreak(data.maxStreak);
      setWeekPerfect(data.weekPerfect);
      setEarlyCheckins(data.earlyCheckins);
    } catch (error) {
      console.error('Error al obtener overview:', error);
    }
  };

  useEffect(() => {
    const fetchHabitsAndOverview = async () => {
      try {
        const token = localStorage.getItem('token');
        const habitsRes = await axios.get('http://localhost:5000/api/habits', {
          headers: { Authorization: `Bearer ${token}` },
        });

        const habits = habitsRes.data.map((h) => ({ _id: h._id, title: h.title }));
        setHabitOptions([{ _id: 'todos', title: t('allHabits', 'Todos') }, ...habits]);

        await fetchOverview('todos');
      } catch (error) {
        console.error('Error al cargar hábitos:', error);
      }
    };

    fetchHabitsAndOverview();
    // eslint-disable-next-line
  }, [i18n.language]);

  useEffect(() => {
    const fetchTokenAndOverview = async () => {
      const token = localStorage.getItem('token');
      if (!token) return;
      await fetchOverview(selectedHabitId);
    };

    fetchTokenAndOverview();
    // eslint-disable-next-line
  }, [selectedHabitId]);

  const last30DaysLabels = Array.from({ length: 30 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - 29 + i);
    return date.toISOString().split('T')[0];
  });

  const mergedDailyCounts = last30DaysLabels.map((date) => {
    const found = dailyCounts.find((d) => d._id === date);
    return found ? found.total : 0;
  });

  const dailyBarChart = {
    labels: last30DaysLabels,
    datasets: [
      {
        label: t('completedHabits', 'Hábitos cumplidos'),
        data: mergedDailyCounts,
        backgroundColor: '#3B82F6',
        borderRadius: 8,
        barThickness: 14,
      },
    ],
  };

  const weeklyData = React.useMemo(() => {
    const today = new Date();
    const start = startOfWeek(today, { weekStartsOn: 1 });
    return Array.from({ length: 7 }, (_, i) => {
      const day = format(addDays(start, i), 'yyyy-MM-dd');
      const found = dailyCounts.find((d) => d._id === day);
      return found ? found.total : 0;
    });
  }, [dailyCounts]);

  const weekLabels = [
    t('mondayShort', 'L'),
    t('tuesdayShort', 'M'),
    t('wednesdayShort', 'M'),
    t('thursdayShort', 'J'),
    t('fridayShort', 'V'),
    t('saturdayShort', 'S'),
    t('sundayShort', 'D'),
  ];

  useEffect(() => {
    const thisWeek = weeklyData.reduce((a, b) => a + b, 0);
    const lastWeek = 14;
    setWeeklyFeedback(thisWeek >= lastWeek
      ? t('congratsYouAreDoingWell', '🎉 ¡Felicidades, vas bien!')
      : t('youNeedToImprove', '📉 Debes mejorar, ¡ánimo!'));
  }, [weeklyData, t]);

  const weeklyBarChart = {
    labels: weekLabels,
    datasets: [
      {
        label: t('thisWeek', 'Esta semana'),
        data: weeklyData,
        backgroundColor: '#10B981',
        borderRadius: 6,
      },
      {
        label: t('dailyGoal', 'Meta diaria'),
        data: Array(weeklyData.length).fill(4),
        type: 'line',
        borderColor: '#F59E0B',
        borderWidth: 2,
        pointRadius: 2,
        tension: 0.3,
      },
    ],
  };

  const options = {
    responsive: true,
    animation: {
      duration: 1000,
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context) => `${context.parsed.y} ${t('habits', 'hábitos')}`,
        },
      },
    },
    scales: {
      y: {
        ticks: { stepSize: 1 },
      },
    },
  };

  return (
    <>
    <MenuPaginas />
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-white px-4 py-8 space-y-6">
      <motion.h1
        className="text-3xl md:text-4xl font-bold text-center"
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {t('progressDashboard', 'Dashboard de Progreso')}
      </motion.h1>

      <div className="max-w-xs mx-auto">
        <select
          value={selectedHabitId}
          onChange={(e) => setSelectedHabitId(e.target.value)}
          className="w-full p-3 rounded-lg shadow border dark:bg-gray-800 dark:text-white"
        >
          {habitOptions.map((habit) => (
            <option key={habit._id} value={habit._id}>
              {habit.title}
            </option>
          ))}
        </select>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <motion.div
          className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-lg col-span-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-lg font-semibold mb-2">{t('last30Days', 'Últimos 30 días')}</h2>
          <Bar data={dailyBarChart} options={options} height={180} />
        </motion.div>

        <div className="space-y-4">
          <motion.div className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-lg flex gap-4 items-center">
            <FaCheckCircle className="text-green-500 text-3xl" />
            <div>
              <div className="text-sm text-gray-500 dark:text-gray-400">{t('completionRate', '% de cumplimiento')}</div>
              <div className="text-xl font-bold">{percentage.toFixed(0)}%</div>
            </div>
          </motion.div>

          <motion.div className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-lg flex gap-4 items-center">
            <FaFireAlt className="text-orange-500 text-3xl" />
            <div>
              <div className="text-sm text-gray-500 dark:text-gray-400">{t('maxStreak', 'Racha máxima')}</div>
              <div className="text-xl font-bold">{maxStreak} {t('days', 'días')}</div>
            </div>
          </motion.div>
            
          <motion.div className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-lg flex gap-4 items-center">
            <FaTrophy className="text-yellow-400 text-3xl" />
            <div>
              <div className="text-sm text-gray-500 dark:text-gray-400">{t('perfectWeek', 'Semana perfecta')}</div>
              <div className="text-base font-semibold">
                {weekPerfect
                  ? t('achievementUnlocked', '🏆 Logro desbloqueado')
                  : t('notYetCompletedWeek', 'Aún no has completado toda la semana')}
              </div>
            </div>
          </motion.div>
          <EmotionalStatusCard />
        </div>
      </div>

      <div className="max-w-4xl mx-auto mt-4 grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        <motion.div
          className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-lg"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <h2 className="text-lg font-semibold mb-2">{t('thisWeek', 'Esta semana')}</h2>
          <Bar data={weeklyBarChart} options={options} height={150} />
          <div className="text-sm text-gray-500 mt-2">{weeklyFeedback}</div>
        </motion.div>
        <SuggestionCard />
      </div>
    </div>
    </>
  );
}
