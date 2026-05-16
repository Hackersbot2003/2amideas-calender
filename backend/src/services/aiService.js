const Groq = require('groq-sdk');
const OpenAI = require('openai');

class AIService {
  constructor() {
    this.provider = process.env.AI_PROVIDER || 'groq';
    this.initClient();
  }

  initClient() {
    if (this.provider === 'groq' && process.env.GROQ_API_KEY) {
      this.client = new Groq({ apiKey: process.env.GROQ_API_KEY });
      this.model = process.env.AI_MODEL || 'llama-3.3-70b-versatile';
    } else if (process.env.OPENAI_API_KEY) {
      this.client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
      this.model = 'gpt-4o-mini';
      this.provider = 'openai';
    }
  }

  getSystemPrompt() {
    const today = new Date().toISOString().split('T')[0];
    const dayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });

    return `You are an intelligent calendar assistant. Today is ${dayName}, ${today}.

Parse user natural language commands and return ONLY valid JSON (no markdown, no explanation).

Response format for single event:
{
  "intent": "create" | "update" | "delete" | "query" | "plan",
  "events": [
    {
      "title": "string",
      "description": "string or null",
      "category": "Coding" | "Study" | "Fitness" | "Work" | "Personal" | "Exam" | "Meeting" | "Other",
      "startDate": "YYYY-MM-DD",
      "endDate": "YYYY-MM-DD or null",
      "startTime": "HH:MM",
      "endTime": "HH:MM or null",
      "recurring": true | false,
      "recurrencePattern": {
        "type": "daily" | "weekly" | "monthly" | "custom" | null,
        "days": ["Monday", "Tuesday", ...] | [],
        "interval": 1,
        "endDate": "YYYY-MM-DD or null"
      },
      "reminderBefore": 15,
      "priority": "low" | "medium" | "high"
    }
  ],
  "message": "Human-friendly confirmation message",
  "deleteQuery": { "title": "...", "date": "YYYY-MM-DD" } | null,
  "updateQuery": { "title": "...", "date": "YYYY-MM-DD" } | null,
  "updateFields": { ... } | null
}

Rules:
- For recurring events, set recurring: true and fill recurrencePattern
- Times in 24hr format HH:MM
- Dates in YYYY-MM-DD format
- For "plan my X days for Y exam" — generate multiple daily study events spread over that period
- Default reminderBefore: 15 minutes
- For delete: set intent to "delete" and fill deleteQuery
- For update: set intent to "update", fill updateQuery and updateFields
- RETURN ONLY JSON, NO EXTRA TEXT`;
  }

  async parseCommand(prompt) {
    try {
      const messages = [
        { role: 'system', content: this.getSystemPrompt() },
        { role: 'user', content: prompt },
      ];

      let response;
      if (this.provider === 'groq') {
        response = await this.client.chat.completions.create({
          model: this.model,
          messages,
          temperature: 0.1,
          max_tokens: 2000,
          response_format: { type: 'json_object' },
        });
      } else {
        response = await this.client.chat.completions.create({
          model: this.model,
          messages,
          temperature: 0.1,
          max_tokens: 2000,
          response_format: { type: 'json_object' },
        });
      }

      const content = response.choices[0]?.message?.content;
      if (!content) throw new Error('No response from AI');

      const parsed = JSON.parse(content);
      return { success: true, data: parsed };
    } catch (error) {
      console.error('AI parse error:', error.message);
      return { success: false, error: error.message };
    }
  }

  async generateStudyPlan(examTitle, days, existingEvents = []) {
    const prompt = `Create a detailed ${days}-day study plan for "${examTitle}" exam.
Generate ${days} daily study sessions with:
- Progressive difficulty (basics → advanced → revision → mock tests)
- Varied topics each day
- 2-3 hour sessions
- Different focus areas

Return as JSON array of events.`;

    return await this.parseCommand(prompt);
  }

  async getProductivityInsights(events) {
    const summary = {
      total: events.length,
      completed: events.filter(e => e.completed).length,
      categories: {},
    };

    events.forEach(e => {
      summary.categories[e.category] = (summary.categories[e.category] || 0) + 1;
    });

    const prompt = `Based on this productivity data: ${JSON.stringify(summary)}, 
provide 3 actionable insights as JSON: {"insights": ["tip1", "tip2", "tip3"], "score": 0-100, "summary": "brief overview"}`;

    return await this.parseCommand(prompt);
  }
}

module.exports = new AIService();
