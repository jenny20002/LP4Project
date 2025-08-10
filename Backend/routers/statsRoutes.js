import express from 'express';
import { getOverview, getObjectivesProgress } from '../controllers/statsController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/overview', authMiddleware, getOverview);

router.get('/objectives', authMiddleware, getObjectivesProgress); //NUEVA HU-19

export default router;
