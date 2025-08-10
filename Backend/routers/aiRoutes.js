import express from 'express';
import { getDailySuggestion } from '../controllers/aiController.js';
import { getSuggestionWithMood } from '../controllers/aiController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/ai/suggest', authMiddleware, getDailySuggestion);

// HU-15 NUEVO ENDPOINT
router.get('/ai/suggest-mood', authMiddleware, getSuggestionWithMood);

export default router;
