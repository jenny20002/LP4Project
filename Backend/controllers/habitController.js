import Habit from '../models/habitModel.js';

// Crear hábito
export const createHabit = async (req, res) => {
  try {
    const { title, frequency, reminderTime, reminderChannel, reminderDays, categories, category } = req.body;

    // Compatibilidad: si 'categories' no viene, usar 'category' como array
    let finalCategories = categories && categories.length
      ? categories
      : (category ? [category] : []);

    // Guarda ambos campos (categories para nuevos, category para viejos)
    const habit = await Habit.create({
      uid: req.user.uid,
      title,
      frequency,
      reminderTime,
      reminderChannel,
      reminderDays,
      categories: finalCategories,
      category: (finalCategories[0] || '') // Solo para retrocompatibilidad
    });

    res.status(201).json(habit);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Obtener hábitos del usuario con filtros (HU-05)
export const getHabits = async (req, res) => {
  try {
    const { search, categories, category, frequency } = req.query;

    const query = { uid: req.user.uid };

    // Filtro de búsqueda por texto 
    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }

    // Filtro por categorías (soporta array y string)
    if (categories) {
      let arr = [];
      if (typeof categories === 'string') {
        // Puede venir separado por comas o como un solo valor
        arr = categories.includes(',') ? categories.split(',') : [categories];
      } else if (Array.isArray(categories)) {
        arr = categories;
      }
      // Buscar hábitos que tengan alguna categoría en el array (nuevo)
      query.$or = [
        { categories: { $in: arr } },
        { category: { $in: arr } }
      ];
    } else if (category) {
      // Si solo viene un category como string, filtra por ambos campos
      query.$or = [
        { categories: category },
        { category: category }
      ];
    }

    // Filtro por frecuencia
    if (frequency) {
      query.frequency = frequency;
    }

    // Búsqueda en la base de datos
    const habits = await Habit.find(query).limit(50);

    res.json(habits);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Actualizar hábito
export const updateHabit = async (req, res) => {
  try {
    // Compatibilidad: si mandan categories vacío, toma category string
    let updateBody = { ...req.body };
    if ((!updateBody.categories || updateBody.categories.length === 0) && updateBody.category) {
      updateBody.categories = [updateBody.category];
    }
    // También actualiza el campo viejo por si acaso
    if (updateBody.categories && updateBody.categories.length > 0) {
      updateBody.category = updateBody.categories[0];
    }

    const habit = await Habit.findOneAndUpdate(
      { _id: req.params.id, uid: req.user.uid },
      updateBody,
      { new: true }
    );
    if (!habit) return res.status(404).json({ error: 'Habit not found' });
    res.json(habit);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Eliminar hábito
export const deleteHabit = async (req, res) => {
  try {
    const habit = await Habit.findOneAndDelete({
      _id: req.params.id,
      uid: req.user.uid
    });
    if (!habit) return res.status(404).json({ error: 'Habit not found' });
    res.json({ message: 'Habit deleted' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
