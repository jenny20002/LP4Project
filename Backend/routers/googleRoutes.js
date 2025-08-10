import express from 'express';
import { connectGoogle, handleCallback, syncHabitToCalendar, disconnectGoogle } from '../controllers/googleController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/connect', authMiddleware, connectGoogle);
router.post('/callback', authMiddleware, handleCallback);
router.post('/habits/:id/sync-calendar', authMiddleware, syncHabitToCalendar);
router.post('/disconnect', authMiddleware, disconnectGoogle);


export default router;