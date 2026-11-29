import type { ReactNode } from 'react';

interface AuthCardProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

const CARD_CLASSES = 'rounded-card-sm bg-surface p-6 sm:rounded-card sm:p-8';
const SHELL_CLASSES = 'mx-auto w-full max-w-[440px] px-4 pb-10 pt-6 sm:px-6 sm:pt-8';

export function AuthCard({ title, subtitle, children }: AuthCardProps) {
  return (
    <main className={SHELL_CLASSES}>
      <section className={CARD_CLASSES}>
        <h1 className="text-2xl font-semibold text-ink">{title}</h1>
        <p className="mt-1 text-sm text-tab-inactive">{subtitle}</p>
        <div className="mt-6">{children}</div>
      </section>
    </main>
  );
}
