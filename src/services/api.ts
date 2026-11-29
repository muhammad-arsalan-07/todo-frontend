import axios from 'axios';
import type { ApiErrorBody } from '../types/task';

const CONNECTION_ERROR_MESSAGE = 'Cannot reach the server. Please check your connection.';
const UNAUTHORIZED_CODES = new Set(['AUTH_REQUIRED', 'TOKEN_EXPIRED', 'TOKEN_INVALID']);
const IGNORED_AUTH_PATHS = ['/auth/login', '/auth/signup', '/auth/me'];

export interface ApiRequestError extends Error {
  code?: string;
  details?: { field: string; message: string }[];
}

type UnauthorizedHandler = () => void;

let unauthorizedHandler: UnauthorizedHandler | undefined;

export function setUnauthorizedHandler(handler: UnauthorizedHandler): void {
  unauthorizedHandler = handler;
}

function isIgnoredAuthPath(url: string | undefined): boolean {
  return typeof url === 'string' && IGNORED_AUTH_PATHS.some((path) => url.includes(path));
}

function toApiError(message: string, body?: ApiErrorBody): ApiRequestError {
  const error = new Error(message) as ApiRequestError;
  if (body?.error) {
    error.code = body.error.code;
    error.details = body.error.details;
  }
  return error;
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10000,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (!axios.isAxiosError<ApiErrorBody>(error) || !error.response) {
      throw new Error(CONNECTION_ERROR_MESSAGE);
    }

    const body = error.response.data;
    const code = body?.error?.code;
    const shouldHandleUnauthorized =
      error.response.status === 401 &&
      typeof code === 'string' &&
      UNAUTHORIZED_CODES.has(code) &&
      !isIgnoredAuthPath(error.config?.url);

    if (shouldHandleUnauthorized) {
      unauthorizedHandler?.();
    }

    throw toApiError(body?.error?.message ?? error.message, body);
  },
);
