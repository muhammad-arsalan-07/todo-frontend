import { useAuth } from '../hooks/useAuth';
import { UserMenu } from './UserMenu';

const LOGO_CLASSES = 'h-[34px] w-auto mix-blend-multiply sm:h-10';

export function Header() {
  const { user } = useAuth();

  return (
    <header className="relative flex h-[52px] w-full items-center justify-center bg-surface sm:h-14">
      <img src="/assets/logo.jpg" alt="TODO" className={LOGO_CLASSES} />
      {user ? <UserMenu user={user} /> : null}
    </header>
  );
}
