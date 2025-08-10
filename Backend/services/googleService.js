import { google } from 'googleapis';
import User from '../models/userModel.js';

const dayMap = {
  Monday: 'MO',
  Tuesday: 'TU',
  Wednesday: 'WE',
  Thursday: 'TH',
  Friday: 'FR',
  Saturday: 'SA',
  Sunday: 'SU',
};

export async function createOrUpdateHabitEvent(userId, habit) {
  const user = await User.findOne({ uid: userId });
  if (!user || !user.googleRefreshToken) {
    throw new Error('Usuario no conectado con Google Calendar');
  }

  // Configurar cliente OAuth
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );
  oauth2Client.setCredentials({ refresh_token: user.googleRefreshToken });

  const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

  const startDate = new Date(habit.reminderTime);
  const endDate = new Date(startDate.getTime() + 30 * 60000); // 30 minutos después

  // Configurar recurrencia
  let recurrence = [];
  if (habit.frequency === 'Diario') {
    recurrence.push('RRULE:FREQ=DAILY');
  } else if (habit.frequency === 'Semanal' && habit.reminderDays?.length) {
    const byDays = habit.reminderDays.map(day => dayMap[day]).join(',');
    recurrence.push(`RRULE:FREQ=WEEKLY;BYDAY=${byDays}`);
  }

  const event = {
    summary: habit.title,
    description: habit.category || '',
    start: {
      dateTime: startDate.toISOString(),
      timeZone: 'UTC',
    },
    end: {
      dateTime: endDate.toISOString(),
      timeZone: 'UTC',
    },
    recurrence,
  };

  // Insertar o actualizar evento
  try {
    if (habit.googleEventId) {
      await calendar.events.update({
        calendarId: 'primary',
        eventId: habit.googleEventId,
        resource: event,
      });
    } else {
      const createdEvent = await calendar.events.insert({
        calendarId: 'primary',
        resource: event,
      });

      habit.googleEventId = createdEvent.data.id;
      await habit.save();
    }
  } catch (err) {
    if (err?.response?.data?.error === 'invalid_grant') {
      throw new Error('refresh_token inválido o expirado');
    }
    throw err;
  }
}
