import { useState, useEffect, useCallback } from 'react';
import { Plus, Inbox } from 'lucide-react';
import Layout from '../components/Layout';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import SearchFilters from '../components/SearchFilters';
import api from '../services/api';
import { requestPermission, checkReminders } from '../services/notifications';

const statusTitles = {
  undefined: 'All Tasks',
  pending: 'Pending',
  completed: 'Completed',
};

export default function TasksPage({ status: routeStatus }) {
  const status = routeStatus;
  const pageTitle = statusTitles[status] || 'All Tasks';

  const [tasks, setTasks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    priority: '',
    category: '',
    due: '',
  });

  // Modal state
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletingTask, setDeletingTask] = useState(null);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.get('/tasks', { status, ...filters });
      setTasks(data || []);
    } finally {
      setLoading(false);
    }
  }, [status, filters]);

  const fetchCategories = useCallback(async () => {
    const data = await api.get('/categories');
    if (Array.isArray(data)) {
      setCategories(data.map((c) => (typeof c === 'string' ? c : c.name)));
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  // Notifications
  useEffect(() => {
    requestPermission();
  }, []);

  useEffect(() => {
    if (!tasks.length) return;
    const interval = setInterval(() => {
      checkReminders(tasks);
    }, 30000);
    checkReminders(tasks);
    return () => clearInterval(interval);
  }, [tasks]);

  // Handlers
  async function handleCreateTask(data, isNewCategory) {
    if (isNewCategory) await api.post('/categories', { name: data.category });
    await api.post('/tasks', data);
    setTaskModalOpen(false);
    setEditingTask(null);
    fetchTasks();
    fetchCategories();
  }

  async function handleUpdateTask(data, isNewCategory) {
    if (!editingTask) return;
    if (isNewCategory) await api.post('/categories', { name: data.category });
    await api.patch(`/tasks/${editingTask.id}`, data);
    setTaskModalOpen(false);
    setEditingTask(null);
    fetchTasks();
    fetchCategories();
  }

  async function handleCompleteTask(task) {
    await api.patch(`/tasks/${task.id}/complete`);
    fetchTasks();
  }

  async function handleDeleteTask() {
    if (!deletingTask) return;
    await api.del(`/tasks/${deletingTask.id}`);
    setDeleteModalOpen(false);
    setDeletingTask(null);
    fetchTasks();
  }

  function openCreate() {
    setEditingTask(null);
    setTaskModalOpen(true);
  }

  function openEdit(task) {
    setEditingTask(task);
    setTaskModalOpen(true);
  }

  function openDelete(task) {
    setDeletingTask(task);
    setDeleteModalOpen(true);
  }

  const taskCount = tasks.length;

  return (
    <Layout title={pageTitle}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold text-neutral-900 dark:text-white tracking-tight">
            {pageTitle}
          </h2>
          <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-500">
            {taskCount}
          </span>
        </div>
        <button
          onClick={openCreate}
          className="hidden sm:flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-neutral-900 text-white dark:bg-white dark:text-black hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-all duration-150"
        >
          <Plus size={16} />
          New Task
        </button>
      </div>

      {/* Filters */}
      <div className="mb-6">
        <SearchFilters
          filters={filters}
          onFilterChange={setFilters}
          categories={categories}
        />
      </div>

      {/* Task List */}
      <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <svg
              className="animate-spin h-5 w-5 mx-auto text-neutral-400"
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
        ) : tasks.length === 0 ? (
          <div className="p-12 text-center">
            <Inbox
              size={40}
              className="mx-auto mb-4 text-neutral-300 dark:text-neutral-600"
              strokeWidth={1}
            />
            <p className="text-sm font-medium text-neutral-900 dark:text-white mb-1">
              No tasks yet
            </p>
            <p className="text-xs text-neutral-400 mb-4">
              Create your first task to get started
            </p>
            <button
              onClick={openCreate}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-neutral-900 text-white dark:bg-white dark:text-black hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-all duration-150"
            >
              <Plus size={16} />
              Create Task
            </button>
          </div>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onComplete={handleCompleteTask}
              onEdit={openEdit}
              onDelete={openDelete}
            />
          ))
        )}
      </div>

      {/* Mobile FAB */}
      <button
        onClick={openCreate}
        className="sm:hidden fixed bottom-6 right-6 z-30 w-14 h-14 rounded-full bg-neutral-900 dark:bg-white text-white dark:text-black shadow-lg flex items-center justify-center hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-all duration-150"
      >
        <Plus size={24} />
      </button>

      {/* Task Modal */}
      <TaskModal
        isOpen={taskModalOpen}
        onClose={() => {
          setTaskModalOpen(false);
          setEditingTask(null);
        }}
        task={editingTask}
        categories={categories}
        onSave={editingTask ? handleUpdateTask : handleCreateTask}
      />

      {/* Delete Modal */}
      <DeleteConfirmModal
        isOpen={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false);
          setDeletingTask(null);
        }}
        onConfirm={handleDeleteTask}
        taskTitle={deletingTask?.title || ''}
      />
    </Layout>
  );
}
