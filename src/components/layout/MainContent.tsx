'use client';

import { usePathname } from 'next/navigation';

export function MainContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === '/';

  return (
    <main id="main-content" className={isHome ? 'flex-1' : 'flex-1 pt-[73px]'}>
      {children}
    </main>
  );
}
