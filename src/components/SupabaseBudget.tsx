'use client';

import { useState } from 'react';
import { supabaseBudget } from '@/lib/hosting-budget';
import { BudgetField } from './BudgetField';
import { Bill, budgetLink, CostSummary, HostingFields, money, Scenario } from './HostingBudgetParts';

const sizes = [
  { server: 24, spec: '2 CPU · 4 GB RAM · 40 GB SSD', en: 'Minimum', zh: '最低配置' },
  { server: 48, spec: '4+ CPU · 8+ GB RAM · 80+ GB SSD', en: 'Recommended', zh: '推荐配置' },
];
const defaults = { projects: 1, server: sizes[0].server, backup: 5, hours: 1, hourly: 30, egress: 100 };

export function SupabaseBudget({ zh }: { zh: boolean }) {
  const [inputs, setInputs] = useState(defaults);
  const update = (key: keyof typeof defaults, value: number) => setInputs(prev => ({ ...prev, [key]: value }));
  const result = supabaseBudget(inputs);
  const mins = result.breakEvenMinutes;
  const time = mins === 0 ? '<1' : mins;
  const margin = Math.round((result.self - result.pro) * 100) / 100;
  const comparison = margin === 0
    ? zh ? '两种方案的月费相同。' : 'Both monthly estimates match.'
    : zh ? `${margin > 0 ? 'Pro' : '自建'}每月少花 ${money(Math.abs(margin))}。`
      : `${margin > 0 ? 'Pro' : 'Self-hosting'} costs ${money(Math.abs(margin))} less per month.`;
  const threshold = mins !== null
    ? zh ? `按当前时薪，每月维护约 ${time} 分钟时打平。` : `At this rate, about ${time} minutes of upkeep per month uses the savings.`
    : result.headroom <= 0
      ? zh ? '服务器和备份费已达到或超过 Pro 估算。' : 'Hosting and backups alone reach or exceed the Pro estimate.'
      : zh ? '填入时薪可计算维护工时上限。' : 'Enter an hourly rate to find the break-even time.';

  return (
    <section id="calculator" aria-labelledby="supabase-budget-title" className="mt-9 scroll-mt-24 rounded-xl border border-[var(--card-border)] bg-white p-4 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="supabase-budget-title" className="text-xl font-semibold tracking-tight">
          {zh ? '自建 Supabase 和 Pro 每月各花多少？' : 'What does it cost to self-host Supabase?'}
        </h2>
        <button type="button" className={budgetLink + ' py-1 text-xs'} onClick={() => setInputs(defaults)}>{zh ? '恢复示例' : 'Reset example'}</button>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-[var(--sub)]">
        {zh ? '以下是官方完整 Docker 栈的配置要求。选择一档填入示例主机价，再按实际账单修改。'
          : 'Choose a server budget for the full Docker stack. The hardware figures are official requirements. Replace the example prices with your own.'}
      </p>
      <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
        {sizes.map(size => (
          <Scenario key={size.server} active={inputs.server === size.server} onClick={() => update('server', size.server)}>
            <span className="flex w-full flex-wrap items-baseline justify-between gap-1 font-semibold">
              {zh ? size.zh : size.en}
              <span className="font-mono text-[13px]">{money(size.server)}{zh ? '/月' : '/mo'}</span>
            </span>
            <span className="text-xs leading-relaxed opacity-90">{size.spec}</span>
          </Scenario>
        ))}
      </div>
      <p className="mt-2 text-xs leading-relaxed text-[var(--sub)]">
        <a href="https://supabase.com/docs/guides/self-hosting/docker" target="_blank" rel="noopener noreferrer" className={budgetLink}>{zh ? '官方配置' : 'Supabase requirements'}</a>
        {' · '}<a href="https://www.digitalocean.com/pricing/droplets" target="_blank" rel="noopener noreferrer" className={budgetLink}>{zh ? 'DigitalOcean 主机价' : 'DigitalOcean Basic prices'}</a>
        {zh ? '（分别配 80 和 160 GiB 磁盘）。磁盘要求和套餐实际容量有区别。' : ' (80 and 160 GiB disks respectively). Prices checked Dec 16, 2026.'}
      </p>
      <div className="my-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <BudgetField label={zh ? '项目数' : 'Projects'} value={inputs.projects} min={1} max={100} onChange={n => update('projects', n)} />
        <HostingFields perProject zh={zh} values={inputs} update={update} />
        <BudgetField label={zh ? '未缓存出站总量 GB' : 'Uncached egress GB'} max={1000000} value={inputs.egress} onChange={n => update('egress', n)} />
      </div>
      <CostSummary note={<>{comparison} {threshold}</>}>
        <Bill name={zh ? '自建总预算' : 'Self-hosted'} value={result.self} zh={zh}>
          {zh ? `主机和备份 ${money(result.infrastructure)}，维护人工 ${money(result.labor)}。` : `${money(result.infrastructure)} hosting and backups + ${money(result.labor)} upkeep.`}
        </Bill>
        <Bill name="Supabase Pro · Micro" value={result.pro} zh={zh}>
          {zh ? `基础费 $25，额外实例 ${money(result.extraCompute)}，超额流量 ${money(result.transfer)}。` : `$25 base + ${money(result.extraCompute)} extra compute + ${money(result.transfer)} excess egress.`}
        </Bill>
      </CostSummary>
      <p className="mt-3 text-[12.5px] leading-relaxed text-[var(--sub)]">
        {zh ? '按每个项目独占一台主机、流量包够用计算。Pro 按同一组织、整月 Micro 实例估算，$10 计算抵扣只用一次。合计未缓存出站超过 250 GB 的部分按 $0.09/GB 估算。其他用量在额度内，未含税费和付费附加项。'
          : 'Each self-hosted project gets a separate server with enough included transfer. Pro assumes full-month Micro projects in one organization, one $10 compute credit and $0.09/GB over 250 GB of total uncached egress. Other usage stays within allowances. Taxes and add-ons excluded.'}
        {' '}<a href="https://supabase.com/pricing" target="_blank" rel="noopener noreferrer" className={budgetLink}>{zh ? 'Pro 定价' : 'Pro pricing'}</a>
      </p>
      <div className="mt-4 border-t border-[var(--line)] pt-4 text-[13px] leading-relaxed">
        <h3 className="font-semibold">{zh ? '别漏算恢复演练' : 'Budget for a restore test'}</h3>
        <p className="mt-1 text-[var(--sub)]">
          {zh ? 'Pro 保留 7 天数据库日备份。数据库备份只保存 Storage 文件的元数据。自建时要另存数据库和文件，在隔离环境恢复一份，检查记录和附件能否一起打开，并把演练工时计入上方。'
            : 'Pro keeps seven days of daily database backups. They contain Storage metadata only. Back up files separately. On your own host, restore a database copy and its files in isolation, open a record and its attachment, and include the time above.'}
          {' '}<a className={budgetLink} href="https://supabase.com/docs/guides/platform/backups" target="_blank" rel="noopener noreferrer">{zh ? '备份范围' : 'Backup coverage'}</a>
        </p>
      </div>
    </section>
  );
}
