# ✦ AI Calendar — Intelligent Productivity Assistant

A production-quality AI-powered mobile productivity app built with React Native (Expo) and Node.js. Schedule events, set reminders, create recurring tasks, and plan study sessions — all through natural language.

---

## 🎯 Features

### 🤖 AI Natural Language Processing
- Type prompts like a human: *"Add robotics exam on 25 May at 9 AM"*
- Recurring event detection: *"LeetCode every Sunday 8-9 AM, remind 15 min before"*
- AI study planning: *"Plan my next 10 days for robotics exam"*
- Delete/update by description: *"Delete tomorrow gym session"*
- Powered by **Groq (Llama 3.3 70B)** with OpenAI fallback

### 📅 Calendar & Events
- Month/week/day views via `react-native-calendars`
- Color-coded event categories
- Multi-dot calendar markers per date
- Recurring event support (daily, weekly, custom days)
- Swipe-to-complete and delete actions

### 🔔 Notifications
- Local push notifications via Expo Notifications
- Per-event reminder scheduling (N minutes before)
- Upcoming & missed alert tracking

### 📊 Analytics
- 7/30-day productivity stats
- Weekly bar chart with completion breakdown
- Category distribution view
- Completion rate ring chart
- AI-generated productivity insights
- Streak tracking

### 🍅 Bonus Features
- **Pomodoro Timer** — 25/5/15 min focus sessions with session counting
- **Habit Tracker** — 7-day grid with auto-streak calculation
- **Focus Mode** — distraction-free session screen

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Mobile | React Native + Expo (SDK 50) |
| Navigation | Expo Router (file-based) |
| State | Zustand |
| UI | NativeWind + custom glassmorphism components |
| Animations | Expo Linear Gradient, React Native Reanimated |
| Backend | Node.js + Express.js |
| Database | MongoDB Atlas + Mongoose |
| AI | Groq SDK (Llama 3.3 70B) / OpenAI fallback |
| Auth | JWT |
| Notifications | Expo Notifications |
| Calendar | react-native-calendars |


## 📝 License

MIT — free to use, modify, and distribute.
