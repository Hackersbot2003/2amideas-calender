const aiService = require('../services/aiService');
const eventService = require('../services/eventService');
const { AIHistory } = require('../models/Notification');

exports.parseCommand = async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt?.trim()) {
      return res.status(400).json({ success: false, message: 'Prompt is required' });
    }

    const aiResult = await aiService.parseCommand(prompt);
    if (!aiResult.success) {
      return res.status(500).json({ success: false, message: 'AI parsing failed', error: aiResult.error });
    }

    const parsed = aiResult.data;
    const createdEvents = [];
    let deletedCount = 0;
    let updatedCount = 0;

    // Execute intent
    if (parsed.intent === 'create' && parsed.events?.length > 0) {
      for (const eventData of parsed.events) {
        if (eventData.recurring && eventData.recurrencePattern?.days?.length > 0) {
          const events = await eventService.createRecurringEvents(req.user._id, eventData);
          createdEvents.push(...events);
        } else {
          const event = await eventService.createEvent(req.user._id, eventData);
          createdEvents.push(event);
        }
      }
    } else if (parsed.intent === 'delete' && parsed.deleteQuery) {
      deletedCount = await eventService.deleteEventsByQuery(req.user._id, parsed.deleteQuery);
    } else if (parsed.intent === 'update' && parsed.updateQuery) {
      updatedCount = await eventService.updateEventsByQuery(
        req.user._id,
        parsed.updateQuery,
        parsed.updateFields || {}
      );
    } else if (parsed.intent === 'plan' && parsed.events?.length > 0) {
      for (const eventData of parsed.events) {
        const event = await eventService.createEvent(req.user._id, eventData);
        createdEvents.push(event);
      }
    }

    // Log AI history
    await AIHistory.create({
      userId: req.user._id,
      rawPrompt: prompt,
      parsedResponse: parsed,
      success: true,
      eventsCreated: createdEvents.map(e => e._id),
    });

    res.json({
      success: true,
      intent: parsed.intent,
      message: parsed.message || buildConfirmationMessage(parsed.intent, createdEvents.length, deletedCount, updatedCount),
      data: {
        events: createdEvents,
        deletedCount,
        updatedCount,
        parsed,
      },
    });
  } catch (error) {
    console.error('AI command error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getHistory = async (req, res) => {
  try {
    const history = await AIHistory.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20);
    res.json({ success: true, history });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getInsights = async (req, res) => {
  try {
    const Event = require('../models/Event');
    const events = await Event.find({ userId: req.user._id }).limit(100);
    const result = await aiService.getProductivityInsights(events);
    res.json({ success: true, data: result.data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

function buildConfirmationMessage(intent, created, deleted, updated) {
  if (intent === 'create' || intent === 'plan') return `✅ Created ${created} event${created !== 1 ? 's' : ''} successfully`;
  if (intent === 'delete') return `🗑️ Deleted ${deleted} event${deleted !== 1 ? 's' : ''}`;
  if (intent === 'update') return `✏️ Updated ${updated} event${updated !== 1 ? 's' : ''}`;
  return '✅ Done!';
}
