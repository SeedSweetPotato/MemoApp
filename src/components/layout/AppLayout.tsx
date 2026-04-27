import * as React from 'react';
import { useUIStore } from '@/stores/uiStore';
import { useIsMobile } from '@/hooks/useMediaQuery';

type Props = {
  sidebar: React.ReactNode;
  children: React.ReactNode;
  mobileHeader?: React.ReactNode;
};

export function AppLayout({ sidebar, children, mobileHeader }: Props) {
  const sidebarOpen = useUIStore((s) => s.sidebarOpen);
  const setSidebarOpen = useUIStore((s) => s.setSidebarOpen);
  const isMobile = useIsMobile();

  return (
    <div className="app-root">
      {mobileHeader}

      <div className="flex flex-1 min-h-0">
        {/* 데스크톱/태블릿 사이드바 */}
        <aside className="hidden md:flex md:w-64 lg:w-72 flex-col border-r border-border bg-[hsl(var(--sidebar-bg))] text-[hsl(var(--sidebar-fg))] safe-top">
          {sidebar}
        </aside>

        {/* 모바일 드로어 */}
        {isMobile && sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/50 md:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-hidden
          />
        )}
        <aside
          className={[
            'md:hidden fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw]',
            'bg-[hsl(var(--sidebar-bg))] text-[hsl(var(--sidebar-fg))]',
            'border-r border-border shadow-xl transform transition-transform duration-200 safe-top',
            sidebarOpen ? 'translate-x-0' : '-translate-x-full',
            'flex flex-col',
          ].join(' ')}
          aria-hidden={!sidebarOpen}
        >
          {sidebar}
        </aside>

        {/* 메인 */}
        <main className="flex-1 min-w-0 min-h-0 flex flex-col bg-background safe-bottom">
          {children}
        </main>
      </div>
    </div>
  );
}
