import cron from 'node-cron';
import Habit from '../models/habitModel.js';
import User from '../models/userModel.js';
import Notification from '../models/notificationModel.js';
import sgMail from '@sendgrid/mail';
import { getIO } from '../socket.js';

// Configura la API key de SendGrid desde tu .env
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

// Función para enviar el correo
const sendEmail = async (to, subject, html) => {
  try {
    await sgMail.send({
      to,
      from: process.env.SENDGRID_FROM_EMAIL,
      subject,
      html,
    });
    console.log(`✅ Correo enviado a: ${to}`);
  } catch (err) {
    console.error('❌ Error enviando email:', err);
  }
};

// Tarea cron: ejecuta cada minuto
cron.schedule('* * * * *', async () => {
  const now = new Date();
  const fiveBefore = new Date(now.getTime() - 5 * 60000);
  const fiveAfter = new Date(now.getTime() + 5 * 60000);

  console.log('🔄 Cron ejecutándose...');
  console.log('🕒 Hora actual (UTC):', now.toISOString());
  console.log('⏳ Buscando hábitos entre:', fiveBefore.toISOString(), 'y', fiveAfter.toISOString());

  try {
    const habits = await Habit.find({
      reminderTime: { $gte: fiveBefore, $lte: fiveAfter },
    });

    console.log(`📌 Hábitos encontrados: ${habits.length}`);

    const io = getIO();
    const today = now.toLocaleDateString('en-US', { weekday: 'long' }); // e.g., 'Wednesday'

    for (const habit of habits) {
      // Validación para hábitos semanales
      if (habit.frequency === 'Semanal' && (!habit.reminderDays || !habit.reminderDays.includes(today))) {
        continue;
      }

      console.log(`📋 Procesando hábito: ${habit.title}, UID: ${habit.uid}`);

      const user = await User.findOne({ uid: habit.uid });

      if (!user) {
        console.warn(`⚠️ Usuario no encontrado con UID: ${habit.uid}`);
        continue;
      }

      console.log(`👤 Usuario encontrado: ${user.email}`);

      if (habit.reminderChannel.includes('email') && user.email) {
        console.log(`✉️ Enviando email a: ${user.email}`);
        await sendEmail(
          user.email,
          '⏰ Recordatorio de hábito',
          `<strong>¡Es hora de realizar tu hábito: ${habit.title}!</strong>`
        );

        await Notification.create({
          userUid: user.uid,
          habitId: habit._id,
          message: `¡Es hora de hacer tu hábito: ${habit.title}!`,
          channel: 'email'
        });
      }

      if (habit.reminderChannel.includes('inapp')) {
        console.log(`📲 Enviando notificación in-app al UID: ${user.uid}`);
        io.to(user.uid).emit('reminder', {
          habitId: habit._id,
          message: `¡Es hora de hacer tu hábito: ${habit.title}!`,
        });
      }

      if (habit.frequency === 'Diario') {
        habit.reminderTime = new Date(habit.reminderTime.getTime() + 24 * 60 * 60 * 1000);
        await habit.save();
      } else {
        habit.reminderTime = null;
        habit.reminderChannel = [];
        await habit.save();
      }
    }
  } catch (err) {
    console.error('❌ Error en cron de recordatorios:', err);
  }
});
