'use client';

import { useState } from 'react';
import Link from './SiteLink';
import { ArrowRight } from 'lucide-react';
import {
  DIRECTUS_PRESETS,
  directusQuote,
  type DirectusCliffTrigger,
  type DirectusEnterpriseReason,
  type DirectusInputs,
} from '@/lib/directus-pricing';
import { localePath } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { BudgetField } from './BudgetField';
import { Bill, CostSummary, Scenario, budgetLink, money } from './HostingBudgetParts';

function formatTriggers(triggers: DirectusCliffTrigger[], zh: boolean): string {
  const labels: Record<DirectusCliffTrigger, { en: string; zh: string }> = {
    seats_over_3: { en: '>3 Studio seats', zh: '超过 3 个 Studio 席位' },
    collections_over_25: { en: '>25 collections', zh: '超过 25 张表' },
    sso_required: { en: 'SAML / OIDC SSO', zh: '需要 SAML / OIDC SSO' },
  };
  return triggers.map((t) => (zh ? labels[t].zh : labels[t].en)).join(zh ? '、' : ', ');
}

function formatEnterpriseReasons(reasons: DirectusEnterpriseReason[], sso: boolean, zh: boolean): string {
  const labels: Record<DirectusEnterpriseReason, { en: string; zh: string }> = {
    telemetry: { en: 'telemetry opt-out or offline mode', zh: '关闭遥测或离线部署' },
    seats_over_20: {
      en: sso ? '>20 Studio SSO seats' : '>20 Studio seats',
      zh: sso ? '超过 20 个 SSO 席位' : '超过 20 个 Studio 席位',
    },
    collections_over_100: {
      en: '>100 collections (Team add-ons cap at 100; Enterprise starts at 200+)',
      zh: '超过 100 张表（Team 扩容包上限 100，企业版 200+ 表起）',
    },
    grant_staff_cap: {
      en: '>=50 Studio seats (exceeds the <50 staff Open Innovation Grant limit)',
      zh: 'Studio 席位满 50（超出 Grant <50 名员工条件）',
    },
  };
  return reasons.map((r) => (zh ? labels[r].zh : labels[r].en)).join(zh ? '、' : ', ');
}

export function DirectusPricing({ zh }: { zh: boolean }) {
  const [inputs, setInputs] = useState<DirectusInputs>(DIRECTUS_PRESETS[2].inputs);
  const quote = directusQuote(inputs);
  const patch = (next: Partial<DirectusInputs>) => setInputs((prev) => ({ ...prev, ...next }));

  const activePreset = DIRECTUS_PRESETS.find(
    (p) =>
      p.inputs.seats === quote.seats &&
      p.inputs.collections === quote.collections &&
      p.inputs.sso === inputs.sso &&
      p.inputs.grantEligible === inputs.grantEligible &&
      p.inputs.telemetryOk === inputs.telemetryOk &&
      p.inputs.annual === inputs.annual
  )?.id;

  const summaryNote = (() => {
    if (quote.tier === 'Enterprise') {
      const why = formatEnterpriseReasons(quote.enterpriseReasons, quote.sso, zh);
      return zh
        ? `触发 Enterprise 定制报价条件：${why}。若不想受 MSCL 席位与表数量上限约束，可评估 Apache-2.0 的 Appsmith 或 Supabase。`
        : `Requires a custom Enterprise quote because of: ${why}. If you want no MSCL seat or table cliffs, compare Apache-2.0 Appsmith or Supabase below.`;
    }
    if (quote.tier === 'Core') {
      return zh
        ? '落在 Core 免费自建边界内（<=3 席、<=25 张表、无 SSO，含 5 条 Flows 与 30 天日志）。自建仅付 2x 1 vCPU / 2 GB RAM 主机、SQL 库与 Redis。'
        : 'Fits inside Self-Hosted Core ($0 license: <=3 seats, <=25 collections, 5 Flows, 30-day logs, no SSO). Budget for a 2x 1 vCPU / 2 GB RAM host, SQL DB and Redis.';
    }
    if (quote.tier === 'Grant') {
      const triggers = formatTriggers(quote.cliffTriggers, zh);
      return zh
        ? `虽已超过 Core 上限（${triggers}），但年营收 <$5M 且员工 <50 人可申请 Open Innovation Grant 免费自建（不限表数，需 Directus 12.0.0+ 且强制开启不可关闭的遥测统计）。`
        : `Exceeds Core (${triggers}), but organizations under $5M revenue and <50 staff qualify for the $0 Open Innovation Grant on Directus 12.0.0+ (no 25-table or 20-seat cap) with mandatory non-disableable telemetry.`;
    }
    const triggers = formatTriggers(quote.cliffTriggers, zh);
    const addons: string[] = [];
    if (quote.extraSeats > 0) {
      addons.push(
        zh
          ? `${quote.extraSeats} 个超额席位 +${money(quote.seatAddon)}/月`
          : `${quote.extraSeats} extra ${quote.extraSeats === 1 ? 'seat' : 'seats'} +${money(quote.seatAddon)}/mo`
      );
    }
    if (quote.extraPacks > 0) {
      addons.push(
        zh
          ? `${quote.extraPacks} 组 25 表扩容 +${money(quote.collectionAddon)}/月`
          : `${quote.extraPacks}x 25-table ${quote.extraPacks === 1 ? 'pack' : 'packs'} +${money(quote.collectionAddon)}/mo`
      );
    }
    const addonSuffix = addons.length > 0 ? (zh ? `（含 ${addons.join('、')}）` : ` (includes ${addons.join(', ')})`) : '';
    if (inputs.annual) {
      return zh
        ? `触发 Team 付费断崖（${triggers}）：自建按年付折合 ${money(quote.selfHostedMonthly ?? 0)}/月（${money(quote.yearlySelf ?? 0)}/年）${addonSuffix}，含 10 个 SAML/OIDC 席位、50 张表与 20 条 Flows，另加服务器与 SQL/Redis 成本。`
        : `Core cliff triggered (${triggers}): Self-Hosted Team runs ${money(quote.selfHostedMonthly ?? 0)}/mo billed annually (${money(quote.yearlySelf ?? 0)}/yr)${addonSuffix}, including 10 SAML/OIDC seats, 50 collections and 20 Flows, plus your server and SQL/Redis host.`;
    }
    return zh
      ? `触发 Team 付费断崖（${triggers}）：自建按月付为 ${money(quote.selfHostedMonthly ?? 0)}/月（12 个月合 ${money(quote.yearlySelf ?? 0)}，改年付可省 ${money(quote.annualSavings)}/年）${addonSuffix}，另加服务器与 SQL/Redis 成本。`
      : `Core cliff triggered (${triggers}): Self-Hosted Team runs ${money(quote.selfHostedMonthly ?? 0)}/mo billed monthly (${money(quote.yearlySelf ?? 0)}/yr; annual billing saves ${money(quote.annualSavings)}/yr)${addonSuffix}, plus your server and SQL/Redis host.`;
  })();

  return (
    <section id="calculator" aria-labelledby="directus-price-heading" className="mt-9 scroll-mt-24">
      <h2 id="directus-price-heading" className="text-[22px] font-semibold leading-tight tracking-tight">
        {zh ? 'Directus 12 免费资格与月费断崖试算' : 'Directus 12 license & $499/mo cliff checker'}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--sub)]">
        {zh
          ? '按 MSCL-1.0-GPL 条款输入席位、数据表数量与公司规模，核对可免费自建还是触发 Team 年付断崖。'
          : 'Check whether your team fits $0 Core, qualifies for the <$5M Open Innovation Grant, or triggers the $499/mo annual Team tier.'}
      </p>

      <fieldset className="mt-4">
        <legend className="sr-only">{zh ? '选择典型场景' : 'Choose a preset scenario'}</legend>
        <div className="grid gap-2.5 sm:grid-cols-3">
          {DIRECTUS_PRESETS.map((p) => (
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
        <div className="grid gap-4 sm:grid-cols-2">
          <BudgetField
            label={zh ? 'Studio 登录席位数' : 'Studio user seats'}
            value={quote.seats}
            min={1}
            max={200}
            onChange={(seats) => patch({ seats })}
          />
          <BudgetField
            label={zh ? '数据表（Collections）数量' : 'SQL tables (Collections)'}
            value={quote.collections}
            min={1}
            max={300}
            onChange={(collections) => patch({ collections })}
          />
        </div>

        <div className="border-t border-[var(--line)] pt-3.5">
          <fieldset>
            <legend className="sr-only">{zh ? '许可与计费条件' : 'License and billing options'}</legend>
            <div className="grid gap-1.5 text-sm sm:grid-cols-2">
              <label className="flex min-h-11 cursor-pointer items-center gap-2.5 py-1">
                <input
                  type="checkbox"
                  checked={inputs.sso}
                  onChange={(e) => patch({ sso: e.target.checked })}
                  className="h-4 w-4 shrink-0 accent-[var(--ink)]"
                />
                <span>{zh ? '需要 SAML / OIDC 单点登录' : 'Need SAML / OIDC SSO'}</span>
              </label>
              <label className="flex min-h-11 cursor-pointer items-center gap-2.5 py-1">
                <input
                  type="checkbox"
                  checked={inputs.grantEligible}
                  onChange={(e) => patch({ grantEligible: e.target.checked })}
                  className="h-4 w-4 shrink-0 accent-[var(--ink)]"
                />
                <span>{zh ? '年营收 <$5M 且总员工 <50 人（可申免 Grant）' : 'Under $5M revenue & <50 staff (Grant eligible)'}</span>
              </label>
              <label className="flex min-h-11 cursor-pointer items-center gap-2.5 py-1">
                <input
                  type="checkbox"
                  checked={inputs.telemetryOk}
                  onChange={(e) => patch({ telemetryOk: e.target.checked })}
                  className="h-4 w-4 shrink-0 accent-[var(--ink)]"
                />
                <span>{zh ? '允许开启强制遥测统计（关闭遥测需企业版）' : 'Mandatory Directus 12+ telemetry acceptable'}</span>
              </label>
              <label className="flex min-h-11 cursor-pointer items-center gap-2.5 py-1">
                <input
                  type="checkbox"
                  checked={inputs.annual}
                  onChange={(e) => patch({ annual: e.target.checked })}
                  className="h-4 w-4 shrink-0 accent-[var(--ink)]"
                />
                <span>{zh ? '按年付费（Team 自建 $499/月 vs 月付 $599）' : 'Pay yearly (Team $499/mo vs $599 monthly)'}</span>
              </label>
            </div>
          </fieldset>
        </div>

        <CostSummary note={summaryNote}>
          <Bill
            name={zh ? `自建软件许可（${quote.tier}）` : `Self-hosted license (${quote.tier})`}
            value={quote.selfHostedMonthly}
            zh={zh}
            nullLabel={zh ? '定制报价' : 'Custom quote'}
          >
            {quote.tier === 'Enterprise'
              ? zh
                ? '需联系官方签 Enterprise 报价。'
                : 'Requires custom Enterprise contract.'
              : quote.tier === 'Core'
                ? zh
                  ? 'MSCL-1.0-GPL Core 免费（+ 自备主机、SQL 与 Redis）。'
                  : 'MSCL-1.0-GPL Core ($0 license + your server, SQL & Redis).'
                : quote.tier === 'Grant'
                  ? zh
                    ? 'Open Innovation Grant 免费许可（强制遥测 + 自备服务器）。'
                    : 'Open Innovation Grant ($0 license, mandatory telemetry + your server).'
                  : zh
                    ? `${inputs.annual ? '年付折算' : '按月付费'}，另加服务器与数据库运维成本。`
                    : `${inputs.annual ? 'Billed annually' : 'Monthly billing'}, plus your server and SQL/Redis host.`}
          </Bill>
          <Bill
            name={zh ? `Directus Cloud 托管（${quote.tier}）` : `Directus Cloud (${quote.tier})`}
            value={quote.cloudMonthly}
            zh={zh}
            nullLabel={zh ? '定制报价' : 'Custom quote'}
          >
            {quote.tier === 'Enterprise'
              ? zh
                ? '定制云端企业报价。'
                : 'Custom Enterprise Cloud quote.'
              : quote.tier === 'Core'
                ? zh
                  ? '官方云 Core：年付 $89/月，月付 $99/月。'
                  : 'Cloud Core: $89/mo billed yearly or $99 monthly.'
                : quote.tier === 'Grant'
                  ? zh
                    ? 'Grant 资格走官方云收 $99/月固定托管费（无年付折扣）。'
                    : 'Grant-eligible orgs pay a $99/mo flat hosting fee on Cloud.'
                  : zh
                    ? '含官方托管基础设施与对应的席位/表扩容。'
                    : 'Includes managed hosting plus matching seat/collection add-ons.'}
          </Bill>
        </CostSummary>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[13px]">
        <Link
          className={cn(budgetLink, 'inline-flex min-h-10 items-center gap-1')}
          href={localePath(zh ? 'zh' : 'en', '/oss/vs/appsmith-vs-retool/')}
        >
          {zh ? '避开席位与表上限：对比 Appsmith CE 与 Retool' : 'Avoid seat & table cliffs: compare Appsmith CE vs Retool'}{' '}
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
        <span className="inline-flex flex-wrap items-center gap-x-2 text-[var(--sub)]">
          <a href="https://directus.com/pricing" target="_blank" rel="noopener noreferrer" className={cn(budgetLink, 'inline-flex min-h-10 items-center')}>
            {zh ? '官方价格' : 'Directus pricing'}
          </a>
          <span aria-hidden="true">·</span>
          <a href="https://directus.com/license" target="_blank" rel="noopener noreferrer" className={cn(budgetLink, 'inline-flex min-h-10 items-center')}>
            {zh ? '许可条款' : 'License'}
          </a>
          <span>{zh ? '· 2026-11-29 核对' : '· Checked Nov 29, 2026'}</span>
        </span>
      </div>
    </section>
  );
}
