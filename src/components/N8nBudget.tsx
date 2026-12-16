'use client';

import { useState } from 'react';
import { n8nBudget } from '@/lib/hosting-budget';
import { BudgetField } from './BudgetField';
import { Bill, budgetLink, CostSummary, HostingFields, money, Scenario } from './HostingBudgetParts';

const examples = [
  { en: 'Solo operator', zh: '个人维护', runs: 2500, projects: 0, server: 24, hours: 1,
    stack: '4 GB · Postgres', plan: 'Community' },
  { en: 'Small team', zh: '小团队协作', runs: 10000, projects: 3, server: 24, hours: 1,
    stack: '4 GB · 3 shared projects', plan: 'Business' },
  { en: 'Worker queue', zh: '多工作进程队列', runs: 50000, projects: 0, server: 48, hours: 2,
    stack: '8 GB · Postgres + Redis', plan: 'Community' },
];
const assumptions = { backup: 5, hourly: 30, usdPerEuro: 1.08, sso: false };
function preset(index: number) {
  const { runs, projects, server, hours } = examples[index];
  return { ...assumptions, runs, projects, server, hours };
}

export function N8nBudget({ zh }: { zh: boolean }) {
  const [selected, setSelected] = useState(0);
  const [inputs, setInputs] = useState(() => preset(0));
  const update = (key: keyof typeof inputs, value: number | boolean) => setInputs(prev => ({ ...prev, [key]: value }));
  const result = n8nBudget(inputs);
  const plan = result.business ? 'Business' : 'Community';
  const context = inputs.sso
    ? zh ? '单点登录需自建 Business 或企业报价。' : 'SSO calls for self-hosted Business or an Enterprise quote.'
    : inputs.projects > 0
      ? zh ? '社区版不支持共享项目。自建需核算 Business 授权。' : 'Shared projects require a paid self-hosted license. Community lacks project sharing.'
      : zh ? '单一负责人可以用社区版。单主进程配多个队列工作进程仍可免费。' : 'One owner can use Community. A single main process with multiple queue workers carries no extra license fee.';
  const note = result.self === null
    ? zh ? '已超出 Business 基础额度，需单独核价。' : 'The Business base allowance is too small. Confirm a higher tier.'
    : result.cloud === null && !inputs.sso
      ? zh ? '当前用量超出这里列出的 Cloud 基础档。' : 'The published Cloud entry allowances shown here do not cover this usage.'
      : '';
  return (
    <section id="monthly-budget" aria-labelledby="n8n-budget-title" className="mb-12 scroll-mt-24">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="n8n-budget-title" className="text-[23px] font-semibold leading-tight tracking-tight">
          {zh ? 'n8n 自建月费试算' : 'n8n self-hosted pricing calculator'}
        </h2>
        <button type="button" className={budgetLink + ' py-1 text-xs'} onClick={() => setInputs(preset(selected))}>
          {zh ? '恢复当前示例' : 'Reset this example'}
        </button>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-[var(--sub)]">
        {zh ? '选一套示例账单，再填自己的用量。卡片列出示例主机与授权费，下方总额还包括备份和维护人工。小团队示例按 4 GB 轻负载计算，下文的生产部署建议用 8 GB。'
          : 'Pick an example, then enter your usage. Each starting bill shows the server and license. Totals include backups and upkeep. The 4 GB team example assumes light use. The production setup below uses 8 GB.'}
      </p>
      <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
        {examples.map((example, index) => (
          <Scenario key={example.en} active={selected === index} onClick={() => { setSelected(index); setInputs(preset(index)); }}>
            <span className="font-semibold">{zh ? example.zh : example.en}</span>
            <span className="text-xl font-semibold tabular-nums">
              {money(example.server)} + {example.projects ? '€667' : '$0'}
              <span className="ml-1 text-xs font-normal">{zh ? '/ 月' : '/ mo'}</span>
            </span>
            <span className="text-xs opacity-90">{example.plan} · {example.runs.toLocaleString('en-US')} {zh ? '次执行' : 'runs'}</span>
            <span className="text-xs opacity-90">{zh && example.projects ? '4 GB · 3 个共享项目' : example.stack}</span>
          </Scenario>
        ))}
      </div>
      <div className="mt-5 grid min-w-0 items-start gap-5 lg:grid-cols-[1.12fr_1fr]">
        <div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <BudgetField label={zh ? '每月执行数' : 'Runs / mo'} value={inputs.runs} max={100000000} onChange={n => update('runs', n)} />
            <BudgetField label={zh ? '共享项目数' : 'Shared projects'} value={inputs.projects} max={1000} onChange={n => update('projects', n)} />
            <BudgetField label={zh ? '1 欧元兑美元' : 'USD per €1'} value={inputs.usdPerEuro} min={0.01} step={0.01} max={100} onChange={n => update('usdPerEuro', n)} />
            <label className="flex min-h-10 cursor-pointer items-center gap-2 self-end rounded-md border border-[var(--control-border)] bg-white px-2 text-sm">
              <input type="checkbox" className="h-4 w-4 shrink-0 accent-zinc-900" checked={inputs.sso} onChange={e => update('sso', e.target.checked)} />
              {zh ? '单点登录' : 'SSO'}
            </label>
            <HostingFields zh={zh} values={inputs} update={update} />
          </div>
          <p className="mt-3 text-xs leading-relaxed text-[var(--sub)]">
            {zh ? '示例主机和工时用于做预算。1 欧元兑 1.08 美元为可改的示例汇率。未计入税费、第三方 API 及模型调用。'
              : 'Server prices and labor are examples. The editable $1.08 per euro is an assumption. Taxes, external APIs and model usage are excluded.'}
          </p>
        </div>
        <CostSummary note={<>{context} {note}</>}>
          <Bill name={zh ? `自建 · ${plan}` : `Self-hosted · ${plan}`} zh={zh} value={result.self}>
            {result.licenseEuro === null
              ? zh ? '基础档含每月 4 万次执行、6 个共享项目。' : 'Base includes 40,000 runs and 6 shared projects.'
              : zh ? `主机及备份 ${money(inputs.server + inputs.backup)}，人工 ${money(result.labor)}，授权 €${result.licenseEuro}。`
                : `${money(inputs.server + inputs.backup)} hosting and backup + ${money(result.labor)} labor + €${result.licenseEuro} license.`}
          </Bill>
          <Bill name={result.cloudEuro === null ? 'n8n Cloud' : result.cloudEuro === 20 ? 'Cloud Starter' : 'Cloud Pro'} zh={zh} value={result.cloud}>
            {result.cloudEuro === null
              ? inputs.sso ? (zh ? '云版单点登录需企业询价。' : 'Request an Enterprise quote for SSO.')
                : (zh ? 'Pro 基础档含 1 万次执行和 3 个共享项目。' : 'Base Pro includes 10,000 runs and 3 shared projects.')
              : zh ? `年付折算 €${result.cloudEuro}/月，含托管服务。` : `€${result.cloudEuro}/mo billed annually, including hosting.`}
          </Bill>
        </CostSummary>
      </div>
      <p className="mt-4 border-t border-[var(--line)] pt-3 text-xs leading-relaxed text-[var(--sub)]">
        {zh ? '按年付基础档折算。Starter 含 2,500 次执行和 1 个共享项目，Pro 含 1 万次和 3 个。自建 Business 适用于少于 100 名员工的公司，含 4 万次和 6 个项目。2026 年 12 月 16 日核价。'
          : 'Annual billing. Starter includes 2,500 runs and 1 shared project, Pro 10,000 and 3. Self-hosted Business is for companies with fewer than 100 employees and includes 40,000 runs and 6 shared projects. Prices checked Dec 16, 2026.'}
        {' '}<a href="https://n8n.io/pricing/" target="_blank" rel="noopener noreferrer" className={budgetLink}>{zh ? '官方定价' : 'n8n pricing'}</a>
        {' · '}<a href="https://docs.n8n.io/deploy/host-n8n/community-edition-features/" target="_blank" rel="noopener noreferrer" className={budgetLink}>{zh ? '版本区别' : 'Edition limits'}</a>
        {' · '}<a href="#runtime-bench" className={budgetLink}>{zh ? '内存实测' : 'Measured memory use'}</a>
      </p>
    </section>
  );
}
