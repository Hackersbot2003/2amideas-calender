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

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)
- Groq API key (free at [console.groq.com](https://console.groq.com))
- Expo CLI: `npm install -g expo-cli`
- Expo Go app on your phone (or iOS/Android simulator)

---

## ⚙️ Backend Setup

```bash
cd ai-calendar-app/backend

# Install dependencies
npm install

# Copy and configure environment
cp .env.example .env
# Edit .env with your values (see below)

# Seed demo data (optional)
npm run seed

# Start development server
npm run dev
```

### Backend `.env` Configuration

```env
PORT=5000
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@cluster.mongodb.net/ai-calendar?retryWrites=true&w=majority
JWT_SECRET=your_long_random_secret_here_min_32_chars
JWT_EXPIRES_IN=7d

# Choose ONE AI provider:
GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxxxxxxxxxx
# OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxx

AI_PROVIDER=groq
AI_MODEL=llama-3.3-70b-versatile

NODE_ENV=development
CLIENT_URL=*
```

#### Getting a Groq API Key (Free)
1. Go to [console.groq.com](https://console.groq.com)
2. Sign up / Log in
3. Navigate to API Keys → Create API Key
4. Copy key to `.env`

---

## 📱 Mobile App Setup

```bash
cd ai-calendar-app/mobile

# Install dependencies
npm install

# Copy and configure environment
cp .env.example .env
# Edit .env with your backend URL
```

### Mobile `.env` Configuration

```env
# For iOS Simulator / web:
EXPO_PUBLIC_API_URL=http://localhost:5000/api

# For Android Emulator:
EXPO_PUBLIC_API_URL=http://10.0.2.2:5000/api

# For physical device (replace with your machine's local IP):
EXPO_PUBLIC_API_URL=http://192.168.1.42:5000/api
```

### Start the app

```bash
# Start Expo development server
npx expo start

# Press 'i' for iOS simulator
# Press 'a' for Android emulator
# Scan QR code with Expo Go on your phone
```

---

## 🗂 Project Structure

```
ai-calendar-app/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js          # MongoDB connection
│   │   ├── controllers/
│   │   │   ├── aiController.js      # AI command execution
│   │   │   ├── analyticsController.js
│   │   │   ├── authController.js
│   │   │   └── eventsController.js
│   │   ├── middleware/
│   │   │   └── auth.js              # JWT middleware
│   │   ├── models/
│   │   │   ├── Event.js             # Event schema
│   │   │   ├── Notification.js      # Notification + AIHistory schemas
│   │   │   └── User.js              # User schema
│   │   ├── routes/
│   │   │   ├── ai.js
│   │   │   ├── analytics.js
│   │   │   ├── auth.js
│   │   │   ├── events.js
│   │   │   └── notifications.js
│   │   ├── services/
│   │   │   ├── aiService.js         # Groq/OpenAI integration
│   │   │   └── eventService.js      # Business logic
│   │   └── utils/
│   │       └── seed.js              # Demo data seeder
│   ├── .env.example
│   └── package.json
│
└── mobile/
    ├── app/
    │   ├── _layout.tsx              # Root layout
    │   ├── index.tsx                # Splash screen
    │   ├── focus.tsx                # Focus mode screen
    │   ├── (auth)/
    │   │   ├── _layout.tsx
    │   │   ├── login.tsx
    │   │   └── signup.tsx
    │   ├── (tabs)/
    │   │   ├── _layout.tsx          # Tab bar
    │   │   ├── dashboard.tsx        # Home / Today screen
    │   │   ├── ai.tsx               # AI chat interface
    │   │   ├── calendar.tsx         # Calendar view
    │   │   └── analytics.tsx        # Stats screen
    │   └── event/
    │       └── [id].tsx             # Event detail / edit
    ├── src/
    │   ├── components/
    │   │   ├── ai/
    │   │   │   └── AIInput.tsx      # Natural language input
    │   │   └── common/
    │   │       ├── EventCard.tsx    # Reusable event card
    │   │       ├── HabitTracker.tsx # 7-day habit grid
    │   │       ├── PomodoroTimer.tsx
    │   │       └── UIComponents.tsx # GlassCard, Button, Badge, etc.
    │   ├── constants/
    │   │   └── index.ts             # Colors, categories, quick prompts
    │   ├── services/
    │   │   ├── api.ts               # HTTP client
    │   │   └── notifications.ts     # Expo Notifications wrapper
    │   ├── store/
    │   │   ├── authStore.ts         # Zustand auth state
    │   │   └── eventsStore.ts       # Zustand events state
    │   ├── types/
    │   │   └── index.ts             # TypeScript interfaces
    │   └── utils/
    │       └── helpers.ts           # Date/time utilities
    └── package.json
```

---

## 🔌 API Reference

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/login` | Login, returns JWT |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/profile` | Update profile/preferences |

### Events
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/events` | List events (filter: year/month/date) |
| GET | `/api/events/today` | Today's events |
| GET | `/api/events/upcoming` | Next 10 upcoming events |
| GET | `/api/events/:id` | Single event |
| POST | `/api/events` | Create event |
| PUT | `/api/events/:id` | Update event |
| DELETE | `/api/events/:id` | Delete event |
| PATCH | `/api/events/:id/complete` | Mark complete |

### AI
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/ai/parse-command` | Parse natural language prompt |
| GET | `/api/ai/history` | Recent AI commands |
| GET | `/api/ai/insights` | AI productivity insights |

### Analytics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/analytics?days=30` | Analytics for N days |
| GET | `/api/analytics/dashboard` | Dashboard summary |

---

## 🗣 Example AI Prompts

```
"I have LeetCode contest every Sunday from 8 AM to 9 AM remind me 15 minutes before"
→ Creates weekly recurring event every Sunday with 15-min notification

"Add robotics exam on 25 May at 9 AM"
→ Creates single exam event on May 25

"Plan my next 10 days for robotics exam"
→ AI generates 10 daily study sessions spread over 10 days

"Delete tomorrow gym session"
→ Finds and deletes gym event on tomorrow's date

"Move networking lecture to 7 PM"
→ Updates startTime of matching event to 19:00

"DSA practice every day at 7 PM for 2 hours"
→ Creates daily recurring event Mon-Sun at 19:00

"Gym every Monday Wednesday Friday at 6 AM"
→ Creates weekly recurring event on 3 days
```

---

## 👤 Demo Account

After running `npm run seed` in the backend:

```
Email: demo@example.com
Password: demo1234
```

---

## 🔐 Security Notes

- JWT tokens expire after 7 days (configurable)
- Passwords hashed with bcrypt (salt rounds: 12)
- All event routes protected by auth middleware
- CORS configured for client URL

---

## 📦 Key Dependencies

### Backend
- `groq-sdk` — Llama 3.3 70B AI inference
- `mongoose` — MongoDB ODM
- `bcryptjs` — Password hashing
- `jsonwebtoken` — JWT auth
- `express-validator` — Request validation

### Mobile
- `expo-router` — File-based navigation
- `zustand` — Lightweight state management
- `react-native-calendars` — Calendar component
- `expo-notifications` — Push notifications
- `expo-linear-gradient` — Gradient UI
- `expo-haptics` — Tactile feedback
- `nativewind` — Tailwind for React Native

---

## 🛣 Roadmap / Bonus Features to Add

- [ ] Google Calendar OAuth sync
- [ ] Voice-to-text with `expo-speech`
- [ ] Smart rescheduling (AI detects conflicts)
- [ ] AI workload balancing
- [ ] Smartwatch notification support
- [ ] Widget for home screen
- [ ] Dark/light theme toggle
- [ ] iCal export
- [ ] Collaborative calendars

---

## 🐛 Troubleshooting

**"Cannot connect to backend"**
- Ensure backend is running: `npm run dev`
- Check `EXPO_PUBLIC_API_URL` in mobile `.env`
- For physical device: use your machine's LAN IP, not `localhost`

**"AI parsing failed"**
- Verify `GROQ_API_KEY` is set correctly in backend `.env`
- Check Groq console for API key validity
- Try switching `AI_PROVIDER=openai` if Groq is down

**"MongoDB connection error"**
- Whitelist your IP in MongoDB Atlas Network Access
- Double-check connection string format in `.env`

**Notifications not showing (iOS)**
- Notifications require a physical device on iOS (not simulator)
- Ensure permissions are granted in Settings

---

## 📝 License

MIT — free to use, modify, and distribute.
