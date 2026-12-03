import { BookOpen, Plus, RotateCcw, SearchX } from 'lucide-react';
import { StudyTask, TaskStatusFilter } from '../types/task';
import { TaskItem } from './TaskItem';

interface TaskListProps {
  tasks: StudyTask[];
  totalTaskCount: number;
  activeFilter: TaskStatusFilter;
  hasActiveFilters: boolean;
  onToggleComplete: (taskId: string) => void;
  onEditTask: (task: StudyTask) => void;
  onDeleteTask: (task: StudyTask) => void;
  onOpenAddModal: () => void;
  onResetFilters: () => void;
  onLoadSampleTasks: () => void;
}

export function TaskList({
  tasks,
  totalTaskCount,
  activeFilter,
  hasActiveFilters,
  onToggleComplete,
  onEditTask,
  onDeleteTask,
  onOpenAddModal,
  onResetFilters,
  onLoadSampleTasks,
}: TaskListProps) {
  if (totalTaskCount === 0) {
    return (
      <div className="px-6 py-14 text-center">
        <div className="mx-auto w-11 h-11 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center">
          <BookOpen className="w-5 h-5" aria-hidden="true" />
        </div>
        <h3 className="mt-4 text-base font-semibold text-slate-900">
          Your study list is empty
        </h3>
        <p className="mt-1.5 text-sm text-slate-500 max-w-md mx-auto">
          Add assignments, exam prep, lab reports, or readings to stay organized across your courses. Everything saves automatically in your browser.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onOpenAddModal}
            className="inline-flex items-center justify-center gap-2 px-4 min-h-[42px] rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add First Study Task</span>
          </button>
          <button
            type="button"
            onClick={onLoadSampleTasks}
            className="inline-flex items-center justify-center gap-2 px-4 min-h-[42px] rounded-lg border border-slate-200 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <span>Load Sample Schedule</span>
          </button>
        </div>
      </div>
    );
  }

  if (tasks.length === 0) {
    const emptyMessage = (() => {
      if (hasActiveFilters) {
        return 'No study tasks match your current search or filter selection.';
      }
      if (activeFilter === 'pending') {
        return 'All of your study tasks are marked completed.';
      }
      if (activeFilter === 'completed') {
        return 'You have not marked any study tasks as completed yet.';
      }
      return 'No tasks available in this view.';
    })();

    return (
      <div className="px-6 py-14 text-center">
        <div className="mx-auto w-11 h-11 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center">
          <SearchX className="w-5 h-5" aria-hidden="true" />
        </div>
        <h3 className="mt-4 text-base font-semibold text-slate-900">
          No tasks in this view
        </h3>
        <p className="mt-1.5 text-sm text-slate-500 max-w-sm mx-auto">
          {emptyMessage}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center justify-center gap-2 px-4 min-h-[40px] rounded-lg border border-slate-200 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Reset Filters</span>
            </button>
          )}
          <button
            type="button"
            onClick={onOpenAddModal}
            className="inline-flex items-center justify-center gap-2 px-4 min-h-[40px] rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add Study Task</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="hidden md:grid md:grid-cols-[minmax(0,1fr)_170px_110px_144px] md:items-center md:gap-4 px-6 py-2.5 bg-slate-50/80 border-b border-slate-200 text-xs font-medium text-slate-500">
        <span>Task &amp; Subject</span>
        <span>Due Date</span>
        <span>Priority</span>
        <span className="text-right">Actions</span>
      </div>

      <ul aria-label="Study tasks" className="divide-y divide-slate-100">
        {tasks.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            onToggleComplete={onToggleComplete}
            onEdit={onEditTask}
            onDelete={onDeleteTask}
          />
        ))}
      </ul>
    </div>
  );
}
