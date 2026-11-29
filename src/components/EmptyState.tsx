import { SearchX } from 'lucide-react';
import type { TaskCategory } from '../types/task';

interface EmptyStateProps {
  category: TaskCategory;
}

export function EmptyState({ category }: EmptyStateProps) {
  const message =
    category === 'Personal'
      ? 'No personal tasks yet. Add one above!'
      : 'No professional tasks yet. Add one above!';

  return (
    <p className="flex min-h-[240px] items-center justify-center px-4 text-center text-sm text-muted">
      {message}
    </p>
  );
}

interface FilteredEmptyStateProps {
  onClearFilters: () => void;
}

const FILTERED_EMPTY_CLASSES =
  'flex min-h-[240px] flex-col items-center justify-center gap-3 px-4 text-center text-sm text-muted';
const FILTERED_EMPTY_BUTTON_CLASSES =
  'text-[13px] text-accent transition-colors duration-150 hover:underline motion-reduce:transition-none';

export function FilteredEmptyState({ onClearFilters }: FilteredEmptyStateProps) {
  return (
    <div className={FILTERED_EMPTY_CLASSES}>
      <SearchX className="size-8 text-placeholder" aria-hidden="true" />
      <p>No tasks match your filters.</p>
      <button type="button" onClick={onClearFilters} className={FILTERED_EMPTY_BUTTON_CLASSES}>
        Clear filters
      </button>
    </div>
  );
}
