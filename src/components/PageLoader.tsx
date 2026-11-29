import { Loader2 } from 'lucide-react';
import { Header } from './Header';

export function PageLoader() {
  return (
    <div className="min-h-dvh bg-white">
      <Header />
      <main role="status" className="flex min-h-[320px] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-accent" aria-hidden="true" />
        <span className="sr-only">Restoring session</span>
      </main>
    </div>
  );
}
