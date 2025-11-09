import { useEffect, useState } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { Card } from '../components/Card';
import { Activity, Droplets, Flame, Moon, TrendingUp, Brain } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Vital } from '../lib/supabase';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';

export function Dashboard() {
  const { profile } = useAuth();
  const [vitals, setVitals] = useState<Vital[]>([]);
  const [todayStats, setTodayStats] = useState({
    pulseRate: 0,
    bloodPressure: '0/0',
    waterIntake: 0,
    caloriesBurned: 0,
    sleepHours: 0
  });

  useEffect(() => {
    fetchVitals();
  }, [profile]);

  const fetchVitals = async () => {
    if (!profile) return;

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const { data, error } = await supabase
      .from('vitals')
      .select('*')
      .eq('user_id', profile.id)
      .gte('recorded_at', sevenDaysAgo.toISOString())
      .order('recorded_at', { ascending: true });

    if (error) {
      console.error('Error fetching vitals:', error);
      return;
    }

    setVitals(data || []);

    if (data && data.length > 0) {
      const latest = data[data.length - 1];
      setTodayStats({
        pulseRate: latest.pulse_rate || 0,
        bloodPressure: `${latest.blood_pressure_systolic || 0}/${latest.blood_pressure_diastolic || 0}`,
        waterIntake: latest.water_intake || 0,
        caloriesBurned: latest.calories_burned || 0,
        sleepHours: latest.sleep_hours || 0
      });
    }
  };

  const chartData = vitals.map(v => ({
    date: new Date(v.recorded_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    pulse: v.pulse_rate || 0,
    systolic: v.blood_pressure_systolic || 0,
  }));

  const statCards = [
    {
      title: 'Heart Rate',
      value: todayStats.pulseRate,
      unit: 'bpm',
      icon: Activity,
      gradient: 'from-red-500 to-pink-500',
      change: '+2%'
    },
    {
      title: 'Blood Pressure',
      value: todayStats.bloodPressure,
      unit: 'mmHg',
      icon: TrendingUp,
      gradient: 'from-blue-500 to-cyan-500',
      change: 'Normal'
    },
    {
      title: 'Water Intake',
      value: todayStats.waterIntake,
      unit: 'ml',
      icon: Droplets,
      gradient: 'from-cyan-500 to-blue-500',
      change: '75% goal'
    },
    {
      title: 'Calories Burned',
      value: todayStats.caloriesBurned,
      unit: 'kcal',
      icon: Flame,
      gradient: 'from-orange-500 to-red-500',
      change: '+15%'
    },
    {
      title: 'Sleep Hours',
      value: todayStats.sleepHours,
      unit: 'hrs',
      icon: Moon,
      gradient: 'from-indigo-500 to-purple-500',
      change: 'Good'
    }
  ];

  const aiTips = [
    "Great job! Your water intake is improving. Try to reach 3000ml today.",
    "Consider adding 15 minutes of light cardio to boost your metabolism.",
    "Your sleep pattern is excellent. Keep maintaining 7-8 hours.",
    "Time for a healthy snack! Try some nuts or fruits."
  ];

  const [currentTip] = useState(aiTips[Math.floor(Math.random() * aiTips.length)]);

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Dashboard Overview</h1>
          <p className="text-sm md:text-base text-gray-600">Track your health metrics and get personalized insights</p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-blue-600 to-green-600 rounded-2xl p-4 md:p-6 text-white"
        >
          <div className="flex items-start space-x-3 md:space-x-4">
            <div className="w-10 h-10 md:w-12 md:h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
              <Brain className="w-5 h-5 md:w-6 md:h-6" />
            </div>
            <div>
              <h3 className="text-base md:text-lg font-semibold mb-1 md:mb-2">AI Suggestion of the Day</h3>
              <p className="text-sm md:text-base text-blue-50">{currentTip}</p>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          {statCards.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card gradient>
                  <div className={`w-12 h-12 bg-gradient-to-br ${stat.gradient} rounded-xl flex items-center justify-center mb-4`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-sm font-medium text-gray-600 mb-1">{stat.title}</h3>
                  <div className="flex items-baseline space-x-2">
                    <span className="text-3xl font-bold text-gray-900">{stat.value}</span>
                    <span className="text-sm text-gray-500">{stat.unit}</span>
                  </div>
                  <p className="text-sm text-green-600 mt-2">{stat.change}</p>
                </Card>
              </motion.div>
            );
          })}
        </div>

        <div className="grid lg:grid-cols-2 gap-4 md:gap-6">
          <Card>
            <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-4 md:mb-6">Heart Rate Trend</h3>
            <ResponsiveContainer width="100%" height={200} minHeight={200}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line type="monotone" dataKey="pulse" stroke="#ef4444" strokeWidth={2} dot={{ strokeWidth: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </Card>

          <Card>
            <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-4 md:mb-6">Blood Pressure Trend</h3>
            <ResponsiveContainer width="100%" height={200} minHeight={200}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line type="monotone" dataKey="systolic" stroke="#3b82f6" strokeWidth={2} dot={{ strokeWidth: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </div>

        <Card>
          <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
            <button className="p-3 md:p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl hover:shadow-lg transition-all text-left">
              <Activity className="w-6 h-6 md:w-8 md:h-8 text-blue-600 mb-2" />
              <h4 className="text-sm md:text-base font-semibold text-gray-900">Log Vitals</h4>
              <p className="text-xs md:text-sm text-gray-600">Record your health metrics</p>
            </button>
            <button className="p-3 md:p-4 bg-gradient-to-r from-green-50 to-green-100 rounded-xl hover:shadow-lg transition-all text-left">
              <Droplets className="w-6 h-6 md:w-8 md:h-8 text-green-600 mb-2" />
              <h4 className="text-sm md:text-base font-semibold text-gray-900">Log Water</h4>
              <p className="text-xs md:text-sm text-gray-600">Track your hydration</p>
            </button>
            <button className="p-3 md:p-4 bg-gradient-to-r from-purple-50 to-purple-100 rounded-xl hover:shadow-lg transition-all text-left">
              <Moon className="w-6 h-6 md:w-8 md:h-8 text-purple-600 mb-2" />
              <h4 className="text-sm md:text-base font-semibold text-gray-900">Log Sleep</h4>
              <p className="text-xs md:text-sm text-gray-600">Record your sleep hours</p>
            </button>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
