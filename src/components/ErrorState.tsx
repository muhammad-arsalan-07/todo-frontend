interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="flex min-h-[240px] flex-col items-center justify-center gap-3 px-4 text-center">
      <p className="text-sm text-muted">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="min-h-11 min-w-11 px-3 text-[13px] text-accent transition-colors duration-150 hover:underline motion-reduce:transition-none"
      >
        Retry
      </button>
    </div>
  );
}
