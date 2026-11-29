import { useState } from 'react';
import { CategoryTabs } from '../components/CategoryTabs';
import { Header } from '../components/Header';
import { TaskInput } from '../components/TaskInput';
import { TaskList } from '../components/TaskList';
import { Toolbar } from '../components/Toolbar';
import { DEFAULT_CATEGORY } from '../constants';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { useTasks } from '../hooks/useTasks';
import type { SortOption, StatusFilter, TaskCategory } from '../types/task';

export function TasksPage() {
  const [activeCategory, setActiveCategory] = useState<TaskCategory>(DEFAULT_CATEGORY);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [sort, setSort] = useState<SortOption>('custom');
  const debouncedSearch = useDebouncedValue(search);
  const {
    tasks,
    status: taskStatus,
    error,
    pendingIds,
    removingIds,
    removeDurationMs,
    addTask,
    editTask,
    toggleTask,
    removeTask,
    clearCompleted,
    reorderTasks,
    reload,
  } = useTasks({ category: activeCategory, search: debouncedSearch, status, sort });

  function clearFilters(): void {
    setSearch('');
    setStatus('all');
    setSort('custom');
  }

  const filtersActive = debouncedSearch.trim() !== '' || status !== 'all';
  const clearCompletedDisabled = search.trim() !== '' || status === 'pending';
  const reorderEnabled =
    sort === 'custom' &&
    search.trim() === '' &&
    status === 'all' &&
    taskStatus === 'success' &&
    tasks.length >= 2 &&
    tasks.every((task) => !pendingIds.has(task._id) && !removingIds.has(task._id));

  return (
    <div className="min-h-dvh bg-white">
      <Header />
      <CategoryTabs active={activeCategory} onChange={setActiveCategory} />
      <main className="mx-auto w-full max-w-[580px] px-4 pb-10 pt-[22px] sm:px-6">
        <TaskInput category={activeCategory} onAdd={addTask} />
        <Toolbar
          search={search}
          status={status}
          sort={sort}
          onSearchChange={setSearch}
          onStatusChange={setStatus}
          onSortChange={setSort}
        />
        <TaskList
          tasks={tasks}
          category={activeCategory}
          status={taskStatus}
          pendingIds={pendingIds}
          removingIds={removingIds}
          removeDurationMs={removeDurationMs}
          errorMessage={error}
          filtersActive={filtersActive}
          clearCompletedDisabled={clearCompletedDisabled}
          reorderEnabled={reorderEnabled}
          onReorder={reorderTasks}
          onToggle={toggleTask}
          onEdit={editTask}
          onDelete={removeTask}
          onClearFilters={clearFilters}
          onClearCompleted={clearCompleted}
          onRetry={reload}
        />
      </main>
    </div>
  );
}
