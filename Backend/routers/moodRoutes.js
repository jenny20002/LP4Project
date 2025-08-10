import express from "express";
import { createMood, getMoods } from "../controllers/moodController.js";
import { getSentimentStatus } from '../controllers/sentimentController.js';
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { validateBody } from "../middlewares/validate.js";
import { moodNoteSchema } from "../validators/moodValidator.js";

const router = express.Router();

router.post("/api/moods",authMiddleware,validateBody(moodNoteSchema),createMood);

router.get( "/api/moods",authMiddleware,getMoods);

router.get("/api/moods/sentiment-status", authMiddleware, getSentimentStatus); // <--- NUEVA

export default router;
