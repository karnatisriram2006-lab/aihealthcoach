import { useState, useEffect } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Modal } from '../components/Modal';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Reminder } from '../lib/supabase';
import { toast } from 'react-toastify';
import { Pill, Plus, Clock, Calendar, Check, X } from 'lucide-react';

export function Reminders() {
  const { profile } = useAuth();
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    medicineName: '',
    dosage: '',
    time: '',
    frequency: 'daily',
    startDate: new Date().toISOString().split('T')[0],
    endDate: ''
  });

  useEffect(() => {
    fetchReminders();
  }, [profile]);

  const fetchReminders = async () => {
    if (!profile) return;

    const { data, error } = await supabase
      .from('reminders')
      .select('*')
      .eq('user_id', profile.id)
      .eq('is_active', true)
      .order('time', { ascending: true });

    if (error) {
      console.error('Error fetching reminders:', error);
      return;
    }

    setReminders(data || []);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!profile) return;

    try {
      const { error } = await supabase
        .from('reminders')
        .insert({
          user_id: profile.id,
          medicine_name: formData.medicineName,
          dosage: formData.dosage,
          time: formData.time,
          frequency: formData.frequency,
          start_date: formData.startDate,
          end_date: formData.endDate,
          is_active: true
        });

      if (error) throw error;

      toast.success('Reminder created successfully!');
      setShowModal(false);
      setFormData({
        medicineName: '',
        dosage: '',
        time: '',
        frequency: 'daily',
        startDate: new Date().toISOString().split('T')[0],
        endDate: ''
      });
      fetchReminders();
    } catch (error) {
      console.error('Error creating reminder:', error);
      toast.error('Failed to create reminder');
    }
  };

  const markAsTaken = async (reminderId: string) => {
    try {
      const { error } = await supabase
        .from('reminder_logs')
        .insert({
          reminder_id: reminderId,
          status: 'taken',
          taken_at: new Date().toISOString()
        });

      if (error) throw error;
      toast.success('Marked as taken!');
    } catch (error) {
      console.error('Error logging reminder:', error);
    }
  };

  const deleteReminder = async (reminderId: string) => {
    try {
      const { error } = await supabase
        .from('reminders')
        .update({ is_active: false })
        .eq('id', reminderId);

      if (error) throw error;
      toast.success('Reminder deleted');
      fetchReminders();
    } catch (error) {
      console.error('Error deleting reminder:', error);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Medicine Reminders</h1>
            <p className="text-gray-600">Never miss your medication schedule</p>
          </div>
          <Button onClick={() => setShowModal(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Reminder
          </Button>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reminders.map((reminder) => (
            <Card key={reminder.id} gradient>
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                  <Pill className="w-6 h-6 text-white" />
                </div>
                <button
                  onClick={() => deleteReminder(reminder.id)}
                  className="text-gray-400 hover:text-red-500 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <h3 className="text-xl font-bold text-gray-900 mb-2">{reminder.medicine_name}</h3>
              <p className="text-gray-600 mb-4">{reminder.dosage}</p>

              <div className="space-y-2 text-sm text-gray-600 mb-4">
                <div className="flex items-center">
                  <Clock className="w-4 h-4 mr-2" />
                  {reminder.time}
                </div>
                <div className="flex items-center">
                  <Calendar className="w-4 h-4 mr-2" />
                  {reminder.frequency}
                </div>
              </div>

              <Button
                onClick={() => markAsTaken(reminder.id)}
                variant="secondary"
                size="sm"
                className="w-full"
              >
                <Check className="w-4 h-4 mr-2" />
                Mark as Taken
              </Button>
            </Card>
          ))}

          {reminders.length === 0 && (
            <div className="col-span-full">
              <Card className="text-center py-12">
                <Pill className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No Reminders Yet</h3>
                <p className="text-gray-600 mb-4">Add your first medicine reminder to get started</p>
                <Button onClick={() => setShowModal(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Reminder
                </Button>
              </Card>
            </div>
          )}
        </div>
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Medicine Reminder">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Medicine Name"
            value={formData.medicineName}
            onChange={(e) => setFormData({ ...formData, medicineName: e.target.value })}
            required
          />

          <Input
            label="Dosage"
            value={formData.dosage}
            onChange={(e) => setFormData({ ...formData, dosage: e.target.value })}
            placeholder="e.g., 1 tablet, 5ml"
            required
          />

          <Input
            label="Time"
            type="time"
            value={formData.time}
            onChange={(e) => setFormData({ ...formData, time: e.target.value })}
            required
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Frequency</label>
            <select
              value={formData.frequency}
              onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="daily">Daily</option>
              <option value="twice-daily">Twice Daily</option>
              <option value="thrice-daily">Thrice Daily</option>
              <option value="weekly">Weekly</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Start Date"
              type="date"
              value={formData.startDate}
              onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              required
            />

            <Input
              label="End Date"
              type="date"
              value={formData.endDate}
              onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
              required
            />
          </div>

          <Button type="submit" className="w-full">
            Create Reminder
          </Button>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
