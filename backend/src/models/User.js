const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [50, 'Name cannot exceed 50 characters'],
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Invalid email'],
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false,
  },
  preferences: {
    theme: { type: String, enum: ['dark', 'light'], default: 'dark' },
    notificationsEnabled: { type: Boolean, default: true },
    defaultReminderMinutes: { type: Number, default: 15 },
    workingHoursStart: { type: String, default: '09:00' },
    workingHoursEnd: { type: String, default: '22:00' },
    weekStartDay: { type: Number, default: 1 },
  },
  timezone: { type: String, default: 'Asia/Kolkata' },
  pushToken: { type: String },
  streak: { type: Number, default: 0 },
  lastActiveDate: { type: Date },
  createdAt: { type: Date, default: Date.now },
});

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
