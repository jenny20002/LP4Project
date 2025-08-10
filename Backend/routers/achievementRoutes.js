// routers/achievementRoutes.js
import express from 'express';
import { getAchievements } from '../controllers/achievementController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = express.Router();

// GET /achievements
router.get('/achievements', authMiddleware, getAchievements);

export default router;
