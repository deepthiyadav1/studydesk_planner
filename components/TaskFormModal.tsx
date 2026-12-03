import { AlertCircle, ArrowDown, ArrowUp, Minus, X } from 'lucide-react';
import { FormEvent, useEffect, useId, useRef, useState } from 'react';
import {
  StudyTask,
  TaskFormData,
  TaskPriority,
  TaskValidationErrors,
} from '../types/task';
import {
  getTodayDateString,
  SUGGESTED_SUBJECTS,
  validateTaskForm,
} from '../utils/taskHelpers';

interface TaskFormModalProps {
  isOpen: boolean;
  editingTask: StudyTask | null;
  existingSubjects: string[];
  onClose: () => void;
  onSubmit: (data: TaskFormData) => void;
}

const PRIORITY_OPTIONS: Array<{
  value: TaskPriority;
  label: string;
  Icon: typeof ArrowUp;
  activeClass: string;
}> = [
  {
    value: TaskPriority.High,
    label: 'High',
    Icon: ArrowUp,
    activeClass: 'bg-red-50 border-red-300 text-red-700',
  },
  {
    value: TaskPriority.Medium,
    label: 'Medium',
    Icon: Minus,
    activeClass: 'bg-amber-50 border-amber-300 text-amber-700',
  },
  {
    value: TaskPriority.Low,
    label: 'Low',
    Icon: ArrowDown,
    activeClass: 'bg-slate-100 border-slate-300 text-slate-800',
  },
];

export function TaskFormModal({
  isOpen,
  editingTask,
  existingSubjects,
  onClose,
  onSubmit,
}: TaskFormModalProps) {
  const titleInputRef = useRef<HTMLInputElement>(null);
  const subjectListId = useId();
  const modalTitleId = useId();

  const [formData, setFormData] = useState<TaskFormData>({
    title: '',
    subject: '',
    dueDate: getTodayDateString(),
    priority: TaskPriority.Medium,
  });
  const [errors, setErrors] = useState<TaskValidationErrors>({});
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    if (editingTask) {
      setFormData({
        title: editingTask.title,
        subject: editingTask.subject,
        dueDate: editingTask.dueDate,
        priority: editingTask.priority,
      });
    } else {
      setFormData({
        title: '',
        subject: '',
        dueDate: getTodayDateString(),
        priority: TaskPriority.Medium,
      });
    }
    setErrors({});
    setHasAttemptedSubmit(false);

    const timer = window.setTimeout(() => {
      titleInputRef.current?.focus();
    }, 20);

    return () => window.clearTimeout(timer);
  }, [isOpen, editingTask]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const mergedSubjects = Array.from(
    new Set([...existingSubjects, ...SUGGESTED_SUBJECTS])
  ).sort((a, b) => a.localeCompare(b));

  const updateField = <K extends keyof TaskFormData>(
    field: K,
    value: TaskFormData[K]
  ) => {
    const nextData = { ...formData, [field]: value };
    setFormData(nextData);
    if (hasAttemptedSubmit) {
      setErrors(validateTaskForm(nextData));
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHasAttemptedSubmit(true);

    const validationErrors = validateTaskForm(formData);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    onSubmit({
      title: formData.title.trim(),
      subject: formData.subject.trim(),
      dueDate: formData.dueDate,
      priority: formData.priority,
    });
  };

  const errorCount = Object.keys(errors).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={modalTitleId}
    >
      <div
        className="fixed inset-0 bg-slate-900/45 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-lg bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 id={modalTitleId} className="text-lg font-semibold text-slate-900">
            {editingTask ? 'Edit Study Task' : 'Add Study Task'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-5">
          {hasAttemptedSubmit && errorCount > 0 && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800"
            >
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Please complete the highlighted {errorCount === 1 ? 'field' : 'fields'} below before saving.
              </span>
            </div>
          )}

          <div>
            <label
              htmlFor="task-title-input"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Task Title <span className="text-red-600" aria-hidden="true">*</span>
            </label>
            <input
              ref={titleInputRef}
              id="task-title-input"
              type="text"
              value={formData.title}
              onChange={(e) => updateField('title', e.target.value)}
              placeholder="e.g., Complete Algorithms Problem Set 4"
              maxLength={120}
              aria-required="true"
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'task-title-error' : undefined}
              className={`w-full h-11 px-3.5 text-sm rounded-lg border bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors ${
                errors.title
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15'
                  : 'border-slate-200 focus:border-blue-600 focus:ring-blue-600/15'
              }`}
            />
            {errors.title && (
              <p id="task-title-error" className="mt-1.5 text-xs text-red-600">
                {errors.title}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="task-subject-input"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Subject / Course <span className="text-red-600" aria-hidden="true">*</span>
            </label>
            <input
              id="task-subject-input"
              type="text"
              list={subjectListId}
              value={formData.subject}
              onChange={(e) => updateField('subject', e.target.value)}
              placeholder="e.g., CS 301 · Algorithms"
              maxLength={60}
              aria-required="true"
              aria-invalid={Boolean(errors.subject)}
              aria-describedby={errors.subject ? 'task-subject-error' : undefined}
              className={`w-full h-11 px-3.5 text-sm rounded-lg border bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors ${
                errors.subject
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15'
                  : 'border-slate-200 focus:border-blue-600 focus:ring-blue-600/15'
              }`}
            />
            <datalist id={subjectListId}>
              {mergedSubjects.map((subject) => (
                <option key={subject} value={subject} />
              ))}
            </datalist>
            {errors.subject && (
              <p id="task-subject-error" className="mt-1.5 text-xs text-red-600">
                {errors.subject}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="task-duedate-input"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Due Date <span className="text-red-600" aria-hidden="true">*</span>
              </label>
              <input
                id="task-duedate-input"
                type="date"
                value={formData.dueDate}
                onChange={(e) => updateField('dueDate', e.target.value)}
                aria-required="true"
                aria-invalid={Boolean(errors.dueDate)}
                aria-describedby={errors.dueDate ? 'task-duedate-error' : undefined}
                className={`w-full h-11 px-3.5 text-sm font-mono rounded-lg border bg-white text-slate-900 focus:outline-none focus:ring-2 transition-colors ${
                  errors.dueDate
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15'
                    : 'border-slate-200 focus:border-blue-600 focus:ring-blue-600/15'
                }`}
              />
              {errors.dueDate && (
                <p id="task-duedate-error" className="mt-1.5 text-xs text-red-600">
                  {errors.dueDate}
                </p>
              )}
            </div>

            <div>
              <span className="block text-sm font-medium text-slate-700 mb-1.5">
                Priority <span className="text-red-600" aria-hidden="true">*</span>
              </span>
              <div
                role="radiogroup"
                aria-label="Task priority"
                className="grid grid-cols-3 gap-1.5"
              >
                {PRIORITY_OPTIONS.map((option) => {
                  const isSelected = formData.priority === option.value;
                  const Icon = option.Icon;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => updateField('priority', option.value)}
                      className={`inline-flex items-center justify-center gap-1 h-11 px-2 text-xs font-medium rounded-lg border transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                        isSelected
                          ? option.activeClass
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{option.label}</span>
                    </button>
                  );
                })}
              </div>
              {errors.priority && (
                <p className="mt-1.5 text-xs text-red-600">{errors.priority}</p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center px-4 min-h-[42px] rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center justify-center px-5 min-h-[42px] rounded-lg bg-blue-600 text-sm font-medium text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              {editingTask ? 'Save Changes' : 'Add Study Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
