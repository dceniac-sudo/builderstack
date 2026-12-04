import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const alertVariants = cva(
  'relative w-full rounded-xl border p-4 sm:p-5 text-[13.5px] leading-[1.6]',
  {
    variants: {
      variant: {
        default: 'border-[var(--card-border)] bg-white text-[var(--ink)]',
        warn: 'border-[#E6BE7A] border-l-4 border-l-[#C2700A] bg-[#FFFBEB] text-[var(--ink)] shadow-[0_2px_8px_rgba(194,112,10,0.08)]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export const Alert = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & VariantProps<typeof alertVariants>
>(({ className, variant, ...props }, ref) => (
  <div ref={ref} className={cn(alertVariants({ variant }), className)} {...props} />
));
Alert.displayName = 'Alert';

export interface AlertTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  as?: 'h2' | 'h3';
}

export const AlertTitle = React.forwardRef<HTMLHeadingElement, AlertTitleProps>(
  ({ className, as = 'h3', ...props }, ref) => {
    const Comp = as;
    return (
      <Comp
        ref={ref}
        className={cn('text-[14.5px] font-semibold leading-snug tracking-[-0.01em] text-[var(--ink)]', className)}
        {...props}
      />
    );
  }
);
AlertTitle.displayName = 'AlertTitle';

export const AlertDescription = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('mt-1 text-[13.5px] leading-[1.6] text-[var(--sub)]', className)} {...props} />
  )
);
AlertDescription.displayName = 'AlertDescription';
