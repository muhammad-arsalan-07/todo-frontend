const ROW_CLASSES = 'flex min-h-12 items-center gap-3 border-b border-divider';
const CIRCLE_CLASSES =
  'size-6.5 shrink-0 animate-pulse rounded-full bg-divider/40 motion-reduce:animate-none';
const BAR_CLASSES = 'h-3 w-2/3 animate-pulse rounded-full bg-divider/40 motion-reduce:animate-none';

export function LoadingState() {
  return (
    <div role="status" aria-label="Loading tasks" className="flex flex-col">
      {[0, 1, 2].map((row) => (
        <div key={row} className={ROW_CLASSES}>
          <div className={CIRCLE_CLASSES} />
          <div className={BAR_CLASSES} />
        </div>
      ))}
    </div>
  );
}
