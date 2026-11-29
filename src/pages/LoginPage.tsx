import { useState, type FormEvent } from 'react';
import { Loader2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { AuthCard } from '../components/AuthCard';
import { FormField } from '../components/FormField';
import { Header } from '../components/Header';
import { useAuth } from '../hooks/useAuth';
import type { AuthFieldErrors } from '../types/auth';
import { getErrorMessage } from '../utils/getErrorMessage';
import {
  validateLogin,
  validateLoginEmail,
  validateLoginPassword,
} from '../utils/authValidation';

const ERROR_BANNER_CLASSES = 'rounded-2xl bg-danger/15 px-4 py-3 text-sm text-danger-hover';
const SUBMIT_BUTTON_CLASSES =
  'flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary text-[15px] font-semibold uppercase tracking-[1px] text-white transition-colors duration-150 hover:bg-primary-hover active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none motion-reduce:active:translate-y-0';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Pick<AuthFieldErrors, 'email' | 'password'>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    const nextErrors = validateLogin({ email, password });
    setErrors(nextErrors);
    if (nextErrors.email || nextErrors.password) {
      return;
    }

    setIsSubmitting(true);
    setFormError(null);
    try {
      await login({ email: email.trim().toLowerCase(), password });
      navigate('/', { replace: true });
    } catch (error: unknown) {
      setFormError(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-dvh bg-white">
      <Header />
      <AuthCard title="Welcome back" subtitle="Log in to see your tasks.">
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <FormField
            id="email"
            label="Email"
            type="text"
            value={email}
            onChange={(value) => {
              setEmail(value);
              setErrors((current) => ({ ...current, email: validateLoginEmail(value) }));
              setFormError(null);
            }}
            placeholder="you@example.com"
            autoComplete="email"
            autoFocus
            error={errors.email}
          />
          <FormField
            id="password"
            label="Password"
            type="password"
            value={password}
            onChange={(value) => {
              setPassword(value);
              setErrors((current) => ({ ...current, password: validateLoginPassword(value) }));
              setFormError(null);
            }}
            placeholder="Your password"
            autoComplete="current-password"
            error={errors.password}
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
            {isSubmitting ? 'LOGGING IN...' : 'LOG IN'}
          </button>
        </form>
        <p className="mt-5 text-center text-sm text-tab-inactive">
          New here?{' '}
          <Link to="/signup" className="font-medium text-accent hover:underline">
            Sign up
          </Link>
        </p>
      </AuthCard>
    </div>
  );
}
