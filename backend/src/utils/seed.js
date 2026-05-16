require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Event = require('../models/Event');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clean up
    await User.deleteMany({ email: 'demo@example.com' });

    // Create demo user
    const user = await User.create({
      name: 'Alex Dev',
      email: 'demo@example.com',
      password: 'demo1234',
      preferences: { theme: 'dark' },
    });

    console.log('Demo user created: demo@example.com / demo1234');

    // Create sample events
    const today = new Date();
    const events = [
      {
        userId: user._id,
        title: 'LeetCode Contest',
        category: 'Coding',
        startDate: new Date(today.getFullYear(), today.getMonth(), today.getDate()),
        startTime: '08:00',
        endTime: '09:00',
        recurring: true,
        recurrencePattern: { type: 'weekly', days: ['Sunday'] },
        reminderBefore: 15,
        priority: 'high',
      },
      {
        userId: user._id,
        title: 'DSA Practice',
        category: 'Study',
        startDate: new Date(today.getFullYear(), today.getMonth(), today.getDate()),
        startTime: '19:00',
        endTime: '21:00',
        reminderBefore: 15,
        priority: 'high',
      },
      {
        userId: user._id,
        title: 'Morning Gym',
        category: 'Fitness',
        startDate: new Date(today.getFullYear(), today.getMonth(), today.getDate()),
        startTime: '06:00',
        endTime: '07:00',
        completed: true,
        reminderBefore: 10,
        priority: 'medium',
      },
      {
        userId: user._id,
        title: 'Robotics Exam',
        category: 'Exam',
        startDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 5),
        startTime: '09:00',
        endTime: '12:00',
        reminderBefore: 60,
        priority: 'high',
      },
      {
        userId: user._id,
        title: 'Team Standup',
        category: 'Meeting',
        startDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1),
        startTime: '10:00',
        endTime: '10:30',
        reminderBefore: 5,
        priority: 'medium',
      },
    ];

    await Event.insertMany(events);
    console.log(`Created ${events.length} demo events`);

    await mongoose.disconnect();
    console.log('✅ Seed complete!');
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
};

seed();
