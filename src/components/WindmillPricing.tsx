'use client';

import { useState } from 'react';
import Link from './SiteLink';
import { ArrowRight } from 'lucide-react';
import {
  WINDMILL_PRESETS,
  windmillQuote,
  type WindmillAuthMode,
  type WindmillEeTrigger,
  type WindmillInputs,
} from '@/lib/windmill-pricing';
import { localePath } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { BudgetField } from './BudgetField';
import { Bill, CostSummary, Scenario, budgetLink, money } from './HostingBudgetParts';

function formatEeTriggers(triggers: WindmillEeTrigger[], zh: boolean): string {
  const labels: Record<WindmillEeTrigger, { en: string; zh: string }> = {
    users_over_50: { en: '>50 total users', zh: '总用户超过 50 人' },
    workspaces_over_3: { en: '>3 workspaces', zh: '工作区超过 3 个' },
    oauth_over_10: { en: '>10 OAuth SSO users', zh: '内置 OAuth SSO 超过 10 人' },
    saml_scim: { en: 'SAML / SCIM or custom OAuth', zh: '需要 SAML / SCIM 或自定义 OAuth' },
    ee_features: { en: 'audit logs, >30d retention, S3 cache or multiplayer IDE', zh: '审计日志、>30 天日志、S3 缓存或多人协同' },
  };
  return triggers.map((t) => (zh ? labels[t].zh : labels[t].en)).join(zh ? '、' : ', ');
}

const AUTH_OPTIONS: readonly { value: WindmillAuthMode; en: string; zh: string }[] = [
  { value: 'password', en: 'Password login only', zh: '仅账号密码登录' },
  { value: 'oauth', en: 'Built-in OAuth SSO (<=10 users on CE)', zh: '内置 OAuth SSO（CE 限 10 人）' },
  { value: 'saml', en: 'SAML 2.0, SCIM or custom OAuth', zh: 'SAML 2.0 / SCIM / 自定义 OAuth' },
];

export function WindmillPricing({ zh }: { zh: boolean }) {
  const [inputs, setInputs] = useState<WindmillInputs>(WINDMILL_PRESETS[0].inputs);
  const quote = windmillQuote(inputs);
  const patch = (next: Partial<WindmillInputs>) => setInputs((prev) => ({ ...prev, ...next }));

  const activePreset = WINDMILL_PRESETS.find(
    (p) =>
      p.inputs.builders === quote.builders &&
      p.inputs.totalUsers === quote.effectiveUsers &&
      p.inputs.workspaces === quote.workspaces &&
      p.inputs.workers === quote.effectiveWorkers &&
      p.inputs.authMode === inputs.authMode &&
      p.inputs.eeExtras === inputs.eeExtras &&
      p.inputs.pureAgpl === inputs.pureAgpl
  )?.id;

  const summaryNote = (() => {
    if (quote.tier === 'CE') {
      if (quote.sourceBuildRequired) {
        return zh
          ? `用量在 CE 免费上限内（<=3 工作区、<=50 用户、<=10 人 OAuth SSO），但官方 ghcr.io CE 镜像内含非公开专有代码；如需纯 AGPLv3，必须自行从源码编译且不开启 enterprise 标志。建议预留至少 ${quote.recommendedRamGb} GB 内存（Postgres + ${quote.effectiveWorkers} 个 2 GB Worker）。`
          : `Fits CE limits ($0 license: <=3 workspaces, <=50 users, <=10 OAuth SSO), but official ghcr.io CE images bundle proprietary code. For pure AGPLv3, compile from source without the enterprise flag. Size your host at >=${quote.recommendedRamGb} GB RAM for Postgres + ${quote.effectiveWorkers}x 2 GB ${quote.effectiveWorkers === 1 ? 'worker' : 'workers'}.`;
      }
      return zh
        ? `落在 CE 免费自建边界内（上限：3 个工作区、50 总用户、4 组、10 人内置 OAuth SSO、10 GiB 存储、100 封/天邮件触发、<=30 天日志）。仅需 PostgreSQL 无需 Redis，建议主机 >=${quote.recommendedRamGb} GB 内存。`
        : `Fits free CE limits (caps: 3 workspaces, 50 users, 4 groups, 10 built-in OAuth SSO users, 10 GiB storage, 100 email triggers/day, <=30-day logs). Postgres-only stack (no Redis); plan >=${quote.recommendedRamGb} GB RAM.`;
    }
    const reasons = formatEeTriggers(quote.eeTriggers, zh);
    const parts: string[] = [
      zh
        ? `${quote.builders} 名开发 × $20（${money(quote.builderFee)}）`
        : `${quote.builders} ${quote.builders === 1 ? 'builder' : 'builders'} x $20 (${money(quote.builderFee)})`,
    ];
    if (quote.operators > 0) {
      parts.push(
        zh
          ? `${quote.operators} 名操作员 × $10（${money(quote.operatorFee)}）`
          : `${quote.operators} ${quote.operators === 1 ? 'operator' : 'operators'} x $10 (${money(quote.operatorFee)})`
      );
    }
    const floorTag =
      quote.effectiveWorkers < 2
        ? zh
          ? '，EE 最低按 2 个计费'
          : ', EE 2-worker minimum'
        : '';
    parts.push(
      zh
        ? `${quote.billedWorkers} 个 Worker × $50（${money(quote.workerFee)}${floorTag}）`
        : `${quote.billedWorkers} workers x $50 (${money(quote.workerFee)}${floorTag})`
    );
    const agplNote = quote.pureAgplConflict
      ? zh
        ? ' 注意：EE 属于商业专有授权，无法在纯 AGPL 自编译版本中启用。'
        : ' Note: EE features require proprietary commercial code and cannot run on a pure-AGPL source build.'
      : '';
    const proNote = quote.proPlanNoteEligible
      ? zh
        ? ' 若总员工 <10 人且年收 <$250k，可进一步核对官方 Self-Hosted Pro 档。'
        : ' If your company has <10 staff and <$250k revenue, check Windmill Self-Hosted Pro.'
      : '';
    return zh
      ? `超出 CE 上限（${reasons}），需自建 Enterprise：${parts.join(' + ')} = ${money(quote.licenseMonthly)}/月，另加 >=${quote.recommendedRamGb} GB 内存主机。${agplNote}${proNote}`
      : `Exceeds CE limits (${reasons}). Self-Hosted Enterprise bills ${parts.join(' + ')} = ${money(quote.licenseMonthly)}/mo, plus a >=${quote.recommendedRamGb} GB RAM Postgres host.${agplNote}${proNote}`;
  })();

  return (
    <section id="calculator" aria-labelledby="windmill-price-heading" className="mt-9 scroll-mt-24">
      <h2 id="windmill-price-heading" className="text-[22px] font-semibold leading-tight tracking-tight">
        {zh ? 'Windmill CE 免费上限与 EE 自建月费试算' : 'Windmill CE limits & Self-Hosted EE bill calculator'}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--sub)]">
        {zh
          ? '按开发人数、总用户、工作区与 2 GB Worker 数量，核对何时留在免费社区版、何时触发 $120/月起的企业版，以及官方镜像的专有代码边界。'
          : 'Enter builders, users, workspaces and 2 GB worker units to check CE caps, official CE image license rules, and Self-Hosted EE monthly fees.'}
      </p>

      <fieldset className="mt-4">
        <legend className="sr-only">{zh ? '选择典型场景' : 'Choose a preset scenario'}</legend>
        <div className="grid gap-2.5 sm:grid-cols-3">
          {WINDMILL_PRESETS.map((p) => (
            <Scenario key={p.id} active={activePreset === p.id} onClick={() => setInputs(p.inputs)}>
              <span className="font-semibold">{zh ? p.labelZh : p.labelEn}</span>
              <span className="text-xs leading-relaxed text-[var(--sub)]">
                {zh ? p.hintZh : p.hintEn}
              </span>
            </Scenario>
          ))}
        </div>
      </fieldset>

      <div className="mt-4 space-y-4 rounded-xl border border-[var(--card-border)] bg-white p-4 shadow-sm sm:p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <BudgetField
            label={zh ? '开发/编辑人数（$20/人）' : 'Builders ($20 on EE)'}
            value={quote.builders}
            min={1}
            max={100}
            onChange={(builders) => patch({ builders })}
          />
          <BudgetField
            label={zh ? '总用户数（操作员 $10/人）' : 'Total users (ops $10)'}
            value={quote.effectiveUsers}
            min={quote.builders}
            max={300}
            onChange={(totalUsers) => patch({ totalUsers })}
          />
          <BudgetField
            label={zh ? '工作区数量（CE 限 3）' : 'Workspaces (CE max 3)'}
            value={quote.workspaces}
            min={1}
            max={20}
            onChange={(workspaces) => patch({ workspaces })}
          />
          <BudgetField
            label={zh ? '2 GB Worker 数（EE 起步 2）' : '2 GB workers (EE min 2)'}
            value={quote.effectiveWorkers}
            min={1}
            max={20}
            onChange={(workers) => patch({ workers })}
          />
        </div>

        <div className="border-t border-[var(--line)] pt-3.5">
          <fieldset>
            <legend className="text-[12.5px] font-medium text-[var(--sub)]">
              {zh ? '登录认证方式' : 'Authentication mode'}
            </legend>
            <div className="mt-2 grid gap-2 sm:flex sm:flex-wrap">
              {AUTH_OPTIONS.map((opt) => {
                const on = inputs.authMode === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={on}
                    onClick={() => patch({ authMode: opt.value })}
                    className={cn(
                      'min-h-11 rounded-lg border px-3.5 py-2 text-left text-[13px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)] sm:text-center',
                      on
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-semibold text-[var(--ink)]'
                        : 'border-[var(--control-border)] bg-white text-[var(--ink)] hover:border-zinc-600'
                    )}
                  >
                    {zh ? opt.zh : opt.en}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>

        <div className="border-t border-[var(--line)] pt-3.5">
          <fieldset>
            <legend className="sr-only">{zh ? '企业功能与开源镜像选项' : 'Enterprise features and binary purity'}</legend>
            <div className="grid gap-1.5 text-sm sm:grid-cols-2">
              <label className="flex min-h-11 cursor-pointer items-center gap-2.5 py-1">
                <input
                  type="checkbox"
                  checked={inputs.eeExtras}
                  onChange={(e) => patch({ eeExtras: e.target.checked })}
                  className="h-4 w-4 shrink-0 accent-[var(--ink)]"
                />
                <span>{zh ? '需要审计日志、>30 天日志、S3 缓存或多人协同' : 'Need audit logs, >30d logs, S3 cache or multiplayer IDE'}</span>
              </label>
              <label className="flex min-h-11 cursor-pointer items-center gap-2.5 py-1">
                <input
                  type="checkbox"
                  checked={inputs.pureAgpl}
                  onChange={(e) => patch({ pureAgpl: e.target.checked })}
                  className="h-4 w-4 shrink-0 accent-[var(--ink)]"
                />
                <span>{zh ? '要求纯 AGPLv3 二进制（不含专有代码）' : 'Require pure AGPLv3 binary (no proprietary image code)'}</span>
              </label>
            </div>
          </fieldset>
        </div>

        <CostSummary note={summaryNote}>
          <Bill
            name={zh ? `自建软件许可（${quote.tier}）` : `Self-hosted license (${quote.tier})`}
            value={quote.licenseMonthly}
            zh={zh}
          >
            {quote.tier === 'CE'
              ? quote.sourceBuildRequired
                ? zh
                  ? '免费但须从源码去 enterprise 标志自编译。'
                  : '$0 license, but build from source without enterprise flag.'
                : zh
                  ? 'CE 免费授权（官方预编译镜像含专有条款，禁转售修改）。'
                  : '$0 CE license (official CE Docker images bundle proprietary terms).'
              : zh
                ? `年费约 ${money(quote.licenseYearly)}（$20/开发 + $10/操作员 + $50/Worker，不含服务器）。`
                : `${money(quote.licenseYearly)}/yr ($20/builder + $10/operator + $50/worker, excluding VPS).`}
          </Bill>
          <div className="min-w-0">
            <p className="text-[13px] font-medium">
              {zh ? '建议自建服务器内存（仅需 Postgres）' : 'Suggested VPS RAM (Postgres-only)'}
            </p>
            <p className="mt-1 break-words font-semibold tracking-tight tabular-nums">
              <span className="text-[clamp(21px,3vw,28px)] leading-tight">{quote.recommendedRamGb} GB</span>
              <span className="ml-1 text-xs font-medium tracking-normal text-[var(--sub)]">
                {zh
                  ? `RAM 起（${quote.effectiveWorkers} 个 2 GB Worker）`
                  : `RAM+ (${quote.effectiveWorkers}x 2 GB ${quote.effectiveWorkers === 1 ? 'worker' : 'workers'})`}
              </span>
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--sub)]">
              {zh
                ? '官方 docker-compose 设 Postgres shm_size: 1g、单 Worker 2 GB，无需额外维护 Redis。'
                : 'Official docker-compose sets 1 GB Postgres shm_size and 2 GB per worker, with no Redis required.'}
            </p>
          </div>
        </CostSummary>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[13px]">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <Link
            className={cn(budgetLink, 'inline-flex min-h-10 items-center gap-1')}
            href={localePath(zh ? 'zh' : 'en', '/oss/vs/windmill-vs-n8n/')}
          >
            {zh ? '对比 n8n €667 团队墙' : 'Compare with n8n €667/mo cliff'}{' '}
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
          <Link
            className={cn(budgetLink, 'inline-flex min-h-10 items-center gap-1')}
            href={localePath(zh ? 'zh' : 'en', '/oss/vs/appsmith-vs-retool/')}
          >
            {zh ? '对比内部后台：Appsmith vs Retool' : 'Compare internal UIs: Appsmith vs Retool'}{' '}
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
        <span className="inline-flex flex-wrap items-center gap-x-2 text-[var(--sub)]">
          <a href="https://www.windmill.dev/pricing" target="_blank" rel="noopener noreferrer" className={cn(budgetLink, 'inline-flex min-h-10 items-center')}>
            {zh ? '官方价格' : 'Windmill pricing'}
          </a>
          <span aria-hidden="true">·</span>
          <a href="https://www.windmill.dev/docs/misc/plans_details/" target="_blank" rel="noopener noreferrer" className={cn(budgetLink, 'inline-flex min-h-10 items-center')}>
            {zh ? '套餐细则' : 'Plan details'}
          </a>
          <span>{zh ? '· 2026-11-19 核对' : '· Checked Nov 19, 2026'}</span>
        </span>
      </div>
    </section>
  );
}
