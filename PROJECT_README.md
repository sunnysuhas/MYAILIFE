# MyAI Life - Personal AI Assistant for Students

A comprehensive AI-powered mobile assistant built with Expo React Native, FastAPI, and MongoDB. Designed specifically for students to manage their daily life, tasks, attendance, and activities with intelligent AI insights.

## 🌟 Features

### Core AI Agents

1. **Morning Briefing Agent**
   - Generates personalized daily summaries
   - Timeline of today's schedule
   - Top priority tasks with steps
   - Risk flags and important reminders

2. **Task Planner Agent**
   - AI-powered task decomposition into subtasks
   - Automatic scheduling across days
   - Priority-based organization
   - Progress tracking with subtask completion

3. **Activity Logger Agent**
   - Track locations, meetings, notes, calls
   - AI-enhanced summaries
   - Automatic tagging and categorization
   - Timeline view of daily activities

4. **Attendance Tracker**
   - Period-wise attendance marking
   - Auto-attendance with geofencing (planned)
   - Attendance statistics and analytics
   - Subject-wise tracking

5. **Night Review Agent** (Backend ready)
   - End-of-day productivity analysis
   - Completed vs pending tasks
   - Tomorrow's plan generation
   - Productivity scoring

6. **Communication Summarizer** (Backend ready)
   - Summarize calls and chats
   - Extract action items
   - Automatic follow-up tracking

## 🏗️ Architecture

### Frontend (Expo React Native)
- **Navigation**: Expo Router with Tab Navigation
- **State Management**: Zustand
- **UI Components**: React Native Paper + Custom Components
- **API Client**: Axios
- **Date Handling**: date-fns
- **Styling**: StyleSheet with custom theme

### Backend (FastAPI)
- **Database**: MongoDB with Motor (async driver)
- **AI Integration**: Emergent LLM Key (OpenAI GPT-4o-mini)
- **API Structure**: RESTful with /api prefix
- **Models**: Pydantic for validation

### Key Technologies
- **AI**: emergentintegrations library with OpenAI GPT-4o-mini
- **Location**: expo-location (configured, ready for implementation)
- **Storage**: MongoDB for all persistent data
- **Async**: Full async/await pattern throughout

## 📱 App Structure

### Tab Navigation
1. **Dashboard** - Morning briefing, today's overview, quick actions
2. **Tasks** - Task management with AI decomposition
3. **Activities** - Activity logging and timeline
4. **Attendance** - Class attendance tracking and statistics

## 🔧 Backend API Endpoints

### Tasks
- `POST /api/tasks` - Create task (AI decomposes into subtasks)
- `GET /api/tasks` - Get all tasks (filter by status)
- `GET /api/tasks/{id}` - Get specific task
- `PATCH /api/tasks/{id}` - Update task
- `DELETE /api/tasks/{id}` - Delete task

### Activities
- `POST /api/activities` - Log activity (AI enhances with tags/summary)
- `GET /api/activities` - Get activities (filter by date)

### Attendance
- `POST /api/attendance` - Mark attendance
- `GET /api/attendance` - Get attendance records
- `GET /api/attendance/stats` - Get attendance statistics

### Timetable
- `POST /api/timetable` - Create/update timetable
- `GET /api/timetable` - Get timetable
- `GET /api/timetable/today` - Get today's classes

### AI Agents
- `GET /api/briefing/morning` - Generate morning briefing
- `GET /api/review/night` - Generate night review

## 🎨 Design System

### Colors
- **Primary**: #6366F1 (Indigo)
- **Secondary**: #10B981 (Green)
- **Background**: #0F172A (Dark Blue)
- **Surface**: #1E293B (Lighter Dark)
- **Text**: #F1F5F9 (Light Gray)

### Mobile-First Design
- Tab-based navigation for main features
- Bottom sheets for quick actions
- Touch targets: minimum 44pt
- Responsive layouts
- Dark theme optimized for night use

## 🚀 Getting Started

### Backend
```bash
cd /app/backend
pip install -r requirements.txt
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

### Frontend
```bash
cd /app/frontend
yarn install
yarn start
```

## 🔐 Environment Variables

### Backend (.env)
```
MONGO_URL=mongodb://localhost:27017
DB_NAME=myai_life_db
EMERGENT_LLM_KEY=sk-emergent-8Aa040f85C5D01cDcF
```

### Frontend (.env)
```
EXPO_PUBLIC_BACKEND_URL=<your-backend-url>
```

## 📊 Data Models

### Task
- task_id, title, description
- deadline, est_minutes, priority
- status, subtasks
- created_at, updated_at

### Activity
- entry_id, type, summary
- timestamp, place_name, tags
- meta (flexible metadata)

### Attendance
- attendance_id, subject_id, subject_name
- period, date, status
- method (auto/manual), confidence

## 🎯 Implementation Status

### ✅ Completed
- Core navigation and routing
- Task management with AI decomposition
- Activity logging with AI enhancement
- Attendance tracking and statistics
- Timetable management
- Morning briefing generation
- All API endpoints
- Mobile-responsive UI

### 🔄 Planned Features
- Real-time GPS location tracking
- Geofencing for auto-attendance
- Push notifications
- Night review UI integration
- Communication summarizer UI
- Advanced analytics dashboard
- Calendar integration
- Reminder system
- Pomodoro timer integration

## 🧪 Sample Data

Sample tasks, activities, and timetable have been created for testing.

### Test the APIs
```bash
# Health check
curl http://localhost:8001/api/health

# Get tasks
curl http://localhost:8001/api/tasks

# Get morning briefing
curl http://localhost:8001/api/briefing/morning

# Get activities
curl http://localhost:8001/api/activities
```

## 📱 Mobile Testing

The app can be tested on:
- Expo Go app (scan QR code)
- iOS Simulator
- Android Emulator
- Web browser

## 🔑 Key Features of AI Integration

1. **Task Decomposition**: AI automatically breaks large tasks into manageable subtasks
2. **Smart Summaries**: Activities are enhanced with better descriptions and auto-tagging
3. **Intelligent Briefings**: Morning briefings analyze your schedule and provide insights
4. **Contextual Analysis**: AI understands your patterns and provides relevant suggestions

## 🛠️ Tech Stack Summary

- **Mobile**: Expo 54, React Native 0.79, TypeScript
- **Backend**: FastAPI 0.110, Python 3.11
- **Database**: MongoDB with Motor
- **AI**: OpenAI GPT-4o-mini via Emergent LLM Key
- **State**: Zustand
- **Navigation**: Expo Router
- **UI**: React Native Paper + Custom Components

## 📝 Notes

- All AI features use the Emergent universal LLM key for cost-effective access
- The app follows mobile-first design principles
- Dark theme optimized for better battery life and night usage
- Fully typed with TypeScript for better development experience
- Async/await throughout for optimal performance

## 🚀 Next Steps for Development

1. Implement GPS tracking for attendance automation
2. Add push notifications for reminders
3. Integrate calendar sync
4. Add night review UI
5. Implement communication summarizer interface
6. Add analytics and insights dashboard
7. Integrate Pomodoro timer
8. Add offline support with local caching
