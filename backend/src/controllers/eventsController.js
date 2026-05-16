const Event = require('../models/Event');
const eventService = require('../services/eventService');

exports.getEvents = async (req, res) => {
  try {
    const { year, month, date, limit = 50 } = req.query;
    let events;

    if (date) {
      events = await eventService.getEventsForDate(req.user._id, date);
    } else if (year && month) {
      events = await eventService.getEventsForMonth(req.user._id, parseInt(year), parseInt(month));
    } else {
      const today = new Date();
      events = await Event.find({ userId: req.user._id, startDate: { $gte: today } })
        .sort({ startDate: 1, startTime: 1 })
        .limit(parseInt(limit));
    }

    res.json({ success: true, events, count: events.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getEvent = async (req, res) => {
  try {
    const event = await Event.findOne({ _id: req.params.id, userId: req.user._id });
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    res.json({ success: true, event });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createEvent = async (req, res) => {
  try {
    const event = await eventService.createEvent(req.user._id, req.body);
    res.status(201).json({ success: true, event });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateEvent = async (req, res) => {
  try {
    const event = await Event.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { ...req.body, updatedAt: new Date() },
      { new: true, runValidators: true }
    );
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    res.json({ success: true, event });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteEvent = async (req, res) => {
  try {
    const event = await Event.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    res.json({ success: true, message: 'Event deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.markComplete = async (req, res) => {
  try {
    const event = await Event.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { completed: true, completedAt: new Date() },
      { new: true }
    );
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    res.json({ success: true, event });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getTodayEvents = async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const events = await eventService.getEventsForDate(req.user._id, today);
    res.json({ success: true, events });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getUpcoming = async (req, res) => {
  try {
    const now = new Date();
    const events = await Event.find({
      userId: req.user._id,
      startDate: { $gte: now },
      completed: false,
    }).sort({ startDate: 1, startTime: 1 }).limit(10);
    res.json({ success: true, events });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
