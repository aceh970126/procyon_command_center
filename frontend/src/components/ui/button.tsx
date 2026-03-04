import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'secondary' | 'outline' | 'ghost' | 'destructive';
  size?: 'sm' | 'default' | 'lg';
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'default', disabled, ...props }, ref) => (
    <button
      ref={ref}
      disabled={disabled}
      className={cn(
        'inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 focus-visible:ring-offset-stone-950 disabled:pointer-events-none disabled:opacity-50',
        {
          'bg-amber-500 text-stone-950 hover:bg-amber-400': variant === 'default',
          'bg-stone-800 text-stone-100 hover:bg-stone-700': variant === 'secondary',
          'border border-stone-600 bg-transparent hover:bg-stone-800': variant === 'outline',
          'hover:bg-stone-800': variant === 'ghost',
          'bg-red-600/90 text-white hover:bg-red-600': variant === 'destructive',
          'h-8 px-3 text-sm': size === 'sm',
          'h-10 px-4': size === 'default',
          'h-11 px-8 text-base': size === 'lg',
        },
        className
      )}
      {...props}
    />
  )
);
Button.displayName = 'Button';
export { Button };
