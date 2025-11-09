import { useState } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Modal } from '../components/Modal';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { toast } from 'react-toastify';
import { Stethoscope, Send, User, Bot } from 'lucide-react';

export function Consult() {
  const { profile } = useAuth();
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'bot'; text: string }>>([
    { role: 'bot', text: 'Hello! I\'m your AI health assistant. How can I help you today? Please describe your symptoms or health concerns.' }
  ]);
  const [input, setInput] = useState('');
  const [showContactForm, setShowContactForm] = useState(false);
  const [contactForm, setContactForm] = useState({
    symptoms: '',
    issue: '',
    contact: ''
  });

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage = input;
    setMessages([...messages, { role: 'user', text: userMessage }]);
    setInput('');

    setTimeout(() => {
      const response = generateResponse(userMessage);
      setMessages(prev => [...prev, { role: 'bot', text: response }]);
    }, 1000);
  };

  const generateResponse = (message: string) => {
    const lower = message.toLowerCase();

    if (lower.includes('headache') || lower.includes('head pain')) {
      return 'Headaches can have various causes. Try resting in a quiet, dark room. Stay hydrated and consider taking over-the-counter pain relief. If severe or persistent, please consult a doctor.';
    }
    if (lower.includes('fever') || lower.includes('temperature')) {
      return 'For fever, rest and stay hydrated. Take acetaminophen or ibuprofen as directed. If fever exceeds 103°F (39.4°C) or persists for more than 3 days, please seek medical attention.';
    }
    if (lower.includes('cold') || lower.includes('cough')) {
      return 'For cold symptoms, get plenty of rest, drink warm fluids, and use a humidifier. Honey and lemon can help soothe a cough. If symptoms worsen or persist beyond 10 days, consult a doctor.';
    }
    if (lower.includes('chest pain') || lower.includes('breathing')) {
      return '⚠️ Chest pain or difficulty breathing can be serious. If you\'re experiencing severe chest pain, call emergency services immediately. Would you like to contact a doctor?';
    }

    return 'I understand your concern. For personalized medical advice, I recommend consulting with a healthcare professional. Would you like me to help you contact a doctor?';
  };

  const handleContactDoctor = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!profile) return;

    try {
      const { error } = await supabase
        .from('doctor_consultations')
        .insert({
          user_id: profile.id,
          symptoms: contactForm.symptoms,
          issue: contactForm.issue,
          contact_info: contactForm.contact,
          status: 'pending'
        });

      if (error) throw error;

      toast.success('Consultation request submitted! A doctor will contact you soon.');
      setShowContactForm(false);
      setContactForm({ symptoms: '', issue: '', contact: '' });
    } catch (error) {
      console.error('Error submitting consultation:', error);
      toast.error('Failed to submit request');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Consult Doctor</h1>
          <p className="text-gray-600">Get instant health advice from our AI assistant</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card className="h-[600px] flex flex-col">
              <div className="flex-1 overflow-y-auto space-y-4 mb-4">
                {messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex items-start space-x-3 ${msg.role === 'user' ? 'justify-end' : ''}`}
                  >
                    {msg.role === 'bot' && (
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                        <Bot className="w-6 h-6 text-white" />
                      </div>
                    )}
                    <div
                      className={`max-w-md p-4 rounded-2xl ${
                        msg.role === 'user'
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-900'
                      }`}
                    >
                      {msg.text}
                    </div>
                    {msg.role === 'user' && (
                      <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center flex-shrink-0">
                        <User className="w-6 h-6 text-white" />
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex space-x-2">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Describe your symptoms..."
                  className="flex-1"
                />
                <Button onClick={handleSend}>
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </Card>
          </div>

          <div className="space-y-6">
            <Card gradient>
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center mb-4">
                <Stethoscope className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Need Professional Help?</h3>
              <p className="text-gray-600 mb-4">
                Connect with a real doctor for personalized medical advice and treatment.
              </p>
              <Button
                onClick={() => setShowContactForm(true)}
                variant="secondary"
                className="w-full"
              >
                Contact Doctor
              </Button>
            </Card>

            <Card>
              <h3 className="text-lg font-bold text-gray-900 mb-4">Emergency</h3>
              <p className="text-sm text-gray-600 mb-4">
                If you're experiencing a medical emergency, call emergency services immediately.
              </p>
              <Button variant="danger" className="w-full">
                Call Emergency
              </Button>
            </Card>
          </div>
        </div>
      </div>

      <Modal isOpen={showContactForm} onClose={() => setShowContactForm(false)} title="Contact Doctor">
        <form onSubmit={handleContactDoctor} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Symptoms</label>
            <textarea
              value={contactForm.symptoms}
              onChange={(e) => setContactForm({ ...contactForm, symptoms: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={3}
              placeholder="Describe your symptoms..."
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Detailed Issue</label>
            <textarea
              value={contactForm.issue}
              onChange={(e) => setContactForm({ ...contactForm, issue: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={4}
              placeholder="Provide more details about your condition..."
              required
            />
          </div>

          <Input
            label="Contact Information"
            value={contactForm.contact}
            onChange={(e) => setContactForm({ ...contactForm, contact: e.target.value })}
            placeholder="Phone or email"
            required
          />

          <Button type="submit" className="w-full">
            Submit Request
          </Button>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
