import MoodNote from "../models/moodNoteModel.js";
import User from "../models/userModel.js";

export const getSentimentStatus = async (req, res) => {
  const userId = req.user.uid;
  const user = await User.findOne({ uid: userId });
  if (!user) return res.status(404).json({ error: "User not found" });

  const moods = await MoodNote.find({ user: user._id });
  if (!moods.length) return res.json({ sentiment: 'neu', stats: { pos: 0, neu: 0, neg: 0, total: 0 } });

  const stats = { pos: 0, neu: 0, neg: 0 };
  for (const m of moods) {
    if (stats[m.sentiment] !== undefined) stats[m.sentiment]++;
    else stats['neu']++;
  }
  const total = moods.length;
  const sentiment = Object.keys(stats).reduce((a, b) => stats[a] > stats[b] ? a : b);

  res.json({ sentiment, stats: { ...stats, total } });
};
