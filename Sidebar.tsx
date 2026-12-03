import { BookOpen, CheckCircle2, Clock, Layers, Trash2, X } from 'lucide-react';
import { TaskStatusFilter } from '../types/task';

interface SubjectCount {
  name: string;
  count: number;
  pendingCount: number;
}

interface SidebarProps {
  activeFilter: TaskStatusFilter;
  onFilterChange: (filter: TaskStatusFilter) => void;
  selectedSubject: string;
  onSubjectChange: (subject: string) => void;
  subjects: SubjectCount[];
  counts: {
    all: number;
    pending: number;
    completed: number;
  };
  onRequestClearCompleted: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  activeFilter,
  onFilterChange,
  selectedSubject,
  onSubjectChange,
  subjects,
  counts,
  onRequestClearCompleted,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const navItems: Array<{
    id: TaskStatusFilter;
    label: string;
    count: number;
    icon: typeof Layers;
  }> = [
    { id: 'all', label: 'All Tasks', count: counts.all, icon: Layers },
    { id: 'pending', label: 'Pending', count: counts.pending, icon: Clock },
    { id: 'completed', label: 'Completed', count: counts.completed, icon: CheckCircle2 },
  ];

  const handleSelectView = (filter: TaskStatusFilter) => {
    onFilterChange(filter);
    onCloseMobile();
  };

  const handleSelectSubject = (subject: string) => {
    onSubjectChange(subject);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200">
      <div className="flex h-16 items-center justify-between px-6 border-b border-slate-200">
        <span className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
          StudyDesk
        </span>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-8">
        <div>
          <p className="px-3 mb-2 text-xs font-medium text-slate-500">
            Task Views
          </p>
          <nav aria-label="Task views" className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeFilter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectView(item.id)}
                  className={`w-full flex items-center justify-between px-3 min-h-[42px] rounded-lg text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 font-semibold'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 font-medium'
                  }`}
                >
                  <span className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </span>
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      isActive ? 'text-blue-700' : 'text-slate-500'
                    }`}
                  >
                    {item.count}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        <div>
          <div className="flex items-center justify-between px-3 mb-2">
            <p className="text-xs font-medium text-slate-500">Courses & Subjects</p>
            {selectedSubject !== 'all' && (
              <button
                type="button"
                onClick={() => handleSelectSubject('all')}
                className="text-xs font-medium text-blue-600 hover:text-blue-800 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 rounded"
              >
                Show all
              </button>
            )}
          </div>

          {subjects.length === 0 ? (
            <p className="px-3 py-2 text-xs text-slate-400">
              Subjects appear here automatically as you add study tasks.
            </p>
          ) : (
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => handleSelectSubject('all')}
                className={`w-full flex items-center justify-between px-3 min-h-[40px] rounded-lg text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                  selectedSubject === 'all'
                    ? 'bg-slate-100 text-slate-900 font-medium'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <BookOpen className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="truncate">All Subjects</span>
                </span>
                <span className="font-mono text-xs tabular-nums text-slate-500">
                  {counts.all}
                </span>
              </button>

              {subjects.map((subj) => {
                const isSelected = selectedSubject === subj.name;
                return (
                  <button
                    key={subj.name}
                    type="button"
                    onClick={() => handleSelectSubject(subj.name)}
                    title={subj.name}
                    className={`w-full flex items-center justify-between gap-2 px-3 min-h-[40px] rounded-lg text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                      isSelected
                        ? 'bg-slate-100 text-slate-900 font-medium'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <span className="truncate text-left">{subj.name}</span>
                    <span className="font-mono text-xs tabular-nums text-slate-500 shrink-0">
                      {subj.count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {counts.completed > 0 && (
        <div className="p-4 border-t border-slate-200">
          <button
            type="button"
            onClick={onRequestClearCompleted}
            className="w-full inline-flex items-center justify-center gap-2 px-4 min-h-[40px] rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-red-700 hover:border-red-200 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Completed ({counts.completed})</span>
          </button>
        </div>
      )}
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block lg:w-64 lg:shrink-0">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px] transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="fixed inset-y-0 left-0 w-72 max-w-[85vw] shadow-xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
