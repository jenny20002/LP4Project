import Suggestion from '../models/suggestionModel.js';
import redis from '../config/redis.js';
import User from '../models/userModel.js';

// Historial de sugerencias
export const getSuggestionsHistory = async (req, res) => {
  try {
    const { uid } = req.user;
    const { favorite, startDate, endDate } = req.query;
    let query = {};

    if (favorite === "true") query.favorite = true;

    // ✅ Corrección aquí
    if (startDate || endDate) {
  query.date = {};
  if (startDate) query.date.$gte = new Date(startDate);
  if (endDate) {
    const adjustedEndDate = new Date(endDate);
    adjustedEndDate.setDate(adjustedEndDate.getDate() + 1);
    query.date.$lt = adjustedEndDate; // usa $lt en lugar de $lte
  }
}


    const user = await User.findOne({ uid });
    if (!user) return res.status(404).json({ error: "Usuario no encontrado" });

    query.user = user._id;
    if (req.query.onlyUnconverted === 'true') query.converted = false;

    const suggestions = await Suggestion.find(query).sort({ date: -1 }).lean();

    if (!suggestions.length) {
      return res.json({ data: [], message: "Sin sugerencias registradas" });
    }

    res.json({ data: suggestions });
  } catch (err) {
    res.status(500).json({ error: "Error obteniendo historial de sugerencias" });
  }
};

export const toggleFavorite = async (req, res) => {
  try {
    const { id } = req.params;
    const suggestion = await Suggestion.findById(id);
    if (!suggestion) return res.status(404).json({ error: "Sugerencia no encontrada" });

    suggestion.favorite = !suggestion.favorite;
    await suggestion.save();
    res.json({ message: "Estado favorito actualizado", favorite: suggestion.favorite });
  } catch (err) {
    res.status(500).json({ error: "Error al marcar favorito" });
  }
};

export const convertToHabit = async (req, res) => {
  try {
    const { id } = req.params;
    const suggestion = await Suggestion.findById(id);
    if (!suggestion) return res.status(404).json({ error: "Sugerencia no encontrada" });

    suggestion.converted = true;
    await suggestion.save();

    res.json({
      title: suggestion.title,
      reason: suggestion.reason,
      _id: suggestion._id,
      message: "Sugerencia lista para convertir en hábito"
    });
  } catch (err) {
    res.status(500).json({ error: "Error al convertir en hábito" });
  }
};
