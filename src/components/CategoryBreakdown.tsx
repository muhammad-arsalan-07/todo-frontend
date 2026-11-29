import { CATEGORIES } from '../constants';
import type { CategoryStats, TaskCategory } from '../types/task';

interface CategoryBreakdownProps {
  byCategory: Record<TaskCategory, CategoryStats>;
}

const CARD_CLASSES = 'rounded-card-sm bg-surface p-5';
const ROWS_CLASSES = 'mt-4 space-y-5';
const LABEL_ROW_CLASSES = 'flex items-center justify-between gap-3 text-sm';
const LABEL_CLASSES = 'font-medium text-ink';
const COUNT_CLASSES = 'text-tab-inactive';
const BAR_CLASSES = 'mt-2 h-1.5 w-full';
const OVERDUE_CLASSES = 'mt-1 text-xs text-danger-hover';
const FILL_CLASSES: Record<TaskCategory, string> = {
  Personal: 'fill-primary',
  Professional: 'fill-accent',
};

const BAR_WIDTH = 300;
const BAR_HEIGHT = 6;

export function CategoryBreakdown({ byCategory }: CategoryBreakdownProps) {
  return (
    <section aria-labelledby="breakdown-heading" className={CARD_CLASSES}>
      <h2 id="breakdown-heading" className="sr-only">
        Category breakdown
      </h2>
      <div className={ROWS_CLASSES}>
        {CATEGORIES.map((category) => {
          const stats = byCategory[category];
          const completedWidth =
            stats.total === 0 ? 0 : (stats.completed / stats.total) * BAR_WIDTH;

          return (
            <div key={category}>
              <div className={LABEL_ROW_CLASSES}>
                <span className={LABEL_CLASSES}>{category}</span>
                <span className={COUNT_CLASSES}>
                  {stats.completed} / {stats.total}
                </span>
              </div>
              <svg
                viewBox={`0 0 ${BAR_WIDTH} ${BAR_HEIGHT}`}
                preserveAspectRatio="none"
                aria-hidden="true"
                className={BAR_CLASSES}
              >
                <rect
                  x="0"
                  y="0"
                  width={BAR_WIDTH}
                  height={BAR_HEIGHT}
                  rx={BAR_HEIGHT / 2}
                  className="fill-divider"
                />
                <rect
                  x="0"
                  y="0"
                  width={completedWidth}
                  height={BAR_HEIGHT}
                  rx={BAR_HEIGHT / 2}
                  className={FILL_CLASSES[category]}
                />
              </svg>
              {stats.overdue > 0 ? (
                <p className={OVERDUE_CLASSES}>{stats.overdue} overdue</p>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
