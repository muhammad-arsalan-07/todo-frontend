import type {
  ApiSuccess,
  SortOption,
  StatusFilter,
  Task,
  TaskCategory,
  TaskStats,
} from '../types/task';
import { api } from './api';

interface CreateTaskFields {
  title: string;
  category: TaskCategory;
  dueDate?: string;
}

interface UpdateTaskFields {
  title: string;
  category: TaskCategory;
  dueDate?: string | null;
}

export interface TaskListFilters {
  category: TaskCategory;
  search: string;
  status: StatusFilter;
  sort: SortOption;
}

export async function getTasks(
  { category, search, status, sort }: TaskListFilters,
  signal?: AbortSignal,
): Promise<Task[]> {
  const params: Record<string, string> = { category, sort };
  const trimmedSearch = search.trim();
  if (trimmedSearch !== '') {
    params.search = trimmedSearch;
  }
  if (status !== 'all') {
    params.isCompleted = status === 'completed' ? 'true' : 'false';
  }

  const { data } = await api.get<ApiSuccess<Task[]>>('/tasks', { params, signal });
  return data.data;
}

export async function createTask(fields: CreateTaskFields): Promise<Task> {
  const { data } = await api.post<ApiSuccess<Task>>('/tasks', fields);
  return data.data;
}

export async function updateTask(id: string, fields: UpdateTaskFields): Promise<Task> {
  const { data } = await api.put<ApiSuccess<Task>>(`/tasks/${id}`, fields);
  return data.data;
}

export async function toggleTask(id: string, isCompleted: boolean): Promise<Task> {
  const { data } = await api.patch<ApiSuccess<Task>>(`/tasks/${id}/toggle`, { isCompleted });
  return data.data;
}

export async function deleteTask(id: string): Promise<Task> {
  const { data } = await api.delete<ApiSuccess<Task>>(`/tasks/${id}`);
  return data.data;
}

export async function clearCompleted(category: TaskCategory): Promise<{ deletedCount: number }> {
  const { data } = await api.delete<ApiSuccess<{ deletedCount: number }>>('/tasks/completed', {
    params: { category },
  });
  return data.data;
}

export async function reorderTasks(
  category: TaskCategory,
  orderedIds: string[],
): Promise<{ count: number }> {
  const { data } = await api.patch<ApiSuccess<{ count: number }>>('/tasks/reorder', {
    category,
    orderedIds,
  });
  return data.data;
}

export async function getTaskStats(today: string, signal?: AbortSignal): Promise<TaskStats> {
  const { data } = await api.get<ApiSuccess<TaskStats>>('/tasks/stats', {
    params: { today },
    signal,
  });
  return data.data;
}
