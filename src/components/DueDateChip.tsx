import { CalendarDays, X } from 'lucide-react';
import { useRef, type ChangeEvent, type MouseEvent } from 'react';
import { formatDueLabel, formatShortDate, getDueStatus, toDateOnly } from '../utils/dueDate';
import { openDatePicker } from '../utils/openDatePicker';

interface DueDateChipProps {
  dueDate: string | null;
  isCompleted: boolean;
  todayLocal: string;
  disabled?: boolean;
  onChange?: (nextDate: string | null) => Promise<boolean>;
  onBeforeAction?: () => void;
}

const CHIP_BASE_CLASSES =
  'inline-flex w-fit max-w-full items-center gap-1 rounded-full px-2 py-0.5 text-xs';
const CHIP_PILL_CLASSES =
  'relative inline-flex w-fit max-w-full items-center rounded-full px-2 py-0.5 text-xs';
const CHIP_MAIN_BUTTON_CLASSES =
  'flex min-w-0 cursor-pointer items-center gap-1 text-left transition-opacity duration-150 hover:opacity-80 disabled:cursor-default motion-reduce:transition-none';
const CHIP_CLEAR_BUTTON_CLASSES =
  "relative flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-full transition-opacity duration-150 hover:opacity-80 after:absolute after:-inset-2 after:content-[''] disabled:cursor-default motion-reduce:transition-none";
const HIDDEN_DATE_INPUT_CLASSES = 'sr-only';
const OVERDUE_CLASSES = 'bg-danger/15 text-danger-hover';
const TODAY_CLASSES = 'bg-accent/15 text-accent';
const SOON_CLASSES = 'bg-accent/10 text-accent';
const LATER_CLASSES = 'bg-white/70 text-tab-inactive';
const DONE_CLASSES = 'text-muted';

export function DueDateChip({
  dueDate,
  isCompleted,
  todayLocal,
  disabled = false,
  onChange,
  onBeforeAction,
}: DueDateChipProps) {
  const dateInputRef = useRef<HTMLInputElement>(null);
  const savingRef = useRef(false);
  const status = getDueStatus(dueDate, isCompleted, todayLocal);
  if (status === 'none' || !dueDate) {
    return null;
  }

  const label = formatDueLabel(dueDate, todayLocal);
  const statusClasses =
    status === 'overdue'
      ? OVERDUE_CLASSES
      : status === 'today'
        ? TODAY_CLASSES
        : status === 'soon'
          ? SOON_CLASSES
          : status === 'later'
            ? LATER_CLASSES
            : DONE_CLASSES;

  const visibleLabel =
    status === 'today'
      ? 'Due today'
      : status === 'soon'
        ? label === 'Tomorrow'
          ? 'Due tomorrow'
          : `Due ${label}`
        : status === 'later'
          ? `Due ${label}`
          : formatShortDate(dueDate, todayLocal);

  function preventFocusShift(event: MouseEvent<HTMLButtonElement>): void {
    event.preventDefault();
  }

  function handleOpenPicker(event: MouseEvent<HTMLButtonElement>): void {
    event.stopPropagation();
    onBeforeAction?.();
    openDatePicker(dateInputRef.current);
  }

  async function handleClear(event: MouseEvent<HTMLButtonElement>): Promise<void> {
    event.stopPropagation();
    if (savingRef.current || !onChange) {
      return;
    }
    onBeforeAction?.();
    savingRef.current = true;
    try {
      await onChange(null);
    } finally {
      savingRef.current = false;
    }
  }

  async function handleDateChange(event: ChangeEvent<HTMLInputElement>): Promise<void> {
    event.stopPropagation();
    const input = event.currentTarget;
    const value = input.value;
    const current = dueDate ? toDateOnly(dueDate) : null;
    if (value === current || savingRef.current || !onChange) {
      return;
    }
    const next = value === '' ? null : value;
    savingRef.current = true;
    try {
      const saved = await onChange(next);
      if (!saved) {
        input.value = current ?? '';
      }
    } finally {
      savingRef.current = false;
    }
  }

  if (!onChange) {
    return (
      <span className={`${CHIP_BASE_CLASSES} ${statusClasses}`}>
        {status === 'overdue' ? <span className="sr-only">Overdue · </span> : null}
        <CalendarDays className="size-3 shrink-0" aria-hidden="true" />
        <span className="min-w-0 truncate">{visibleLabel}</span>
      </span>
    );
  }

  return (
    <div className={`${CHIP_PILL_CLASSES} ${statusClasses}`}>
      <button
        type="button"
        aria-label={`Change due date, currently ${visibleLabel}`}
        disabled={disabled}
        onMouseDown={preventFocusShift}
        onClick={handleOpenPicker}
        className={CHIP_MAIN_BUTTON_CLASSES}
      >
        {status === 'overdue' ? <span className="sr-only">Overdue · </span> : null}
        <CalendarDays className="size-3 shrink-0" aria-hidden="true" />
        <span className="min-w-0 truncate">{visibleLabel}</span>
      </button>
      <button
        type="button"
        aria-label="Remove due date"
        disabled={disabled}
        onMouseDown={preventFocusShift}
        onClick={(event) => void handleClear(event)}
        className={CHIP_CLEAR_BUTTON_CLASSES}
      >
        <X className="size-3" aria-hidden="true" />
      </button>
      <input
        ref={dateInputRef}
        type="date"
        value={toDateOnly(dueDate)}
        min="2000-01-01"
        max="2100-12-31"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => void handleDateChange(event)}
        className={HIDDEN_DATE_INPUT_CLASSES}
      />
    </div>
  );
}
