const Event = require('../models/Event');
const { Notification } = require('../models/Notification');

class EventService {
  async createEvent(userId, eventData) {
    const event = new Event({ userId, ...eventData });
    await event.save();

    // Schedule notification
    if (event.reminderBefore) {
      await this.scheduleNotification(userId, event);
    }

    return event;
  }

  async createRecurringEvents(userId, eventData, weeksAhead = 12) {
    const events = [];
    const { recurrencePattern, startDate, ...rest } = eventData;

    if (recurrencePattern?.type === 'weekly' && recurrencePattern?.days?.length > 0) {
      const dayMap = { Sunday: 0, Monday: 1, Tuesday: 2, Wednesday: 3, Thursday: 4, Friday: 5, Saturday: 6 };
      const start = new Date(startDate);
      const endLimit = recurrencePattern.endDate
        ? new Date(recurrencePattern.endDate)
        : new Date(start.getTime() + weeksAhead * 7 * 24 * 60 * 60 * 1000);

      for (const dayName of recurrencePattern.days) {
        const targetDay = dayMap[dayName];
        let current = new Date(start);

        // Find the first occurrence of this day
        while (current.getDay() !== targetDay) {
          current.setDate(current.getDate() + 1);
        }

        while (current <= endLimit) {
          const event = await this.createEvent(userId, {
            ...rest,
            startDate: current.toISOString().split('T')[0],
            endDate: current.toISOString().split('T')[0],
            recurring: true,
            recurrencePattern,
          });
          events.push(event);
          current.setDate(current.getDate() + 7);
        }
      }
    } else if (recurrencePattern?.type === 'daily') {
      const start = new Date(startDate);
      const endLimit = recurrencePattern.endDate
        ? new Date(recurrencePattern.endDate)
        : new Date(start.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 days

      let current = new Date(start);
      while (current <= endLimit) {
        const event = await this.createEvent(userId, {
          ...rest,
          startDate: current.toISOString().split('T')[0],
          endDate: current.toISOString().split('T')[0],
          recurring: true,
          recurrencePattern,
        });
        events.push(event);
        current.setDate(current.getDate() + (recurrencePattern.interval || 1));
      }
    } else {
      // Single event with recurring flag
      const event = await this.createEvent(userId, { ...eventData, startDate });
      events.push(event);
    }

    return events;
  }

  async scheduleNotification(userId, event) {
    try {
      const [hours, minutes] = event.startTime.split(':').map(Number);
      const eventStart = new Date(event.startDate);
      eventStart.setHours(hours, minutes, 0, 0);
      const notificationTime = new Date(eventStart.getTime() - event.reminderBefore * 60 * 1000);

      if (notificationTime > new Date()) {
        await Notification.create({
          userId,
          eventId: event._id,
          notificationTime,
          message: `${event.title} starts in ${event.reminderBefore} minutes`,
          type: 'reminder',
        });
      }
    } catch (err) {
      console.error('Failed to schedule notification:', err.message);
    }
  }

  async getEventsForDate(userId, date) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return await Event.find({
      userId,
      startDate: { $gte: startOfDay, $lte: endOfDay },
    }).sort({ startTime: 1 });
  }

  async getEventsForMonth(userId, year, month) {
    const startOfMonth = new Date(year, month - 1, 1);
    const endOfMonth = new Date(year, month, 0, 23, 59, 59);

    return await Event.find({
      userId,
      startDate: { $gte: startOfMonth, $lte: endOfMonth },
    }).sort({ startDate: 1, startTime: 1 });
  }

  async deleteEventsByQuery(userId, query) {
    const filter = { userId };
    if (query.title) {
      filter.title = { $regex: query.title, $options: 'i' };
    }
    if (query.date) {
      const date = new Date(query.date);
      const start = new Date(date); start.setHours(0, 0, 0, 0);
      const end = new Date(date); end.setHours(23, 59, 59, 999);
      filter.startDate = { $gte: start, $lte: end };
    }
    const result = await Event.deleteMany(filter);
    return result.deletedCount;
  }

  async updateEventsByQuery(userId, query, updateFields) {
    const filter = { userId };
    if (query.title) {
      filter.title = { $regex: query.title, $options: 'i' };
    }
    if (query.date) {
      const date = new Date(query.date);
      const start = new Date(date); start.setHours(0, 0, 0, 0);
      const end = new Date(date); end.setHours(23, 59, 59, 999);
      filter.startDate = { $gte: start, $lte: end };
    }
    const result = await Event.updateMany(filter, { $set: { ...updateFields, updatedAt: new Date() } });
    return result.modifiedCount;
  }

  async getAnalytics(userId, days = 30) {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const events = await Event.find({ userId, startDate: { $gte: since } });

    const total = events.length;
    const completed = events.filter(e => e.completed).length;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    const byCategory = {};
    const byDate = {};
    let studyHours = 0;

    events.forEach(e => {
      byCategory[e.category] = (byCategory[e.category] || 0) + 1;
      const dateKey = e.startDate.toISOString().split('T')[0];
      byDate[dateKey] = (byDate[dateKey] || { total: 0, completed: 0 });
      byDate[dateKey].total++;
      if (e.completed) byDate[dateKey].completed++;
      if (e.completed && e.endTime && e.startTime) {
        const [sh, sm] = e.startTime.split(':').map(Number);
        const [eh, em] = e.endTime.split(':').map(Number);
        studyHours += (eh * 60 + em - sh * 60 - sm) / 60;
      }
    });

    return {
      total,
      completed,
      completionRate,
      byCategory,
      byDate,
      studyHours: Math.round(studyHours * 10) / 10,
    };
  }
}

module.exports = new EventService();
