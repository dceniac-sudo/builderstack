import * as React from 'react';
import { cn } from '@/lib/utils';

export interface TableProps extends React.HTMLAttributes<HTMLTableElement> {
  regionLabel?: string;
  regionLabelledBy?: string;
  caption?: string;
}

export const Table = React.forwardRef<HTMLTableElement, TableProps>(
  ({ className, regionLabel, regionLabelledBy, caption, children, ...props }, ref) => (
    <div
      tabIndex={0}
      role="region"
      aria-label={regionLabelledBy ? undefined : regionLabel ?? caption ?? 'Data table'}
      aria-labelledby={regionLabelledBy}
      className="relative w-full overflow-x-auto focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--ink)]"
    >
      <table ref={ref} className={cn('w-full border-collapse text-left text-[14px]', className)} {...props}>
        {caption && <caption className="sr-only">{caption}</caption>}
        {children}
      </table>
    </div>
  )
);
Table.displayName = 'Table';

export const TableHeader = React.forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>(
  ({ className, ...props }, ref) => (
    <thead ref={ref} className={cn('[&_tr]:border-b [&_tr]:border-[var(--line)]', className)} {...props} />
  )
);
TableHeader.displayName = 'TableHeader';

export const TableBody = React.forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>(
  ({ className, ...props }, ref) => (
    <tbody ref={ref} className={cn('divide-y divide-black/[0.06]', className)} {...props} />
  )
);
TableBody.displayName = 'TableBody';

export const TableRow = React.forwardRef<HTMLTableRowElement, React.HTMLAttributes<HTMLTableRowElement>>(
  ({ className, ...props }, ref) => (
    <tr
      ref={ref}
      className={cn('transition-colors duration-150 hover:bg-[var(--wash)]/80', className)}
      {...props}
    />
  )
);
TableRow.displayName = 'TableRow';

export const TableHead = React.forwardRef<HTMLTableCellElement, React.ThHTMLAttributes<HTMLTableCellElement>>(
  ({ className, scope = 'col', ...props }, ref) => (
    <th
      ref={ref}
      scope={scope}
      className={cn('px-5 py-3 text-[12px] font-medium text-[var(--sub)] align-middle', className)}
      {...props}
    />
  )
);
TableHead.displayName = 'TableHead';

export const TableRowHead = React.forwardRef<HTMLTableCellElement, React.ThHTMLAttributes<HTMLTableCellElement>>(
  ({ className, scope = 'row', ...props }, ref) => (
    <th
      ref={ref}
      scope={scope}
      className={cn('px-5 py-4 text-left font-medium align-top', className)}
      {...props}
    />
  )
);
TableRowHead.displayName = 'TableRowHead';

export const TableCell = React.forwardRef<HTMLTableCellElement, React.TdHTMLAttributes<HTMLTableCellElement>>(
  ({ className, ...props }, ref) => (
    <td ref={ref} className={cn('px-5 py-4 align-top', className)} {...props} />
  )
);
TableCell.displayName = 'TableCell';
