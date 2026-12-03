import { CheckCircle2, ClipboardList, Clock } from 'lucide-react';

interface SummaryCardsProps {
  totalTasks: number;
  pendingTasks: number;
  completedTasks: number;
  highPriorityPending: number;
  overduePending: number;
  subjectCount: number;
}

export function SummaryCards({
  totalTasks,
  pendingTasks,
  completedTasks,
  highPriorityPending,
  overduePending,
  subjectCount,
}: SummaryCardsProps) {
  const completionPercent =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const pendingNote = (() => {
    if (totalTasks === 0) return 'No active assignments';
    if (pendingTasks === 0) return 'All tasks finished';
    const parts: string[] = [];
    if (highPriorityPending > 0) {
      parts.push(`${highPriorityPending} high priority`);
    }
    if (overduePending > 0) {
      parts.push(`${overduePending} overdue`);
    }
    return parts.length > 0 ? parts.join(' · ') : 'On schedule';
  })();

  return (
    <section aria-label="Study summary metrics" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium text-slate-600">Total Tasks</span>
          <ClipboardList className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-3xl font-bold tracking-tight text-slate-900 font-mono tabular-nums">
            {totalTasks}
          </span>
        </div>
        <p className="mt-2 text-xs text-slate-500 tabular-nums">
          {subjectCount === 0
            ? 'Ready for your semester plan'
            : `Across ${subjectCount} ${subjectCount === 1 ? 'subject' : 'subjects'}`}
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium text-slate-600">Pending Tasks</span>
          <Clock
            className={`w-4 h-4 shrink-0 ${
              overduePending > 0 ? 'text-red-600' : 'text-amber-600'
            }`}
            aria-hidden="true"
          />
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-3xl font-bold tracking-tight text-slate-900 font-mono tabular-nums">
            {pendingTasks}
          </span>
        </div>
        <p
          className={`mt-2 text-xs tabular-nums ${
            overduePending > 0 ? 'text-red-600 font-medium' : 'text-slate-500'
          }`}
        >
          {pendingNote}
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium text-slate-600">Completed Tasks</span>
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
        </div>
        <div className="mt-3 flex items-baseline justify-between gap-2">
          <span className="text-3xl font-bold tracking-tight text-slate-900 font-mono tabular-nums">
            {completedTasks}
          </span>
          <span className="text-xs font-mono font-medium text-emerald-700 tabular-nums">
            {completionPercent}% complete
          </span>
        </div>
        <div
          className="mt-3 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden"
          role="progressbar"
          aria-valuenow={completionPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Study task completion progress"
        >
          <div
            className="h-full bg-emerald-600 rounded-full transition-transform duration-300 origin-left"
            style={{ transform: `scaleX(${completionPercent / 100})` }}
          />
        </div>
      </div>
    </section>
  );
}
