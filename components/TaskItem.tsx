import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Calendar,
  Check,
  Minus,
  Pencil,
  Trash2,
} from 'lucide-react';
import { StudyTask, TaskPriority } from '../types/task';
import { getDueDateInfo } from '../utils/taskHelpers';

interface TaskItemProps {
  task: StudyTask;
  onToggleComplete: (taskId: string) => void;
  onEdit: (task: StudyTask) => void;
  onDelete: (task: StudyTask) => void;
}

function getPriorityConfig(priority: TaskPriority) {
  switch (priority) {
    case TaskPriority.High:
      return {
        label: 'High',
        className: 'text-red-700 font-medium',
        Icon: ArrowUp,
      };
    case TaskPriority.Medium:
      return {
        label: 'Medium',
        className: 'text-amber-700 font-medium',
        Icon: Minus,
      };
    case TaskPriority.Low:
      return {
        label: 'Low',
        className: 'text-slate-600 font-medium',
        Icon: ArrowDown,
      };
  }
}

export function TaskItem({
  task,
  onToggleComplete,
  onEdit,
  onDelete,
}: TaskItemProps) {
  const dueInfo = getDueDateInfo(task.dueDate, task.completed);
  const priorityInfo = getPriorityConfig(task.priority);
  const PriorityIcon = priorityInfo.Icon;

  const dueColorClass = (() => {
    if (task.completed) return 'text-slate-400';
    if (dueInfo.status === 'overdue') return 'text-red-700 font-medium';
    if (dueInfo.status === 'soon') return 'text-amber-700 font-medium';
    return 'text-slate-600';
  })();

  return (
    <li className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/70 transition-colors duration-150">
      <div className="px-4 py-3.5 sm:px-6 flex flex-col md:grid md:grid-cols-[minmax(0,1fr)_170px_110px_144px] md:items-center gap-3 md:gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <button
            type="button"
            role="checkbox"
            aria-checked={task.completed}
            aria-label={`Mark "${task.title}" as ${task.completed ? 'pending' : 'completed'}`}
            onClick={() => onToggleComplete(task.id)}
            className="mt-0.5 -ml-2 inline-flex items-center justify-center w-10 h-10 rounded-lg shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 group"
          >
            <span
              className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors duration-150 ${
                task.completed
                  ? 'bg-emerald-600 border-emerald-600 text-white'
                  : 'bg-white border-slate-300 group-hover:border-blue-600'
              }`}
            >
              {task.completed && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
            </span>
          </button>

          <div className="min-w-0 flex-1 pt-1.5">
            <p
              className={`text-[15px] leading-snug font-medium break-words ${
                task.completed ? 'line-through text-slate-400' : 'text-slate-900'
              }`}
            >
              {task.title}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
              <span className={task.completed ? 'text-slate-400' : 'text-slate-600 font-medium'}>
                {task.subject}
              </span>
              <span className="md:hidden" aria-hidden="true">
                ·
              </span>
              <span className={`md:hidden font-mono tabular-nums ${dueColorClass}`}>
                {dueInfo.formattedDate} ({dueInfo.relativeLabel})
              </span>
              <span className="md:hidden" aria-hidden="true">
                ·
              </span>
              <span className={`md:hidden inline-flex items-center gap-1 ${task.completed ? 'text-slate-400' : priorityInfo.className}`}>
                <PriorityIcon className="w-3 h-3" aria-hidden="true" />
                <span>{priorityInfo.label}</span>
              </span>
            </div>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-2 text-xs min-w-0">
          {dueInfo.status === 'overdue' && !task.completed ? (
            <AlertCircle className="w-3.5 h-3.5 text-red-600 shrink-0" aria-hidden="true" />
          ) : (
            <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
          )}
          <div className="min-w-0">
            <div className={`font-mono tabular-nums ${dueColorClass}`}>
              {dueInfo.formattedDate}
            </div>
            <div className={`text-[11px] truncate ${dueColorClass}`}>
              {dueInfo.relativeLabel}
            </div>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-1.5 text-xs">
          <PriorityIcon
            className={`w-3.5 h-3.5 shrink-0 ${
              task.completed ? 'text-slate-400' : priorityInfo.className
            }`}
            aria-hidden="true"
          />
          <span className={task.completed ? 'text-slate-400' : priorityInfo.className}>
            {priorityInfo.label}
          </span>
        </div>

        <div className="flex items-center justify-end gap-1.5 pl-10 md:pl-0">
          <button
            type="button"
            onClick={() => onEdit(task)}
            aria-label={`Edit "${task.title}"`}
            className="inline-flex items-center justify-center gap-1.5 px-3 min-h-[40px] rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Edit</span>
          </button>
          <button
            type="button"
            onClick={() => onDelete(task)}
            aria-label={`Delete "${task.title}"`}
            className="inline-flex items-center justify-center gap-1.5 px-3 min-h-[40px] rounded-lg text-xs font-medium text-slate-600 hover:text-red-700 hover:bg-red-50 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Delete</span>
          </button>
        </div>
      </div>
    </li>
  );
}
