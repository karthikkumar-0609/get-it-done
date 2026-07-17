import { useState, useEffect, useCallback } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import Layout from '../components/Layout';
import TaskModal from '../components/TaskModal';
import api from '../services/api';

const priorityColors = {
  high: '#171717',
  medium: '#737373',
  low: '#d4d4d4',
};

const priorityColorsDark = {
  high: '#fafafa',
  medium: '#a3a3a3',
  low: '#525252',
};

function isDarkMode() {
  return document.documentElement.classList.contains('dark');
}

export default function CalendarPage() {
  const [tasks, setTasks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [prefillDate, setPrefillDate] = useState(null);

  const fetchTasks = useCallback(async () => {
    const data = await api.get('/tasks');
    setTasks(data || []);
  }, []);

  const fetchCategories = useCallback(async () => {
    const data = await api.get('/categories');
    if (Array.isArray(data)) {
      setCategories(data.map((c) => (typeof c === 'string' ? c : c.name)));
    }
  }, []);

  useEffect(() => {
    fetchTasks();
    fetchCategories();
  }, [fetchTasks, fetchCategories]);

  const events = tasks
    .filter((t) => t.due_date)
    .map((t) => {
      const dark = isDarkMode();
      const colors = dark ? priorityColorsDark : priorityColors;
      const dotColor = colors[t.priority] || colors.medium;

      return {
        id: String(t.id),
        title: t.title,
        start: t.due_date,
        allDay: false,
        extendedProps: { task: t },
        borderColor: 'transparent',
        backgroundColor: dark ? '#262626' : '#f5f5f5',
        textColor: dark ? '#fafafa' : '#171717',
        dotColor,
      };
    });

  function handleEventClick(info) {
    const task = info.event.extendedProps.task;
    setEditingTask(task);
    setPrefillDate(null);
    setModalOpen(true);
  }

  function handleDateClick(info) {
    setEditingTask(null);
    setPrefillDate(info.dateStr);
    setModalOpen(true);
  }

  async function handleSave(data, isNewCategory) {
    if (isNewCategory) await api.post('/categories', { name: data.category });
    if (editingTask) {
      await api.patch(`/tasks/${editingTask.id}`, data);
    } else {
      await api.post('/tasks', data);
    }
    setModalOpen(false);
    setEditingTask(null);
    setPrefillDate(null);
    fetchTasks();
    fetchCategories();
  }

  function renderEventContent(eventInfo) {
    const dotColor = eventInfo.event.extendedProps?.task?.priority
      ? undefined
      : '#737373';

    return (
      <div className="flex items-center gap-1.5 px-1.5 py-0.5 truncate text-xs">
        <span
          className="inline-block w-1.5 h-1.5 rounded-full shrink-0"
          style={{
            backgroundColor:
              eventInfo.event.dotColor || dotColor || '#737373',
          }}
        />
        <span className="truncate">{eventInfo.event.title}</span>
      </div>
    );
  }

  // Build prefill task for modal when clicking a date
  return (
    <Layout title="Calendar">
      <div className="max-w-5xl">
        <h2 className="text-2xl font-bold text-neutral-900 dark:text-white tracking-tight mb-6">
          Calendar
        </h2>

        <div className="calendar-monochrome">
          <FullCalendar
            plugins={[dayGridPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            events={events}
            eventClick={handleEventClick}
            dateClick={handleDateClick}
            eventContent={renderEventContent}
            headerToolbar={{
              left: 'prev,next today',
              center: 'title',
              right: '',
            }}
            height="auto"
            dayMaxEvents={4}
          />
        </div>
      </div>

      <TaskModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
          setPrefillDate(null);
        }}
        task={editingTask}
        initialDueDate={prefillDate ? `${prefillDate}T09:00` : ''}
        categories={categories}
        onSave={handleSave}
      />
    </Layout>
  );
}
