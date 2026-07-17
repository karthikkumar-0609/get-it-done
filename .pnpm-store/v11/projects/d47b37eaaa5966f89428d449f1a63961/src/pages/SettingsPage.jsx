import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sun, Moon, Monitor, Bell, BellOff } from 'lucide-react';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const themeOptions = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
];

export default function SettingsPage() {
  const { user, profile, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const [notifPermission, setNotifPermission] = useState('default');

  const displayName = profile?.name || user?.displayName || 'User';
  const displayEmail = profile?.email || user?.email || '';
  const avatarUrl = profile?.avatar || user?.photoURL || null;

  useEffect(() => {
    if ('Notification' in window) {
      setNotifPermission(Notification.permission);
    }
  }, []);

  async function handleRequestNotifications() {
    if (!('Notification' in window)) return;

    if (Notification.permission === 'default') {
      const result = await Notification.requestPermission();
      setNotifPermission(result);
    } else if (Notification.permission === 'denied') {
      setNotifPermission('denied');
    }
  }

  async function handleSignOut() {
    await logout();
    navigate('/login');
  }

  return (
    <Layout title="Settings">
      <div className="max-w-2xl">
        <h2 className="text-2xl font-bold text-neutral-900 dark:text-white tracking-tight mb-8">
          Settings
        </h2>

        {/* Profile */}
        <section className="py-8 border-b border-neutral-100 dark:border-neutral-800">
          <label className="block text-xs uppercase tracking-wider text-neutral-400 mb-4">
            Profile
          </label>
          <div className="flex items-center gap-4">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={displayName}
                className="w-16 h-16 rounded-full object-cover ring-1 ring-neutral-200 dark:ring-neutral-700"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-neutral-200 dark:bg-neutral-700 flex items-center justify-center text-xl font-medium text-neutral-600 dark:text-neutral-300">
                {displayName.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <p className="text-lg font-medium text-neutral-900 dark:text-white">
                {displayName}
              </p>
              <p className="text-sm text-neutral-500">{displayEmail}</p>
              <p className="text-xs text-neutral-400 mt-1">
                Signed in with Google
              </p>
            </div>
          </div>
        </section>

        {/* Appearance */}
        <section className="py-8 border-b border-neutral-100 dark:border-neutral-800">
          <label className="block text-xs uppercase tracking-wider text-neutral-400 mb-4">
            Appearance
          </label>
          <div className="flex gap-2">
            {themeOptions.map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                onClick={() => setTheme(value)}
                className={`flex items-center gap-2 px-4 py-2.5 text-sm rounded-lg border transition-all duration-150 ${
                  theme === value
                    ? 'bg-neutral-900 text-white border-neutral-900 dark:bg-white dark:text-black dark:border-white'
                    : 'border-neutral-200 dark:border-neutral-700 text-neutral-500 hover:bg-neutral-50 dark:hover:bg-neutral-900'
                }`}
              >
                <Icon size={16} strokeWidth={1.8} />
                {label}
              </button>
            ))}
          </div>
        </section>

        {/* Notifications */}
        <section className="py-8 border-b border-neutral-100 dark:border-neutral-800">
          <label className="block text-xs uppercase tracking-wider text-neutral-400 mb-4">
            Notifications
          </label>
          <div className="flex items-center gap-4">
            {notifPermission === 'granted' ? (
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-neutral-100 dark:bg-neutral-800">
                  <Bell size={18} className="text-neutral-600 dark:text-neutral-300" />
                </div>
                <div>
                  <p className="text-sm font-medium text-neutral-900 dark:text-white">
                    Notifications enabled
                  </p>
                  <p className="text-xs text-neutral-400">
                    You will receive browser notifications for task reminders
                  </p>
                </div>
              </div>
            ) : notifPermission === 'denied' ? (
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-neutral-100 dark:bg-neutral-800">
                  <BellOff size={18} className="text-neutral-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-neutral-900 dark:text-white">
                    Notifications blocked
                  </p>
                  <p className="text-xs text-neutral-400">
                    Please enable notifications in your browser settings
                  </p>
                </div>
              </div>
            ) : (
              <button
                onClick={handleRequestNotifications}
                className="flex items-center gap-2 px-4 py-2.5 text-sm border border-neutral-200 dark:border-neutral-700 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-900 transition-all duration-150 text-neutral-700 dark:text-neutral-300"
              >
                <Bell size={16} />
                Enable Notifications
              </button>
            )}
          </div>
        </section>

        {/* Danger Zone */}
        <section className="py-8">
          <label className="block text-xs uppercase tracking-wider text-neutral-400 mb-4">
            Danger Zone
          </label>
          <button
            onClick={handleSignOut}
            className="px-4 py-2.5 text-sm border border-neutral-300 dark:border-neutral-600 rounded-lg text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-900 transition-all duration-150"
          >
            Sign Out
          </button>
        </section>
      </div>
    </Layout>
  );
}
