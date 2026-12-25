import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { BudgetField } from './BudgetField';

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
export const money = (amount: number) => usd.format(amount).replace(/\.00$/, '');
export const budgetLink = 'font-medium text-[var(--ink)] underline decoration-zinc-300 underline-offset-[3px] hover:decoration-current';

export function Scenario({ active, children, onClick }: { active: boolean; children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'flex min-h-11 min-w-0 flex-col items-start gap-1 rounded-lg border px-4 py-3 text-left text-sm leading-relaxed transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]',
        active
          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink)]'
          : 'border-[var(--card-border)] bg-white text-[var(--ink)] hover:border-zinc-600'
      )}
    >
      {children}
    </button>
  );
}

export function Bill({ name, value, zh, nullLabel, children }: {
  name: string; value: number | null; zh: boolean; nullLabel?: string; children: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <p className="text-[13px] font-medium">{name}</p>
      <p className="mt-1 break-words font-semibold tracking-tight tabular-nums">
        {value === null
          ? <span className="text-lg">{nullLabel ?? (zh ? '需核对更高档价格' : 'Check a higher tier')}</span>
          : <><span className="text-[clamp(21px,3vw,28px)] leading-tight">{money(value)}</span>
            <span className="ml-1 text-xs font-medium tracking-normal text-[var(--sub)]">{zh ? '/ 月' : '/ mo'}</span></>}
      </p>
      <p className="mt-1.5 text-xs leading-relaxed text-[var(--sub)]">{children}</p>
    </div>
  );
}

export function HostingFields({ zh, perProject, values, update }: {
  zh: boolean; perProject?: boolean;
  values: { server: number; backup: number; hours: number; hourly: number };
  update: (key: 'server' | 'backup' | 'hours' | 'hourly', value: number) => void;
}) {
  return (
    <>
      <BudgetField label={perProject ? (zh ? '主机 $ / 项目' : 'VPS $ / project') : (zh ? '服务器 $ / 月' : 'Hosting $ / mo')}
        max={100000} step={0.01} value={values.server} onChange={v => update('server', v)} />
      <BudgetField label={perProject ? (zh ? '备份 $ / 项目' : 'Backup $ / project') : (zh ? '备份 $ / 月' : 'Backup $ / mo')}
        max={100000} step={0.01} value={values.backup} onChange={v => update('backup', v)} />
      <BudgetField label={zh ? '每月维护总工时' : 'Upkeep hours / mo'} max={744} step={0.01} value={values.hours} onChange={v => update('hours', v)} />
      <BudgetField label={zh ? '时薪 $' : 'Labor $ / hour'} max={10000} step={0.01} value={values.hourly} onChange={v => update('hourly', v)} />
    </>
  );
}

export function CostSummary({ children, note }: { children: ReactNode; note: ReactNode }) {
  return (
    <div className="rounded-lg border border-[var(--line)] bg-[var(--wash)] p-4" aria-live="polite" aria-atomic="true">
      <div className="grid gap-5 min-[500px]:grid-cols-2 sm:gap-7">{children}</div>
      <div className="mt-3 border-t border-[var(--line)] pt-3 text-[13px] font-medium leading-relaxed">{note}</div>
    </div>
  );
}
