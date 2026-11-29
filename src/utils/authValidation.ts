import type { ApiRequestError } from '../services/api';
import type { AuthFieldErrors, LoginInput, SignupInput } from '../types/auth';

const NAME_REQUIRED_MESSAGE = 'Name is required';
const EMAIL_REQUIRED_MESSAGE = 'Email is required';
const EMAIL_FORMAT_MESSAGE = 'Email must be a valid email address';
const PASSWORD_MIN_MESSAGE = 'Password must be at least 8 characters';
const PASSWORD_MAX_MESSAGE = 'Password must be at most 72 characters';
const PASSWORD_MIX_MESSAGE = 'Password must contain at least one letter and one number';
const CONFIRM_REQUIRED_MESSAGE = 'Confirm password is required';
const CONFIRM_MISMATCH_MESSAGE = 'Passwords do not match';
const LOGIN_PASSWORD_REQUIRED_MESSAGE = 'Password is required';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateSignupName(name: string): string | undefined {
  return name.trim().length === 0 ? NAME_REQUIRED_MESSAGE : undefined;
}

export function validateSignupEmail(email: string): string | undefined {
  const normalised = email.trim().toLowerCase();
  if (normalised.length === 0) {
    return EMAIL_REQUIRED_MESSAGE;
  }
  return EMAIL_PATTERN.test(normalised) ? undefined : EMAIL_FORMAT_MESSAGE;
}

export function validateSignupPassword(password: string): string | undefined {
  const byteLength = new TextEncoder().encode(password).length;
  if (byteLength < 8) {
    return PASSWORD_MIN_MESSAGE;
  }
  if (byteLength > 72) {
    return PASSWORD_MAX_MESSAGE;
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return PASSWORD_MIX_MESSAGE;
  }
  return undefined;
}

export function validateConfirmPassword(
  password: string,
  confirmPassword: string,
): string | undefined {
  if (confirmPassword.length === 0) {
    return CONFIRM_REQUIRED_MESSAGE;
  }
  return password === confirmPassword ? undefined : CONFIRM_MISMATCH_MESSAGE;
}

export function validateLoginEmail(email: string): string | undefined {
  const normalised = email.trim().toLowerCase();
  if (normalised.length === 0) {
    return EMAIL_REQUIRED_MESSAGE;
  }
  return EMAIL_PATTERN.test(normalised) ? undefined : EMAIL_FORMAT_MESSAGE;
}

export function validateLoginPassword(password: string): string | undefined {
  return password.length === 0 ? LOGIN_PASSWORD_REQUIRED_MESSAGE : undefined;
}

export function validateSignup(values: SignupInput): AuthFieldErrors {
  return {
    name: validateSignupName(values.name),
    email: validateSignupEmail(values.email),
    password: validateSignupPassword(values.password),
    confirmPassword: validateConfirmPassword(values.password, values.confirmPassword),
  };
}

export function validateLogin(values: LoginInput): Pick<AuthFieldErrors, 'email' | 'password'> {
  return {
    email: validateLoginEmail(values.email),
    password: validateLoginPassword(values.password),
  };
}

export function getApiErrorCode(error: unknown): string | undefined {
  if (error instanceof Error && 'code' in error) {
    const code = (error as ApiRequestError).code;
    return typeof code === 'string' ? code : undefined;
  }
  return undefined;
}

export function mapServerFieldErrors(error: unknown): AuthFieldErrors {
  const mapped: AuthFieldErrors = {};
  if (!(error instanceof Error) || !('details' in error)) {
    return mapped;
  }

  const details = (error as ApiRequestError).details ?? [];
  for (const detail of details) {
    const field = detail.field.split('.').pop();
    if (
      field === 'name' ||
      field === 'email' ||
      field === 'password' ||
      field === 'confirmPassword'
    ) {
      mapped[field] = detail.message;
    }
  }
  return mapped;
}
