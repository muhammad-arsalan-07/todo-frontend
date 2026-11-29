export type TaskCategory = 'Personal' | 'Professional';
export type SortOption = 'custom' | 'newest' | 'oldest' | 'dueAsc' | 'dueDesc';
export type StatusFilter = 'all' | 'pending' | 'completed';

export interface Task {
  _id: string;
  order: number;
  title: string;
  category: TaskCategory;
  isCompleted: boolean;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryStats {
  total: number;
  completed: number;
  pending: number;
  overdue: number;
}

export interface TaskStats extends CategoryStats {
  completionRate: number;
  byCategory: Record<TaskCategory, CategoryStats>;
}

export interface ApiSuccess<T> {
  success: true;
  message?: string;
  data: T;
  meta?: { count?: number };
}

export interface ApiErrorBody {
  success: false;
  error: { code: string; message: string; details?: { field: string; message: string }[] };
}
