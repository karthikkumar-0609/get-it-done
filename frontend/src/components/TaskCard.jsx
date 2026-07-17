import { Check, Pencil, Trash2 } from 'lucide-react';
import { format, formatDistanceToNow, isToday, isPast, parseISO } from 'date-fns';

function formatDueDate(dateStr) {
  if (!dateStr) return null;
  const date = typeof dateStr === 'string' ? parseISO(dateStr) : dateStr;
  const now = new Date();
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);

  if (isToday(date)) return 'Today';

  if (
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear()
  ) {
    return 'Yesterday';
  }

  if (
    date.getDate() === tomorrow.getDate() &&
    date.getMonth() === tomorrow.getMonth() &&
    date.getFullYear() === tomorrow.getFullYear()
  ) {
    return 'Tomorrow';
  }

  const diffMs = date.getTime() - now.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays > 0 && diffDays <= 7) {
    return `in ${diffDays} day${diffDays > 1 ? 's' : ''}`;
  }

  if (diffDays < 0 && diffDays >= -7) {
    return formatDistanceToNow(date, { addSuffix: true });
  }

  return format(date, 'MMM d');
}

function isOverdue(dateStr) {
  if (!dateStr) return false;
  const date = typeof dateStr === 'string' ? parseISO(dateStr) : dateStr;
  return isPast(date) && !isToday(date);
}

const priorityOpacity = {
  high: 'opacity-100',
  medium: 'opacity-60',
  low: 'opacity-30',
};

export default function TaskCard({ task, onComplete, onEdit, onDelete }) {
  const completed = task.status === 'completed' || task.completed;
  const dueDateStr = formatDueDate(task.due_date);
  const overdue = !completed && (task.is_overdue ?? isOverdue(task.due_date));

  return (
    <div className="group flex items-center gap-3 px-4 py-3 border-b border-neutral-100 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-900 transition-all duration-150">
      {/* Checkbox */}
      <button
        onClick={() => onComplete?.(task)}
        className={`
          shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-150
          ${
            completed
              ? 'bg-neutral-900 dark:bg-white border-neutral-900 dark:border-white'
              : 'border-neutral-300 dark:border-neutral-600 hover:border-neutral-500 dark:hover:border-neutral-400'
          }
        `}
      >
        {completed ? (
          <Check size={12} className="text-white dark:text-black" strokeWidth={3} />
        ) : (
          <Check
            size={12}
            className="text-neutral-300 dark:text-neutral-600 opacity-0 group-hover:opacity-100 transition-opacity duration-150"
            strokeWidth={3}
          />
        )}
      </button>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span
            className={`text-sm font-medium truncate ${
              completed
                ? 'line-through text-neutral-400 dark:text-neutral-500'
                : 'text-neutral-900 dark:text-white'
            }`}
          >
            {task.title}
          </span>
        </div>

        <div className="flex items-center gap-2 mt-0.5">
          {dueDateStr && (
            <span
              className={`text-xs ${
                overdue
                  ? 'text-neutral-900 dark:text-neutral-100 font-semibold'
                  : 'text-neutral-400'
              }`}
            >
              {dueDateStr}
            </span>
          )}
        </div>
      </div>

      {/* Right side meta */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Category badge */}
        {task.category && (
          <span className="hidden sm:inline-flex px-2 py-0.5 text-xs border border-neutral-200 dark:border-neutral-700 rounded-full text-neutral-500 dark:text-neutral-400">
            {task.category}
          </span>
        )}

        {/* Priority dot */}
        {task.priority && (
          <span
            className={`text-neutral-900 dark:text-white text-xs ${
              priorityOpacity[task.priority] || 'opacity-30'
            }`}
            title={`Priority: ${task.priority}`}
          >
            ●
          </span>
        )}

        {/* Actions */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all duration-150">
          <button
            onClick={() => onEdit?.(task)}
            className="p-1.5 rounded-md text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-all duration-150"
          >
            <Pencil size={14} />
          </button>
          <button
            onClick={() => onDelete?.(task)}
            className="p-1.5 rounded-md text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-all duration-150"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
