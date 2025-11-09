import { useState, useEffect } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Vital } from '../lib/supabase';
import { BarChart3, Download, TrendingUp, Activity, Droplets } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export function Reports() {
  const { profile } = useAuth();
  const [vitals, setVitals] = useState<Vital[]>([]);
  const [timeRange, setTimeRange] = useState<'week' | 'month'>('week');

  useEffect(() => {
    fetchVitals();
  }, [profile, timeRange]);

  const fetchVitals = async () => {
    if (!profile) return;

    const daysAgo = timeRange === 'week' ? 7 : 30;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysAgo);

    const { data, error } = await supabase
      .from('vitals')
      .select('*')
      .eq('user_id', profile.id)
      .gte('recorded_at', startDate.toISOString())
      .order('recorded_at', { ascending: true });

    if (error) {
      console.error('Error fetching vitals:', error);
      return;
    }

    setVitals(data || []);
  };

  const chartData = vitals.map(v => ({
    date: new Date(v.recorded_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    pulse: v.pulse_rate || 0,
    systolic: v.blood_pressure_systolic || 0,
    water: v.water_intake / 100 || 0,
    sleep: v.sleep_hours || 0
  }));

  const calculateAverage = (field: keyof Vital) => {
    const values = vitals
      .map(v => v[field] as number)
      .filter(v => v != null && v > 0);
    return values.length > 0
      ? Math.round(values.reduce((a, b) => a + b, 0) / values.length)
      : 0;
  };

  const stats = {
    avgPulse: calculateAverage('pulse_rate'),
    avgSystolic: calculateAverage('blood_pressure_systolic'),
    totalWater: vitals.reduce((sum, v) => sum + (v.water_intake || 0), 0),
    avgSleep: (vitals.reduce((sum, v) => sum + (v.sleep_hours || 0), 0) / vitals.length).toFixed(1)
  };

  const generatePDF = async () => {
    const reportElement = document.getElementById('health-report');
    if (!reportElement) return;

    const canvas = await html2canvas(reportElement);
    const imgData = canvas.toDataURL('image/png');

    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`health-report-${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const insights = [
    {
      title: 'Heart Health',
      text: stats.avgPulse >= 60 && stats.avgPulse <= 100
        ? 'Your average heart rate is within the normal range. Keep up the good work!'
        : 'Consider consulting a doctor about your heart rate patterns.',
      color: 'bg-red-50 text-red-700'
    },
    {
      title: 'Blood Pressure',
      text: stats.avgSystolic >= 90 && stats.avgSystolic <= 120
        ? 'Your blood pressure is in a healthy range. Maintain your current lifestyle!'
        : 'Monitor your blood pressure closely and consult healthcare professional if needed.',
      color: 'bg-blue-50 text-blue-700'
    },
    {
      title: 'Hydration',
      text: stats.totalWater >= 2000 * vitals.length
        ? 'Excellent hydration! You\'re meeting your daily water intake goals.'
        : 'Try to increase your daily water intake for better health.',
      color: 'bg-cyan-50 text-cyan-700'
    },
    {
      title: 'Sleep Quality',
      text: parseFloat(stats.avgSleep) >= 7 && parseFloat(stats.avgSleep) <= 9
        ? 'Great sleep pattern! You\'re getting adequate rest.'
        : 'Aim for 7-9 hours of sleep for optimal health.',
      color: 'bg-purple-50 text-purple-700'
    }
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Health Reports</h1>
            <p className="text-gray-600">Analyze your health trends and progress</p>
          </div>
          <div className="flex space-x-4">
            <div className="flex space-x-2">
              <button
                onClick={() => setTimeRange('week')}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  timeRange === 'week'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                Week
              </button>
              <button
                onClick={() => setTimeRange('month')}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  timeRange === 'month'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                Month
              </button>
            </div>
            <Button onClick={generatePDF}>
              <Download className="w-4 h-4 mr-2" />
              Download PDF
            </Button>
          </div>
        </div>

        <div id="health-report" className="space-y-8 bg-white p-8 rounded-2xl">
          <div className="grid md:grid-cols-4 gap-6">
            <Card gradient>
              <Activity className="w-8 h-8 text-red-500 mb-3" />
              <h3 className="text-sm font-medium text-gray-600 mb-1">Avg Heart Rate</h3>
              <p className="text-3xl font-bold text-gray-900">{stats.avgPulse}</p>
              <p className="text-sm text-gray-500">bpm</p>
            </Card>

            <Card gradient>
              <TrendingUp className="w-8 h-8 text-blue-500 mb-3" />
              <h3 className="text-sm font-medium text-gray-600 mb-1">Avg Blood Pressure</h3>
              <p className="text-3xl font-bold text-gray-900">{stats.avgSystolic}</p>
              <p className="text-sm text-gray-500">systolic mmHg</p>
            </Card>

            <Card gradient>
              <Droplets className="w-8 h-8 text-cyan-500 mb-3" />
              <h3 className="text-sm font-medium text-gray-600 mb-1">Total Water Intake</h3>
              <p className="text-3xl font-bold text-gray-900">{(stats.totalWater / 1000).toFixed(1)}</p>
              <p className="text-sm text-gray-500">liters</p>
            </Card>

            <Card gradient>
              <BarChart3 className="w-8 h-8 text-purple-500 mb-3" />
              <h3 className="text-sm font-medium text-gray-600 mb-1">Avg Sleep</h3>
              <p className="text-3xl font-bold text-gray-900">{stats.avgSleep}</p>
              <p className="text-sm text-gray-500">hours</p>
            </Card>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <Card>
              <h3 className="text-xl font-bold text-gray-900 mb-6">Heart Rate Trend</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="pulse" stroke="#ef4444" strokeWidth={2} name="Pulse (bpm)" />
                </LineChart>
              </ResponsiveContainer>
            </Card>

            <Card>
              <h3 className="text-xl font-bold text-gray-900 mb-6">Blood Pressure Trend</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="systolic" stroke="#3b82f6" strokeWidth={2} name="Systolic (mmHg)" />
                </LineChart>
              </ResponsiveContainer>
            </Card>

            <Card>
              <h3 className="text-xl font-bold text-gray-900 mb-6">Daily Water Intake</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="water" fill="#06b6d4" name="Water (x100ml)" />
                </BarChart>
              </ResponsiveContainer>
            </Card>

            <Card>
              <h3 className="text-xl font-bold text-gray-900 mb-6">Sleep Pattern</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="sleep" fill="#6366f1" name="Sleep (hours)" />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </div>

          <Card>
            <h3 className="text-xl font-bold text-gray-900 mb-6">AI Health Insights</h3>
            <div className="grid md:grid-cols-2 gap-4">
              {insights.map((insight, idx) => (
                <div key={idx} className={`p-4 rounded-lg ${insight.color}`}>
                  <h4 className="font-semibold mb-2">{insight.title}</h4>
                  <p className="text-sm">{insight.text}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
