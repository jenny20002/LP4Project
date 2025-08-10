import express from 'express';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import {
  getSuggestionsHistory,
  toggleFavorite,
  convertToHabit
} from '../controllers/suggestionController.js';

const router = express.Router();

router.get('/history', authMiddleware, getSuggestionsHistory);
router.patch('/favorite/:id', authMiddleware, toggleFavorite);
router.post('/convert/:id', authMiddleware, convertToHabit);

export default router;
