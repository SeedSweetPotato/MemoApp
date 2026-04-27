import * as React from 'react';
import { Menu } from 'lucide-react';
import { useUIStore } from '@/stores/uiStore';

type Props = {
  title?: React.ReactNode;
  right?: React.ReactNode;
};

export function MobileHeader({ title, right }: Props) {
  const toggle = useUIStore((s) => s.toggleSidebar);
  return (
    <header className="md:hidden flex items-center gap-1 border-b border-border bg-background safe-top safe-x">
      <button
        type="button"
        className="tap text-foreground"
        onClick={toggle}
        aria-label="사이드바 열기"
      >
        <Menu className="h-5 w-5" />
      </button>
      <div className="flex-1 truncate text-sm font-medium">{title ?? 'My Notes'}</div>
      <div className="flex items-center">{right}</div>
    </header>
  );
}
