// controllers/achievementController.js
import Achievement from '../models/achievementModel.js';

// Listar todos los logros del usuario autenticado
export async function getAchievements(req, res) {
  try {
    const achievements = await Achievement.find({ user: req.user.uid }).sort({ date: -1 });
    res.json(achievements);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
