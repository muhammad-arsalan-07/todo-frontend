import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { REMOVE_ANIMATION_MS } from '../constants';
import {
  clearCompleted as clearCompletedRequest,
  createTask,
  deleteTask as deleteTaskRequest,
  getTasks,
  reorderTasks as reorderTasksRequest,
  toggleTask as toggleTaskRequest,
  updateTask as updateTaskRequest,
} from '../services/taskService';
import type { SortOption, StatusFilter, Task, TaskCategory } from '../types/task';
import { toDateOnly } from '../utils/dueDate';
import { getErrorMessage } from '../utils/getErrorMessage';

export type TaskStatus = 'loading' | 'success' | 'error';

export interface TaskPatch {
  title?: string;
  dueDate?: string | null;
}

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function isOrderMismatch(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === 'ORDER_MISMATCH'
  );
}

interface UseTasksParams {
  category: TaskCategory;
  search: string;
  status: StatusFilter;
  sort: SortOption;
}

export function useTasks({ category, search, status: statusFilter, sort }: UseTasksParams) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [status, setStatus] = useState<TaskStatus>('loading');
  const [error, setError] = useState<string | null>(null);
  const [loadedCategory, setLoadedCategory] = useState<TaskCategory | null>(null);
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());
  const [removingIds, setRemovingIds] = useState<Set<string>>(new Set());
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const controllerRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);
  const tasksRef = useRef<Task[]>([]);
  const pendingRef = useRef<Set<string>>(new Set());
  const removingRef = useRef<Set<string>>(new Set());

  const setTaskList = useCallback((nextTasks: Task[]) => {
    tasksRef.current = nextTasks;
    setTasks(nextTasks);
  }, []);

  function markPending(id: string, marked: boolean): void {
    if (marked) {
      pendingRef.current.add(id);
    } else {
      pendingRef.current.delete(id);
    }
    setPendingIds(new Set(pendingRef.current));
  }

  function markRemoving(id: string, marked: boolean): void {
    if (marked) {
      removingRef.current.add(id);
    } else {
      removingRef.current.delete(id);
    }
    setRemovingIds(new Set(removingRef.current));
  }

  const reload = useCallback(() => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    const requestId = ++requestIdRef.current;

    queueMicrotask(() => {
      if (controller.signal.aborted || requestId !== requestIdRef.current) {
        return;
      }

      setTaskList([]);
      setStatus('loading');
      setError(null);
      setLoadedCategory(category);

      getTasks({ category, search, status: statusFilter, sort }, controller.signal)
        .then((loadedTasks) => {
          if (controller.signal.aborted || requestId !== requestIdRef.current) {
            return;
          }
          setTaskList(loadedTasks);
          setStatus('success');
        })
        .catch((unknownError: unknown) => {
          if (controller.signal.aborted || requestId !== requestIdRef.current) {
            return;
          }
          setError(getErrorMessage(unknownError));
          setStatus('error');
        });
    });
  }, [category, search, statusFilter, sort, setTaskList]);

  useEffect(() => {
    reload();
    return () => controllerRef.current?.abort();
  }, [reload]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event: MediaQueryListEvent) => setPrefersReducedMotion(event.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const removeDurationMs = prefersReducedMotion ? 0 : REMOVE_ANIMATION_MS;

  const addTask = useCallback(
    async (title: string, dueDate?: string): Promise<boolean> => {
      const trimmedTitle = title.trim();
      if (trimmedTitle === '') {
        toast.error('Please enter a task');
        return false;
      }

      const loadId = requestIdRef.current;
      try {
        const createdTask = await createTask({ title: trimmedTitle, category, dueDate });
        if (loadId !== requestIdRef.current) {
          return false;
        }
        const trimmedSearch = search.trim();
        const matchesSearch =
          trimmedSearch === '' ||
          createdTask.title.toLowerCase().includes(trimmedSearch.toLowerCase());
        const matchesStatus =
          statusFilter === 'all' ||
          (statusFilter === 'pending' ? !createdTask.isCompleted : createdTask.isCompleted);

        if (matchesSearch && matchesStatus) {
          setTaskList([...tasksRef.current, createdTask]);
          toast.success('Task added');
        } else {
          toast('Task added. It is hidden by the current filters.');
        }

        if (sort !== 'custom') {
          reload();
        }
        return true;
      } catch (unknownError) {
        toast.error(getErrorMessage(unknownError));
        return false;
      }
    },
    [category, reload, search, setTaskList, sort, statusFilter],
  );

  function toggleTask(id: string): void {
    if (pendingRef.current.has(id) || removingRef.current.has(id)) {
      return;
    }
    const currentTask = tasksRef.current.find((task) => task._id === id);
    if (!currentTask) {
      return;
    }

    const newValue = !currentTask.isCompleted;
    const loadId = requestIdRef.current;
    markPending(id, true);
    setTaskList(
      tasksRef.current.map((task) => (task._id === id ? { ...task, isCompleted: newValue } : task)),
    );

    toggleTaskRequest(id, newValue)
      .then((updatedTask) => {
        if (loadId === requestIdRef.current) {
          setTaskList(tasksRef.current.map((task) => (task._id === id ? updatedTask : task)));
        }
      })
      .catch((unknownError: unknown) => {
        if (loadId === requestIdRef.current) {
          setTaskList(
            tasksRef.current.map((task) =>
              task._id === id ? { ...task, isCompleted: !newValue } : task,
            ),
          );
        }
        toast.error(getErrorMessage(unknownError));
      })
      .finally(() => markPending(id, false));
  }

  async function editTask(id: string, patch: TaskPatch): Promise<boolean> {
    const currentTask = tasksRef.current.find((task) => task._id === id);
    if (!currentTask) {
      return false;
    }

    const trimmedTitle = patch.title?.trim();
    if (trimmedTitle === '') {
      toast.error('Task cannot be empty');
      return false;
    }

    const nextTitle = trimmedTitle ?? currentTask.title;
    const currentDueDate = currentTask.dueDate ? toDateOnly(currentTask.dueDate) : null;
    const changesDueDate = patch.dueDate !== undefined;
    const nextDueDate = changesDueDate ? patch.dueDate : currentDueDate;
    if (nextTitle === currentTask.title && nextDueDate === currentDueDate) {
      return false;
    }
    if (pendingRef.current.has(id) || removingRef.current.has(id)) {
      return false;
    }

    const fields: { title: string; category: TaskCategory; dueDate?: string | null } = {
      title: nextTitle,
      category,
    };
    if (changesDueDate) {
      fields.dueDate = nextDueDate;
    }

    const loadId = requestIdRef.current;
    markPending(id, true);
    try {
      const updatedTask = await updateTaskRequest(id, fields);
      if (loadId === requestIdRef.current) {
        setTaskList(tasksRef.current.map((task) => (task._id === id ? updatedTask : task)));
        if (changesDueDate && (sort === 'dueAsc' || sort === 'dueDesc')) {
          reload();
        }
      }
      return true;
    } catch (unknownError) {
      toast.error(getErrorMessage(unknownError));
      return false;
    } finally {
      markPending(id, false);
    }
  }

  function reorderTasks(newOrderedTasks: Task[]): void {
    const previousTasks = tasksRef.current;
    const orderedIds = newOrderedTasks.map((task) => task._id);
    const nextTasks = newOrderedTasks.map((task, index) => ({ ...task, order: index }));
    const loadId = requestIdRef.current;

    setTaskList(nextTasks);

    reorderTasksRequest(category, orderedIds)
      .catch((unknownError: unknown) => {
        if (loadId === requestIdRef.current) {
          setTaskList(previousTasks);
        }
        if (isOrderMismatch(unknownError)) {
          if (loadId === requestIdRef.current) {
            reload();
          }
          toast.error('The task list changed. It has been refreshed.');
          return;
        }
        toast.error(getErrorMessage(unknownError));
      });
  }

  async function removeTask(id: string): Promise<void> {
    if (pendingRef.current.has(id) || removingRef.current.has(id)) {
      return;
    }

    const loadId = requestIdRef.current;
    markRemoving(id, true);
    try {
      await Promise.all([deleteTaskRequest(id), wait(removeDurationMs)]);
      if (loadId === requestIdRef.current) {
        setTaskList(tasksRef.current.filter((task) => task._id !== id));
      }
    } catch (unknownError) {
      toast.error(getErrorMessage(unknownError));
    } finally {
      markRemoving(id, false);
    }
  }

  async function clearCompleted(): Promise<void> {
    const completedIds = tasksRef.current
      .filter((task) => task.category === category && task.isCompleted)
      .map((task) => task._id);
    if (
      completedIds.length === 0 ||
      completedIds.some((id) => removingRef.current.has(id) || pendingRef.current.has(id))
    ) {
      return;
    }

    const loadId = requestIdRef.current;
    completedIds.forEach((id) => markRemoving(id, true));
    try {
      await Promise.all([clearCompletedRequest(category), wait(removeDurationMs)]);
      if (loadId === requestIdRef.current) {
        setTaskList(tasksRef.current.filter((task) => !completedIds.includes(task._id)));
        toast.success('Completed tasks cleared');
      }
    } catch (unknownError) {
      completedIds.forEach((id) => markRemoving(id, false));
      toast.error(getErrorMessage(unknownError));
    } finally {
      completedIds.forEach((id) => markRemoving(id, false));
    }
  }

  const isCurrentCategory = loadedCategory === category;

  return {
    tasks: isCurrentCategory ? tasks : [],
    status: isCurrentCategory ? status : 'loading',
    error,
    pendingIds,
    removingIds,
    removeDurationMs,
    addTask,
    editTask,
    toggleTask,
    removeTask,
    clearCompleted,
    reorderTasks,
    reload,
  };
}
