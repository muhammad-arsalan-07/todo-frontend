import { useEffect, useRef, useState } from 'react';
import { ChevronDown, LayoutDashboard, ListChecks, LogOut } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router';
import { useAuth } from '../hooks/useAuth';
import type { User } from '../types/auth';

interface UserMenuProps {
  user: User;
}

const CONTAINER_CLASSES = 'absolute inset-y-0 right-4 z-20 my-auto h-11';
const TRIGGER_CLASSES =
  'flex min-h-11 items-center gap-2 rounded-full px-1 text-sm text-ink transition-colors duration-150 hover:text-accent motion-reduce:transition-none';
const AVATAR_CLASSES =
  'flex size-7 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-white';
const NAME_CLASSES = 'hidden max-w-32 truncate sm:inline';
const POPUP_CLASSES =
  'absolute right-0 top-full z-20 mt-1 max-h-[calc(100dvh-4rem-env(safe-area-inset-bottom))] w-48 overflow-y-auto overscroll-contain rounded-2xl border border-divider bg-white p-1 shadow-lg';
const ITEM_CLASSES =
  'flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-sm text-ink transition-colors duration-150 hover:bg-surface motion-reduce:transition-none';
const CURRENT_ITEM_CLASSES = 'bg-surface';
const LOGOUT_ITEM_CLASSES = 'text-danger-hover';

export function UserMenu({ user }: UserMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();
  const isTasksCurrent = location.pathname === '/';
  const isDashboardCurrent = location.pathname === '/dashboard';
  const displayName = typeof user.name === 'string' ? user.name.trim() : '';
  const menuLabel = displayName || 'User';
  const avatarInitial = displayName.charAt(0).toUpperCase() || '?';

  useEffect(() => {
    if (!open) {
      return;
    }

    function handlePointerDown(event: MouseEvent): void {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  function close(): void {
    setOpen(false);
  }

  return (
    <div ref={containerRef} className={CONTAINER_CLASSES}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((visible) => !visible)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`User menu for ${menuLabel}`}
        className={TRIGGER_CLASSES}
      >
        <span className={AVATAR_CLASSES} aria-hidden="true">
          {avatarInitial}
        </span>
        <span className={NAME_CLASSES}>{menuLabel}</span>
        <ChevronDown className="size-4 text-tab-inactive" aria-hidden="true" />
      </button>
      {open ? (
        <div role="menu" aria-label="User menu" className={POPUP_CLASSES}>
          <button
            type="button"
            role="menuitem"
            aria-current={isTasksCurrent ? 'page' : undefined}
            onClick={() => {
              close();
              navigate('/');
            }}
            className={`${ITEM_CLASSES} ${isTasksCurrent ? CURRENT_ITEM_CLASSES : ''}`}
          >
            <ListChecks className="size-4" aria-hidden="true" />
            Tasks
          </button>
          <button
            type="button"
            role="menuitem"
            aria-current={isDashboardCurrent ? 'page' : undefined}
            onClick={() => {
              close();
              navigate('/dashboard');
            }}
            className={`${ITEM_CLASSES} ${isDashboardCurrent ? CURRENT_ITEM_CLASSES : ''}`}
          >
            <LayoutDashboard className="size-4" aria-hidden="true" />
            Dashboard
          </button>
          <div className="my-1 border-t border-divider" role="separator" />
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              close();
              void logout();
            }}
            className={`${ITEM_CLASSES} ${LOGOUT_ITEM_CLASSES}`}
          >
            <LogOut className="size-4" aria-hidden="true" />
            Log out
          </button>
        </div>
      ) : null}
    </div>
  );
}
