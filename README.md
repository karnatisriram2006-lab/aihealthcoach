# AI Health Coach - Smart Wellness Assistant

A complete, production-ready full-stack web application for health tracking, personalized AI recommendations, and wellness management.

## Features

### Core Functionality
- **User Authentication** - Secure signup/login with Supabase Auth
- **Health Vitals Tracking** - Monitor heart rate, blood pressure, water intake, and sleep
- **Smart Diet Planner** - AI-generated personalized meal plans
- **Medicine Reminders** - Never miss your medication schedule
- **Exercise Library** - Curated workouts and wellness tips
- **Doctor Consultation** - AI chatbot for health advice
- **Home Remedies** - Natural solutions for common health issues
- **Health Reports** - Comprehensive analytics with PDF export
- **Bluetooth Integration** - Connect wearable devices for real-time health data

### Technical Highlights
- Beautiful, responsive UI with Framer Motion animations
- Real-time data synchronization with Supabase
- Interactive charts using Recharts
- Bluetooth Web API for device connectivity
- PDF report generation
- Toast notifications for user feedback
- Secure authentication with JWT
- Row Level Security (RLS) for data protection

## Tech Stack

- **Frontend**: React 18, TypeScript, TailwindCSS, Framer Motion
- **Backend**: Supabase (PostgreSQL, Auth, Real-time subscriptions)
- **Charts**: Recharts
- **Build Tool**: Vite
- **Icons**: Lucide React
- **Notifications**: React Toastify
- **PDF Generation**: jsPDF + html2canvas

## Prerequisites

- Node.js 18+ and npm
- A Supabase account and project

## Setup Instructions

### 1. Clone and Install

```bash
npm install
```

### 2. Configure Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Copy your project URL and anon key
3. Create a `.env` file in the root directory:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Database Setup

The database schema is already created via migrations. The tables include:
- `profiles` - Extended user information
- `vitals` - Health metrics tracking
- `diet_plans` - Meal plans and nutrition
- `reminders` - Medicine reminders
- `reminder_logs` - Medication tracking
- `home_remedies` - Natural remedy database (pre-seeded)
- `exercise_tips` - Exercise library (pre-seeded)
- `doctor_consultations` - Consultation requests
- `connected_devices` - Bluetooth device connections
- `remedy_bookmarks` - User bookmarked remedies

### 4. Run Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### 5. Build for Production

```bash
npm run build
```

## Application Structure

```
src/
├── components/          # Reusable UI components
│   ├── Button.tsx
│   ├── Card.tsx
│   ├── Input.tsx
│   ├── Modal.tsx
│   ├── Navbar.tsx
│   ├── Sidebar.tsx
│   ├── DashboardHeader.tsx
│   ├── DashboardLayout.tsx
│   ├── Router.tsx
│   ├── Link.tsx
│   └── Toast.tsx
├── contexts/           # React contexts
│   └── AuthContext.tsx
├── lib/               # Configuration and utilities
│   └── supabase.ts
├── pages/             # Application pages
│   ├── Landing.tsx
│   ├── Login.tsx
│   ├── Signup.tsx
│   ├── Dashboard.tsx
│   ├── Vitals.tsx
│   ├── Diet.tsx
│   ├── Reminders.tsx
│   ├── Exercise.tsx
│   ├── Consult.tsx
│   ├── Remedies.tsx
│   ├── Reports.tsx
│   └── Settings.tsx
├── App.tsx            # Main application component
└── main.tsx           # Application entry point
```

## Key Features Explained

### Bluetooth Device Integration

The app uses the Web Bluetooth API to connect smartwatches and fitness bands:
- Click the Bluetooth icon in the dashboard header
- Select your device from the browser's pairing dialog
- Real-time heart rate data syncs automatically
- Supports heart rate monitors, smartwatches, and fitness bands

### AI Diet Planner

Generates personalized meal plans based on:
- Diet preference (Vegetarian, Non-Vegetarian, Vegan)
- Height and weight (BMR calculation)
- Health goals (Lose, Maintain, Gain weight)
- Provides complete breakfast, lunch, dinner, and snacks

### Health Reports

Comprehensive analytics including:
- Weekly and monthly trends
- Interactive charts for all health metrics
- AI-generated insights
- One-click PDF export

### Medicine Reminders

Full reminder management:
- Set multiple reminders with specific times
- Track medication intake
- Mark doses as taken/missed
- Frequency options (daily, twice daily, etc.)

## Security Features

- Secure authentication with Supabase Auth
- Row Level Security (RLS) on all tables
- Users can only access their own data
- Password hashing with bcrypt
- JWT token-based sessions
- Environment variable protection

## Browser Compatibility

- Chrome/Edge 89+ (Full Bluetooth support)
- Firefox 90+
- Safari 15+ (Limited Bluetooth support)
- Mobile browsers (Chrome Android, Safari iOS)

## Future Enhancements

- Push notifications for reminders
- Integration with more wearable devices
- Social features for sharing progress
- Advanced AI recommendations with machine learning
- Telemedicine video consultations
- Nutrition barcode scanner
- Voice-activated health logging

## Support

For issues or questions, please open an issue in the repository.

## License

MIT License - Feel free to use this project for personal or commercial purposes.

---

**Built with ❤️ for better health and wellness**
# aihealthcoach
