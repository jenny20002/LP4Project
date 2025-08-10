import User from '../models/userModel.js';
import Suggestion from '../models/suggestionModel.js';
import redis from '../config/redis.js';
import { GoogleGenerativeAI } from "@google/generative-ai";
import MoodNote from '../models/moodNoteModel.js';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Función de reintento para modelos sobrecargados
async function tryGenerateContent(model, prompt, retries = 3, delay = 1000) {
  for (let i = 0; i < retries; i++) {
    try {
      return await model.generateContent(prompt);
    } catch (err) {
      if (err.status === 503 && i < retries - 1) {
        console.warn(`Gemini sobrecargado, reintentando... (${i + 1}/${retries})`);
        await new Promise(res => setTimeout(res, delay));
      } else {
        throw err;
      }
    }
  }
}

// HU-14: Sugerencia diaria
export const getDailySuggestion = async (req, res) => {
  try {
    const { uid } = req.user;
    const user = await User.findOne({ uid });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const cacheKey = `suggestion:${user._id}:${today.toISOString().split('T')[0]}`;

    const cached = await redis.get(cacheKey);
    if (cached) return res.json(JSON.parse(cached));

    const prompt = `
Eres un coach de hábitos personales. Sugiere al usuario un hábito simple y positivo para realizar hoy.

Datos del usuario:
- Nombre: ${user.name || "Sin nombre"}
- Hábitos recientes: ${user.habits && user.habits.length > 0 ? user.habits.map(h => h.title).join(', ') : 'Ninguno registrado'}

Devuelve SOLO un objeto JSON con dos campos: 
"title" (título del hábito, máximo 9 palabras) y "reason" (explica brevemente el porqué, máximo 40 palabras).

Ejemplo: { "title": "Bebe agua al despertar", "reason": "Te ayuda a activar el metabolismo y sentirte mejor durante el día." }
Solo responde el objeto JSON, sin ningún comentario ni saludo.
`;

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await tryGenerateContent(model, prompt);
    const response = await result.response;

    let suggestionObj;
    try {
      const text = response.text().replace(/`{1,3}json|`{1,3}/g, '').trim();
      suggestionObj = JSON.parse(text);
    } catch (e) {
      console.warn("Respuesta de Gemini malformada, usando sugerencia de respaldo.");
      suggestionObj = {
        title: "Respira profundamente",
        reason: "Cuando el sistema falla, también necesitamos un momento de calma. 😉"
      };
    }

    const suggestion = await Suggestion.create({
      user: user._id,
      title: suggestionObj.title,
      reason: suggestionObj.reason,
      date: today
    });

    await redis.set(cacheKey, JSON.stringify({
      _id: suggestion._id,
      title: suggestion.title,
      reason: suggestion.reason,
      date: suggestion.date
    }), 'EX', 60 * 60 * 24);

    res.json({
      _id: suggestion._id,
      title: suggestion.title,
      reason: suggestion.reason,
      date: suggestion.date
    });
  } catch (err) {
    console.error('Error en getDailySuggestion:', err.message || err);
    if (err.status === 503) {
      return res.status(503).json({ error: 'El modelo de IA está sobrecargado. Intenta de nuevo más tarde.' });
    }
    res.status(500).json({ error: 'Error generando sugerencia' });
  }
};

// HU-15: Sugerencia basada en ánimo
export const getSuggestionWithMood = async (req, res) => {
  try {
    const { uid } = req.user;
    const user = await User.findOne({ uid });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const days = parseInt(req.query.days, 10) || 3;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const from = new Date(today);
    from.setDate(today.getDate() - days + 1);

    const moods = await MoodNote.find({
      user: user._id,
      date: { $gte: from, $lte: today },
      sentiment: { $in: ['pos', 'neu', 'neg'] }
    }).sort({ date: -1 });

    let moodSummary = "neutral";
    if (moods.length > 0) {
      const count = { pos: 0, neu: 0, neg: 0 };
      moods.forEach(m => { count[m.sentiment]++; });
      const top = Object.entries(count).sort((a, b) => b[1] - a[1])[0][0];
      moodSummary = top === 'pos' ? "positivo" : (top === 'neg' ? "negativo" : "neutral");
    }

    const cacheKey = `suggestionmood:${user._id}:${today.toISOString().split('T')[0]}:${days}`;
    const cached = await redis.get(cacheKey);
    if (cached) return res.json(JSON.parse(cached));

    const prompt = `
Eres un coach de hábitos. Sugiere un hábito diario adaptado al estado de ánimo reciente del usuario.

Datos:
- Ánimo predominante en los últimos ${days} días: ${moodSummary}
- Emoji: ${moods[0]?.emoji || "No disponible"}
- Nota de hoy: ${moods[0]?.note || "Sin nota"}

Requisitos:
1. El título debe ser corto (max 9 palabras).
2. El campo "reason" debe explicar por qué se recomienda ese hábito, *mencionando explícitamente* el ánimo detectado (ej: "basado en tu ánimo positivo", "teniendo en cuenta que has estado neutral", etc), max 45 palabras.
3. El campo "badge" debe ir siempre con el valor: "basado en tu ánimo".

Responde SOLO un JSON con los campos:
{ "title": "...", "reason": "...", "badge": "basado en tu ánimo" }
`;

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await tryGenerateContent(model, prompt);
    const response = await result.response;

    let suggestionObj;
    try {
      const text = response.text().replace(/`{1,3}json|`{1,3}/g, '').trim();
      suggestionObj = JSON.parse(text);
    } catch (e) {
      console.warn("Respuesta de Gemini malformada, usando sugerencia de respaldo.");
      suggestionObj = {
        title: "Toma un momento para ti",
        reason: `Basado en tu ánimo ${moodSummary}, un pequeño respiro puede ayudarte.`,
        badge: "basado en tu ánimo"
      };
    }

    const suggestion = await Suggestion.create({
      user: user._id,
      title: suggestionObj.title,
      reason: suggestionObj.reason,
      date: today,
      badge: suggestionObj.badge
    });

    await redis.set(cacheKey, JSON.stringify({
      _id: suggestion._id,
      title: suggestion.title,
      reason: suggestion.reason,
      date: suggestion.date,
      badge: suggestionObj.badge
    }), 'EX', 60 * 60 * 24);

    res.json({
      _id: suggestion._id,
      title: suggestion.title,
      reason: suggestion.reason,
      date: suggestion.date,
      badge: suggestionObj.badge
    });

  } catch (err) {
    console.error('Error en getSuggestionWithMood:', err.message || err);
    if (err.status === 503) {
      return res.status(503).json({ error: 'El modelo de IA está sobrecargado. Intenta más tarde.' });
    }
    res.status(500).json({ error: 'Error generando sugerencia basada en ánimo' });
  }
};
