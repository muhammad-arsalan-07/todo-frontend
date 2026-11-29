import { CATEGORIES } from '../constants';
import type { TaskCategory } from '../types/task';

interface CategoryTabsProps {
  active: TaskCategory;
  onChange: (category: TaskCategory) => void;
}

const TAB_CLASSES =
  "relative -my-0.5 flex h-11 flex-1 items-center justify-center text-[15px] font-semibold transition-colors duration-150 motion-reduce:transition-none after:absolute after:inset-x-0 after:bottom-0.5 after:h-[3px] after:bg-accent after:content-[''] after:origin-center after:transition-transform after:duration-200 motion-reduce:after:transition-none sm:text-[17px]";
const ACTIVE_TAB_CLASSES = 'text-ink after:scale-x-100';
const INACTIVE_TAB_CLASSES = 'text-tab-inactive hover:text-ink after:scale-x-0';

export function CategoryTabs({ active, onChange }: CategoryTabsProps) {
  return (
    <div role="tablist" aria-label="Task category" className="flex h-10 w-full bg-tabbar">
      {CATEGORIES.map((category) => (
        <button
          key={category}
          type="button"
          role="tab"
          aria-selected={active === category}
          onClick={() => onChange(category)}
          className={`${TAB_CLASSES} ${active === category ? ACTIVE_TAB_CLASSES : INACTIVE_TAB_CLASSES}`}
        >
          {category}
        </button>
      ))}
    </div>
  );
}
