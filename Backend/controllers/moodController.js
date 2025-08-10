import MoodNote from "../models/moodNoteModel.js";
import User from "../models/userModel.js";

// POST /api/moods
export const createMood = async (req, res) => {
  const { note, emoji } = req.body;
  const userId = req.user.uid;

  // Busca el usuario por UID
  const user = await User.findOne({ uid: userId });
  if (!user) return res.status(404).json({ error: "User not found" });

  // Fecha de HOY, a las 00:00:00 (solo día, sin horas)
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Revisa si ya existe una nota para hoy
  const already = await MoodNote.findOne({
    user: user._id,
    date: { $gte: today, $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000) }
  });
  if (already) {
    return res.status(409).json({ error: "Mood note already exists for today" });
  }


  //NUEVO
   // Analiza sentimiento
  let sentiment = 'neu'; // Valor por defecto
  try {
    sentiment = await predictSentiment(note);
  } catch (err) {
    console.error('Error en análisis de sentimiento:', err);
  }


  // Crea la nota
  const mood = await MoodNote.create({
    user: user._id,
    note,
    emoji,
    date: today,
    sentiment //Campo nuevo
  });

  res.status(201).json({ data: mood });
};

// GET /api/moods?range=YYYY-MM-DD_YYYY-MM-DD
export const getMoods = async (req, res) => {
  const userId = req.user.uid;
  const user = await User.findOne({ uid: userId });
  if (!user) return res.status(404).json({ error: "User not found" });

  let query = { user: user._id };

  // Si filtra por rango
  if (req.query.range) {
    const [start, end] = req.query.range.split("_");
    if (start && end) {
      query.date = { $gte: new Date(start), $lte: new Date(end) };
    }
  }

  const moods = await MoodNote.find(query).sort({ date: -1 });
  res.json({ data: moods });
};
