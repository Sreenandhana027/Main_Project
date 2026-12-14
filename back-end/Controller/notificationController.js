const Notification = require("../models/Notification");

// GET ALL NOTIFICATIONS (newest first)
exports.getNotifications = async (req, res) => {
  try {
    const userMail = req.user?.userMail || "";
    const notifications = await Notification.find()
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    const formatted = notifications.map((n) => ({
      ...n,
      isRead: userMail ? Array.isArray(n.readBy) && n.readBy.includes(userMail) : false,
    }));

    res.status(200).json({
      success: true,
      data: formatted,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// MARK SINGLE NOTIFICATION AS READ
exports.markNotificationRead = async (req, res) => {
  try {
    const userMail = req.user?.userMail;
    if (!userMail) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    await Notification.findByIdAndUpdate(req.params.id, {
      $addToSet: { readBy: userMail },
    });

    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// MARK ALL NOTIFICATIONS AS READ
exports.markAllNotificationsRead = async (req, res) => {
  try {
    const userMail = req.user?.userMail;
    if (!userMail) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    await Notification.updateMany(
      { readBy: { $ne: userMail } },
      { $addToSet: { readBy: userMail } }
    );

    res.status(200).json({ success: true, message: "All notifications marked as read" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
