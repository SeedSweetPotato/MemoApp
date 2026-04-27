import * as React from 'react';

type Variant = 'default' | 'ghost' | 'outline' | 'destructive' | 'subtle';
type Size = 'sm' | 'md' | 'lg' | 'icon';

const variantClass: Record<Variant, string> = {
  default:
    'bg-primary text-primary-foreground hover:bg-primary/90 active:bg-primary/80',
  ghost:
    'bg-transparent text-foreground hover:bg-accent hover:text-accent-foreground',
  outline:
    'border border-border bg-background text-foreground hover:bg-accent',
  destructive:
    'bg-destructive text-destructive-foreground hover:bg-destructive/90',
  subtle:
    'bg-muted text-foreground hover:bg-muted/80',
};

const sizeClass: Record<Size, string> = {
  sm: 'h-8 px-2.5 text-sm rounded-md',
  md: 'h-10 px-3.5 text-sm rounded-md',
  lg: 'h-11 px-5 text-base rounded-md',
  icon: 'h-10 w-10 rounded-md',
};

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'default', size = 'md', className = '', ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={[
          'inline-flex items-center justify-center gap-2 font-medium',
          'transition-colors disabled:opacity-50 disabled:pointer-events-none',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1',
          variantClass[variant],
          sizeClass[size],
          className,
        ].join(' ')}
        {...props}
      />
    );
  },
);
Button.displayName = 'Button';
