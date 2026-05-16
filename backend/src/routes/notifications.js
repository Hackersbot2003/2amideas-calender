// routes/notifications.js
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { Notification } = require('../models/Notification');

router.use(protect);

router.get('/', async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.user._id })
      .populate('eventId', 'title category startTime startDate')
      .sort({ notificationTime: 1 })
      .limit(20);
    res.json({ success: true, notifications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/upcoming', async (req, res) => {
  try {
    const now = new Date();
    const notifications = await Notification.find({
      userId: req.user._id,
      notificationTime: { $gte: now },
      sent: false,
    }).populate('eventId').sort({ notificationTime: 1 }).limit(10);
    res.json({ success: true, notifications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
