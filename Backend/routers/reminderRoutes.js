import express from 'express';
import { setReminder } from '../controllers/reminderController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.put('/habits/:id/reminder', authMiddleware, setReminder);

export default router;
