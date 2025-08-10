import { google } from 'googleapis';
import User from '../models/userModel.js';
import Habit from '../models/habitModel.js';
import { oauth2Client, getAuthUrl } from '../utils/googleOAuth.js';
import { createOrUpdateHabitEvent } from '../services/googleService.js';

// Paso 1: Iniciar flujo OAuth
export const connectGoogle = (req, res) => {
  const url = getAuthUrl();
  console.log('[connectGoogle] URL generada:', url);
  res.json({ url });
};

// Paso 2: Callback con código de autorización
export const handleCallback = async (req, res) => {
  const code = req.body.code;
  const uid = req.user?.uid;

  console.log('[handleCallback] Llega request. code:', code, 'uid:', uid);

  if (!code) return res.status(400).json({ error: 'No se recibió el código de autorización' });
  if (!uid) return res.status(401).json({ error: 'Usuario no autenticado' });

  try {
    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);

    console.log('[handleCallback] Tokens recibidos:', tokens);

    const user = await User.findOneAndUpdate(
      { uid },
      { googleRefreshToken: tokens.refresh_token },
      { upsert: true, new: true }
    );
    console.log('[handleCallback] Usuario actualizado con token:', user?.uid);

    res.status(200).json({ message: 'Autorización con Google Calendar completada correctamente' });
  } catch (err) {
    console.error('❌ Error en callback de Google:', err);
    res.status(500).json({ error: 'Error al procesar el código de Google. Intenta de nuevo.' });
  }
};

// Paso 3: Sincronizar hábito específico al calendario
export const syncHabitToCalendar = async (req, res) => {
  try {
    const { uid } = req.user;
    const habit = await Habit.findOne({ _id: req.params.id, uid });

    if (!habit) return res.status(404).json({ error: 'Hábito no encontrado' });

    await createOrUpdateHabitEvent(uid, habit);
    res.json({ success: true, message: 'Hábito sincronizado con Google Calendar' });

  } catch (err) {
    console.error('❌ Error al sincronizar hábito con Calendar:', err);

    if (err.message.includes('refresh_token inválido') || err.message.includes('invalid_grant')) {
      return res.status(401).json({
        error: 'Tu conexión con Google ha expirado o fue revocada. Vuelve a conectar tu cuenta.',
        reconnect: true,
      });
    }

    res.status(500).json({ error: 'Error sincronizando hábito con Google Calendar' });
  }
};


//Desconectar Google 
export const disconnectGoogle = async (req, res) => {
  try {
    const { uid } = req.user;
    const user = await User.findOne({ uid });

    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    user.googleRefreshToken = null;
    await user.save();

    console.log(`[disconnectGoogle] Token de Google eliminado para usuario ${uid}`);
    res.status(200).json({ message: 'Cuenta de Google desconectada exitosamente' });
  } catch (err) {
    console.error('❌ Error al desconectar Google:', err);
    res.status(500).json({ error: 'Error al desconectar de Google Calendar' });
  }
};
