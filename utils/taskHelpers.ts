import {
  StudyTask,
  TaskFormData,
  TaskPriority,
  TaskSortOption,
  TaskValidationErrors,
} from '../types/task';

export const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  [TaskPriority.High]: 3,
  [TaskPriority.Medium]: 2,
  [TaskPriority.Low]: 1,
};

export const SUGGESTED_SUBJECTS: string[] = [
  'CS 301 · Algorithms',
  'MATH 241 · Multivariable Calculus',
  'CHEM 210 · Organic Chemistry',
  'ECON 202 · Macroeconomics',
  'BIO 115 · Cell Biology',
  'HIST 180 · Modern World History',
  'PSYC 101 · Cognitive Psychology',
  'ENG 204 · Technical Writing',
];

export function generateTaskId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function validateTaskForm(data: TaskFormData): TaskValidationErrors {
  const errors: TaskValidationErrors = {};
  const trimmedTitle = data.title.trim();
  const trimmedSubject = data.subject.trim();

  if (!trimmedTitle) {
    errors.title = 'Please enter a study task title so you can track it.';
  } else if (trimmedTitle.length < 2) {
    errors.title = 'Task title must be at least 2 characters long.';
  } else if (trimmedTitle.length > 120) {
    errors.title = 'Task title must be 120 characters or fewer.';
  }

  if (!trimmedSubject) {
    errors.subject = 'Please specify a subject or course name.';
  } else if (trimmedSubject.length < 2) {
    errors.subject = 'Subject must be at least 2 characters long.';
  } else if (trimmedSubject.length > 60) {
    errors.subject = 'Subject must be 60 characters or fewer.';
  }

  if (!data.dueDate) {
    errors.dueDate = 'Please select a target due date.';
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(data.dueDate)) {
    errors.dueDate = 'Please enter a valid due date.';
  } else {
    const [y, m, d] = data.dueDate.split('-').map(Number);
    const parsed = new Date(y, m - 1, d);
    if (
      parsed.getFullYear() !== y ||
      parsed.getMonth() !== m - 1 ||
      parsed.getDate() !== d
    ) {
      errors.dueDate = 'Please enter a valid calendar date.';
    }
  }

  if (!Object.values(TaskPriority).includes(data.priority)) {
    errors.priority = 'Please select High, Medium, or Low priority.';
  }

  return errors;
}

export interface DueDateInfo {
  formattedDate: string;
  relativeLabel: string;
  status: 'overdue' | 'soon' | 'normal' | 'completed';
}

export function getDueDateInfo(dueDate: string, completed: boolean): DueDateInfo {
  const [y, m, d] = dueDate.split('-').map(Number);
  const due = new Date(y, (m || 1) - 1, d || 1);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const diffMs = due.getTime() - today.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

  const formattedDate = due.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: due.getFullYear() !== today.getFullYear() ? 'numeric' : undefined,
  });

  if (completed) {
    return {
      formattedDate,
      relativeLabel: 'Completed',
      status: 'completed',
    };
  }

  if (diffDays < 0) {
    const overdueDays = Math.abs(diffDays);
    return {
      formattedDate,
      relativeLabel: overdueDays === 1 ? '1 day overdue' : `${overdueDays} days overdue`,
      status: 'overdue',
    };
  }

  if (diffDays === 0) {
    return {
      formattedDate,
      relativeLabel: 'Due today',
      status: 'soon',
    };
  }

  if (diffDays === 1) {
    return {
      formattedDate,
      relativeLabel: 'Due tomorrow',
      status: 'soon',
    };
  }

  if (diffDays <= 3) {
    return {
      formattedDate,
      relativeLabel: `In ${diffDays} days`,
      status: 'soon',
    };
  }

  return {
    formattedDate,
    relativeLabel: `In ${diffDays} days`,
    status: 'normal',
  };
}

export function sortStudyTasks(tasks: StudyTask[], sortBy: TaskSortOption): StudyTask[] {
  return [...tasks].sort((a, b) => {
    // Keep pending tasks ahead of completed tasks when sorting by due date or priority
    if (sortBy !== 'createdAt' && a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }

    if (sortBy === 'priority') {
      const weightDiff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
      if (weightDiff !== 0) return weightDiff;
      return a.dueDate.localeCompare(b.dueDate);
    }

    if (sortBy === 'dueDate') {
      const dateDiff = a.dueDate.localeCompare(b.dueDate);
      if (dateDiff !== 0) return dateDiff;
      return PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
    }

    return b.createdAt.localeCompare(a.createdAt);
  });
}
