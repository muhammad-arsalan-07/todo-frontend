import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { CalendarPlus, Check, GripVertical, Trash2 } from 'lucide-react';
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
} from 'react';
import { MAX_TITLE_LENGTH } from '../constants';
import type { TaskPatch } from '../hooks/useTasks';
import type { Task } from '../types/task';
import { getLocalToday } from '../utils/dueDate';
import { openDatePicker } from '../utils/openDatePicker';
import { DueDateChip } from './DueDateChip';

interface TaskItemProps {
  task: Task;
  isPending: boolean;
  isRemoving: boolean;
  onToggle: (id: string) => void;
  onEdit: (id: string, patch: TaskPatch) => Promise<boolean>;
  onDelete: (id: string) => void;
  reorderEnabled: boolean;
}

const WRAPPER_BASE_CLASSES =
  'grid transition-[grid-template-rows,opacity,translate] duration-(--remove-duration) ease-out motion-reduce:transition-none';
const WRAPPER_OPEN_CLASSES = 'grid-rows-[1fr]';
const WRAPPER_REMOVING_CLASSES =
  'grid-rows-[0fr] translate-x-6 opacity-0 motion-reduce:translate-x-0';
const COLLAPSE_CLASSES = 'min-h-0 overflow-hidden';
const COLLAPSE_SORTABLE_CLASSES = '-ml-6 pl-6';
const ROW_CLASSES =
  'group/task grid min-h-12 animate-row-in grid-cols-[auto_1fr_auto] items-center gap-3 motion-reduce:animate-none';
const CHECKBOX_BUTTON_CLASSES =
  'group -m-[9px] flex size-11 shrink-0 items-center justify-center rounded-full';
const CHECKBOX_RING_CLASSES =
  'flex size-6.5 items-center justify-center rounded-full border-[2.5px] transition-colors duration-150 motion-reduce:transition-none';
const CHECK_CLASSES =
  'size-4 scale-0 text-accent transition-transform duration-150 motion-reduce:transition-none group-aria-checked:scale-100';
const TITLE_CELL_CLASSES =
  'relative flex min-h-12 min-w-0 self-stretch items-center border-b border-divider py-2 text-base leading-snug sm:text-[17px]';
const TITLE_CELL_STACKED_CLASSES =
  'flex min-h-12 min-w-0 self-stretch flex-col justify-center gap-1 border-b border-divider py-2 text-base leading-snug sm:text-[17px]';
const TITLE_BUTTON_CLASSES =
  'min-w-0 break-words text-left transition-colors duration-150 motion-reduce:transition-none';
const TITLE_BUTTON_NO_DATE_CLASSES = '[@media(hover:none)]:pr-7';
const EDIT_INPUT_CLASSES =
  '-mb-0.5 w-full min-w-0 border-b-2 border-accent bg-transparent text-base leading-snug text-ink outline-none sm:text-[17px]';
const ADD_DATE_CONTAINER_CLASSES = 'absolute right-0 top-1/2 flex -translate-y-1/2';
const ADD_DATE_BUTTON_CLASSES =
  'flex size-7 cursor-pointer items-center justify-center rounded-full text-placeholder opacity-0 transition-[color,opacity] duration-150 hover:text-accent focus-visible:opacity-100 group-hover/task:opacity-100 group-focus-within/task:opacity-100 [@media(hover:none)]:opacity-60 motion-reduce:transition-none';
const HIDDEN_DATE_INPUT_CLASSES = 'sr-only';
const TRASH_BUTTON_CLASSES =
  'flex size-11 shrink-0 items-center justify-center rounded-full text-danger transition-colors duration-150 hover:bg-danger/10 hover:text-danger-hover motion-reduce:transition-none';
const SORTABLE_ROW_CLASSES = 'group/sortable relative';
const SORTABLE_PREVIEW_CLASSES = 'opacity-40';
const WRAPPER_SORTABLE_CLASSES =
  'grid grid-rows-[1fr] [transform:var(--dnd-transform)] [transition:var(--dnd-transition)] motion-reduce:[transition:none]';
const HANDLE_BUTTON_CLASSES =
  'absolute -left-5 top-1/2 flex h-9 w-6 -translate-y-1/2 cursor-grab touch-none items-center justify-center rounded-full text-muted opacity-0 transition-opacity duration-150 focus-visible:opacity-100 group-hover/sortable:opacity-100 active:cursor-grabbing motion-reduce:transition-none sm:-left-6 [@media(pointer:coarse)]:opacity-60';

export function TaskItem({
  task,
  isPending,
  isRemoving,
  onToggle,
  onEdit,
  onDelete,
  reorderEnabled,
}: TaskItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(task.title);
  const inputRef = useRef<HTMLInputElement>(null);
  const addDateInputRef = useRef<HTMLInputElement>(null);
  const savingAddDateRef = useRef(false);
  const cancelRef = useRef(false);
  const controlsDisabled = isPending || isRemoving;
  const todayLocal = getLocalToday();
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task._id, disabled: !reorderEnabled || controlsDisabled });

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [isEditing]);

  function startEditing(): void {
    if (controlsDisabled) {
      return;
    }
    cancelRef.current = false;
    setDraft(task.title);
    setIsEditing(true);
  }

  function finishEditing(): void {
    if (cancelRef.current) {
      cancelRef.current = false;
      setIsEditing(false);
      return;
    }

    const trimmedTitle = draft.trim();
    setIsEditing(false);
    if (trimmedTitle !== task.title) {
      void onEdit(task._id, { title: trimmedTitle });
    }
  }

  function handleEditKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    if (event.key === 'Enter') {
      event.preventDefault();
      event.currentTarget.blur();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      cancelRef.current = true;
      event.currentTarget.blur();
    }
  }

  function endTitleEdit(): void {
    if (isEditing) {
      inputRef.current?.blur();
    }
  }

  function focusAfterDateChange(nextDate: string | null): void {
    requestAnimationFrame(() => {
      const checkbox = [...document.querySelectorAll<HTMLButtonElement>('section[aria-label$=" tasks"] button[role="checkbox"]')].find(
        (button) => (button.getAttribute('aria-label') ?? '').startsWith(`Mark ${task.title} as `),
      );
      let row = checkbox?.parentElement;
      while (row && !row.classList.contains('group/task')) {
        row = row.parentElement;
      }
      const target = nextDate === null
        ? [...(row?.querySelectorAll<HTMLButtonElement>('button') ?? [])].find(
            (button) => !button.getAttribute('aria-label') && button.textContent?.trim() === task.title,
          )
        : row?.querySelector<HTMLButtonElement>('button[aria-label^="Change due date"]');
      target?.focus();
    });
  }

  async function handleDateChange(nextDate: string | null): Promise<boolean> {
    const saved = await onEdit(task._id, { dueDate: nextDate });
    if (saved) {
      focusAfterDateChange(nextDate);
    }
    return saved;
  }

  function handleAddDateClick(event: MouseEvent<HTMLButtonElement>): void {
    event.stopPropagation();
    endTitleEdit();
    openDatePicker(addDateInputRef.current);
  }

  async function handleAddDateChange(event: ChangeEvent<HTMLInputElement>): Promise<void> {
    event.stopPropagation();
    const input = event.currentTarget;
    const value = input.value;
    if (!value || savingAddDateRef.current) {
      return;
    }
    savingAddDateRef.current = true;
    try {
      const saved = await handleDateChange(value);
      if (!saved) {
        input.value = '';
      }
    } finally {
      savingAddDateRef.current = false;
    }
  }

  const wrapperClasses = reorderEnabled
    ? WRAPPER_SORTABLE_CLASSES
    : isRemoving
      ? `${WRAPPER_BASE_CLASSES} ${WRAPPER_REMOVING_CLASSES}`
      : `${WRAPPER_BASE_CLASSES} ${WRAPPER_OPEN_CLASSES}`;
  const collapseClasses = reorderEnabled
    ? `${COLLAPSE_CLASSES} ${COLLAPSE_SORTABLE_CLASSES}`
    : COLLAPSE_CLASSES;
  const ringClasses = task.isCompleted ? 'border-accent' : 'border-checkbox';
  const titleClasses = task.isCompleted ? 'text-muted line-through' : 'text-ink';
  const titleCellClasses = task.dueDate ? TITLE_CELL_STACKED_CLASSES : TITLE_CELL_CLASSES;

  const rowClasses = reorderEnabled
    ? `${ROW_CLASSES} ${SORTABLE_ROW_CLASSES}${
        isDragging ? ` ${SORTABLE_PREVIEW_CLASSES}` : ''
      }`
    : ROW_CLASSES;
  const dndStyle = reorderEnabled
    ? ({
        '--dnd-transform': transform ? CSS.Transform.toString(transform) : undefined,
        '--dnd-transition': transition,
      } as CSSProperties)
    : undefined;

  return (
    <div ref={reorderEnabled ? setNodeRef : undefined} className={wrapperClasses} style={dndStyle}>
      <div className={collapseClasses}>
        <div className={rowClasses}>
          {reorderEnabled ? (
            <button
              ref={setActivatorNodeRef}
              type="button"
              {...attributes}
              {...listeners}
              aria-label={`Reorder task: ${task.title}`}
              disabled={controlsDisabled}
              className={HANDLE_BUTTON_CLASSES}
            >
              <GripVertical className="size-4" aria-hidden="true" />
            </button>
          ) : null}
          <button
            type="button"
            role="checkbox"
            aria-checked={task.isCompleted}
            aria-label={`Mark ${task.title} as ${task.isCompleted ? 'pending' : 'completed'}`}
            onClick={() => onToggle(task._id)}
            disabled={controlsDisabled}
            className={CHECKBOX_BUTTON_CLASSES}
          >
            <span className={`${CHECKBOX_RING_CLASSES} ${ringClasses}`}>
              <Check className={CHECK_CLASSES} strokeWidth={3} aria-hidden="true" />
            </span>
          </button>
          <div className={titleCellClasses}>
            {isEditing ? (
              <input
                ref={inputRef}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onBlur={finishEditing}
                onKeyDown={handleEditKeyDown}
                maxLength={MAX_TITLE_LENGTH}
                aria-label={`Edit ${task.title}`}
                className={EDIT_INPUT_CLASSES}
              />
            ) : (
              <button
                type="button"
                onClick={startEditing}
                disabled={controlsDisabled}
                className={`${TITLE_BUTTON_CLASSES} ${titleClasses}${
                  task.dueDate ? '' : ` ${TITLE_BUTTON_NO_DATE_CLASSES}`
                }`}
              >
                {task.title}
              </button>
            )}
            {task.dueDate ? (
              <DueDateChip
                dueDate={task.dueDate}
                isCompleted={task.isCompleted}
                todayLocal={todayLocal}
                disabled={controlsDisabled}
                onChange={handleDateChange}
                onBeforeAction={endTitleEdit}
              />
            ) : null}
            {!task.dueDate && !isEditing && !controlsDisabled ? (
              <div className={ADD_DATE_CONTAINER_CLASSES}>
                <button
                  type="button"
                  aria-label={`Add due date to: ${task.title}`}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={handleAddDateClick}
                  className={ADD_DATE_BUTTON_CLASSES}
                >
                  <CalendarPlus className="size-4" aria-hidden="true" />
                </button>
                <input
                  ref={addDateInputRef}
                  type="date"
                  value=""
                  min="2000-01-01"
                  max="2100-12-31"
                  tabIndex={-1}
                  aria-hidden="true"
                  onChange={(event) => void handleAddDateChange(event)}
                  className={HIDDEN_DATE_INPUT_CLASSES}
                />
              </div>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => onDelete(task._id)}
            aria-label={`Delete task: ${task.title}`}
            disabled={controlsDisabled}
            className={TRASH_BUTTON_CLASSES}
          >
            <Trash2 className="size-4" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
