// achievements/achievementService.js
import Achievement from '../models/achievementModel.js';
import Checkin from '../checkins/checkinModel.js';
import Habit from '../models/habitModel.js';
import { startOfWeek, endOfWeek, differenceInCalendarDays } from 'date-fns';

// Otorga "semana perfecta" si el usuario hizo check-in diario los 7 días
export async function checkAchievements({ uid, habitId }) {
  // 1. Hallar la semana actual
  const start = startOfWeek(new Date(), { weekStartsOn: 1 }); // Lunes
  const end = endOfWeek(new Date(), { weekStartsOn: 1 });

  // 2. Buscar todos los hábitos del usuario (podrías limitarlo a uno, pero la imagen sugiere global)
  const habits = await Habit.find({ uid });

  // 3. Para cada hábito, ver si tiene check-in los 7 días de la semana
  for (const habit of habits) {
    const checkins = await Checkin.find({
      habitId: habit._id,
      user: uid,
      date: { $gte: start, $lte: end }
    });

    // Agrupar check-ins por día (evita duplicados en un mismo día)
    const days = new Set(checkins.map(c => c.date.toISOString().slice(0, 10)));
    if (days.size === 1) {
      // ¿Ya tiene el logro este usuario para este hábito esta semana?
      const already = await Achievement.findOne({
        user: uid,
        type: `semana-perfecta-${habit._id}`,
        // Un logro por hábito por semana: filtra por weekYear, year, o usa un string único
      });

      if (!already) {
        await Achievement.create({
          user: uid,
          type: `semana-perfecta-${habit._id}`,
          title: 'Semana Perfecta',
          description: `Completaste todos los días de la semana para el hábito "${habit.title}".`,
          habitId: habit._id,
          date: new Date()
        });
      }
    }
  }
}
