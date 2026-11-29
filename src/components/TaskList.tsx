import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { restrictToParentElement, restrictToVerticalAxis } from '@dnd-kit/modifiers';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Check, Trash2 } from 'lucide-react';
import { useState, type CSSProperties } from 'react';
import type { TaskPatch, TaskStatus } from '../hooks/useTasks';
import type { Task, TaskCategory } from '../types/task';
import { getLocalToday } from '../utils/dueDate';
import { ClearCompleted } from './ClearCompleted';
import { DueDateChip } from './DueDateChip';
import { EmptyState, FilteredEmptyState } from './EmptyState';
import { ErrorState } from './ErrorState';
import { LoadingState } from './LoadingState';
import { TaskItem } from './TaskItem';

interface TaskListProps {
  tasks: Task[];
  category: TaskCategory;
  status: TaskStatus;
  pendingIds: Set<string>;
  removingIds: Set<string>;
  removeDurationMs: number;
  errorMessage?: string | null;
  filtersActive: boolean;
  clearCompletedDisabled: boolean;
  reorderEnabled: boolean;
  onToggle: (id: string) => void;
  onEdit: (id: string, patch: TaskPatch) => Promise<boolean>;
  onDelete: (id: string) => void;
  onReorder: (newOrderedTasks: Task[]) => void;
  onClearFilters: () => void;
  onClearCompleted: () => void;
  onRetry?: () => void;
}

const CONTAINER_CLASSES =
  'mt-[22px] flex min-h-[260px] w-full flex-col rounded-card-sm bg-surface px-4 pb-[14px] pt-3 sm:min-h-[320px] sm:rounded-card sm:px-6 sm:pb-4 sm:pt-[14px]';
const FOOTER_CLASSES = 'mt-auto flex justify-end pt-2';
const HINT_CLASSES = 'mr-auto max-w-[55%] self-center pr-2 text-xs leading-snug text-muted';
const OVERLAY_CLASSES =
  'grid min-h-12 scale-[1.02] grid-cols-[auto_1fr_auto] items-center gap-3 rounded-xl bg-white shadow-lg ring-1 ring-divider';
const OVERLAY_CHECKBOX_CLASSES =
  'flex size-6.5 items-center justify-center rounded-full border-[2.5px]';
const OVERLAY_TITLE_CELL_CLASSES =
  'flex min-h-12 min-w-0 items-center border-b border-divider py-2 text-base leading-snug sm:text-[17px]';
const OVERLAY_TITLE_CELL_STACKED_CLASSES =
  'flex min-h-12 min-w-0 flex-col justify-center gap-1 border-b border-divider py-2 text-base leading-snug sm:text-[17px]';
const REORDER_HINT = 'Drag the handle to reorder';
const REORDER_DISABLED_HINT =
  'Reordering is available with My order sorting and no filters';

interface DragPreviewProps {
  task: Task;
}

function DragPreview({ task }: DragPreviewProps) {
  const ringClasses = task.isCompleted ? 'border-accent' : 'border-checkbox';
  const titleClasses = task.isCompleted ? 'text-muted line-through' : 'text-ink';
  const titleCellClasses = task.dueDate
    ? OVERLAY_TITLE_CELL_STACKED_CLASSES
    : OVERLAY_TITLE_CELL_CLASSES;

  return (
    <div aria-hidden="true" className={OVERLAY_CLASSES}>
      <span className={`${OVERLAY_CHECKBOX_CLASSES} ${ringClasses}`}>
        {task.isCompleted ? (
          <Check className="size-4 text-accent" strokeWidth={3} aria-hidden="true" />
        ) : null}
      </span>
      <div className={`${titleCellClasses} ${titleClasses}`}>
        <span className="min-w-0 break-words">{task.title}</span>
        {task.dueDate ? (
          <DueDateChip
            dueDate={task.dueDate}
            isCompleted={task.isCompleted}
            todayLocal={getLocalToday()}
          />
        ) : null}
      </div>
      <Trash2 className="size-4" strokeWidth={2} aria-hidden="true" />
    </div>
  );
}

export function TaskList({
  tasks,
  category,
  status,
  pendingIds,
  removingIds,
  removeDurationMs,
  errorMessage,
  filtersActive,
  clearCompletedDisabled,
  reorderEnabled,
  onToggle,
  onEdit,
  onDelete,
  onReorder,
  onClearFilters,
  onClearCompleted,
  onRetry,
}: TaskListProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const completedCount = tasks.filter((task) => task.isCompleted).length;
  const taskIds = tasks.map((task) => task._id);
  const activeTask = tasks.find((task) => task._id === activeId) ?? null;
  const removeStyle = { '--remove-duration': `${removeDurationMs}ms` } as CSSProperties;

  function handleDragStart(event: DragStartEvent): void {
    setActiveId(String(event.active.id));
  }

  function handleDragEnd(event: DragEndEvent): void {
    setActiveId(null);
    const { active, over } = event;
    if (over === null || active.id === over.id) {
      return;
    }

    const oldIndex = taskIds.findIndex((id) => id === active.id);
    const newIndex = taskIds.findIndex((id) => id === over.id);
    if (oldIndex === -1 || newIndex === -1) {
      return;
    }

    onReorder(arrayMove(tasks, oldIndex, newIndex));
  }

  return (
    <section aria-label={`${category} tasks`} className={CONTAINER_CLASSES} style={removeStyle}>
      {reorderEnabled ? (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          modifiers={[restrictToVerticalAxis, restrictToParentElement]}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={() => setActiveId(null)}
        >
          <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
            <div className="flex-1">
              {tasks.map((task) => (
                <TaskItem
                  key={task._id}
                  task={task}
                  isPending={pendingIds.has(task._id)}
                  isRemoving={removingIds.has(task._id)}
                  reorderEnabled
                  onToggle={onToggle}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))}
            </div>
          </SortableContext>
          <DragOverlay>{activeTask ? <DragPreview task={activeTask} /> : null}</DragOverlay>
        </DndContext>
      ) : (
        <div className="flex-1">
          {status === 'loading' ? <LoadingState /> : null}
          {status === 'error' ? (
            <ErrorState
              message={errorMessage ?? 'Something went wrong.'}
              onRetry={onRetry ?? (() => undefined)}
            />
          ) : null}
          {status === 'success' && tasks.length === 0 ? (
            filtersActive ? (
              <FilteredEmptyState onClearFilters={onClearFilters} />
            ) : (
              <EmptyState category={category} />
            )
          ) : null}
          {status === 'success'
            ? tasks.map((task) => (
                <TaskItem
                  key={task._id}
                  task={task}
                  isPending={pendingIds.has(task._id)}
                  isRemoving={removingIds.has(task._id)}
                  reorderEnabled={false}
                  onToggle={onToggle}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))
            : null}
        </div>
      )}
      <div className={FOOTER_CLASSES}>
        <span className={HINT_CLASSES}>
          {reorderEnabled ? REORDER_HINT : REORDER_DISABLED_HINT}
        </span>
        <ClearCompleted
          completedCount={completedCount}
          disabled={clearCompletedDisabled}
          onClear={onClearCompleted}
        />
      </div>
    </section>
  );
}
