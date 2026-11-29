import type { LucideIcon } from 'lucide-react';

type StatTone = 'default' | 'accent' | 'primary' | 'danger';

interface DashboardStatCardProps {
  label: string;
  value: number;
  icon: LucideIcon;
  tone?: StatTone;
  emphasizeValue?: boolean;
}

const CARD_CLASSES = 'rounded-card-sm bg-surface p-4 sm:p-5';
const ROW_CLASSES = 'flex items-start justify-between gap-2';
const ICON_WRAPPER_CLASSES = 'flex size-8 shrink-0 items-center justify-center rounded-full bg-white';
const VALUE_CLASSES = 'text-3xl font-semibold leading-none text-ink';
const EMPHASIZED_VALUE_CLASSES = 'text-3xl font-semibold leading-none text-danger-hover';
const LABEL_CLASSES = 'mt-3 text-sm text-tab-inactive';
const ICON_TONE_CLASSES: Record<StatTone, string> = {
  default: 'text-placeholder',
  accent: 'text-accent',
  primary: 'text-primary',
  danger: 'text-danger-hover',
};

export function DashboardStatCard({
  label,
  value,
  icon: Icon,
  tone = 'default',
  emphasizeValue = false,
}: DashboardStatCardProps) {
  return (
    <li className={CARD_CLASSES}>
      <div className={ROW_CLASSES}>
        <span className={`${ICON_WRAPPER_CLASSES} ${ICON_TONE_CLASSES[tone]}`}>
          <Icon className="size-4" aria-hidden="true" />
        </span>
        <span className={emphasizeValue ? EMPHASIZED_VALUE_CLASSES : VALUE_CLASSES}>{value}</span>
      </div>
      <h2 className={LABEL_CLASSES}>{label}</h2>
    </li>
  );
}
