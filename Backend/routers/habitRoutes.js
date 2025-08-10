import express from 'express';
import {
  createHabit,
  getHabits,
  updateHabit,
  deleteHabit
} from '../controllers/habitController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { registerNumericCheckin } from '../controllers/numericCheckinController.js';

const router = express.Router();


router.post('/', authMiddleware, createHabit);
router.get('/', authMiddleware, getHabits);
router.put('/:id', authMiddleware, updateHabit);
router.delete('/:id', authMiddleware, deleteHabit);


// Registrar check-in numérico (HU-19)
router.post('/:id/checkins/number', authMiddleware, registerNumericCheckin);


export default router;