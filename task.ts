export enum TaskPriority {
  High = 'High',
  Medium = 'Medium',
  Low = 'Low',
}

export type TaskStatusFilter = 'all' | 'pending' | 'completed';

export type TaskSortOption = 'dueDate' | 'priority' | 'createdAt';

export interface StudyTask {
  id: string;
  title: string;
  subject: string;
  dueDate: string; // YYYY-MM-DD
  priority: TaskPriority;
  completed: boolean;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

export interface TaskFormData {
  title: string;
  subject: string;
  dueDate: string;
  priority: TaskPriority;
}

export interface TaskValidationErrors {
  title?: string;
  subject?: string;
  dueDate?: string;
  priority?: string;
}
