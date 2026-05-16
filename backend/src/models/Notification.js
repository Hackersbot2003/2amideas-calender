const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  notificationTime: { type: Date, required: true },
  message: { type: String },
  sent: { type: Boolean, default: false },
  sentAt: { type: Date },
  type: { type: String, enum: ['reminder', 'missed', 'motivational'], default: 'reminder' },
  createdAt: { type: Date, default: Date.now },
});

const aiHistorySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  rawPrompt: { type: String, required: true },
  parsedResponse: { type: mongoose.Schema.Types.Mixed },
  success: { type: Boolean, default: true },
  eventsCreated: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Event' }],
  createdAt: { type: Date, default: Date.now },
});

module.exports = {
  Notification: mongoose.model('Notification', notificationSchema),
  AIHistory: mongoose.model('AIHistory', aiHistorySchema),
};
