import type { HTMLAttributes } from 'react';

import { cn } from '@/lib/utils';

type BadgeVariant = 'brand' | 'leaf' | 'outline';

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  variant?: BadgeVariant;
};

const variantStyles: Record<BadgeVariant, string> = {
  brand: 'bg-brand/15 text-brand-dark ring-brand/30',
  leaf: 'bg-leaf/15 text-leaf-dark ring-leaf/30',
  outline: 'bg-white text-ink ring-ink/10'
};

export function Badge({ className, variant = 'brand', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-3 py-1 text-xs font-medium uppercase tracking-wide ring-1 ring-inset',
        variantStyles[variant],
        className
      )}
      {...props}
    />
  );
}


