import { CircleCheck, Clock, ListTodo, TriangleAlert } from 'lucide-react';
import { Link } from 'react-router';
import { CategoryBreakdown } from '../components/CategoryBreakdown';
import { CompletionRing } from '../components/CompletionRing';
import { DashboardStatCard } from '../components/DashboardStatCard';
import { ErrorState } from '../components/ErrorState';
import { Header } from '../components/Header';
import { useTaskStats } from '../hooks/useTaskStats';

const PAGE_CLASSES = 'min-h-dvh bg-white';
const MAIN_CLASSES = 'mx-auto w-full max-w-3xl px-4 pb-10 pt-6 sm:px-6';
const TITLE_ROW_CLASSES = 'flex items-start justify-between gap-4';
const TITLE_CLASSES = 'text-2xl font-semibold text-ink';
const SUBTITLE_CLASSES = 'mt-1 text-sm text-tab-inactive';
const BACK_LINK_CLASSES =
  'hidden shrink-0 text-sm text-accent transition-colors duration-150 hover:underline motion-reduce:transition-none sm:inline';
const STAT_GRID_CLASSES = 'grid grid-cols-2 gap-3 lg:grid-cols-4';
const PANEL_GRID_CLASSES = 'mt-3 grid gap-3 lg:grid-cols-2';
const EMPTY_CARD_CLASSES = 'mt-6 rounded-card-sm bg-surface p-8 text-center';
const EMPTY_TEXT_CLASSES = 'text-sm text-muted';
const PRIMARY_BUTTON_CLASSES =
  'mt-4 min-h-11 rounded-full bg-primary px-6 text-sm font-semibold uppercase tracking-wide text-white transition-colors duration-150 hover:bg-primary-hover motion-reduce:transition-none';
const SKELETON_CARD_CLASSES = 'rounded-card-sm bg-surface p-4 sm:p-5';
const SKELETON_CIRCLE_CLASSES =
  'size-8 animate-pulse rounded-full bg-divider/40 motion-reduce:animate-none';
const SKELETON_VALUE_CLASSES =
  'mt-4 h-7 w-12 animate-pulse rounded-full bg-divider/40 motion-reduce:animate-none';
const SKELETON_LABEL_CLASSES =
  'mt-2 h-3 w-20 animate-pulse rounded-full bg-divider/40 motion-reduce:animate-none';
const SKELETON_PANEL_CLASSES =
  'h-52 animate-pulse rounded-card-sm bg-surface motion-reduce:animate-none';

function DashboardSkeleton() {
  return (
    <div role="status" aria-label="Loading dashboard statistics" className="mt-6">
      <div className={STAT_GRID_CLASSES}>
        {[0, 1, 2, 3].map((card) => (
          <div key={card} className={SKELETON_CARD_CLASSES} aria-hidden="true">
            <div className={SKELETON_CIRCLE_CLASSES} />
            <div className={SKELETON_VALUE_CLASSES} />
            <div className={SKELETON_LABEL_CLASSES} />
          </div>
        ))}
      </div>
      <div className={PANEL_GRID_CLASSES} aria-hidden="true">
        <div className={SKELETON_PANEL_CLASSES} />
        <div className={SKELETON_PANEL_CLASSES} />
      </div>
    </div>
  );
}

export function DashboardPage() {
  const { stats, status, error, reload } = useTaskStats();

  return (
    <div className={PAGE_CLASSES}>
      <Header />
      <main className={MAIN_CLASSES}>
        <div className={TITLE_ROW_CLASSES}>
          <div>
            <h1 className={TITLE_CLASSES}>Dashboard</h1>
            <p className={SUBTITLE_CLASSES}>Your task overview</p>
          </div>
          <Link to="/" className={BACK_LINK_CLASSES}>
            Back to tasks
          </Link>
        </div>

        {status === 'loading' ? <DashboardSkeleton /> : null}

        {status === 'error' ? (
          <div className="mt-6 rounded-card-sm bg-surface">
            <ErrorState
              message={error ?? 'Unable to load your statistics.'}
              onRetry={reload}
            />
          </div>
        ) : null}

        {status === 'success' && stats?.total === 0 ? (
          <div className={EMPTY_CARD_CLASSES}>
            <p className={EMPTY_TEXT_CLASSES}>
              No tasks yet. Add your first task to see your statistics.
            </p>
            <Link to="/" className={PRIMARY_BUTTON_CLASSES}>
              Go to tasks
            </Link>
          </div>
        ) : null}

        {status === 'success' && stats && stats.total > 0 ? (
          <>
            <ul aria-label="Task statistics" className={`mt-6 ${STAT_GRID_CLASSES}`}>
              <DashboardStatCard label="Total" value={stats.total} icon={ListTodo} />
              <DashboardStatCard
                label="Completed"
                value={stats.completed}
                icon={CircleCheck}
                tone="accent"
              />
              <DashboardStatCard
                label="Pending"
                value={stats.pending}
                icon={Clock}
                tone="primary"
              />
              <DashboardStatCard
                label="Overdue"
                value={stats.overdue}
                icon={TriangleAlert}
                tone="danger"
                emphasizeValue={stats.overdue > 0}
              />
            </ul>
            <div className={PANEL_GRID_CLASSES}>
              <CompletionRing
                completed={stats.completed}
                total={stats.total}
                completionRate={stats.completionRate}
              />
              <CategoryBreakdown byCategory={stats.byCategory} />
            </div>
          </>
        ) : null}
      </main>
    </div>
  );
}
