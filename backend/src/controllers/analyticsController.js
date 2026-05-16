const eventService = require('../services/eventService');
const Event = require('../models/Event');

exports.getAnalytics = async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const analytics = await eventService.getAnalytics(req.user._id, parseInt(days));

    // Weekly breakdown
    const weeklyData = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const dayData = analytics.byDate[dateStr] || { total: 0, completed: 0 };
      weeklyData.push({
        date: dateStr,
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        total: dayData.total,
        completed: dayData.completed,
      });
    }

    res.json({
      success: true,
      analytics: {
        ...analytics,
        weeklyData,
        streak: req.user.streak || 0,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getDashboard = async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const [todayEvents, upcomingEvents, analytics] = await Promise.all([
      eventService.getEventsForDate(req.user._id, today),
      Event.find({ userId: req.user._id, startDate: { $gt: new Date() }, completed: false })
        .sort({ startDate: 1 }).limit(5),
      eventService.getAnalytics(req.user._id, 7),
    ]);

    res.json({
      success: true,
      dashboard: {
        todayEvents,
        upcomingEvents,
        analytics,
        streak: req.user.streak || 0,
        todayCompleted: todayEvents.filter(e => e.completed).length,
        todayTotal: todayEvents.length,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
