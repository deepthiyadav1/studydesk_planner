import { StudyTask, TaskPriority } from '../types/task';

const STORAGE_KEY = 'studydesk_tasks_v1';

function offsetDateString(daysOffset: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createSampleTasks(): StudyTask[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'sample-alg-problem-set',
      title: 'Complete Dynamic Programming Problem Set 4',
      subject: 'CS 301 · Algorithms',
      dueDate: offsetDateString(1),
      priority: TaskPriority.High,
      completed: false,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'sample-org-chem-lab',
      title: 'Write Synthesis Lab Report & Yield Calculations',
      subject: 'CHEM 210 · Organic Chemistry',
      dueDate: offsetDateString(3),
      priority: TaskPriority.Medium,
      completed: false,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'sample-macro-reading',
      title: 'Annotate Monetary Policy Chapters 7–8',
      subject: 'ECON 202 · Macroeconomics',
      dueDate: offsetDateString(5),
      priority: TaskPriority.Low,
      completed: false,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'sample-calc-quiz-prep',
      title: 'Review Vector Calculus Practice Quiz Solutions',
      subject: 'MATH 241 · Multivariable Calculus',
      dueDate: offsetDateString(-1),
      priority: TaskPriority.Medium,
      completed: true,
      createdAt: now,
      updatedAt: now,
    },
  ];
}

function isValidStoredTask(item: unknown): item is StudyTask {
  if (!item || typeof item !== 'object') return false;
  const candidate = item as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.title === 'string' &&
    typeof candidate.subject === 'string' &&
    typeof candidate.dueDate === 'string' &&
    (candidate.priority === TaskPriority.High ||
      candidate.priority === TaskPriority.Medium ||
      candidate.priority === TaskPriority.Low) &&
    typeof candidate.completed === 'boolean'
  );
}

export function loadTasksFromStorage(): StudyTask[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const initial = createSampleTasks();
      saveTasksToStorage(initial);
      return initial;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(isValidStoredTask);
  } catch {
    return [];
  }
}

export function saveTasksToStorage(tasks: StudyTask[]): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    return true;
  } catch {
    return false;
  }
}
