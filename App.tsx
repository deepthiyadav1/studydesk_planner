/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CheckCircle2, Menu, Plus, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ConfirmDialog } from './components/ConfirmDialog';
import { Sidebar } from './components/Sidebar';
import { SummaryCards } from './components/SummaryCards';
import { TaskFilters } from './components/TaskFilters';
import { TaskFormModal } from './components/TaskFormModal';
import { TaskList } from './components/TaskList';
import {
  StudyTask,
  TaskFormData,
  TaskPriority,
  TaskSortOption,
  TaskStatusFilter,
} from './types/task';
import {
  createSampleTasks,
  loadTasksFromStorage,
  saveTasksToStorage,
} from './utils/storage';
import {
  generateTaskId,
  getDueDateInfo,
  sortStudyTasks,
} from './utils/taskHelpers';

interface FeedbackMessage {
  id: number;
  text: string;
  tone: 'success' | 'error';
}

export default function App() {
  const [tasks, setTasks] = useState<StudyTask[]>(() => loadTasksFromStorage());
  const [activeFilter, setActiveFilter] = useState<TaskStatusFilter>('all');
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<TaskSortOption>('dueDate');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<StudyTask | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<StudyTask | null>(null);
  const [confirmClearCompleted, setConfirmClearCompleted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null);

  useEffect(() => {
    const saved = saveTasksToStorage(tasks);
    if (!saved) {
      setFeedback({
        id: Date.now(),
        text: 'Unable to save changes to browser storage. Please check available storage space.',
        tone: 'error',
      });
    }
  }, [tasks]);

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => {
      setFeedback(null);
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const showFeedback = (text: string, tone: 'success' | 'error' = 'success') => {
    setFeedback({ id: Date.now(), text, tone });
  };

  const metrics = useMemo(() => {
    let pending = 0;
    let completed = 0;
    let highPriorityPending = 0;
    let overduePending = 0;
    const subjectMap = new Map<string, { count: number; pendingCount: number }>();

    for (const task of tasks) {
      if (task.completed) {
        completed += 1;
      } else {
        pending += 1;
        if (task.priority === TaskPriority.High) {
          highPriorityPending += 1;
        }
        if (getDueDateInfo(task.dueDate, false).status === 'overdue') {
          overduePending += 1;
        }
      }

      const existing = subjectMap.get(task.subject) ?? { count: 0, pendingCount: 0 };
      subjectMap.set(task.subject, {
        count: existing.count + 1,
        pendingCount: existing.pendingCount + (task.completed ? 0 : 1),
      });
    }

    const subjects = Array.from(subjectMap.entries())
      .map(([name, info]) => ({
        name,
        count: info.count,
        pendingCount: info.pendingCount,
      }))
      .sort((a, b) => a.name.localeCompare(b.name));

    return {
      total: tasks.length,
      pending,
      completed,
      highPriorityPending,
      overduePending,
      subjects,
    };
  }, [tasks]);

  // Reset subject filter if all tasks of the selected subject were deleted
  useEffect(() => {
    if (
      selectedSubject !== 'all' &&
      !metrics.subjects.some((s) => s.name === selectedSubject)
    ) {
      setSelectedSubject('all');
    }
  }, [metrics.subjects, selectedSubject]);

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = tasks.filter((task) => {
      if (activeFilter === 'pending' && task.completed) return false;
      if (activeFilter === 'completed' && !task.completed) return false;
      if (selectedSubject !== 'all' && task.subject !== selectedSubject) return false;
      if (query) {
        const matchesTitle = task.title.toLowerCase().includes(query);
        const matchesSubject = task.subject.toLowerCase().includes(query);
        if (!matchesTitle && !matchesSubject) return false;
      }
      return true;
    });

    return sortStudyTasks(filtered, sortBy);
  }, [tasks, activeFilter, selectedSubject, searchQuery, sortBy]);

  const handleOpenAddModal = () => {
    setEditingTask(null);
    setIsFormOpen(true);
  };

  const handleOpenEditModal = (task: StudyTask) => {
    setEditingTask(task);
    setIsFormOpen(true);
  };

  const handleFormSubmit = (data: TaskFormData) => {
    const now = new Date().toISOString();

    if (editingTask) {
      setTasks((prev) =>
        prev.map((task) =>
          task.id === editingTask.id
            ? {
                ...task,
                title: data.title,
                subject: data.subject,
                dueDate: data.dueDate,
                priority: data.priority,
                updatedAt: now,
              }
            : task
        )
      );
      setIsFormOpen(false);
      setEditingTask(null);
      showFeedback('Study task updated.');
      return;
    }

    const newTask: StudyTask = {
      id: generateTaskId(),
      title: data.title,
      subject: data.subject,
      dueDate: data.dueDate,
      priority: data.priority,
      completed: false,
      createdAt: now,
      updatedAt: now,
    };

    setTasks((prev) => [newTask, ...prev]);
    setIsFormOpen(false);
    showFeedback('Study task added to your planner.');
  };

  const handleToggleComplete = (taskId: string) => {
    const now = new Date().toISOString();
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId
          ? { ...task, completed: !task.completed, updatedAt: now }
          : task
      )
    );
  };

  const handleConfirmDelete = () => {
    if (!taskToDelete) return;
    setTasks((prev) => prev.filter((task) => task.id !== taskToDelete.id));
    setTaskToDelete(null);
    showFeedback('Study task deleted.');
  };

  const handleConfirmClearCompleted = () => {
    setTasks((prev) => prev.filter((task) => !task.completed));
    setConfirmClearCompleted(false);
    showFeedback('Completed tasks cleared.');
  };

  const handleResetFilters = () => {
    setActiveFilter('all');
    setSelectedSubject('all');
    setSearchQuery('');
  };

  const handleLoadSampleTasks = () => {
    setTasks(createSampleTasks());
    handleResetFilters();
    showFeedback('Sample semester schedule loaded.');
  };

  const activeViewLabel =
    activeFilter === 'all'
      ? 'All Tasks'
      : activeFilter === 'pending'
      ? 'Pending'
      : 'Completed';

  const hasActiveFilters =
    searchQuery.trim().length > 0 || selectedSubject !== 'all';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      <Sidebar
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        selectedSubject={selectedSubject}
        onSubjectChange={setSelectedSubject}
        subjects={metrics.subjects}
        counts={{
          all: metrics.total,
          pending: metrics.pending,
          completed: metrics.completed,
        }}
        onRequestClearCompleted={() => setConfirmClearCompleted(true)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 -ml-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <Menu className="w-5 h-5" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
              <span className="lg:hidden font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
                StudyDesk
              </span>
              <span className="hidden lg:inline text-slate-500 whitespace-nowrap shrink-0">
                Study Planner
              </span>
              <span className="text-slate-300" aria-hidden="true">
                /
              </span>
              <span className="font-medium text-slate-900 truncate">
                {selectedSubject !== 'all' ? selectedSubject : activeViewLabel}
              </span>
            </nav>
          </div>

          <button
            type="button"
            onClick={handleOpenAddModal}
            className="inline-flex items-center justify-center gap-2 px-4 min-h-[40px] rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add Task</span>
          </button>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-slate-900 text-balance">
                Semester Study Dashboard
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Track assignments, readings, and exam prep across your college courses.
              </p>
            </div>

            {feedback && (
              <div
                role="status"
                aria-live="polite"
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-medium self-start sm:self-auto ${
                  feedback.tone === 'error'
                    ? 'bg-red-50 border-red-200 text-red-800'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{feedback.text}</span>
                <button
                  type="button"
                  onClick={() => setFeedback(null)}
                  aria-label="Dismiss notification"
                  className="ml-1 text-current/70 hover:text-current"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <SummaryCards
            totalTasks={metrics.total}
            pendingTasks={metrics.pending}
            completedTasks={metrics.completed}
            highPriorityPending={metrics.highPriorityPending}
            overduePending={metrics.overduePending}
            subjectCount={metrics.subjects.length}
          />

          <section
            aria-label="Study task list"
            className="bg-white border border-slate-200 rounded-xl overflow-hidden"
          >
            <TaskFilters
              activeFilter={activeFilter}
              onFilterChange={setActiveFilter}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedSubject={selectedSubject}
              onSubjectChange={setSelectedSubject}
              subjects={metrics.subjects.map((s) => s.name)}
              sortBy={sortBy}
              onSortChange={setSortBy}
              counts={{
                all: metrics.total,
                pending: metrics.pending,
                completed: metrics.completed,
              }}
            />

            <TaskList
              tasks={filteredTasks}
              totalTaskCount={metrics.total}
              activeFilter={activeFilter}
              hasActiveFilters={hasActiveFilters}
              onToggleComplete={handleToggleComplete}
              onEditTask={handleOpenEditModal}
              onDeleteTask={setTaskToDelete}
              onOpenAddModal={handleOpenAddModal}
              onResetFilters={handleResetFilters}
              onLoadSampleTasks={handleLoadSampleTasks}
            />
          </section>
        </main>
      </div>

      <TaskFormModal
        isOpen={isFormOpen}
        editingTask={editingTask}
        existingSubjects={metrics.subjects.map((s) => s.name)}
        onClose={() => {
          setIsFormOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleFormSubmit}
      />

      <ConfirmDialog
        isOpen={Boolean(taskToDelete)}
        title="Delete study task?"
        description="This action permanently removes the task from your planner."
        itemDetail={
          taskToDelete ? `${taskToDelete.title} (${taskToDelete.subject})` : undefined
        }
        confirmLabel="Delete Task"
        onConfirm={handleConfirmDelete}
        onCancel={() => setTaskToDelete(null)}
      />

      <ConfirmDialog
        isOpen={confirmClearCompleted}
        title="Clear all completed tasks?"
        description={`This will permanently remove ${metrics.completed} completed ${
          metrics.completed === 1 ? 'task' : 'tasks'
        } from your planner.`}
        confirmLabel="Clear Completed"
        onConfirm={handleConfirmClearCompleted}
        onCancel={() => setConfirmClearCompleted(false)}
      />
    </div>
  );
}
