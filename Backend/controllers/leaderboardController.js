import { getLeaderboard } from "../services/leaderboardService.js";

export const leaderboard = async (req, res) => {
  const limit = parseInt(req.query.limit) || 20;
  const data = await getLeaderboard(limit);
  res.json({ leaderboard: data });
};
