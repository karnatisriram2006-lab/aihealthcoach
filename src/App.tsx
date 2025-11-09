import { useEffect } from 'react';
import { Router, Route, useLocation, useNavigate } from './components/Router';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Toast } from './components/Toast';
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { Dashboard } from './pages/Dashboard';
import { Vitals } from './pages/Vitals';
import { Diet } from './pages/Diet';
import { Reminders } from './pages/Reminders';
import { Exercise } from './pages/Exercise';
import { Consult } from './pages/Consult';
import { Remedies } from './pages/Remedies';
import { Reports } from './pages/Reports';
import { Settings } from './pages/Settings';

function AppRoutes() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading) {
      const publicRoutes = ['/', '/login', '/signup'];
      const isPublicRoute = publicRoutes.includes(location);

      if (!user && !isPublicRoute) {
        navigate('/login');
      } else if (user && (location === '/login' || location === '/signup')) {
        navigate('/dashboard');
      } else if (user && location === '/') {
        navigate('/dashboard');
      }
    }
  }, [user, loading, location, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-500 to-green-600">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white text-xl font-semibold">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Route path="/" component={Landing} />
      <Route path="/login" component={Login} />
      <Route path="/signup" component={Signup} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/vitals" component={Vitals} />
      <Route path="/diet" component={Diet} />
      <Route path="/reminders" component={Reminders} />
      <Route path="/exercise" component={Exercise} />
      <Route path="/consult" component={Consult} />
      <Route path="/remedies" component={Remedies} />
      <Route path="/reports" component={Reports} />
      <Route path="/settings" component={Settings} />
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
        <Toast />
      </Router>
    </AuthProvider>
  );
}

export default App;
