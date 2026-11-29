import { FileX } from 'lucide-react';

interface ClearCompletedProps {
  completedCount: number;
  onClear: () => void;
  disabled?: boolean;
}

const BUTTON_CLASSES =
  'inline-flex min-h-11 items-center gap-1.5 text-[13px] text-accent transition-colors duration-150 hover:underline disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none';

export function ClearCompleted({ completedCount, onClear, disabled = false }: ClearCompletedProps) {
  return (
    <button
      type="button"
      onClick={onClear}
      disabled={disabled || completedCount === 0}
      className={BUTTON_CLASSES}
    >
      <FileX className="size-3.5" aria-hidden="true" />
      Clear Completed
    </button>
  );
}
