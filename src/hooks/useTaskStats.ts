import { useCallback, useEffect, useRef, useState } from 'react';
import { getTaskStats } from '../services/taskService';
import type { TaskStats } from '../types/task';
import { getLocalToday } from '../utils/dueDate';
import { getErrorMessage } from '../utils/getErrorMessage';

export type TaskStatsStatus = 'loading' | 'success' | 'error';

export function useTaskStats() {
  const [stats, setStats] = useState<TaskStats | null>(null);
  const [status, setStatus] = useState<TaskStatsStatus>('loading');
  const [error, setError] = useState<string | null>(null);
  const controllerRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);

  const reload = useCallback(() => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    const requestId = ++requestIdRef.current;

    queueMicrotask(() => {
      if (controller.signal.aborted || requestId !== requestIdRef.current) {
        return;
      }

      setStatus('loading');
      setError(null);

      getTaskStats(getLocalToday(), controller.signal)
        .then((loadedStats) => {
          if (controller.signal.aborted || requestId !== requestIdRef.current) {
            return;
          }
          setStats(loadedStats);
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
  }, []);

  useEffect(() => {
    reload();
    return () => controllerRef.current?.abort();
  }, [reload]);

  return { stats, status, error, reload };
}
