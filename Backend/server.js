
import 'dotenv/config';  

import express from 'express';
import mongoose from 'mongoose';
import morgan from 'morgan';
import cors from 'cors';

import authRoutes from './routers/authRoutes.js';
import userRoutes from './routers/userRoutes.js';
import habitRoutes from './routers/habitRoutes.js';
import checkinRoutes from './checkins/checkinRoutes.js';
import statsRoutes from './routers/statsRoutes.js';
import reminderRoutes from './routers/reminderRoutes.js';
import notificationRoutes from './routers/notificationRoutes.js';
import googleRoutes from './routers/googleRoutes.js';
import moodRoutes from './routers/moodRoutes.js';
import aiRoutes from './routers/aiRoutes.js';
import suggestionRoutes from './routers/suggestionRoutes.js';
import achievementRoutes from './routers/achievementRoutes.js';
import shareRoutes from './routers/shareRoutes.js';
import exportRoutes from './export/exportRoutes.js';
import friendRoutes from "./routers/friendRoutes.js";
import leaderboardRoutes from "./routers/leaderboardRoutes.js";
import categoryRoutes from './routers/categoryRoutes.js';





import http from 'http';
import { Server } from 'socket.io';
import { init } from './socket.js';

import './reminders/reminderJob.js';

const { PORT = 5000, MONGO_URL } = process.env;
if (!MONGO_URL) throw new Error('MONGO_URL is not defined');

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Rutas
app.use('/auth', authRoutes);            // HU-01
app.use('/api/users', userRoutes);       // HU-01 y HU-08
app.use('/api/habits', habitRoutes);     // HU-02 y HU-05
app.use(shareRoutes); // HU-10 
app.use(checkinRoutes);                  // HU-03
app.use('/api/stats', statsRoutes);      // HU-04
app.use(reminderRoutes);                 // HU-06
app.use(notificationRoutes);             // HU-06
app.use('/integrations/google', googleRoutes); // HU-07
app.use(achievementRoutes); //HU-09
app.use(aiRoutes); // HU-11 y HU-15
app.use('/api/suggestions', suggestionRoutes);// HU-12
app.use(moodRoutes); // HU-13 y HU-14
app.use('/api', exportRoutes); //  HU-16
app.use('/api/categories', categoryRoutes); //HU-18
app.use("/friends", friendRoutes);//HU-20
app.use("/leaderboard", leaderboardRoutes);//HU-20

// Conexión a Mongo y arranque de servidor + socket.io
mongoose
  .connect(MONGO_URL)
  .then(() => {
    console.log('✅ MongoDB connected');

    const server = http.createServer(app);
    const io = new Server(server, { cors: { origin: '*' } });
    init(io);

    server.listen(PORT, () => {
      console.log(`🚀 Server corriendo en el puerto ${PORT}`);
    });
  })
  .catch(err => {
    console.error('❌ Error al conectar MongoDB:', err);
    process.exit(1);
  });
