import jwt from 'jsonwebtoken';
import Share from '../models/shareModel.js';
import Habit from '../models/habitModel.js';
import Checkin from '../checkins/checkinModel.js';
import Achievement from '../models/achievementModel.js';
import { calculateStreaks } from '../checkins/streakService.js';

// POST /api/share
export const createShare = async (req, res) => {
  try {
    const { habitId } = req.body;
    const user = req.user.uid;

    // Validar hábito
    const habit = await Habit.findOne({ _id: habitId, uid: user });
    if (!habit) return res.status(404).json({ error: 'Habit not found' });

    // Calcular streak
    const checkins = await Checkin.find({ habitId, user }).sort({ date: -1 });
    const dates = checkins.map(c => c.date);
    const streaks = calculateStreaks(dates);

    // Buscar logros (puedes filtrar solo de ese hábito)
    const achievements = await Achievement.find({ user, habitId });

    // Generar token JWT válido por 7 días
    const expiresIn = 60 * 60 * 24 * 7; // 7 días en segundos
    const token = jwt.sign(
      { habitId, user, streak: streaks.current, exp: Math.floor(Date.now() / 1000) + expiresIn },
      process.env.JWT_SECRET
    );

    // Guardar snapshot (puedes poner una url dummy, el FE sube la imagen real)
    const expiresAt = new Date(Date.now() + expiresIn * 1000);

    // Borrar shares anteriores del mismo hábito/usuario (opcional)
    await Share.deleteMany({ user, habitId });

    // Crear Share
    const share = await Share.create({
      user,
      habitId,
      achievementIds: achievements.map(a => a._id),
      streak: streaks.current,
      streakBest: streaks.best,
      snapshotUrl: req.body.snapshotUrl || '',
      token,
      expiresAt
    });

    res.status(201).json({
      link: `${process.env.PUBLIC_URL || 'http://localhost:3000'}/share/${token}`,
      token,
      shareId: share._id
    });
  } catch (err) {
    console.error('[createShare] error:', err);
    res.status(500).json({ error: 'Error al compartir progreso.' });
  }
};

// GET /api/share/:token
export const getShare = async (req, res) => {
  try {
    const { token } = req.params;
    // Verificar JWT
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (e) {
      return res.status(401).json({ error: 'Link inválido o expirado.' });
    }
    // Buscar share en DB (valida expiración y existencia)
    const share = await Share.findOne({ token }).populate('habitId').populate('achievementIds');
    if (!share) return res.status(404).json({ error: 'Progreso compartido no encontrado.' });
    if (new Date() > share.expiresAt) return res.status(410).json({ error: 'El link ha expirado.' });

    // Estructura bonita para el FE
    res.json({
      user: share.user,
      habit: {
        title: share.habitId.title,
        category: share.habitId.category
      },
      streak: share.streak,
      streakBest: share.streakBest,
      achievements: share.achievementIds.map(a => ({
        title: a.title,
        description: a.description,
        date: a.date
      })),
      snapshotUrl: share.snapshotUrl
    });
  } catch (err) {
    console.error('[getShare] error:', err);
    res.status(500).json({ error: 'Error al obtener progreso compartido.' });
  }
};
