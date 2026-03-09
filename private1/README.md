# 📚 Daily Habit and Mood Tracker for Students

A full-stack web application designed to help students track their daily habits, monitor their mood, and maintain healthy routines. Built with vanilla JavaScript, Express.js, and modern CSS.

## ✨ Features

- **User Authentication**: Secure login and signup system
- **Mood Tracking**: Log your daily mood with 5 different emotion states
- **Habit Management**: Create and track your daily habits
- **Calendar View**: Visual calendar showing completion status and mood for each day
- **Daily Trackers**: Monitor steps, water intake, calories burned, and sleep hours
- **Progress Analytics**: View completion rates and streak counts
- **Daily Tips**: Get motivational tips and encouragement
- **Demo Mode**: Try the app without backend (no server required)
- **Responsive Design**: Works on desktop and mobile devices

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- Modern web browser

### Installation

#### Backend Setup
```bash
cd frontend/backend
npm install
```

#### Frontend
No additional installation needed for the frontend (it runs in the browser).

### Running the Application

#### Option 1: With Backend Server
```bash
# Terminal 1 - Start Backend
cd frontend/backend
npm start
# Server runs on http://localhost:3000

# Terminal 2 - Open Frontend
# Open frontend/index.html in your browser or use a live server
```

#### Option 2: Frontend Only (Demo Mode)
```bash
# Simply open frontend/index.html in your browser
# The app will run in demo mode without the backend
```

For development with auto-reload:
```bash
npm run dev
```

## 📁 Project Structure

```
frontend/
├── index.html          # Main HTML file
├── app.js             # JavaScript logic and functionality
├── style.css          # Styling
└── backend/
    ├── server.js      # Express backend server
    ├── package.json   # Node dependencies
    └── routes/        # API routes (auth, habits, tracker)
```

## 🔧 Technology Stack

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Modern styling with CSS Grid and Flexbox
- **JavaScript (ES6+)** - Dynamic functionality

### Backend
- **Express.js** - REST API server
- **CORS** - Cross-origin request handling
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **dotenv** - Environment variables

## 📖 Usage

### Login/Signup
1. Enter your email and password to login
2. If you don't have an account, click "Sign up here"
3. Create your account and login

### Track Your Day
1. Click on any date in the calendar
2. Select your mood for the day
3. Check off completed habits
4. Add notes if needed
5. Update your daily trackers (steps, water, etc.)
6. Click "Save" to record your data

### View Progress
- Check your completion rate in the sidebar
- View your current streak
- See daily mood indicators on the calendar
- Review daily tips for motivation

### Add Habits
- Click "+ Add New Habit" in the sidebar
- Enter habit name and save
- Start tracking immediately

## 🔐 Authentication

The app includes:
- Demo mode for testing without authentication
- Secure login/signup with JWT tokens
- Local storage for session persistence
- Password hashing with bcryptjs

## 📊 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/signup` - User registration

### Habits
- `GET /api/habits` - Get all habits
- `POST /api/habits` - Create new habit
- `PUT /api/habits/:id` - Update habit
- `DELETE /api/habits/:id` - Delete habit

### Tracker Data
- `GET /api/tracker` - Get tracker data
- `POST /api/tracker` - Save tracker data

## 🎨 Design Features

- **Color Scheme**: Purple primary with gradient backgrounds
- **Responsive Layout**: 3-column dashboard (sidebar, calendar, trackers)
- **Animations**: Smooth transitions and floating effects
- **Mood Emojis**: Visual mood selection with emoji representation
- **Progress Bars**: Visual feedback on tracker progress

## 📝 Environment Variables

Create a `.env` file in `frontend/backend/`:
```
PORT=3000
JWT_SECRET=your_secret_key_here
```

## 🐛 Bug Fixes Applied

✅ Fixed stylesheet reference in HTML (styles.css → style.css)

## 📱 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## 🤝 Contributing

Feel free to fork, modify, and enhance this project!

## 📄 License

ISC License

## 👥 Author

Created for students who want to maintain healthy daily habits and track their emotional well-being.

---

**Happy Tracking! 🌟**
