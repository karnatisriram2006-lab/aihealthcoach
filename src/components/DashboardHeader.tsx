import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Search, Bell, User, Bluetooth } from 'lucide-react';
import { Modal } from './Modal';
import { Button } from './Button';
import { toast } from 'react-toastify';
import { supabase } from '../lib/supabase';

export function DashboardHeader() {
  const { profile } = useAuth();
  const [showProfile, setShowProfile] = useState(false);
  const [showBluetooth, setShowBluetooth] = useState(false);
  const [connecting, setConnecting] = useState(false);

  const connectBluetoothDevice = async () => {
    if (!('bluetooth' in navigator)) {
      toast.error('Bluetooth is not supported in this browser');
      return;
    }

    try {
      setConnecting(true);

      const device = await (navigator.bluetooth as any).requestDevice({
        filters: [
          { services: ['heart_rate'] },
          { services: ['battery_service'] },
          { namePrefix: 'Watch' },
          { namePrefix: 'Band' }
        ],
        optionalServices: ['heart_rate', 'battery_service']
      });

      toast.success(`Connected to ${device.name}!`);

      if (profile) {
        const { error } = await supabase
          .from('connected_devices')
          .insert({
            user_id: profile.id,
            device_name: device.name || 'Unknown Device',
            device_id: device.id,
            device_type: 'smartwatch',
            is_connected: true,
            last_sync: new Date().toISOString()
          });

        if (error) {
          console.error('Error saving device:', error);
        }
      }

      const server = await device.gatt.connect();
      toast.info('Syncing health data...');

      try {
        const heartRateService = await server.getPrimaryService('heart_rate');
        const heartRateMeasurement = await heartRateService.getCharacteristic('heart_rate_measurement');

        heartRateMeasurement.addEventListener('characteristicvaluechanged', (event: any) => {
          const value = event.target.value;
          const heartRate = value.getUint8(1);

          updateVitalsFromDevice(heartRate);
        });

        await heartRateMeasurement.startNotifications();
        toast.success('Real-time heart rate monitoring active!');
      } catch (err) {
        console.error('Heart rate service not available:', err);
        toast.info('Device connected. Manual data sync available.');
      }

      setShowBluetooth(false);
    } catch (error) {
      console.error('Bluetooth connection error:', error);
      toast.error('Failed to connect device. Please try again.');
    } finally {
      setConnecting(false);
    }
  };

  const updateVitalsFromDevice = async (heartRate: number) => {
    if (!profile) return;

    try {
      const { error } = await supabase
        .from('vitals')
        .insert({
          user_id: profile.id,
          pulse_rate: heartRate,
          source: 'device',
          recorded_at: new Date().toISOString()
        });

      if (error) {
        console.error('Error saving vitals:', error);
      }
    } catch (err) {
      console.error('Error updating vitals:', err);
    }
  };

  return (
    <>
      <header className="fixed top-0 left-0 md:left-64 right-0 h-16 bg-white shadow-sm z-10 px-4 md:px-8">
        <div className="h-full flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-lg md:text-xl font-semibold text-gray-800 ml-12 md:ml-0">
              Welcome, {profile?.name || 'User'}! 👋
            </h1>
          </div>

          <div className="flex items-center space-x-6">
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search..."
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-64"
              />
            </div>

            <button
              onClick={() => setShowBluetooth(true)}
              className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title="Connect Wearable Device"
            >
              <Bluetooth className="w-6 h-6 text-gray-600" />
            </button>

            <button className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <Bell className="w-6 h-6 text-gray-600" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>

            <button
              onClick={() => setShowProfile(true)}
              className="flex items-center space-x-3 p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-green-500 rounded-full flex items-center justify-center">
                {profile?.avatar_url ? (
                  <img src={profile.avatar_url} alt={profile.name} className="w-full h-full rounded-full object-cover" />
                ) : (
                  <User className="w-6 h-6 text-white" />
                )}
              </div>
              <div className="text-left hidden lg:block">
                <p className="text-sm font-semibold text-gray-800">{profile?.name}</p>
                <p className="text-xs text-gray-500">View Profile</p>
              </div>
            </button>
          </div>
        </div>
      </header>

      <Modal isOpen={showProfile} onClose={() => setShowProfile(false)} title="Profile">
        <div className="space-y-6">
          <div className="flex items-center space-x-4">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-green-500 rounded-full flex items-center justify-center">
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt={profile.name} className="w-full h-full rounded-full object-cover" />
              ) : (
                <User className="w-10 h-10 text-white" />
              )}
            </div>
            <div>
              <h3 className="text-2xl font-bold text-gray-900">{profile?.name}</h3>
              <p className="text-gray-600">
                {profile?.age && `${profile.age} years`}
                {profile?.age && profile?.gender && ' • '}
                {profile?.gender && profile.gender.charAt(0).toUpperCase() + profile.gender.slice(1)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">Height</p>
              <p className="text-lg font-semibold text-gray-900">
                {profile?.height ? `${profile.height} cm` : 'Not set'}
              </p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">Weight</p>
              <p className="text-lg font-semibold text-gray-900">
                {profile?.weight ? `${profile.weight} kg` : 'Not set'}
              </p>
            </div>
          </div>

          {profile?.goals && (
            <div className="p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-2">Health Goals</p>
              <p className="text-gray-900">{profile.goals}</p>
            </div>
          )}
        </div>
      </Modal>

      <Modal isOpen={showBluetooth} onClose={() => setShowBluetooth(false)} title="Connect Wearable Device">
        <div className="space-y-6">
          <div className="flex flex-col items-center justify-center py-8">
            <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-green-500 rounded-full flex items-center justify-center mb-6">
              <Bluetooth className="w-12 h-12 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Connect Your Smartwatch</h3>
            <p className="text-gray-600 text-center max-w-md mb-8">
              Connect your Bluetooth-enabled smartwatch or fitness band to sync real-time health data including heart rate, blood pressure, and activity levels.
            </p>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6 max-w-md">
              <p className="text-sm text-yellow-800">
                <strong>Note:</strong> Make sure your device's Bluetooth is turned on and the watch is in pairing mode.
              </p>
            </div>

            <Button
              onClick={connectBluetoothDevice}
              disabled={connecting}
              size="lg"
            >
              {connecting ? 'Connecting...' : 'Connect Device'}
            </Button>
          </div>

          <div className="border-t pt-6">
            <h4 className="font-semibold text-gray-900 mb-3">Supported Devices:</h4>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>• Heart rate monitors</li>
              <li>• Smartwatches (Apple Watch, Samsung, Fitbit, etc.)</li>
              <li>• Fitness bands (Mi Band, etc.)</li>
              <li>• Blood pressure monitors with Bluetooth</li>
            </ul>
          </div>
        </div>
      </Modal>
    </>
  );
}
