import { useState, useEffect } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Vital } from '../lib/supabase';
import { toast } from 'react-toastify';
import { Activity, TrendingUp, Droplets, Moon, Save } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export function Vitals() {
  const { profile } = useAuth();
  const [vitals, setVitals] = useState<Vital[]>([]);
  const [formData, setFormData] = useState({
    pulseRate: '',
    systolic: '',
    diastolic: '',
    waterIntake: '',
    sleepHours: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchVitals();
  }, [profile]);

  const fetchVitals = async () => {
    if (!profile) return;

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const { data, error } = await supabase
      .from('vitals')
      .select('*')
      .eq('user_id', profile.id)
      .gte('recorded_at', thirtyDaysAgo.toISOString())
      .order('recorded_at', { ascending: true });

    if (error) {
      console.error('Error fetching vitals:', error);
      return;
    }

    setVitals(data || []);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!profile) {
      toast.error('Please login first');
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase
        .from('vitals')
        .insert({
          user_id: profile.id,
          pulse_rate: formData.pulseRate ? parseInt(formData.pulseRate) : null,
          blood_pressure_systolic: formData.systolic ? parseInt(formData.systolic) : null,
          blood_pressure_diastolic: formData.diastolic ? parseInt(formData.diastolic) : null,
          water_intake: formData.waterIntake ? parseInt(formData.waterIntake) : 0,
          sleep_hours: formData.sleepHours ? parseFloat(formData.sleepHours) : null,
          source: 'manual',
          recorded_at: new Date().toISOString()
        });

      if (error) throw error;

      toast.success('Vitals saved successfully! ✅');
      setFormData({
        pulseRate: '',
        systolic: '',
        diastolic: '',
        waterIntake: '',
        sleepHours: ''
      });
      fetchVitals();
    } catch (error) {
      console.error('Error saving vitals:', error);
      toast.error('Failed to save vitals');
    } finally {
      setLoading(false);
    }
  };

  const chartData = vitals.slice(-14).map(v => ({
    date: new Date(v.recorded_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    pulse: v.pulse_rate || 0,
    systolic: v.blood_pressure_systolic || 0,
    diastolic: v.blood_pressure_diastolic || 0,
    water: v.water_intake / 100 || 0,
    sleep: v.sleep_hours || 0
  }));

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Vitals Tracker</h1>
          <p className="text-gray-600">Monitor and record your daily health metrics</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <Card>
              <h3 className="text-xl font-bold text-gray-900 mb-6">Log New Vitals</h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                    <Activity className="w-4 h-4 mr-2 text-red-500" />
                    Pulse Rate (bpm)
                  </label>
                  <Input
                    type="number"
                    name="pulseRate"
                    placeholder="72"
                    value={formData.pulseRate}
                    onChange={handleChange}
                    min="40"
                    max="200"
                  />
                </div>

                <div>
                  <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                    <TrendingUp className="w-4 h-4 mr-2 text-blue-500" />
                    Blood Pressure (mmHg)
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      type="number"
                      name="systolic"
                      placeholder="Systolic"
                      value={formData.systolic}
                      onChange={handleChange}
                      min="70"
                      max="200"
                    />
                    <Input
                      type="number"
                      name="diastolic"
                      placeholder="Diastolic"
                      value={formData.diastolic}
                      onChange={handleChange}
                      min="40"
                      max="130"
                    />
                  </div>
                </div>

                <div>
                  <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                    <Droplets className="w-4 h-4 mr-2 text-cyan-500" />
                    Water Intake (ml)
                  </label>
                  <Input
                    type="number"
                    name="waterIntake"
                    placeholder="2000"
                    value={formData.waterIntake}
                    onChange={handleChange}
                    min="0"
                    max="10000"
                  />
                </div>

                <div>
                  <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                    <Moon className="w-4 h-4 mr-2 text-indigo-500" />
                    Sleep Hours
                  </label>
                  <Input
                    type="number"
                    name="sleepHours"
                    placeholder="7.5"
                    value={formData.sleepHours}
                    onChange={handleChange}
                    min="0"
                    max="24"
                    step="0.5"
                  />
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  <Save className="w-4 h-4 mr-2" />
                  {loading ? 'Saving...' : 'Save Vitals'}
                </Button>
              </form>
            </Card>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <Card>
              <h3 className="text-xl font-bold text-gray-900 mb-6">Heart Rate & Blood Pressure</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="pulse" stroke="#ef4444" strokeWidth={2} name="Pulse Rate" />
                  <Line type="monotone" dataKey="systolic" stroke="#3b82f6" strokeWidth={2} name="Systolic BP" />
                  <Line type="monotone" dataKey="diastolic" stroke="#06b6d4" strokeWidth={2} name="Diastolic BP" />
                </LineChart>
              </ResponsiveContainer>
            </Card>

            <Card>
              <h3 className="text-xl font-bold text-gray-900 mb-6">Water Intake & Sleep</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="water" stroke="#06b6d4" strokeWidth={2} name="Water (x100ml)" />
                  <Line type="monotone" dataKey="sleep" stroke="#6366f1" strokeWidth={2} name="Sleep (hrs)" />
                </LineChart>
              </ResponsiveContainer>
            </Card>
          </div>
        </div>

        <Card>
          <h3 className="text-xl font-bold text-gray-900 mb-6">Recent Entries</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Date</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Pulse</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">BP</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Water</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Sleep</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Source</th>
                </tr>
              </thead>
              <tbody>
                {vitals.slice(-10).reverse().map((vital) => (
                  <tr key={vital.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 text-gray-900">
                      {new Date(vital.recorded_at).toLocaleString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </td>
                    <td className="py-3 px-4 text-gray-900">{vital.pulse_rate || '-'} bpm</td>
                    <td className="py-3 px-4 text-gray-900">
                      {vital.blood_pressure_systolic && vital.blood_pressure_diastolic
                        ? `${vital.blood_pressure_systolic}/${vital.blood_pressure_diastolic}`
                        : '-'}
                    </td>
                    <td className="py-3 px-4 text-gray-900">{vital.water_intake || 0} ml</td>
                    <td className="py-3 px-4 text-gray-900">{vital.sleep_hours || '-'} hrs</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        vital.source === 'device' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'
                      }`}>
                        {vital.source}
                      </span>
                    </td>
                  </tr>
                ))}
                {vitals.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-gray-500">
                      No vitals recorded yet. Start by logging your first entry!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
