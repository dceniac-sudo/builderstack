import { retoolBuilders, type RetoolOptions } from '@/lib/vs-calculator';
import { BudgetField } from './BudgetField';

const source = 'font-medium underline decoration-zinc-300 underline-offset-4 hover:decoration-current';
const options = [
  { value: 'cloud', en: 'Retool Cloud', zh: 'Retool 云版' },
  { value: 'new', en: 'New self-hosted deployment', zh: '新增自建部署' },
  { value: 'existing', en: 'Existing self-hosted contract', zh: '已有自建合同' },
] as const;

export function RetoolEligibility({ zh, select }: {
  zh: boolean;
  select: (deployment: RetoolOptions['deployment']) => void;
}) {
  const paths = [
    {
      deployment: 'new',
      title: zh ? '首次自建' : 'New to Retool',
      body: zh ? '新客户需向企业销售询价。Team 和 Business 的公开席位价适用于云版。'
        : 'Ask sales for an Enterprise quote. The public Team and Business rates cover cloud seats.',
      action: zh ? '对比两种自建方式' : 'Compare self-hosting',
    },
    {
      deployment: 'existing',
      title: zh ? '已有自建合同' : 'Already self-hosting',
      body: zh ? 'Retool 说明原有部署可继续使用。先核对续费条款和新增实例的授权。'
        : 'Retool said existing deployments could continue. Check your renewal and rights to add instances.',
      action: zh ? '查看合同提示' : 'Check contract scope',
    },
    {
      deployment: 'cloud',
      title: zh ? '也能接受云版' : 'Cloud is an option',
      body: zh ? '自建 Appsmith CE 免席位费。用实际员工人数对比 Retool 云版和自建主机费。'
        : 'Compare Retool Cloud seats with the cost of running Appsmith CE on your own server.',
      action: zh ? '按人数算价' : 'Calculate seat costs',
    },
  ] as const;

  return (
    <section aria-labelledby="retool-access" className="rounded-xl border border-[var(--card-border)] bg-white px-5 py-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="retool-access" className="text-lg font-semibold tracking-tight">{zh ? '现在还能自建 Retool 吗？' : 'Can you still self-host Retool?'}</h2>
        <div className="flex gap-3 text-xs text-[var(--sub)]">
          <a className={source} href="https://community.retool.com/t/self-hosted-docs-now-state-enterprise-only/64586/6" target="_blank" rel="noopener noreferrer">{zh ? 'Retool 官方说明' : 'Retool announcement'}</a>
          <a className={source} href="https://docs.retool.com/self-hosted" target="_blank" rel="noopener noreferrer">{zh ? '部署方式' : 'Deployment options'}</a>
        </div>
      </div>
      <div className="mt-4 grid gap-4 border-t border-[var(--line)] pt-4 sm:grid-cols-3">
        {paths.map(({ deployment, title, body, action }) => (
          <div key={deployment} className="flex flex-col items-start gap-1.5 text-sm sm:pr-2">
            <h3 className="font-semibold">{title}</h3>
            <p className="flex-1 text-[13.5px] leading-relaxed text-[var(--sub)]">{body}</p>
            <a href="#tco-section" className="py-1 text-[13px] font-semibold text-emerald-800 hover:underline" onClick={() => select(deployment)}>
              {action} <span aria-hidden="true">↓</span>
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}

export function RetoolControls({ zh, staff, choice, change }: {
  zh: boolean;
  staff: number;
  choice: RetoolOptions;
  change: (staff: number, choice: RetoolOptions) => void;
}) {
  const builders = retoolBuilders(staff, choice.builders);
  const viewers = staff - builders;
  return (
    <div className="space-y-3">
      <label htmlFor="retool-deployment" className="block text-[13px] font-medium">
        {zh ? 'Retool 部署方式' : 'Retool deployment'}
      </label>
      <select id="retool-deployment" className="h-10 w-full rounded-md border border-[var(--control-border)] bg-white px-2 text-sm"
        value={choice.deployment ?? 'cloud'}
        onChange={e => change(staff, { ...choice, deployment: e.target.value as RetoolOptions['deployment'] })}>
        {options.map(opt => <option key={opt.value} value={opt.value}>{zh ? opt.zh : opt.en}</option>)}
      </select>
      <div className="grid grid-cols-3 gap-2">
        <BudgetField label={zh ? '搭建者' : 'Builders'} value={builders} min={viewers ? 0 : 1} max={100 - viewers}
          onChange={n => change(n + viewers, { ...choice, builders: n })} />
        <BudgetField label={zh ? '内部用户' : 'Internal users'} value={viewers} min={builders ? 0 : 1} max={100 - builders}
          onChange={n => change(n + builders, { ...choice, builders })} />
        <BudgetField label={zh ? '外部用户' : 'External users'} value={choice.external ?? 0} max={1000000}
          onChange={n => change(staff, { ...choice, external: n })} />
      </div>
      <p className="text-xs leading-relaxed text-[var(--sub)]">
        {zh ? '搭建者与内部用户合计最多 100 人。外部用户只计入 Retool，云版至少需要 Business。' : 'Up to 100 staff including builders. External users count only toward Retool and require Business or higher on Cloud.'}{' '}
        <a className={source} href="https://docs.retool.com/support/billing-usage/" target="_blank" rel="noopener noreferrer">{zh ? '计费规则' : 'Billing rules'}</a>
      </p>
    </div>
  );
}
