import { describe, expect, it } from 'vitest';
import {
  getApiErrorCode,
  mapServerFieldErrors,
  validateConfirmPassword,
  validateLogin,
  validateSignup,
  validateSignupEmail,
  validateSignupName,
  validateSignupPassword,
} from './authValidation';

describe('authValidation', () => {
  describe('signup names', () => {
    it('accepts non-empty names after trimming', () => {
      expect(validateSignupName('Alice')).toBeUndefined();
      expect(validateSignupName('  Muhammad Arsalan  ')).toBeUndefined();
    });

    it('rejects empty and whitespace-only names', () => {
      expect(validateSignupName('')).toBe('Name is required');
      expect(validateSignupName('   ')).toBe('Name is required');
    });
  });

  describe('signup emails', () => {
    it('accepts trimmed valid emails', () => {
      expect(validateSignupEmail('alice@example.com')).toBeUndefined();
      expect(validateSignupEmail('  Alice@Example.COM  ')).toBeUndefined();
    });

    it('rejects missing and invalid emails', () => {
      expect(validateSignupEmail('')).toBe('Email is required');
      expect(validateSignupEmail('   ')).toBe('Email is required');
      expect(validateSignupEmail('not-an-email')).toBe('Email must be a valid email address');
      expect(validateSignupEmail('alice@example')).toBe('Email must be a valid email address');
    });
  });

  describe('signup passwords', () => {
    it('accepts valid passwords, including the 72-byte boundary', () => {
      expect(validateSignupPassword('abc12345')).toBeUndefined();
      expect(validateSignupPassword('Secret123')).toBeUndefined();
      expect(validateSignupPassword('a1'.repeat(36))).toBeUndefined();
    });

    it('rejects short, letterless, digitless and overlong passwords', () => {
      expect(validateSignupPassword('short1')).toBe('Password must be at least 8 characters');
      expect(validateSignupPassword('lettersonly')).toBe(
        'Password must contain at least one letter and one number',
      );
      expect(validateSignupPassword('12345678')).toBe(
        'Password must contain at least one letter and one number',
      );
      expect(validateSignupPassword('a'.repeat(73))).toBe('Password must be at most 72 characters');
      expect(validateSignupPassword(`a1${'é'.repeat(36)}`)).toBe(
        'Password must be at most 72 characters',
      );
    });
  });

  describe('confirmation and login', () => {
    it('requires and matches the confirmation', () => {
      expect(validateConfirmPassword('Secret123', 'Secret123')).toBeUndefined();
      expect(validateConfirmPassword('Secret123', '')).toBe('Confirm password is required');
      expect(validateConfirmPassword('Secret123', 'Different123')).toBe('Passwords do not match');
    });

    it('requires login fields without applying signup password complexity', () => {
      expect(validateLogin({ email: ' Alice@Example.com ', password: 'x' })).toEqual({
        email: undefined,
        password: undefined,
      });
      expect(validateLogin({ email: ' ', password: '' })).toEqual({
        email: 'Email is required',
        password: 'Password is required',
      });
      expect(validateLogin({ email: 'not-an-email', password: 'x' })).toEqual({
        email: 'Email must be a valid email address',
        password: undefined,
      });
    });

    it('aggregates all signup field errors on submit', () => {
      expect(
        validateSignup({
          name: '',
          email: 'invalid',
          password: 'abc',
          confirmPassword: 'xyz',
        }),
      ).toEqual({
        name: 'Name is required',
        email: 'Email must be a valid email address',
        password: 'Password must be at least 8 characters',
        confirmPassword: 'Passwords do not match',
      });
    });
  });

  describe('server error mapping', () => {
    it('reads the API code and maps details to auth fields', () => {
      const error = Object.assign(new Error('Email is already taken'), {
        code: 'EMAIL_TAKEN',
        details: [{ field: 'body.email', message: 'Email is already taken' }],
      });

      expect(getApiErrorCode(error)).toBe('EMAIL_TAKEN');
      expect(mapServerFieldErrors(error)).toEqual({ email: 'Email is already taken' });
    });

    it('maps signup validation details including nested fields', () => {
      const error = Object.assign(new Error('Validation failed'), {
        code: 'VALIDATION_ERROR',
        details: [
          { field: 'body.name', message: 'Name is required' },
          { field: 'body.password', message: 'Password must be at least 8 characters' },
          { field: 'body.confirmPassword', message: 'Passwords do not match' },
        ],
      });

      expect(mapServerFieldErrors(error)).toEqual({
        name: 'Name is required',
        password: 'Password must be at least 8 characters',
        confirmPassword: 'Passwords do not match',
      });
    });
  });
});
