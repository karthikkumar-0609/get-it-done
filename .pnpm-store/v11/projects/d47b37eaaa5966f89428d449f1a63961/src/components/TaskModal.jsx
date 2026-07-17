import { useState, useEffect, useRef } from 'react';
import { X } from 'lucide-react';

const priorityOptions = ['low', 'medium', 'high'];
const recurringOptions = ['none', 'daily', 'weekly', 'monthly'];
const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function toLocalDatetime(dateStr) {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '';
    const offset = d.getTimezoneOffset();
    const local = new Date(d.getTime() - offset * 60000);
    return local.toISOString().slice(0, 16);
  } catch {
    return '';
  }
}

export default function TaskModal({ isOpen, onClose, task, initialDueDate = '', categories = [], onSave }) {
  const isEdit = !!task;
  const titleRef = useRef(null);

  const [form, setForm] = useState({
    title: '',
    description: '',
    due_date: '',
    reminder_time: '',
    category: '',
    priority: 'medium',
    status: 'pending',
    recurring: 'none',
    recurring_day: '',
  });

  const [newCategory, setNewCategory] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (task) {
        setForm({
          title: task.title || '',
          description: task.description || '',
          due_date: toLocalDatetime(task.due_date),
          reminder_time: toLocalDatetime(task.reminder_time),
          category: task.category || '',
          priority: task.priority || 'medium',
          status: task.status || 'pending',
          recurring: task.recurring || 'none',
          recurring_day: task.recurring_day?.toString() || '',
        });
      } else {
        setForm({
          title: '',
          description: '',
          due_date: initialDueDate,
          reminder_time: '',
          category: '',
          priority: 'medium',
          status: 'pending',
          recurring: 'none',
          recurring_day: '',
        });
      }
      setNewCategory('');
      setTimeout(() => titleRef.current?.focus(), 100);
    }
  }, [isOpen, task, initialDueDate]);

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) return;

    const isNewCategory = form.category === '__new__';
    const asIsoOrNull = (value) => (value ? new Date(value).toISOString() : null);
    const data = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      due_date: asIsoOrNull(form.due_date),
      reminder_time: asIsoOrNull(form.reminder_time),
      category: form.category === '__new__' ? newCategory.trim() : form.category,
      priority: form.priority,
      recurring: form.recurring,
      recurring_day: form.recurring_day ? Number(form.recurring_day) : null,
    };

    if (!data.category) data.category = null;
    if (isNewCategory && !data.category) return;
    if (data.recurring === 'none') data.recurring_day = null;
    if (isEdit) data.status = form.status;

    await onSave?.(data, isNewCategory);
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-lg bg-white dark:bg-neutral-900 rounded-xl shadow-2xl p-6 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-neutral-900 dark:text-white">
            {isEdit ? 'Edit Task' : 'New Task'}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-all duration-150"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Title */}
          <div>
            <label className="block text-xs uppercase tracking-wider text-neutral-400 mb-1">
              Title
            </label>
            <input
              ref={titleRef}
              type="text"
              value={form.title}
              onChange={(e) => handleChange('title', e.target.value)}
              placeholder="Task name"
              className="w-full text-lg font-medium bg-transparent border-b border-neutral-200 dark:border-neutral-700 focus:border-neutral-900 dark:focus:border-neutral-100 outline-none py-2 text-neutral-900 dark:text-white placeholder:text-neutral-300 dark:placeholder:text-neutral-600 transition-colors duration-150"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs uppercase tracking-wider text-neutral-400 mb-1">
              Description
            </label>
            <textarea
              value={form.description}
              onChange={(e) => handleChange('description', e.target.value)}
              placeholder="Add description..."
              rows={3}
              className="w-full text-sm bg-transparent border-b border-neutral-200 dark:border-neutral-700 focus:border-neutral-900 dark:focus:border-neutral-100 outline-none py-2 text-neutral-900 dark:text-white placeholder:text-neutral-300 dark:placeholder:text-neutral-600 resize-none transition-colors duration-150"
            />
          </div>

          {/* Due Date */}
          <div>
            <label className="block text-xs uppercase tracking-wider text-neutral-400 mb-1">
              Due Date
            </label>
            <input
              type="datetime-local"
              value={form.due_date}
              onChange={(e) => handleChange('due_date', e.target.value)}
              className="w-full text-sm bg-transparent border-b border-neutral-200 dark:border-neutral-700 focus:border-neutral-900 dark:focus:border-neutral-100 outline-none py-2 text-neutral-900 dark:text-white transition-colors duration-150"
            />
          </div>

          {/* Reminder */}
          <div>
            <label className="block text-xs uppercase tracking-wider text-neutral-400 mb-1">
              Reminder
            </label>
            <input
              type="datetime-local"
              value={form.reminder_time}
              onChange={(e) => handleChange('reminder_time', e.target.value)}
              className="w-full text-sm bg-transparent border-b border-neutral-200 dark:border-neutral-700 focus:border-neutral-900 dark:focus:border-neutral-100 outline-none py-2 text-neutral-900 dark:text-white transition-colors duration-150"
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs uppercase tracking-wider text-neutral-400 mb-1">
              Category
            </label>
            <select
              value={form.category}
              onChange={(e) => handleChange('category', e.target.value)}
              className="w-full text-sm bg-transparent border-b border-neutral-200 dark:border-neutral-700 focus:border-neutral-900 dark:focus:border-neutral-100 outline-none py-2 text-neutral-900 dark:text-white transition-colors duration-150"
            >
              <option value="">None</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
              <option value="__new__">+ New category</option>
            </select>
            {form.category === '__new__' && (
              <input
                type="text"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                placeholder="Category name"
                className="w-full text-sm bg-transparent border-b border-neutral-200 dark:border-neutral-700 focus:border-neutral-900 dark:focus:border-neutral-100 outline-none py-2 mt-2 text-neutral-900 dark:text-white placeholder:text-neutral-300 dark:placeholder:text-neutral-600 transition-colors duration-150"
                autoFocus
              />
            )}
          </div>

          {/* Priority */}
          <div>
            <label className="block text-xs uppercase tracking-wider text-neutral-400 mb-2">
              Priority
            </label>
            <div className="flex gap-2">
              {priorityOptions.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => handleChange('priority', p)}
                  className={`flex-1 px-3 py-2 text-sm rounded-lg border transition-all duration-150 capitalize ${
                    form.priority === p
                      ? 'bg-neutral-900 text-white border-neutral-900 dark:bg-white dark:text-black dark:border-white'
                      : 'border-neutral-200 dark:border-neutral-700 text-neutral-500 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {isEdit && (
            <div>
              <label className="block text-xs uppercase tracking-wider text-neutral-400 mb-1">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) => handleChange('status', e.target.value)}
                className="w-full text-sm bg-transparent border-b border-neutral-200 dark:border-neutral-700 focus:border-neutral-900 dark:focus:border-neutral-100 outline-none py-2 text-neutral-900 dark:text-white"
              >
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          )}

          {/* Recurring */}
          <div>
            <label className="block text-xs uppercase tracking-wider text-neutral-400 mb-1">
              Recurring
            </label>
            <select
              value={form.recurring}
              onChange={(e) => handleChange('recurring', e.target.value)}
              className="w-full text-sm bg-transparent border-b border-neutral-200 dark:border-neutral-700 focus:border-neutral-900 dark:focus:border-neutral-100 outline-none py-2 text-neutral-900 dark:text-white transition-colors duration-150"
            >
              {recurringOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt.charAt(0).toUpperCase() + opt.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {/* Recurring Day - Weekly */}
          {form.recurring === 'weekly' && (
            <div>
              <label className="block text-xs uppercase tracking-wider text-neutral-400 mb-2">
                Day of Week
              </label>
              <div className="flex gap-1.5 flex-wrap">
                {weekDays.map((day, idx) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => handleChange('recurring_day', String(idx))}
                    className={`px-3 py-1.5 text-xs rounded-lg border transition-all duration-150 ${
                      form.recurring_day === String(idx)
                        ? 'bg-neutral-900 text-white border-neutral-900 dark:bg-white dark:text-black dark:border-white'
                        : 'border-neutral-200 dark:border-neutral-700 text-neutral-500 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                    }`}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Recurring Day - Monthly */}
          {form.recurring === 'monthly' && (
            <div>
              <label className="block text-xs uppercase tracking-wider text-neutral-400 mb-1">
                Day of Month
              </label>
              <input
                type="number"
                min={1}
                max={31}
                value={form.recurring_day}
                onChange={(e) => handleChange('recurring_day', e.target.value)}
                placeholder="1-31"
                className="w-full text-sm bg-transparent border-b border-neutral-200 dark:border-neutral-700 focus:border-neutral-900 dark:focus:border-neutral-100 outline-none py-2 text-neutral-900 dark:text-white placeholder:text-neutral-300 dark:placeholder:text-neutral-600 transition-colors duration-150"
              />
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-100 dark:border-neutral-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-neutral-500 hover:text-neutral-900 dark:hover:text-white rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-all duration-150"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-medium rounded-lg bg-neutral-900 text-white dark:bg-white dark:text-black hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-all duration-150"
            >
              {isEdit ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
