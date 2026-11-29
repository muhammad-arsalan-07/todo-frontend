interface CompletionRingProps {
  completed: number;
  total: number;
  completionRate: number;
}

const CARD_CLASSES = 'rounded-card-sm bg-surface p-5';
const RING_WRAPPER_CLASSES = 'relative mt-4 flex size-30 items-center justify-center';
const PERCENT_CLASSES = 'absolute text-3xl font-semibold text-ink';
const CAPTION_CLASSES = 'mt-3 text-center text-sm text-tab-inactive';

const RING_RADIUS = 52;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function CompletionRing({ completed, total, completionRate }: CompletionRingProps) {
  const boundedRate = Math.min(100, Math.max(0, completionRate));
  const dashOffset = RING_CIRCUMFERENCE * (1 - boundedRate / 100);

  return (
    <section aria-labelledby="completion-heading" className={CARD_CLASSES}>
      <h2 id="completion-heading" className="sr-only">
        Completion
      </h2>
      <div className={RING_WRAPPER_CLASSES}>
        <svg
          viewBox="0 0 120 120"
          role="img"
          aria-label={`Completion ${completionRate} percent`}
          className="size-30"
        >
          <circle
            cx="60"
            cy="60"
            r={RING_RADIUS}
            fill="none"
            strokeWidth="8"
            className="stroke-divider"
          />
          <circle
            cx="60"
            cy="60"
            r={RING_RADIUS}
            fill="none"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={RING_CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
            transform="rotate(-90 60 60)"
            className="stroke-accent"
          />
        </svg>
        <span aria-hidden="true" className={PERCENT_CLASSES}>
          {completionRate}%
        </span>
      </div>
      <p className={CAPTION_CLASSES}>
        {completed} of {total} tasks completed
      </p>
    </section>
  );
}
