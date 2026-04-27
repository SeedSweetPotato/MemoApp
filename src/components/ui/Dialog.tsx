import * as React from 'react';
import { X } from 'lucide-react';

type DialogProps = {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  /** mobile bottom sheet */
  sheet?: boolean;
  className?: string;
};

export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  sheet = false,
  className = '',
}: DialogProps) {
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center bg-black/50 p-0 sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={[
          'relative w-full bg-background border border-border shadow-lg',
          sheet
            ? 'rounded-t-2xl max-h-[85dvh] overflow-y-auto sm:rounded-md sm:max-w-md sm:max-h-[85dvh]'
            : 'rounded-md max-w-md max-h-[85dvh] overflow-y-auto',
          'safe-bottom',
          className,
        ].join(' ')}
        onMouseDown={(e) => e.stopPropagation()}
      >
        {sheet && <div className="flex justify-center pt-2 sm:hidden"><div className="h-1 w-10 rounded-full bg-muted-foreground/40" /></div>}
        <div className="flex items-start justify-between px-5 py-4 border-b border-border">
          <div className="flex-1 min-w-0">
            {title && <h3 className="text-base font-semibold text-foreground">{title}</h3>}
            {description && (
              <p className="text-sm text-muted-foreground mt-1">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="tap -mr-2 text-muted-foreground hover:text-foreground"
            aria-label="닫기"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="px-5 py-4">{children}</div>
        {footer && (
          <div className="px-5 py-3 border-t border-border flex justify-end gap-2 bg-muted/30">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
