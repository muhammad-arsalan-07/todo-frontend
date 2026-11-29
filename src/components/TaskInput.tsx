import { useRef, useState, type FormEvent } from 'react';
import { CalendarDays, X } from 'lucide-react';
import { MAX_TITLE_LENGTH } from '../constants';
import type { TaskCategory } from '../types/task';
import { formatShortDate, getLocalToday } from '../utils/dueDate';
import { openDatePicker } from '../utils/openDatePicker';

interface TaskInputProps {
  category: TaskCategory;
  onAdd: (title: string, dueDate?: string) => Promise<boolean>;
  disabled?: boolean;
}

const PILL_CLASSES =
  'flex h-11 w-full items-center overflow-hidden rounded-full bg-surface transition-shadow duration-150 focus-within:ring-2 focus-within:ring-inset focus-within:ring-accent motion-reduce:transition-none';
const INPUT_CLASSES =
  'h-full min-w-0 flex-1 bg-transparent px-5 text-base text-ink placeholder:text-placeholder focus:outline-none disabled:cursor-not-allowed disabled:opacity-60';
const ADD_BUTTON_CLASSES =
  'h-11 shrink-0 rounded-l-none rounded-r-full bg-primary px-[18px] text-[15px] font-semibold uppercase tracking-[1px] text-white transition-colors duration-150 hover:bg-primary-hover active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none motion-reduce:active:translate-y-0 sm:text-[17px]';
const CALENDAR_BUTTON_CLASSES =
  'flex size-9 shrink-0 items-center justify-center text-placeholder transition-colors duration-150 hover:text-accent disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none';
const DATE_INPUT_CLASSES = 'sr-only';
const DUE_CHIP_ROW_CLASSES = 'mt-2';
const DUE_CHIP_CLASSES =
  'inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 text-xs text-ink';
const REMOVE_DATE_BUTTON_CLASSES =
  'flex size-4 items-center justify-center rounded-full text-placeholder transition-colors duration-150 hover:text-danger-hover motion-reduce:transition-none';

export function TaskInput({ category, onAdd, disabled = false }: TaskInputProps) {
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [invalid, setInvalid] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const dateInputRef = useRef<HTMLInputElement>(null);
  const todayLocal = getLocalToday();

  function handleOpenDatePicker(): void {
    if (disabled || isAdding) {
      return;
    }
    openDatePicker(dateInputRef.current);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (disabled || isAdding) {
      return;
    }

    const trimmedTitle = title.trim();
    if (trimmedTitle === '') {
      setInvalid(true);
    }

    setIsAdding(true);
    try {
      const wasAdded = await onAdd(trimmedTitle, dueDate || undefined);
      if (wasAdded) {
        setTitle('');
        setDueDate('');
        setInvalid(false);
      }
    } finally {
      setIsAdding(false);
    }
  }

  return (
    <div>
      <form onSubmit={handleSubmit} aria-label={`Add ${category} task`} className={PILL_CLASSES}>
        <input
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            setInvalid(false);
          }}
          maxLength={MAX_TITLE_LENGTH}
          disabled={disabled || isAdding}
          aria-invalid={invalid}
          aria-label="Task title"
          placeholder="What do you need to do?"
          className={INPUT_CLASSES}
        />
        <button
          type="button"
          aria-label="Set due date"
          onClick={handleOpenDatePicker}
          disabled={disabled || isAdding}
          className={CALENDAR_BUTTON_CLASSES}
        >
          <CalendarDays className="size-4.5" aria-hidden="true" />
        </button>
        <input
          ref={dateInputRef}
          type="date"
          value={dueDate}
          min={todayLocal}
          tabIndex={-1}
          aria-label="Due date"
          onChange={(event) => setDueDate(event.target.value)}
          className={DATE_INPUT_CLASSES}
        />
        <button type="submit" disabled={disabled || isAdding} className={ADD_BUTTON_CLASSES}>
          ADD
        </button>
      </form>
      {dueDate ? (
        <div className={DUE_CHIP_ROW_CLASSES}>
          <span className={DUE_CHIP_CLASSES}>
            <CalendarDays className="size-3" aria-hidden="true" />
            <span>Due {formatShortDate(dueDate, todayLocal)}</span>
            <button
              type="button"
              aria-label="Remove due date"
              onClick={() => setDueDate('')}
              className={REMOVE_DATE_BUTTON_CLASSES}
            >
              <X className="size-3" aria-hidden="true" />
            </button>
          </span>
        </div>
      ) : null}
    </div>
  );
}
