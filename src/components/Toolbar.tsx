import { ChevronDown, Search, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { SORT_OPTIONS } from '../constants';
import type { SortOption, StatusFilter } from '../types/task';

interface ToolbarProps {
  search: string;
  status: StatusFilter;
  sort: SortOption;
  onSearchChange: (search: string) => void;
  onStatusChange: (status: StatusFilter) => void;
  onSortChange: (sort: SortOption) => void;
}

interface SelectFieldProps {
  ariaLabel: string;
  value: string;
  wrapperClassName: string;
  onValueChange: (value: string) => void;
  children: ReactNode;
}

const STATUS_OPTIONS: ReadonlyArray<{ value: StatusFilter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'completed', label: 'Completed' },
];

const TOOLBAR_CLASSES =
  'mt-4 grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-2 sm:grid-cols-[minmax(11rem,1fr)_auto_auto] sm:gap-3';
const SEARCH_WRAPPER_CLASSES = 'relative col-span-2 min-w-0 sm:col-span-1';
const SEARCH_ICON_CLASSES =
  'pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-placeholder';
const SEARCH_INPUT_CLASSES =
  'h-9 w-full rounded-full bg-surface pl-9 pr-9 text-sm text-ink placeholder:text-placeholder focus:outline-none [&::-webkit-search-cancel-button]:appearance-none';
const CLEAR_SEARCH_CLASSES =
  'absolute right-2 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-full text-placeholder transition-colors duration-150 hover:text-ink motion-reduce:transition-none';
const SELECT_WRAPPER_CLASSES = 'relative min-w-0';
const STATUS_WRAPPER_CLASSES = 'sm:w-32';
const SORT_WRAPPER_CLASSES = 'sm:w-[164px]';
const SELECT_CLASSES = 'h-9 w-full appearance-none rounded-full bg-surface pl-4 pr-9 text-sm text-ink';
const SELECT_ICON_CLASSES =
  'pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-placeholder';

function SelectField({
  ariaLabel,
  value,
  wrapperClassName,
  onValueChange,
  children,
}: SelectFieldProps) {
  return (
    <div className={`${SELECT_WRAPPER_CLASSES} ${wrapperClassName}`}>
      <select
        aria-label={ariaLabel}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        className={SELECT_CLASSES}
      >
        {children}
      </select>
      <ChevronDown className={SELECT_ICON_CLASSES} aria-hidden="true" />
    </div>
  );
}

export function Toolbar({
  search,
  status,
  sort,
  onSearchChange,
  onStatusChange,
  onSortChange,
}: ToolbarProps) {
  return (
    <div aria-label="Task filters" className={TOOLBAR_CLASSES}>
      <div className={SEARCH_WRAPPER_CLASSES}>
        <Search className={SEARCH_ICON_CLASSES} aria-hidden="true" />
        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search tasks..."
          aria-label="Search tasks"
          className={SEARCH_INPUT_CLASSES}
        />
        {search.length > 0 ? (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => onSearchChange('')}
            className={CLEAR_SEARCH_CLASSES}
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <SelectField
        ariaLabel="Filter by status"
        value={status}
        wrapperClassName={STATUS_WRAPPER_CLASSES}
        onValueChange={(value) => onStatusChange(value as StatusFilter)}
      >
        {STATUS_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </SelectField>

      <SelectField
        ariaLabel="Sort tasks"
        value={sort}
        wrapperClassName={SORT_WRAPPER_CLASSES}
        onValueChange={(value) => onSortChange(value as SortOption)}
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </SelectField>
    </div>
  );
}
