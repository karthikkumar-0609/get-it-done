import { NavLink } from 'react-router-dom';
import { Inbox, Clock, CheckCircle2, Calendar, BarChart3, Settings, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/tasks', label: 'All Tasks', icon: Inbox, end: true },
  { to: '/tasks/pending', label: 'Pending', icon: Clock },
  { to: '/tasks/completed', label: 'Completed', icon: CheckCircle2 },
  { to: '/calendar', label: 'Calendar', icon: Calendar },
  { to: '/stats', label: 'Statistics', icon: BarChart3 },
];

export default function Sidebar({ isOpen, onClose }) {
  const { user, profile } = useAuth();

  const displayName = profile?.name || user?.displayName || 'User';
  const displayEmail = profile?.email || user?.email || '';
  const avatarUrl = profile?.avatar || user?.photoURL || null;

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 z-50 h-full w-[260px] flex flex-col
          bg-white dark:bg-neutral-950
          border-r border-neutral-200 dark:border-neutral-800
          transition-transform duration-200 ease-in-out
          lg:translate-x-0 lg:static lg:z-auto
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-6 pb-4">
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-neutral-900 dark:text-white tracking-tight">
              Get It Done
            </span>
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-neutral-900 dark:bg-white" />
          </div>
          <button
            onClick={onClose}
            className="lg:hidden p-1 rounded-md text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-all duration-150"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-150 ${
                  isActive
                    ? 'bg-neutral-100 dark:bg-neutral-800 font-medium text-neutral-900 dark:text-white'
                    : 'text-neutral-500 hover:bg-neutral-50 dark:hover:bg-neutral-900 hover:text-neutral-700 dark:hover:text-neutral-300'
                }`
              }
            >
              <Icon size={18} strokeWidth={1.8} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Bottom section */}
        <div className="px-3 pb-4 space-y-1 border-t border-neutral-100 dark:border-neutral-800 pt-3">
          <NavLink
            to="/settings"
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-150 ${
                isActive
                  ? 'bg-neutral-100 dark:bg-neutral-800 font-medium text-neutral-900 dark:text-white'
                  : 'text-neutral-500 hover:bg-neutral-50 dark:hover:bg-neutral-900 hover:text-neutral-700 dark:hover:text-neutral-300'
              }`
            }
          >
            <Settings size={18} strokeWidth={1.8} />
            Settings
          </NavLink>

          <div className="flex items-center gap-3 px-3 py-3 mt-1">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={displayName}
                className="w-8 h-8 rounded-full object-cover ring-1 ring-neutral-200 dark:ring-neutral-700"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-neutral-200 dark:bg-neutral-700 flex items-center justify-center text-xs font-medium text-neutral-600 dark:text-neutral-300">
                {displayName.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-neutral-900 dark:text-white truncate">
                {displayName}
              </p>
              <p className="text-xs text-neutral-400 truncate">
                {displayEmail}
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
