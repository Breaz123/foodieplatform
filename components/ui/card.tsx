import type { HTMLAttributes } from 'react';

import { cn } from '@/lib/utils';

type CardProps = HTMLAttributes<HTMLDivElement>;

export function Card({ className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-3xl border border-white/60 bg-white/80 p-6 shadow-[0_24px_60px_rgba(164,233,245,0.22)] backdrop-blur-sm',
        className
      )}
      {...props}
    />
  );
}


