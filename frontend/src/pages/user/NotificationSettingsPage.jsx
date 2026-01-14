import { useState } from 'react';
import { FiMail, FiSmartphone, FiMessageCircle, FiBell } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const NotificationSettingsPage = () => {
  const { user, updateNotificationPreferences } = useAuth();
  const [loading, setLoading] = useState(false);
  const [preferences, setPreferences] = useState({
    emailNotifications: user?.emailNotifications ?? true,
    smsNotifications: user?.smsNotifications ?? false,
    whatsappNotifications: user?.whatsappNotifications ?? false,
    pushNotifications: user?.pushNotifications ?? true,
  });

  const handleToggle = (key) => {
    setPreferences((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await updateNotificationPreferences(preferences);
      toast.success('Notification preferences saved');
    } catch (error) {
      toast.error('Failed to save preferences');
    }
    setLoading(false);
  };

  const notificationTypes = [
    {
      id: 'emailNotifications',
      icon: FiMail,
      title: 'Email Notifications',
      description: 'Receive booking confirmations, reminders, and updates via email',
    },
    {
      id: 'smsNotifications',
      icon: FiSmartphone,
      title: 'SMS Notifications',
      description: 'Get text messages for important updates and reminders',
    },
    {
      id: 'whatsappNotifications',
      icon: FiMessageCircle,
      title: 'WhatsApp Notifications',
      description: 'Receive updates and tickets on WhatsApp',
    },
    {
      id: 'pushNotifications',
      icon: FiBell,
      title: 'Push Notifications',
      description: 'Get browser notifications for new events and offers',
    },
  ];

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Notification Settings</h1>
      <p className="text-gray-500 mb-8">Choose how you want to receive notifications</p>

      <div className="bg-white rounded-xl shadow-sm divide-y">
        {notificationTypes.map((type) => {
          const Icon = type.icon;
          return (
            <div key={type.id} className="p-4 flex items-center justify-between">
              <div className="flex items-start space-x-4">
                <div className="p-2 bg-gray-100 rounded-lg">
                  <Icon className="w-5 h-5 text-gray-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">{type.title}</h3>
                  <p className="text-sm text-gray-500">{type.description}</p>
                </div>
              </div>
              <button
                onClick={() => handleToggle(type.id)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  preferences[type.id] ? 'bg-primary-600' : 'bg-gray-200'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    preferences[type.id] ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          );
        })}
      </div>

      {/* Notification Categories */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">What We'll Notify You About</h2>
        <div className="bg-white rounded-xl shadow-sm p-6">
          <ul className="space-y-3 text-sm text-gray-600">
            <li className="flex items-center space-x-2">
              <span className="w-2 h-2 bg-green-500 rounded-full"></span>
              <span>Booking confirmations and ticket details</span>
            </li>
            <li className="flex items-center space-x-2">
              <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
              <span>Event reminders (24 hours and 2 hours before)</span>
            </li>
            <li className="flex items-center space-x-2">
              <span className="w-2 h-2 bg-yellow-500 rounded-full"></span>
              <span>Event updates, changes, or cancellations</span>
            </li>
            <li className="flex items-center space-x-2">
              <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
              <span>Special offers and promotional deals</span>
            </li>
            <li className="flex items-center space-x-2">
              <span className="w-2 h-2 bg-pink-500 rounded-full"></span>
              <span>New events in your preferred categories</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="mt-6">
        <button
          onClick={handleSave}
          disabled={loading}
          className="px-6 py-3 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 disabled:opacity-50"
        >
          {loading ? 'Saving...' : 'Save Preferences'}
        </button>
      </div>
    </div>
  );
};

export default NotificationSettingsPage;
