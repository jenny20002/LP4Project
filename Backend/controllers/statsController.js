import { getOverview as getOverviewService } from "../services/statsService.js";
import NumericCheckin from "../models/numericCheckinModel.js";
import Habit from "../models/habitModel.js";
import asyncHandler from 'express-async-handler';


export const getOverview = async (req, res) => {
  try {
    const userId = req.user.uid; 
    const habitId = req.query.habitId;

    const overview = await getOverviewService(userId, habitId);
    res.status(200).json({ success: true, data: overview });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Error al obtener estadísticas' });
  }
};

// HU-19: Progreso de objetivos cuantitativos
import { startOfDay, endOfDay, startOfWeek, endOfWeek } from 'date-fns';

export const getObjectivesProgress = asyncHandler(async (req, res) => {
  const userId = req.user.uid;
  const habits = await Habit.find({ uid: userId, goal: { $gte: 1 } });

  if (!habits.length) return res.json([]);

  const results = [];

  for (const habit of habits) {
    let from, to;

    if (habit.frequency === 'Diario') {
      from = startOfDay(new Date());
      to = endOfDay(new Date());
    } else if (habit.frequency === 'Semanal') {
      from = startOfWeek(new Date(), { weekStartsOn: 1 });
      to = endOfWeek(new Date(), { weekStartsOn: 1 });
    } else {
      // fallback
      from = startOfDay(new Date());
      to = endOfDay(new Date());
    }

    // Suma solo los del rango correspondiente
    const checkins = await NumericCheckin.find({
      user: userId,
      habitId: habit._id,
      date: { $gte: from, $lte: to }
    });

    const total = checkins.reduce((sum, c) => sum + c.value, 0);
    const percent = habit.goal ? Math.min(100, Math.round((total / habit.goal) * 100)) : 0;
    const achieved = habit.goal && total >= habit.goal;

    results.push({
      habitId: habit._id,
      title: habit.title,
      goal: habit.goal,
      goalUnit: habit.goalUnit,
      total,
      percent,
      achieved
    });
  }

  res.json(results);
});
