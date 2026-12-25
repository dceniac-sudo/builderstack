'use client';

import { useState } from 'react';
import Link from './SiteLink';
import { ArrowRight } from 'lucide-react';
import { calQuote, calRates, type CalPlan } from '@/lib/cal-pricing';
import { localePath } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { BudgetField } from './BudgetField';
import { budgetLink, money } from './HostingBudgetParts';

const plans = [
  { name: 'Individuals', en: 'One host, unlimited booking types', zh: '个人预约，类型不限' },
  { name: 'Teams', en: 'Round robin and shared booking links', zh: '轮流分配预约、共享链接' },
  { name: 'Organizations', en: 'SAML sign-in, SCIM and subteams', zh: '单点登录、账号同步与子团队' },
] as const;

export function CalPricing({ zh }: { zh: boolean }) {
  const [plan, setPlan] = useState<CalPlan>('Teams');
  const [hosts, setHosts] = useState(5);
  const [annual, setAnnual] = useState(true);
  const result = calQuote(plan, hosts, annual);
  const free = plan === 'Individuals';

  return (
    <section id="calculator" aria-labelledby="cal-price-heading" className="mt-9 scroll-mt-24">
      <h2 id="cal-price-heading" className="text-[22px] font-semibold leading-tight tracking-tight">
        {zh ? '什么时候需要升级？' : 'When does Cal.com start charging?'}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--sub)]">
        {zh ? '按需要的功能选一档。下表为每人每月的美元价格。只计算接受预约的人，访客免费。'
          : 'Choose the feature you need. Rates are in USD per host per month. Count people who take bookings. Guests are free.'}
      </p>
      <div className="mt-4 overflow-hidden rounded-xl border border-[var(--card-border)] bg-white shadow-sm">
        <fieldset className="min-w-0">
          <legend className="sr-only">{zh ? '选套餐' : 'Choose a plan'}</legend>
          <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-end gap-x-3 gap-y-1 px-3 py-2.5 text-right text-xs font-medium leading-4 text-[var(--sub)] sm:grid-cols-[1fr_19%_19%] sm:gap-1 sm:px-5">
            <span className="text-left">{zh ? '套餐' : 'Plan'}</span>
            <span className="whitespace-nowrap">{zh ? '按月付' : 'Monthly'}</span>
            <span className="whitespace-nowrap">{zh ? '按年付' : 'Yearly'}</span>
          </div>
          {plans.map(({ name, en, zh: local }) => (
            <label key={name} className={cn(
              'grid cursor-pointer grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-3 gap-y-1 border-t border-[var(--line)] px-3 py-3 text-right text-sm tabular-nums sm:grid-cols-[1fr_19%_19%] sm:gap-1 sm:px-5',
              plan === name ? 'bg-[#fff9ee] font-semibold' : 'hover:bg-zinc-50')}>
              <span className="flex min-w-0 items-start gap-2 text-left sm:gap-3">
                <input type="radio" name="cal-plan" value={name} aria-label={name} checked={plan === name}
                  onChange={() => setPlan(name)} className="mt-1 h-4 w-4 shrink-0 accent-[var(--ink)]" />
                <span className="min-w-0 text-[13px] font-semibold sm:text-sm">{name}
                  <span className="mt-0.5 block text-xs font-normal leading-4 text-[var(--sub)]">{zh ? local : en}</span>
                </span>
              </span>
              <span className="whitespace-nowrap">{money(calRates[name].monthly)}</span>
              <span className="whitespace-nowrap">{money(calRates[name].annual)}</span>
            </label>
          ))}
        </fieldset>
        <div className="grid gap-4 border-t border-[var(--line)] p-4 sm:grid-cols-[1fr_1.2fr] sm:gap-7 sm:p-5">
          {free ? (
            <p className="text-sm leading-6">{zh ? '一个人开多种预约、连接多个日历、使用 Stripe 或 PayPal 收款，都能留在免费版。支付服务可能另收费。'
              : 'One host can offer several meeting lengths, sync calendars and take payments on the free plan. Payment processing fees may apply.'}</p>
          ) : (
            <div className="flex flex-col gap-2">
              <BudgetField label={zh ? '接受预约的人数' : 'Hosts taking bookings'} value={hosts} min={1} max={1000} onChange={setHosts} />
              <label className="flex min-h-10 cursor-pointer items-center gap-2 text-sm">
                <input type="checkbox" checked={annual} onChange={e => setAnnual(e.target.checked)}
                  className="h-4 w-4 accent-zinc-900" />
                {zh ? '按年付费' : 'Pay yearly'}
              </label>
            </div>
          )}
          <div aria-live="polite" aria-atomic="true" className="space-y-1 text-sm tabular-nums">
            <p className="text-[13px] font-medium text-[var(--sub)]">{plan} · {result.seats} × {money(result.rate)}</p>
            <p><strong className="text-[28px] font-semibold tracking-tight">{money(result.monthly)}</strong>
              {zh ? ' / 月' : ' / month'}</p>
            <p className="font-medium">{money(result.yearly)} {zh ? ' / 12 个月' : 'over 12 months'}</p>
            {!free && <p className="text-[13px] leading-5 text-[var(--sub)]">
              {zh ? `按年付费比连续月付少花 ${money(result.annualDiscount)}。`
                : `Annual billing saves ${money(result.annualDiscount)} over 12 monthly payments.`}
            </p>}
          </div>
        </div>
      </div>
      <p className="mt-3 text-[13px] leading-relaxed text-[var(--sub)]">
        {zh ? '自建 cal.diy 免许可费，仍需承担主机、数据库和维护成本。公开版不含团队排班和单点登录。'
          : 'Self-hosted cal.diy has no license fee. Budget for hosting, PostgreSQL and upkeep. The public edition omits team scheduling and SSO.'}
      </p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[13px]">
        <Link className={cn(budgetLink, 'inline-flex min-h-10 items-center gap-1')} href={localePath(zh ? 'zh' : 'en', '/oss/vs/cal-vs-calendly/')}>
          {zh ? '与 Calendly 比年费和迁移成本' : 'Compare annual costs with Calendly'} <ArrowRight size={14} aria-hidden="true" />
        </Link>
        <span className="text-[var(--sub)]">
          <a href="https://cal.com/pricing" target="_blank" rel="noopener noreferrer" className={budgetLink}>{zh ? '官方价格' : 'Cal.com pricing'}</a>
          {zh ? ' · 2026-12-16 核对' : ' · Checked Dec 16, 2026'}
        </span>
      </div>
    </section>
  );
}
