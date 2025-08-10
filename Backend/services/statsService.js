import Checkin from '../checkins/checkinModel.js';
import mongoose from 'mongoose';

export const getOverview = async (userId, habitId) => {
  const last30Days = new Date();
  last30Days.setDate(last30Days.getDate() - 30);

  // Filtro por usuario y fecha
  const matchStage = {
    user: userId,
    date: { $gte: last30Days },
  };

  // Si se filtra por hábito específico
  if (habitId && habitId !== 'todos') {
    matchStage.habitId = new mongoose.Types.ObjectId(habitId);
  }

  // Pipeline para KPIs y conteo diario
  const pipeline = [
    { $match: matchStage },
    {
      $facet: {
        dailyCounts: [
          {
            $group: {
              _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
              total: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
        ],
        kpis: [
          {
            $group: {
              _id: {
                $dateToString: { format: '%Y-%m-%d', date: '$date' },
              },
            },
          },
          {
            $group: {
              _id: null,
              totalDays: { $sum: 1 },
            },
          },
          {
            $project: {
              percentage: {
                $multiply: [{ $divide: ['$totalDays', 30] }, 100],
              },
              maxStreak: { $literal: 0 },
            },
          },
        ],
      },
    },
  ];

  const [result] = await Checkin.aggregate(pipeline);

  // ✅ Si no hay check-ins, devuelve todo en cero
  if (!result || result.dailyCounts.length === 0) {
    return {
      dailyCounts: [],
      percentage: 0,
      maxStreak: 0,
      weekPerfect: false,
      earlyCheckins: 0,
    };
  }

  const dailyCounts = result.dailyCounts;
  const percentage = result.kpis[0]?.percentage || 0;
  const maxStreak = calculateMaxStreak(dailyCounts);

  // Verificar si fue semana perfecta
  const today = new Date();
  const startOfWeek = new Date();
  startOfWeek.setDate(today.getDate() - today.getDay());
  const weekDates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + i);
    return d.toISOString().split('T')[0];
  });

  const fulfilledDays = dailyCounts.map(d => d._id);
  const weekPerfect = weekDates.every(d => fulfilledDays.includes(d));

  // Puntualidad
  const checkins = await Checkin.find(matchStage).populate('habitId', 'reminderTime');
  let earlyCheckins = 0;

  for (const c of checkins) {
    const habit = c.habitId;
    if (!habit || !habit.reminderTime) continue;

    const checkinTime = new Date(c.createdAt).getTime();
    const reminder = new Date(habit.reminderTime);
    const reminderDate = new Date(c.date);
    reminderDate.setHours(reminder.getHours(), reminder.getMinutes(), 0, 0);

    if (checkinTime < reminderDate.getTime()) {
      earlyCheckins++;
    }
  }

  return {
    dailyCounts,
    percentage,
    maxStreak,
    weekPerfect,
    earlyCheckins
  };
};

// Función para calcular racha máxima consecutiva
function calculateMaxStreak(dailyCounts) {
  const dates = dailyCounts.map(d => d._id).sort();
  let max = 0, current = 0;
  let prevDate = null;

  for (const dateStr of dates) {
    const currentDate = new Date(dateStr);
    if (prevDate) {
      const diff = (currentDate - prevDate) / (1000 * 60 * 60 * 24);
      current = (diff === 1) ? current + 1 : 1;
    } else {
      current = 1;
    }
    if (current > max) max = current;
    prevDate = currentDate;
  }

  return max;
}
