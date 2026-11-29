import { useState, type FormEvent } from 'react';
import { Loader2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { AuthCard } from '../components/AuthCard';
import { FormField } from '../components/FormField';
import { Header } from '../components/Header';
import { useAuth } from '../hooks/useAuth';
import type { AuthFieldErrors, SignupInput } from '../types/auth';
import {
  getApiErrorCode,
  mapServerFieldErrors,
  validateConfirmPassword,
  validateSignup,
  validateSignupEmail,
  validateSignupName,
  validateSignupPassword,
} from '../utils/authValidation';
import { getErrorMessage } from '../utils/getErrorMessage';

const ERROR_BANNER_CLASSES = 'rounded-2xl bg-danger/15 px-4 py-3 text-sm text-danger-hover';
const SUBMIT_BUTTON_CLASSES =
  'flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary text-[15px] font-semibold uppercase tracking-[1px] text-white transition-colors duration-150 hover:bg-primary-hover active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none motion-reduce:active:translate-y-0';

export function SignupPage() {
  const [values, setValues] = useState<SignupInput>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState<AuthFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  function updateField(field: keyof SignupInput, value: string): void {
    const nextValues = { ...values, [field]: value };
    setValues(nextValues);
    setErrors((current) => {
      if (field === 'name') {
        return { ...current, name: validateSignupName(value) };
      }
      if (field === 'email') {
        return { ...current, email: validateSignupEmail(value) };
      }
      if (field === 'password') {
        return {
          ...current,
          password: validateSignupPassword(value),
          confirmPassword: nextValues.confirmPassword
            ? validateConfirmPassword(value, nextValues.confirmPassword)
            : current.confirmPassword,
        };
      }
      return {
        ...current,
        confirmPassword: validateConfirmPassword(nextValues.password, value),
      };
    });
    setFormError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    const nextErrors = validateSignup(values);
    setErrors(nextErrors);
    if (nextErrors.name || nextErrors.email || nextErrors.password || nextErrors.confirmPassword) {
      return;
    }

    setIsSubmitting(true);
    setFormError(null);
    try {
      await signup({
        ...values,
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
      });
      navigate('/', { replace: true });
    } catch (error: unknown) {
      const serverErrors = mapServerFieldErrors(error);
      const emailError =
        getApiErrorCode(error) === 'EMAIL_TAKEN'
          ? 'Email is already taken'
          : serverErrors.email;
      setErrors((current) => ({
        ...current,
        ...serverErrors,
        email: emailError ?? current.email,
      }));
      const hasFieldError = Boolean(
        emailError ||
          serverErrors.name ||
          serverErrors.password ||
          serverErrors.confirmPassword,
      );
      if (!hasFieldError) {
        setFormError(getErrorMessage(error));
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-dvh bg-white">
      <Header />
      <AuthCard title="Create your account" subtitle="Start with a clean, personal task list.">
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <FormField
            id="name"
            label="Name"
            type="text"
            value={values.name}
            onChange={(value) => updateField('name', value)}
            placeholder="Your name"
            autoComplete="name"
            autoFocus
            error={errors.name}
          />
          <FormField
            id="email"
            label="Email"
            type="text"
            value={values.email}
            onChange={(value) => updateField('email', value)}
            placeholder="you@example.com"
            autoComplete="email"
            error={errors.email}
          />
          <FormField
            id="password"
            label="Password"
            type="password"
            value={values.password}
            onChange={(value) => updateField('password', value)}
            placeholder="Choose a password"
            autoComplete="new-password"
            hint="At least 8 characters with a letter and a number"
            error={errors.password}
          />
          <FormField
            id="confirmPassword"
            label="Confirm password"
            type="password"
            value={values.confirmPassword}
            onChange={(value) => updateField('confirmPassword', value)}
            placeholder="Repeat your password"
            autoComplete="new-password"
            error={errors.confirmPassword}
          />
          {formError ? (
            <p role="alert" className={ERROR_BANNER_CLASSES}>
              {formError}
            </p>
          ) : null}
          <button type="submit" disabled={isSubmitting} className={SUBMIT_BUTTON_CLASSES}>
            {isSubmitting ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : null}
            {isSubmitting ? 'CREATING ACCOUNT...' : 'SIGN UP'}
          </button>
        </form>
        <p className="mt-5 text-center text-sm text-tab-inactive">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-accent hover:underline">
            Log in
          </Link>
        </p>
      </AuthCard>
    </div>
  );
}
