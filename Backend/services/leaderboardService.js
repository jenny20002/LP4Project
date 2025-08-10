import User from "../models/userModel.js";
import Checkin from "../checkins/checkinModel.js";
import { calculateStreaks } from "../checkins/streakService.js";

// Devuelve top N usuarios ordenados por mejor racha
export async function getLeaderboard(limit = 20) {
  const users = await User.find();
  const data = await Promise.all(
    users.map(async user => {
      const checkins = await Checkin.find({ user: user.uid }).sort({ date: -1 });
      let streakBest = 0;
      if (checkins.length) {
        const dates = checkins.map(c => c.date);
        const { best } = calculateStreaks(dates);
        streakBest = best;
      }
      return {
        uid: user.uid,
        email: user.email,
        streakBest
      };
    })
  );
  data.sort((a, b) => b.streakBest - a.streakBest);
  return data.slice(0, limit);
}
