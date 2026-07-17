import { Search, X } from 'lucide-react';

export default function SearchFilters({ filters, onFilterChange, categories = [] }) {
  const hasActiveFilters =
    filters.search ||
    filters.priority ||
    filters.category ||
    filters.due;

  function updateFilter(key, value) {
    onFilterChange({ ...filters, [key]: value });
  }

  function clearFilters() {
    onFilterChange({ search: '', priority: '', category: '', due: '' });
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Search */}
      <div className="relative flex-1 min-w-[200px] max-w-sm">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none"
        />
        <input
          type="text"
          value={filters.search || ''}
          onChange={(e) => updateFilter('search', e.target.value)}
          placeholder="Search tasks..."
          className="w-full pl-9 pr-4 py-2 text-sm bg-transparent border border-neutral-200 dark:border-neutral-700 rounded-lg outline-none focus:border-neutral-400 dark:focus:border-neutral-500 text-neutral-900 dark:text-white placeholder:text-neutral-400 transition-colors duration-150"
        />
      </div>

      {/* Priority */}
      <select
        value={filters.priority || ''}
        onChange={(e) => updateFilter('priority', e.target.value)}
        className="text-sm bg-transparent border border-neutral-200 dark:border-neutral-700 rounded-lg px-3 py-2 outline-none focus:border-neutral-400 dark:focus:border-neutral-500 text-neutral-900 dark:text-white transition-colors duration-150"
      >
        <option value="">All Priorities</option>
        <option value="high">High</option>
        <option value="medium">Medium</option>
        <option value="low">Low</option>
      </select>

      {/* Category */}
      <select
        value={filters.category || ''}
        onChange={(e) => updateFilter('category', e.target.value)}
        className="text-sm bg-transparent border border-neutral-200 dark:border-neutral-700 rounded-lg px-3 py-2 outline-none focus:border-neutral-400 dark:focus:border-neutral-500 text-neutral-900 dark:text-white transition-colors duration-150"
      >
        <option value="">All Categories</option>
        {categories.map((cat) => (
          <option key={cat} value={cat}>
            {cat}
          </option>
        ))}
      </select>

      {/* Due */}
      <select
        value={filters.due || ''}
        onChange={(e) => updateFilter('due', e.target.value)}
        className="text-sm bg-transparent border border-neutral-200 dark:border-neutral-700 rounded-lg px-3 py-2 outline-none focus:border-neutral-400 dark:focus:border-neutral-500 text-neutral-900 dark:text-white transition-colors duration-150"
      >
        <option value="">All Dates</option>
        <option value="today">Today</option>
        <option value="upcoming">Upcoming</option>
        <option value="overdue">Overdue</option>
      </select>

      {/* Clear filters */}
      {hasActiveFilters && (
        <button
          onClick={clearFilters}
          className="p-2 rounded-lg text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-all duration-150"
          title="Clear filters"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}
