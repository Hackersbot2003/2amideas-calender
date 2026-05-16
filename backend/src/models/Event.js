const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters'],
  },
  description: { type: String, trim: true, maxlength: [500] },
  category: {
    type: String,
    enum: ['Coding', 'Study', 'Fitness', 'Work', 'Personal', 'Exam', 'Meeting', 'Other'],
    default: 'Other',
  },
  startDate: { type: Date, required: true },
  endDate: { type: Date },
  startTime: { type: String, required: true }, // "HH:MM"
  endTime: { type: String },
  recurring: { type: Boolean, default: false },
  recurrencePattern: {
    type: { type: String, enum: ['daily', 'weekly', 'monthly', 'custom'] },
    days: [{ type: String, enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] }],
    interval: { type: Number, default: 1 },
    endDate: { type: Date },
    count: { type: Number },
  },
  reminderBefore: { type: Number, default: 15 }, // minutes
  completed: { type: Boolean, default: false },
  completedAt: { type: Date },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  color: { type: String, default: '#6366f1' },
  parentEventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event' }, // for recurring instances
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

eventSchema.pre('save', function (next) {
  this.updatedAt = new Date();
  next();
});

// Category color mapping
eventSchema.pre('save', function (next) {
  const colorMap = {
    Coding: '#6366f1',
    Study: '#8b5cf6',
    Fitness: '#10b981',
    Work: '#f59e0b',
    Personal: '#ec4899',
    Exam: '#ef4444',
    Meeting: '#3b82f6',
    Other: '#64748b',
  };
  if (!this.color || this.isModified('category')) {
    this.color = colorMap[this.category] || '#64748b';
  }
  next();
});

module.exports = mongoose.model('Event', eventSchema);
