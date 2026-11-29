import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface FormFieldProps {
  id: string;
  label: string;
  type: 'text' | 'password';
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  placeholder?: string;
  hint?: string;
  error?: string;
  autoFocus?: boolean;
}

const INPUT_BASE_CLASSES =
  'h-11 w-full rounded-full border border-transparent bg-white pl-5 text-base text-ink placeholder:text-placeholder transition-colors duration-150 focus:border-accent motion-reduce:transition-none';
const INPUT_WITH_TOGGLE_CLASSES = `${INPUT_BASE_CLASSES} pr-12`;
const INPUT_WITHOUT_TOGGLE_CLASSES = `${INPUT_BASE_CLASSES} pr-5`;
const ERROR_INPUT_CLASSES = 'border-danger-hover';
const TOGGLE_BUTTON_CLASSES =
  'absolute right-0 top-0 flex size-11 items-center justify-center rounded-full text-tab-inactive transition-colors duration-150 hover:text-ink motion-reduce:transition-none';

export function FormField({
  id,
  label,
  type,
  value,
  onChange,
  autoComplete,
  placeholder,
  hint,
  error,
  autoFocus = false,
}: FormFieldProps) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = error ? errorId : hint ? hintId : undefined;

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          name={id}
          type={isPassword && showPassword ? 'text' : type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          autoFocus={autoFocus}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`${isPassword ? INPUT_WITH_TOGGLE_CLASSES : INPUT_WITHOUT_TOGGLE_CLASSES} ${error ? ERROR_INPUT_CLASSES : ''}`}
        />
        {isPassword ? (
          <button
            type="button"
            onClick={() => setShowPassword((visible) => !visible)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            aria-controls={id}
            className={TOGGLE_BUTTON_CLASSES}
          >
            {showPassword ? (
              <EyeOff className="size-5" aria-hidden="true" />
            ) : (
              <Eye className="size-5" aria-hidden="true" />
            )}
          </button>
        ) : null}
      </div>
      {error ? (
        <p id={errorId} className="mt-1.5 text-[13px] text-danger-hover">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="mt-1.5 text-xs text-tab-inactive">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
