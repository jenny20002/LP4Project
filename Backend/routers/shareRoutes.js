import express from 'express';
import { createShare, getShare } from '../controllers/shareController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Crear share (protegido, usuario logueado)
router.post('/api/share', authMiddleware, createShare);

// Obtener share público (no requiere login)
router.get('/share/:token', getShare);

export default router;
