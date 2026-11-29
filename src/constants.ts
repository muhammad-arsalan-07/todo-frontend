import type { SortOption } from './types/task';

export const CATEGORIES = ['Personal', 'Professional'] as const;
export const DEFAULT_CATEGORY = 'Personal';
export const REMOVE_ANIMATION_MS = 300;
export const MAX_TITLE_LENGTH = 200;
export const DEBOUNCE_MS = 300;
export const DUE_SOON_DAYS = 3;

export const SORT_OPTIONS: ReadonlyArray<{ value: SortOption; label: string }> = [
  { value: 'custom', label: 'My order' },
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'dueAsc', label: 'Due date: earliest first' },
  { value: 'dueDesc', label: 'Due date: latest first' },
];
