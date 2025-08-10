// controllers/numericCheckinController.js
import asyncHandler from 'express-async-handler';
import NumericCheckin from '../models/numericCheckinModel.js';
import Checkin from '../checkins/checkinModel.js';      // <-- Importa el modelo clásico aquí
import Habit from '../models/habitModel.js';
import { startOfDay, endOfDay } from 'date-fns';

export const registerNumericCheckin = asyncHandler(async (req, res) => {
  const userId = req.user.uid;
  const habitId = req.params.id;
  let { value, date } = req.body;

  if (value == null || isNaN(Number(value))) {
    return res.status(400).json({ error: 'Se requiere un valor numérico.' });
  }

  value = Number(value);
  if (value < 0) {
    return res.status(400).json({ error: 'El valor no puede ser negativo.' });
  }

  // Fecha: por default hoy
  let checkinDate = date ? new Date(date) : new Date();
  checkinDate.setHours(0, 0, 0, 0);

  // Buscar hábito y validar dueño y meta
  const habit = await Habit.findById(habitId);
  if (!habit) {
    return res.status(404).json({ error: 'Hábito no encontrado.' });
  }
  if (habit.uid !== userId) {
    return res.status(403).json({ error: 'No autorizado.' });
  }
  if (!habit.goal || habit.goal < 1) {
    return res.status(400).json({ error: 'El hábito no tiene objetivo numérico.' });
  }

  // Un solo check-in numérico por día/hábito/usuario
  const from = startOfDay(checkinDate);
  const to = endOfDay(checkinDate);

  let numericCheckin = await NumericCheckin.findOne({
    habitId,
    user: userId,
    date: { $gte: from, $lte: to }
  });

  if (numericCheckin) {
    numericCheckin.value = value;
    await numericCheckin.save();
  } else {
    numericCheckin = await NumericCheckin.create({
      habitId,
      user: userId,
      date: checkinDate,
      value
    });
  }

  // --------- NUEVO: Si se alcanza la meta, crea check-in clásico (si no existe ya) --------
  if (value >= habit.goal) {
    const classicExists = await Checkin.findOne({
      habitId,
      user: userId,
      date: { $gte: from, $lte: to }
    });

    if (!classicExists) {
      await Checkin.create({
        habitId,
        user: userId,
        date: checkinDate
      });
    }
  }
  // ----------------------------------------------------------------------------------------

  return res.status(201).json({ message: 'Check-in cuantitativo registrado.', checkin: numericCheckin });
});
