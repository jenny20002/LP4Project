import Habit from '../models/habitModel.js';

export const setReminder = async (req, res) => {
  const { id } = req.params;
  let { reminderTime, reminderChannel, reminderDays } = req.body;

  try {
    // Convertir la hora local a UTC si viene como string tipo "2025-07-15T18:10:00"
    const localDate = new Date(reminderTime);
    reminderTime = localDate.toISOString();

    const updateFields = {
      reminderTime,
      reminderChannel,
    };

    // Solo guardar reminderDays si se proporcionó
    if (Array.isArray(reminderDays)) {
      updateFields.reminderDays = reminderDays;
    }

    const habit = await Habit.findByIdAndUpdate(
      id,
      updateFields,
      { new: true }
    );

    if (!habit) return res.status(404).json({ message: 'Habit not found' });

    res.status(200).json(habit);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
