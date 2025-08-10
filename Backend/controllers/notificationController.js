import Notification from '../models/notificationModel.js';

export const getNotifications = async (req, res) => {
  const user = req.user;

  try {
    const notifications = await Notification.find({ userUid: user.uid })
      .sort({ sentAt: -1 })
      .populate('habitId', 'title'); // muestra el título del hábito

    res.status(200).json(notifications);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
