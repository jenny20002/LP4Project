import express from "express";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { leaderboard } from "../controllers/leaderboardController.js";

const router = express.Router();

router.get("/", authMiddleware, leaderboard);

export default router;
