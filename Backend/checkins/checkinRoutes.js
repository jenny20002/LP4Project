
import express from 'express';
import { getCheckins, createCheckin } from './checkinController.js'; 
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.post('/habits/:id/checkins', authMiddleware, createCheckin);
router.get('/checkins', authMiddleware, getCheckins);

export default router;