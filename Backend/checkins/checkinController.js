import Checkin from './checkinModel.js';
import { calculateStreaks } from './streakService.js';
import Habit from '../models/habitModel.js';
import { startOfDay, endOfDay, startOfWeek, endOfWeek } from 'date-fns';
import { checkAchievements } from '../services/achievementService.js';
import { getIO } from "../socket.js";//NUEVO

export async function createCheckin(req, res) {
  const habitId = req.params.id;
  const userId = req.user.uid;
  const date = new Date();

  try {
    //Buscar frecuencia del hábito
    const habit = await Habit.findById(habitId);
    if (!habit) {
      return res.status(404).json({ message: 'Hábito no encontrado.' });
    }

    //Elegir rango correcto
    let dateFilter = {};
    if (habit.frequency === 'Diario') {
      dateFilter = { $gte: startOfDay(date), $lte: endOfDay(date) };
    } else if (habit.frequency === 'Semanal') {
      dateFilter = {
        $gte: startOfWeek(date, { weekStartsOn: 1 }),
        $lte: endOfWeek(date, { weekStartsOn: 1 }),
      };
    } else {
      dateFilter = { $gte: startOfDay(date), $lte: endOfDay(date) };
    }

    //  Verificar duplicado en rango correcto
    const existing = await Checkin.findOne({
      habitId,
      user: userId,
      date: dateFilter,
    });

    if (existing) {
      return res.status(409).json({ message: 'Check-in ya existe para este período.' });
    }

    await Checkin.create({ habitId, user: userId, date });
    await checkAchievements({ uid: userId, habitId }); // Ejecuta la verificación de logros
    
    //NUEVO
    // Notificar leaderboard update a todos
  const io = getIO();
  io.emit('leaderboard_update');
   
    const all = await Checkin.find({ habitId, user: userId }).sort({ date: -1 });
    const dates = all.map((c) => c.date);
    const streaks = calculateStreaks(dates);

    res.status(201).json({
      message: 'Check-in registrado.',
      streakCurrent: streaks.current,
      streakBest: streaks.best,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al registrar check-in.', error });
  }
}

export async function getCheckins(req, res) {
  const userId = req.user.uid; // viene del token de Firebase
  const { from, to } = req.query;

  const query = { user: userId };

  if (from || to) {
    query.date = {};
    if (from) query.date.$gte = new Date(from);
    if (to) query.date.$lte = new Date(to);
  }

  try {
    const checkins = await Checkin.find(query).sort({ date: -1 });
    const dates = checkins.map(c => c.date);
    const streaks = calculateStreaks(dates);

    res.json({ checkins, streakCurrent: streaks.current, streakBest: streaks.best });
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener check-ins.', error });
  }
}

