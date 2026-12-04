import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11.5px] font-medium transition-colors whitespace-nowrap',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-[var(--ink)] text-white',
        secondary: 'border-[var(--card-border)] bg-[#F4F4F5] text-[#27272A]',
        outline: 'border-[var(--card-border)] bg-white text-[var(--ink)] shadow-[0_1px_2px_rgba(18,18,21,0.05)]',
        good: 'border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46] font-semibold',
        warn: 'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E] font-semibold',
        bad: 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B] font-semibold',
        mono: 'rounded-md border-[var(--line)] bg-[#F4F4F5] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--ink)]',
      },
    },
    defaultVariants: {
      variant: 'secondary',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { badgeVariants };
