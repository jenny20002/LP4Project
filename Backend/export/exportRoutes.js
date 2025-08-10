// export/exportRoutes.js
import express from 'express';
import { handleExport } from './exportController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/export', authMiddleware, handleExport);

export default router; 
