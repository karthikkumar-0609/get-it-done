import { useState, useEffect, useCallback } from 'react';
import {
  Layers,
  Clock,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Flame,
} from 'lucide-react';
import Layout from '../components/Layout';
import api from '../services/api';

const statCards = [
  { key: 'total_tasks', label: 'Total Tasks', icon: Layers },
  { key: 'pending_tasks', label: 'Pending', icon: Clock },
  { key: 'completed_tasks', label: 'Completed', icon: CheckCircle2 },
  { key: 'overdue_tasks', label: 'Overdue', icon: AlertCircle },
  { key: 'due_today', label: 'Due Today', icon: Calendar },
  { key: 'completion_streak_days', label: 'Streak', icon: Flame, isStreak: true },
];

function formatCompletionTime(value) {
  if (!value && value !== 0) return '—';
  if (typeof value === 'string') return value;

  const totalMinutes = Math.round(value / 60);
  if (totalMinutes < 60) return `${totalMinutes}m`;

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours < 24) {
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  }

  const days = Math.floor(hours / 24);
  const remainingHours = hours % 24;
  return remainingHours > 0 ? `${days}d ${remainingHours}h` : `${days} day${days !== 1 ? 's' : ''}`;
}

export default function StatsPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const fetchStats = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.get('/stats/dashboard', {
        completed_from: dateFrom ? `${dateFrom}T00:00:00Z` : undefined,
        completed_to: dateTo ? `${dateTo}T23:59:59Z` : undefined,
      });
      setStats(data);
    } finally {
      setLoading(false);
    }
  }, [dateFrom, dateTo]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const classifiedCount = (stats?.on_time_count || 0) + (stats?.late_count || 0);
  const onTimePercent = classifiedCount ? ((stats?.on_time_count || 0) / classifiedCount) * 100 : 0;
  const latePercent = 100 - onTimePercent;

  return (
    <Layout title="Statistics">
      <div className="max-w-4xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <h2 className="text-2xl font-bold text-neutral-900 dark:text-white tracking-tight">
            Statistics
          </h2>
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="text-sm bg-transparent border border-neutral-200 dark:border-neutral-700 rounded-lg px-3 py-1.5 outline-none focus:border-neutral-400 dark:focus:border-neutral-500 text-neutral-900 dark:text-white transition-colors duration-150"
            />
            <span className="text-neutral-400 text-sm">to</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="text-sm bg-transparent border border-neutral-200 dark:border-neutral-700 rounded-lg px-3 py-1.5 outline-none focus:border-neutral-400 dark:focus:border-neutral-500 text-neutral-900 dark:text-white transition-colors duration-150"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <svg
              className="animate-spin h-5 w-5 text-neutral-400"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="3"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
          </div>
        ) : stats ? (
          <>
            {/* Stat Cards Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
              {statCards.map(({ key, label, icon: Icon, isStreak }) => (
                <div
                  key={key}
                  className="border border-neutral-200 dark:border-neutral-800 rounded-xl p-6"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <Icon
                      size={16}
                      className="text-neutral-400"
                      strokeWidth={1.8}
                    />
                    <span className="text-sm text-neutral-500">{label}</span>
                  </div>
                  <div className="text-3xl font-bold text-neutral-900 dark:text-white">
                    {isStreak && '🔥 '}
                    {stats[key] ?? 0}
                    {isStreak && (
                      <span className="text-sm font-normal text-neutral-400 ml-1">
                        days
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Detailed Stats */}
            <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl divide-y divide-neutral-100 dark:divide-neutral-800">
              {/* Average Completion Time */}
              <div className="p-6 flex items-center justify-between">
                <span className="text-sm text-neutral-500">
                  Average Completion Time
                </span>
                <span className="text-sm font-medium text-neutral-900 dark:text-white">
                  {formatCompletionTime(
                    stats.average_completion_seconds
                  )}
                </span>
              </div>

              {/* On-Time vs Late */}
              <div className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-neutral-500">
                    On-Time vs Late
                  </span>
                  <span className="text-xs text-neutral-400">
                    {Math.round(onTimePercent)}% on-time
                  </span>
                </div>
                <div className="flex h-2 rounded-full overflow-hidden bg-neutral-100 dark:bg-neutral-800">
                  <div
                    className="bg-neutral-900 dark:bg-white transition-all duration-300"
                    style={{ width: `${onTimePercent}%` }}
                  />
                  <div
                    className="bg-neutral-300 dark:bg-neutral-600 transition-all duration-300"
                    style={{ width: `${latePercent}%` }}
                  />
                </div>
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center gap-1.5">
                    <span className="inline-block w-2 h-2 rounded-full bg-neutral-900 dark:bg-white" />
                    <span className="text-xs text-neutral-400">
                      On-time ({Math.round(onTimePercent)}%)
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="inline-block w-2 h-2 rounded-full bg-neutral-300 dark:bg-neutral-600" />
                    <span className="text-xs text-neutral-400">
                      Late ({Math.round(latePercent)}%)
                    </span>
                  </div>
                </div>
              </div>

              {/* Most Productive Day */}
              <div className="p-6 flex items-center justify-between">
                <span className="text-sm text-neutral-500">
                  Most Productive Day
                </span>
                <span className="text-sm font-medium text-neutral-900 dark:text-white">
                  {stats.most_productive_day ?? stats.mostProductiveDay ?? '—'}
                </span>
              </div>

              {/* Most Productive Category */}
              <div className="p-6 flex items-center justify-between">
                <span className="text-sm text-neutral-500">
                  Most Productive Category
                </span>
                <span className="text-sm font-medium text-neutral-900 dark:text-white">
                  {stats.most_productive_category ??
                    stats.mostProductiveCategory ??
                    '—'}
                </span>
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-20">
            <p className="text-sm text-neutral-400">
              Unable to load statistics
            </p>
          </div>
        )}
      </div>
    </Layout>
  );
}
