import { Search, X } from 'lucide-react';
import { TaskSortOption, TaskStatusFilter } from '../types/task';

interface TaskFiltersProps {
  activeFilter: TaskStatusFilter;
  onFilterChange: (filter: TaskStatusFilter) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedSubject: string;
  onSubjectChange: (subject: string) => void;
  subjects: string[];
  sortBy: TaskSortOption;
  onSortChange: (sort: TaskSortOption) => void;
  counts: {
    all: number;
    pending: number;
    completed: number;
  };
}

export function TaskFilters({
  activeFilter,
  onFilterChange,
  searchQuery,
  onSearchChange,
  selectedSubject,
  onSubjectChange,
  subjects,
  sortBy,
  onSortChange,
  counts,
}: TaskFiltersProps) {
  const tabs: Array<{ id: TaskStatusFilter; label: string; count: number }> = [
    { id: 'all', label: 'All', count: counts.all },
    { id: 'pending', label: 'Pending', count: counts.pending },
    { id: 'completed', label: 'Completed', count: counts.completed },
  ];

  return (
    <div className="flex flex-col gap-3 p-4 sm:px-6 border-b border-slate-200 bg-white rounded-t-xl">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filter tasks by status"
          className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start"
        >
          {tabs.map((tab) => {
            const isActive = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => onFilterChange(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 min-h-[36px] text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`font-mono tabular-nums ${
                    isActive ? 'text-blue-600' : 'text-slate-400'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-1 lg:max-w-xl lg:justify-end">
          <div className="relative flex-1 min-w-[200px]">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search task title or subject..."
              aria-label="Search tasks by title or subject"
              className="w-full h-10 pl-9 pr-8 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search query"
                className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-7 h-7 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {subjects.length > 0 && (
            <select
              value={selectedSubject}
              onChange={(e) => onSubjectChange(e.target.value)}
              aria-label="Filter by subject"
              className="h-10 px-3 text-sm bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 max-w-full sm:max-w-[180px]"
            >
              <option value="all">All Subjects</option>
              {subjects.map((subject) => (
                <option key={subject} value={subject}>
                  {subject}
                </option>
              ))}
            </select>
          )}

          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as TaskSortOption)}
            aria-label="Sort tasks"
            className="h-10 px-3 text-sm bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 shrink-0"
          >
            <option value="dueDate">Sort: Due Date</option>
            <option value="priority">Sort: Priority</option>
            <option value="createdAt">Sort: Newest</option>
          </select>
        </div>
      </div>
    </div>
  );
}
