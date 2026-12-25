import { calQuote } from '@/lib/cal-pricing';
import type { OssVerdict } from '@/types/oss';
import type { Language } from '@/lib/i18n-path';

// Only incremental seats receive the annual Teams volume discount.
// https://calendly.com/help/choose-the-right-calendly-plan-for-your-team
function calendlyTeamsMonthly(seats: number, annual: boolean): number {
  if (!annual) return seats * 20;
  const tiers = [[30, 16], [50, 14.5], [100, 14], [200, 13.5], [300, 13], [Infinity, 12]];
  let cost = 0;
  let previous = 0;
  for (const [limit, rate] of tiers) {
    cost += (Math.min(seats, limit) - previous) * rate;
    if (seats <= limit) break;
    previous = limit;
  }
  return cost;
}

export interface VsCalcBarView {
  id: string;
  name: string;
  planBadge: string;
  costLabel: string;
  /** Numeric USD for comparable plans. A quote has no known price. */
  monthlyUsd: number | null;
  yearlyLabel?: string;
  creditLabel?: string;
  note: string;
  percent: number;
  dot: OssVerdict;
  tone: 'ink' | 'muted' | 'good' | 'warn';
  mutedCard?: boolean;
  statusBadge?: { text: string; variant: 'good' | 'warn' | 'bad' | 'mono' };
}

export interface VsCalcResult {
  sliderFormatted: string;
  bars: VsCalcBarView[];
  /** Replaces the savings headline for plans on different billing cycles. */
  billingNote?: string;
  upgradeNote?: string;
  deltaText: string;
  copyText: string;
}

function roundCents(v: number): number {
  return Math.round(v * 100) / 100;
}

// US local numbers accept inbound calls only. Build stops at the free limit.
// https://livekit.com/pricing and https://docs.livekit.io/deploy/admin/quotas-and-limits/
function liveKitInbound(minutes: number, plan: 'Build' | 'Ship' | 'Scale'): number | null {
  const included = { Build: 50, Ship: 100, Scale: 1000 }[plan];
  if (plan === 'Build' && minutes > included) return null;
  return Math.max(0, minutes - included) * 0.01;
}

function formatUsd(v: number): string {
  const r = roundCents(v);
  if (Math.abs(r - Math.round(r)) < 0.005) {
    return `$${Math.round(r).toLocaleString()}`;
  }
  return `$${r.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function fmtZhCount(n: number): string {
  if (n >= 10000) {
    const w = n / 10000;
    const str = Number.isInteger(w) ? String(w) : w.toFixed(2).replace(/\.?0+$/, '');
    return `${str}万`;
  }
  if (n >= 1000) {
    const k = n / 1000;
    const str = Number.isInteger(k) ? String(k) : k.toFixed(1).replace(/\.?0+$/, '');
    return `${str}千`;
  }
  return String(n);
}

// Pure Cost Calculation Engine for Each Comparison Pair (client-safe: imports zero static comparison data).
export interface RetoolOptions {
  deployment?: 'cloud' | 'new' | 'existing';
  builders?: number;
  external?: number;
}

export function retoolBuilders(staff: number, override?: number) {
  return Math.max(0, Math.min(staff, override ?? Math.max(2, Math.round(staff * 0.2))));
}

// Retool Cloud Business, annual billing. The tiers are marginal, per month.
// https://docs.retool.com/support/billing-usage/
function externalSeatCost(users: number) {
  return Math.max(0, Math.min(users, 250) - 50) * 8
    + Math.max(0, Math.min(users, 500) - 250) * 6
    + Math.max(0, users - 500) * 4;
}

export function evaluateVsCalculator(
  slug: string,
  sliderValue: number,
  toggles: Record<string, boolean>,
  lang: Language,
  retool: RetoolOptions = {}
): VsCalcResult {
  const zh = lang === 'zh';

  if (slug === 'cal-vs-calendly') {
    const seats = sliderValue;
    const annual = toggles.annual ?? true;
    const sso = toggles.sso ?? false;
    const singleEvent = seats === 1 && !sso && !!toggles.singleEvent;
    const vps = seats === 1 && !sso && !!toggles.vps;
    const plan = sso ? 'Organizations' : seats === 1 ? 'Individuals' : 'Teams';
    const { monthly: calCost, rate, yearly } = calQuote(plan, seats, annual);
    const calPlan = plan === 'Individuals'
      ? (zh ? 'Individuals 个人免费' : 'Individuals Free')
      : `${plan} ($${rate}/${zh ? '人' : 'host'})`;
    const calNote = sso
      ? (zh ? '含 SAML 单点登录、SCIM 和子团队管理。' : 'Includes SAML SSO, SCIM provisioning and subteams.')
      : seats === 1
        ? (zh ? '一个人可以免费使用多种预约类型和多个日历。' : 'One host can use multiple event types and calendars for free.')
        : (zh ? 'Teams 含轮流分配预约、联合预约和路由表单。' : 'Teams includes round-robin scheduling, collective events and routing forms.');

    // Calendly documents the SSO add-on for annual Teams only.
    const mixedBilling = sso && !annual;
    const solo = seats === 1 && !sso;
    const clyCost = solo
      ? (singleEvent ? 0 : annual ? 10 : 12)
      : calendlyTeamsMonthly(seats, annual || sso) + (sso ? seats * 3 : 0);
    const clyPlan = sso
      ? (zh ? 'Teams 年付 + SSO' : 'Annual Teams + SSO')
      : solo ? (singleEvent ? 'Free' : 'Standard') : 'Teams';
    const clyNote = sso
      ? (zh ? '年付 Teams 加购 SAML SSO，每席每月加 3 美元。此处未计企业版。'
          : 'Annual Teams plus $3/seat/month for SAML SSO. Enterprise pricing excluded.')
      : singleEvent
        ? (zh ? '免费版含一种预约类型和一个日历。' : 'Free covers one event type and one connected calendar.')
      : solo
        ? (zh ? '免费版仅含一种预约类型。多种类型按 Standard 估算。'
            : 'Free allows one event type. Standard is modeled for multiple event types.')
        : annual
          ? (zh ? '年付前 30 席每席每月 16 美元，第 31–50 席 14.50 美元，第 51–100 席 14 美元。'
              : 'Annual rates per month: $16 for seats 1–30, $14.50 for 31–50 and $14 for 51–100.')
          : (zh ? 'Teams 月付每席 20 美元，包含轮询排班。'
              : 'Monthly Teams costs $20 per seat and includes round-robin scheduling.');

    const diyViable = seats === 1 && !sso;
    const diyCost = vps ? 12 : 0;
    const maxVal = Math.max(calCost, clyCost, 120);
    const diff = clyCost - calCost;

    const cheaper = diff > 0 ? 'Cal.com' : 'Calendly';
    const deltaText = mixedBilling
      ? (zh ? 'Calendly 的 SSO 加购仅限年付。请切换为年付后比较差额。'
          : 'The Calendly SSO add-on requires annual billing. Select annual billing for a comparable total.')
      : diff === 0
        ? (zh ? '一种预约类型、一个日历，两家都免费。' : 'One event type and one calendar are free on both plans.')
        : zh
          ? `${cheaper} 每月省 ${formatUsd(Math.abs(diff))}，12 个月省 ${formatUsd(Math.abs(diff) * 12)}。迁移费用低于这个数，第一年就能省钱。`
          : `${cheaper} saves ${formatUsd(Math.abs(diff))}/mo. Switching pays off in year one if migration costs less than the ${formatUsd(Math.abs(diff) * 12)} annual saving.`;
    const calYear = formatUsd(yearly);
    const clyYear = formatUsd(clyCost * 12);

    return {
      sliderFormatted: zh ? `${seats} 席位` : `${seats} ${seats === 1 ? 'seat' : 'seats'}`,
      bars: [
        {
          id: 'cal',
          name: 'Cal.com Cloud',
          planBadge: calPlan,
          costLabel: `${formatUsd(calCost)}/mo`,
          monthlyUsd: calCost,
          yearlyLabel: calYear,
          note: calNote,
          percent: Math.max(6, (calCost / maxVal) * 100),
          dot: mixedBilling || diff < 0 ? 'caution' : 'good',
          tone: 'ink',
        },
        {
          id: 'cly',
          name: 'Calendly SaaS',
          planBadge: clyPlan,
          costLabel: `${formatUsd(clyCost)}/mo`,
          monthlyUsd: clyCost,
          yearlyLabel: clyYear,
          note: clyNote,
          percent: Math.max(6, (clyCost / maxVal) * 100),
          dot: mixedBilling || diff > 0 ? 'caution' : 'good',
          tone: 'muted',
        },
        {
          id: 'diy',
          name: zh ? 'cal.diy MIT 自建' : 'cal.diy MIT Self-Host',
          planBadge: diyViable ? (zh ? '建议个人测试' : 'Personal testing advised') : zh ? '不支持团队/SSO' : 'Omitted for teams',
          costLabel: diyViable ? `$${diyCost}/mo` : zh ? '不可行' : 'Not viable',
          monthlyUsd: diyViable ? diyCost : null,
          note: diyViable
            ? zh
              ? '个人单用免授权费，仅计入 Linux VPS 成本；正式生产请谨慎评估维护。'
              : 'The MIT code has no license fee. The maintainers recommend personal, non-production use.'
            : zh
              ? '官方 README 说明 cal.diy 移除了 Teams 轮询、路由及 SSO 且不建议用于团队生产。'
              : 'Maintainers recommend personal, non-production use. Teams and SSO are omitted.',
          percent: diyViable ? Math.max(6, (diyCost / maxVal) * 100) : 0,
          dot: diyViable ? 'caution' : 'bad',
          tone: 'warn',
          mutedCard: true,
          statusBadge: {
            text: diyViable ? (zh ? '限个人测试' : 'Solo test only') : zh ? '团队缺特性' : 'Blocked for teams',
            variant: diyViable ? 'warn' : 'bad',
          },
        },
      ],
      deltaText,
      copyText: zh
        ? `${seats} 席，Cal.com ${calPlan}（${annual ? '年付' : '月付'}）${formatUsd(calCost)}/月，12 个月 ${calYear}。Calendly ${clyPlan}（${annual || sso ? '年付' : '月付'}）${formatUsd(clyCost)}/月，12 个月 ${clyYear}。${deltaText} https://dceniac.com/zh/oss/vs/cal-vs-calendly/`
        : `${seats} ${seats === 1 ? 'seat' : 'seats'}. Cal.com ${calPlan} (${annual ? 'annual' : 'monthly'}) ${formatUsd(calCost)}/mo, ${calYear} over 12 months. Calendly ${clyPlan} (${annual || sso ? 'annual' : 'monthly'}) ${formatUsd(clyCost)}/mo, ${clyYear} over 12 months. ${deltaText} https://dceniac.com/oss/vs/cal-vs-calendly/`,
    };
  }

  if (slug === 'n8n-vs-activepieces') {
    const users = sliderValue;
    const sharing = toggles.sharing ?? false;
    const selfhost = toggles.selfhost ?? true;
    const highExec = toggles.highExec ?? false;

    const vpsCost = 24;
    let n8nCost: number | null = vpsCost;
    let n8nPlan = '';
    let n8nCostLabel = '';
    let n8nCopyLabel = '';
    let n8nNote = '';

    if (sharing && !selfhost) {
      n8nCost = null;
      n8nPlan = zh ? 'Cloud Enterprise（询价）' : 'Cloud Enterprise (custom quote)';
      n8nCostLabel = n8nPlan;
      n8nCopyLabel = n8nPlan;
      n8nNote = zh
        ? '云端 SSO 使用 Enterprise，需联系销售。Business 是自建套餐。'
        : 'Managed n8n with SSO requires an Enterprise quote. Business is available for self-hosting.';
    } else if (sharing) {
      n8nCost = 720 + vpsCost; // €667/mo annual license at an assumed 1.08 USD/EUR plus the VPS.
      n8nPlan = zh ? 'Business 自建 (€667/月年付 + VPS)' : 'Business Self-Hosted (€667/mo annual + VPS)';
      n8nCostLabel = zh ? `~$${n8nCost}/月（含 $24 VPS）` : `~$${n8nCost}/mo (incl. $24 VPS)`;
      n8nCopyLabel = `${n8nPlan} ${n8nCostLabel}`;
      n8nNote = zh
        ? '自建 Business €667/月（按年付）提供 6 个共享项目及 SSO。外部密钥库使用 Enterprise。'
        : 'Self-hosted Business at €667/mo billed annually includes six shared projects and SSO. External secrets require Enterprise.';
    } else if (selfhost) {
      n8nCost = vpsCost;
      n8nPlan = zh ? 'Community 社区自建 ($24 VPS)' : 'Community ($24 VPS)';
      n8nCostLabel = zh ? '$24/月 (VPS)' : '$24/mo (VPS)';
      n8nCopyLabel = zh ? '$24/月 ($24 VPS)' : '$24/mo ($24 VPS)';
      n8nNote = zh
        ? '社区版仅创建者与管理员看管流程，外部客户不得配置流程（SUL）。'
        : 'Community limits edits to creator & owner; unlimited runs for internal SUL flows.';
    } else if (highExec) {
      n8nCost = 54; // Cloud Pro €50 annual
      n8nPlan = zh ? 'Cloud Pro (€50/月年付 ≈ $54)' : 'Cloud Pro (€50/mo ann ≈ $54)';
      n8nCostLabel = zh ? '~$54/月 (€50 年付)' : '~$54/mo (€50 ann)';
      n8nCopyLabel = zh ? 'Cloud Pro ~$54/月 (€50/月年付)' : 'Cloud Pro ~$54/mo (€50/mo annual)';
      n8nNote = zh
        ? 'n8n 云 Pro（€50/月年付）含 10,000 次月执行和 3 个共享项目。云端 SAML SSO 需 Enterprise。'
        : 'n8n Cloud Pro (€50/mo annual) includes 10k runs/mo and 3 shared projects. Cloud SAML SSO requires Enterprise.';
    } else {
      n8nCost = 22; // Cloud Starter €20 annual
      n8nPlan = zh ? 'Cloud Starter (€20/月年付 ≈ $22)' : 'Cloud Starter (€20/mo ann ≈ $22)';
      n8nCostLabel = zh ? '~$22/月 (€20 年付)' : '~$22/mo (€20 ann)';
      n8nCopyLabel = zh ? 'Cloud Starter ~$22/月 (€20/月年付)' : 'Cloud Starter ~$22/mo (€20/mo annual)';
      n8nNote = zh
        ? 'n8n 云 Starter（€20/月年付）含 2,500 次月执行和 1 个共享项目。云端 SAML SSO 需 Enterprise。'
        : 'n8n Cloud Starter (€20/mo annual) includes 2.5k runs/mo and 1 shared project. Cloud SAML SSO requires Enterprise.';
    }

    const apOver25 = (sharing || !selfhost) && users > 25;
    let apCost = vpsCost;
    let apPlan = '';
    let apCostLabel = '';
    let apCopyLabel = '';
    let apNote = '';

    if (selfhost && !sharing) {
      apCost = vpsCost;
      apPlan = zh ? 'MIT 核心自建 ($24 VPS)' : 'MIT Self-Host ($24 VPS)';
      apCostLabel = zh ? '$24/月 (VPS)' : '$24/mo (VPS)';
      apCopyLabel = zh ? '$24/月 ($24 VPS)' : '$24/mo ($24 VPS)';
      apNote = zh
        ? '剥离 packages/ee 后采用纯 MIT Expat；可自由部署内部商业流程（生产环境另需 S3 对象存储）。'
        : 'OSI MIT core outside packages/ee; unlimited internal workflows on your 4 GB host (production also needs S3 object storage).';
    } else if (apOver25) {
      apCost = 200; // bar baseline only; labels never print exact $200/mo
      apPlan = zh ? '企业定制 Custom ($200+/月 · 超25人)' : 'Custom ($200+/mo · >25u)';
      apCostLabel = zh ? 'Custom ($200+/月)' : 'Custom ($200+/mo)';
      apCopyLabel = zh ? 'Custom ($200+/月，超25人)' : 'Custom ($200+/mo, >25 users)';
      apNote = zh
        ? 'Team 每月 $200（年付 $166.67）最多包干 25 人、每月 5 万积分；第 26 人起须联系销售签企业定制 Custom 合同。'
        : 'Team ($200/mo monthly · $166.67 annual) caps at 25 users and 50k credits/mo; 26+ users require Custom Enterprise pricing.';
    } else if (sharing || users > 5) {
      apCost = 200 + (selfhost ? vpsCost : 0);
      apPlan = selfhost
        ? zh ? 'Team 自建 ($200/月 + VPS)' : 'Team Self-Hosted ($200/mo + VPS)'
        : zh ? 'Team ($200/月 · 年付 $166.67)' : 'Team ($200/mo · $166.67 ann)';
      apCostLabel = selfhost
        ? zh ? `$${apCost}/月（含 $${vpsCost} VPS）` : `$${apCost}/mo (incl. $${vpsCost} VPS)`
        : zh ? '$200/月 (年付 $166.67)' : '$200/mo ($166.67 ann)';
      apCopyLabel = selfhost
        ? `${apPlan} ${apCostLabel}`
        : zh ? 'Team $200/月 (年付 $166.67/月)' : 'Team $200/mo ($166.67/mo annual)';
      apNote = zh
        ? 'Team 每月 $200（年付 $166.67）含 25 用户、无限共享项目、标准角色与 SSO，每月封顶 5 万积分（超出 $0.007/积分）；自建另需 S3 存储，超出 25 人须谈企业定制。'
        : 'Team $200/mo monthly ($166.67/mo annual) covers up to 25 users, shared projects & SSO, capped at 50k credits/mo ($0.007/credit overage); self-hosting also needs S3 storage. Custom pricing above 25 users.';
    } else {
      apCost = 20;
      apPlan = zh ? 'Plus ($20/月 · 年付 $16.67 · 5人)' : 'Plus ($20/mo · $16.67 ann · 5u)';
      apCostLabel = zh ? '$20/月 (年付 $16.67)' : '$20/mo ($16.67 ann)';
      apCopyLabel = zh ? 'Plus $20/月 (年付 $16.67/月)' : 'Plus $20/mo ($16.67/mo annual)';
      apNote = zh
        ? '云端 Plus 每月 $20（年付 $16.67）封顶 5 用户、每月 1 万积分，支持自带 AI Key。'
        : 'Cloud Plus is $20/mo monthly ($16.67/mo annual) for up to 5 users and 10k credits/mo with BYO AI key.';
    }

    const maxVal = Math.max(n8nCost ?? 0, apCost, 220);
    let deltaText: string;
    if (n8nCost === null) {
      const apEstimate = apOver25 ? apCostLabel : apCopyLabel;
      deltaText = zh
        ? `云端 SSO 使用 n8n ${n8nCostLabel}。Activepieces ${apEstimate}。`
        : `Cloud SSO requires n8n ${n8nCostLabel}. Activepieces: ${apEstimate}.`;
    } else if (sharing) {
      deltaText = apOver25
        ? zh
          ? `n8n 自建 Business ${n8nCostLabel}。Activepieces 超过 25 人使用 ${apCostLabel}。`
          : `n8n self-hosted Business: ${n8nCostLabel}. Activepieces requires ${apCostLabel} above 25 users.`
        : zh
          ? `两家均计入自建 VPS。n8n ${n8nCostLabel} 对 Activepieces ${apCostLabel}，每月估计相差 $${n8nCost - apCost}。`
          : `With a VPS for each tool, n8n ${n8nCostLabel} costs about $${n8nCost - apCost} more per month than Activepieces ${apCostLabel}.`;
    } else {
      deltaText = selfhost
        ? zh
          ? '无 SSO 与跨人协作要求时，两者 4 GB VPS 自建均约 $24/月服务器成本'
          : 'On a self-hosted 4 GB VPS without team SSO, both cost only ~$24/mo infra'
        : apOver25
          ? zh
            ? `云端超 25 人时 Activepieces 须转企业定制 Custom ($200+/月)；无共享/SSO 的 n8n ${n8nCopyLabel}`
            : `Above 25 users on Cloud, Activepieces requires Custom ($200+/mo) vs n8n ${n8nCopyLabel}`
          : users <= 5
            ? zh
              ? `云端 5 人以内无共享时：n8n ${n8nCopyLabel} 对比 Activepieces ${apCopyLabel}`
              : `Under 5 users on Cloud without SSO: n8n ${n8nCopyLabel} vs Activepieces ${apCopyLabel}`
            : zh
              ? `无需共享与 SSO 时，n8n ${n8nCopyLabel} 低于 Activepieces ${apCopyLabel}`
              : `Without an SSO requirement, n8n ${n8nCopyLabel} costs less than Activepieces ${apCopyLabel}`;
    }

    return {
      sliderFormatted: zh ? `${users} 名成员` : `${users} ${users === 1 ? 'user' : 'users'}`,
      billingNote: n8nCost !== null && !apOver25 && (!selfhost || sharing)
        ? (zh ? 'n8n 按年付折算为每月美元费用，Activepieces 按月付计价。'
            : 'n8n is billed annually and converted to USD per month. Activepieces is billed monthly.')
        : undefined,
      bars: [
        {
          id: 'n8n',
          name: 'n8n',
          planBadge: n8nPlan,
          costLabel: n8nCostLabel,
          monthlyUsd: n8nCost,
          note: n8nNote,
          percent: n8nCost === null ? 0 : Math.max(6, (n8nCost / maxVal) * 100),
          dot: sharing ? 'caution' : 'good',
          tone: sharing ? 'warn' : 'ink',
        },
        {
          id: 'ap',
          name: 'Activepieces',
          planBadge: apPlan,
          costLabel: apCostLabel,
          monthlyUsd: apOver25 ? null : apCost,
          note: apNote,
          percent: Math.max(6, (apCost / maxVal) * 100),
          dot: apOver25 ? 'caution' : 'good',
          tone: apOver25 ? 'warn' : 'good',
        },
      ],
      deltaText,
      copyText: zh
        ? `n8n 对比 Activepieces（${users} 人${sharing ? '，共享+SSO' : ''}${!selfhost ? '，云端' : ''}${!selfhost && highExec ? '，高频执行' : ''}）：n8n ${n8nCopyLabel} 对 Activepieces ${apCopyLabel}。https://dceniac.com/zh/oss/vs/n8n-vs-activepieces/`
        : `n8n vs Activepieces (${users} users${sharing ? ', Team sharing + SSO' : ''}${!selfhost ? ', Cloud' : ''}${!selfhost && highExec ? ', >2.5k runs/mo' : ''}): n8n ${n8nCopyLabel} vs Activepieces ${apCopyLabel}. https://dceniac.com/oss/vs/n8n-vs-activepieces/`,
    };
  }

  if (slug === 'papermark-vs-docsend') {
    const seats = sliderValue;
    const vdr = toggles.vdr ?? false;
    const customDomain = toggles.customDomain ?? true;

    const eurToUsd = 1.08;
    let pmEur = 0;
    let pmPlan = '';
    if (vdr) {
      const extra = Math.max(0, seats - 3);
      pmEur = 99 + extra * 33;
      pmPlan =
        extra > 0
          ? `Data Rooms (€99 + €33×${extra})`
          : zh
            ? 'Data Rooms (€99 · 含3席)'
            : 'Data Rooms (€99 · 3 seats)';
    } else if (seats === 1 && !customDomain) {
      pmEur = 0;
      pmPlan = zh ? 'Free (€0 · 限50份文档)' : 'Free (€0 · 50 docs)';
    } else if (seats === 1) {
      pmEur = 24;
      pmPlan = zh ? 'Pro (€24 · 含1席)' : 'Pro (€24 · 1 seat)';
    } else {
      const extra = Math.max(0, seats - 3);
      pmEur = 59 + extra * 20;
      pmPlan =
        extra > 0
          ? `Business (€59 + €20×${extra})`
          : zh
            ? 'Business (€59 · 含3席)'
            : 'Business (€59 · 3 seats)';
    }
    const pmUsd = Math.round(pmEur * eurToUsd);

    let dsUsd = 0;
    let dsPlan = '';
    if (vdr) {
      const extra = Math.max(0, seats - 3);
      dsUsd = 180 + extra * 60;
      dsPlan =
        extra > 0
          ? zh
            ? `Advanced Data Rooms ($180 + ~$60×${extra})`
            : `Adv. Data Rooms ($180 + ~$60×${extra})`
          : zh
            ? 'Advanced Data Rooms ($180 · 含3席)'
            : 'Adv. Data Rooms ($180 · 3 seats)';
    } else if (seats === 1 && !customDomain) {
      dsUsd = 10;
      dsPlan = zh ? 'Personal ($10/人)' : 'Personal ($10/u)';
    } else if (seats <= 2) {
      dsUsd = seats * 45;
      dsPlan = zh ? 'Standard ($45/人)' : 'Standard ($45/u)';
    } else {
      const extra = Math.max(0, seats - 3);
      dsUsd = 150 + extra * 50;
      dsPlan =
        extra > 0
          ? `Advanced ($150 + ~$50×${extra})`
          : zh
            ? 'Advanced ($150 · 含3席)'
            : 'Advanced ($150 · 3 seats)';
    }

    const selfInfraUsd = 35;
    const maxVal = Math.max(pmUsd, dsUsd, 120);
    const diff = dsUsd - pmUsd;
    const deltaText =
      diff > 0
        ? zh
          ? `Papermark Cloud 每月省约 $${diff}（按 1 EUR ≈ 1.08 USD 换算）`
          : `Papermark Cloud saves ~$${diff}/mo ($${(diff * 12).toLocaleString()}/yr vs DocSend)`
        : zh
          ? '若无需去品牌且仅 1 人，DocSend Personal ($10) 起步低'
          : 'Solo links without branding removal favor DocSend $10 Personal or Papermark €0 Free';

    return {
      sliderFormatted: zh ? `${seats} 名成员` : `${seats} ${seats === 1 ? 'seat' : 'seats'}`,
      bars: [
        {
          id: 'pm',
          name: 'Papermark Cloud',
          planBadge: pmPlan,
          costLabel: pmEur === 0 ? '€0/mo ($0)' : `€${pmEur}/mo (~$${pmUsd})`,
          monthlyUsd: pmUsd,
          note: vdr
            ? zh
              ? '含无限资料室、NDA、动态水印及精细文件权限（按年计费口径）。'
              : 'Unlimited data rooms, NDA gating, dynamic watermarks & permissions (annual rate).'
            : pmEur === 0
              ? zh
                ? '免费版含 1 席、最多 50 份文档，带默认 Papermark 标识。'
                : 'Free tier covers 1 seat and up to 50 docs with default branding.'
              : zh
                ? 'Pro 去官方标；Business 起含自定义域名、Webhook 与 MCP。'
                : 'Branding removed on Pro; custom domain, webhooks & MCP from Business.',
          percent: Math.max(6, (pmUsd / maxVal) * 100),
          dot: 'good',
          tone: 'ink',
        },
        {
          id: 'ds',
          name: 'DocSend (Annual)',
          planBadge: dsPlan,
          costLabel: `$${dsUsd}/mo`,
          monthlyUsd: dsUsd,
          note: vdr
            ? zh
              ? '含 3 人基础配额，超额席位按人月加收，支持 M&A 自动编号。'
              : 'Includes 3 users + extra seat fees; M&A file indexing & group visitor perms.'
            : zh
              ? '自定义品牌与多文件分享须升 Standard ($45/人/月) 起。'
              : 'Custom branding & multi-file sharing push past Personal to $45/u Standard.',
          percent: Math.max(6, (dsUsd / maxVal) * 100),
          dot: diff > 0 ? 'caution' : 'good',
          tone: 'muted',
        },
        {
          id: 'pm-self',
          name: zh ? 'Papermark AGPL 自建' : 'Papermark AGPL Self-Host',
          planBadge: zh ? '多云组件基础成本' : 'External cloud stack',
          costLabel: `~$${selfInfraUsd}/mo`,
          monthlyUsd: selfInfraUsd,
          note: zh
            ? '需自配 Postgres、S3/Blob、Resend 邮件与 Tinybird 数据分析（ee/ 目录仍闭源）。'
            : 'Requires Postgres, AWS S3/Vercel Blob, Resend email & Tinybird CLI.',
          percent: Math.max(6, (selfInfraUsd / maxVal) * 100),
          dot: 'caution',
          tone: 'warn',
          mutedCard: true,
          statusBadge: { text: zh ? '运维门槛高' : '4 external deps', variant: 'warn' },
        },
      ],
      deltaText,
      copyText: zh
        ? `Papermark 对比 DocSend（${seats} 席${vdr ? '，数据室+NDA' : ''}）：Papermark Cloud €${pmEur}/月（约 $${pmUsd}）对 DocSend 约 $${dsUsd}/月。https://dceniac.com/zh/oss/vs/papermark-vs-docsend/`
        : `Papermark vs DocSend (${seats} seats${vdr ? ', VDR + NDA' : ''}): Papermark Cloud €${pmEur}/mo (~$${pmUsd}) vs DocSend ~$${dsUsd}/mo. https://dceniac.com/oss/vs/papermark-vs-docsend/`,
    };
  }

  if (slug === 'appsmith-vs-retool') {
    const staff = sliderValue;
    const builders = retoolBuilders(staff, retool.builders);
    const viewers = staff - builders;
    const external = retool.external ?? 0;
    const portalCost = externalSeatCost(external);
    const auditLogs = toggles.auditLogs ?? toggles.biz ?? false;
    const customRoles = toggles.customRoles ?? false;
    const sso = toggles.sso ?? false;
    const selfhost = toggles.selfhost ?? true;

    const asNeedsBiz = auditLogs || customRoles;
    const asNeedsEnt = sso || (staff > 99 && (asNeedsBiz || !selfhost));
    const deployment = retool.deployment ?? 'cloud';
    const rtNeedsEnt = sso || customRoles || deployment === 'new';

    let asCost = 0;
    let asPlan = '';
    if (asNeedsEnt) {
      asCost = 2500 + (selfhost ? 40 : 0);
      asPlan = selfhost
        ? zh ? 'Enterprise 自建 ($2,500/月 + $40 主机)' : 'Enterprise Self-Hosted ($2,500/mo + $40 VM)'
        : zh ? 'Enterprise ($2,500/月 100人)' : 'Enterprise ($2,500/mo · 100u)';
    } else if (asNeedsBiz) {
      asCost = staff * 15 + (selfhost ? 40 : 0);
      asPlan = selfhost
        ? zh
          ? `Business 自建 ($15×${staff} + $40主机)`
          : `Biz Self-Host ($15×${staff} + $40 VM)`
        : zh
          ? `Business ($15 × ${staff})`
          : `Business ($15/u × ${staff})`;
    } else if (selfhost) {
      asCost = 40;
      asPlan = zh ? 'CE 自建 ($40 · 8GB 主机)' : 'CE Self-Host ($40 8 GB VM)';
    } else {
      asCost = staff <= 5 ? 0 : staff * 15;
      asPlan = staff <= 5 ? (zh ? 'Cloud Free ($0)' : 'Cloud Free ($0)') : zh ? `Business ($15 × ${staff})` : `Business ($15/u × ${staff})`;
    }
    const asCostLabel = zh ? `$${asCost.toLocaleString()}/月` : `$${asCost.toLocaleString()}/mo`;

    let rtCost: number | null = null;
    let rtPlan = '';
    let rtCostLabel = '';
    if (deployment === 'existing') {
      rtPlan = zh ? '已有自建部署' : 'Existing self-host';
      rtCostLabel = zh ? '按现有合同核对' : 'Check your contract';
    } else if (rtNeedsEnt) {
      rtPlan = deployment === 'new' ? (zh ? '新增自建部署' : 'New self-host') : 'Enterprise';
      rtCostLabel = zh ? 'Enterprise 另行报价' : 'Enterprise (Custom quote)';
    } else if (auditLogs || external > 0) {
      rtCost = builders * 50 + viewers * 15 + portalCost;
      const portal = external ? ` + ${formatUsd(portalCost)} ${zh ? '外部' : 'external'}` : '';
      rtPlan = `${zh ? 'Business 年付' : 'Business'} ($50×${builders} + $15×${viewers}${portal})`;
      rtCostLabel = zh ? `$${rtCost.toLocaleString()}/月 (按年计费)` : `$${rtCost.toLocaleString()}/mo (annual)`;
    } else if (staff <= 5) {
      rtCost = 0;
      rtPlan = zh ? 'Free ($0 限5人)' : 'Free ($0 up to 5u)';
      rtCostLabel = zh ? '$0/月' : '$0/mo';
    } else {
      rtCost = builders * 10 + viewers * 5;
      rtPlan = zh ? `Team 年付 ($10×${builders} + $5×${viewers})` : `Team Annual ($10×${builders}b + $5×${viewers}u)`;
      rtCostLabel = zh ? `$${rtCost.toLocaleString()}/月 (按年计费)` : `$${rtCost.toLocaleString()}/mo (annual)`;
    }

    const maxVal = Math.max(asCost, rtCost ?? 0, 300);
    // Appsmith's internal seat estimate excludes any customer-facing portal.
    const difference = rtCost === null || external > 0 ? null : rtCost - asCost;
    const appsmithEstimate = asNeedsEnt
      ? `Appsmith Enterprise ${asCostLabel}${selfhost ? (zh ? '（$2,500 授权 + $40 主机）' : ' ($2,500 license + $40 VM)') : ''}`
      : `Appsmith ${asCostLabel}`;
    const estimates = zh ? `${appsmithEstimate}，Retool ${rtCostLabel}。` : `${appsmithEstimate}. Retool ${rtCostLabel}.`;
    const planContext = sso
      ? (zh ? '启用 SAML SSO 时，' : 'With SAML SSO, ')
      : asNeedsEnt
        ? (zh ? 'Appsmith Business 最多 99 人。' : 'Appsmith Business caps at 99 staff. ')
        : '';

    let deltaText = `${planContext}${estimates}`;
    if (asCost === 0 && rtCost === 0) {
      deltaText = zh ? '两家云端免费档均为 $0/月，最多 5 人。' : 'Both cloud plans cost $0/mo for up to 5 staff.';
    } else if (difference === 0) {
      deltaText += zh ? '两家的月均估算相同。' : ' Both have the same monthly estimate.';
    } else if (difference !== null) {
      const cheaper = difference > 0 ? 'Appsmith' : 'Retool';
      const savings = `$${Math.abs(difference).toLocaleString()}`;
      deltaText += zh ? `${cheaper} 每月少花 ${savings}。` : ` ${cheaper} costs ${savings} less per month.`;
    }
    const portalNote = external > 0
      ? zh ? ` Retool 另有 ${external} 位外部用户。Appsmith 仅估内部员工费用。`
        : ` Retool scope includes ${external} external users. Appsmith covers internal staff only.`
      : '';
    const retoolCopy = (rtCost === null && deployment === 'cloud' ? rtCostLabel : zh ? `${rtCostLabel}（${rtPlan}）` : `${rtCostLabel} (${rtPlan})`) + (zh ? '。' : '.') + portalNote;

    return {
      sliderFormatted: zh ? `${staff} 人（${builders}搭建/${viewers}使用）` : `${staff} staff (${builders} builders / ${viewers} users)`,
      bars: [
        {
          id: 'as',
          name: external ? (zh ? 'Appsmith（仅内部）' : 'Appsmith (staff only)') : 'Appsmith',
          planBadge: asPlan,
          costLabel: asCostLabel,
          monthlyUsd: external ? null : asCost,
          note: sso
            ? zh
              ? 'SAML/OIDC SSO 与 SCIM 只开放给每月 2,500 美元（含 100 人）的企业版。'
              : 'SAML/OIDC SSO & SCIM sit in the $2,500/mo Enterprise tier (100 users included).'
            : asNeedsEnt
              ? zh
                ? 'Business 最多 99 人，100 人起使用 Enterprise，订阅费从 $2,500/月起。'
                : 'Business caps at 99 users. Enterprise starts at $2,500/mo for 100 users.'
            : selfhost && !asNeedsBiz
              ? zh
                ? '使用 appsmith-ce Apache-2.0 镜像不限人头数，仅需 8 GB 内存服务器费用。'
                : 'Apache-2.0 appsmith-ce self-hosting removes seat fees on an 8 GB RAM host.'
              : !asNeedsBiz && !selfhost && staff <= 5
                ? zh
                  ? 'Appsmith 官方云免费档支持最多 5 人与 3 个 Git 仓库。'
                  : 'Appsmith Cloud Free covers up to 5 users and 3 Git repos at $0.'
                : zh
                  ? 'Business 每人 $15 统一价含操作审计日志、Git 无限仓库与细粒度自定义角色（Granular Custom Roles）。'
                  : 'Business at $15/user adds Audit Logs, unlimited Git & Granular Custom Roles (RBAC).',
          percent: external ? 0 : Math.max(6, (asCost / maxVal) * 100),
          dot: asNeedsEnt ? 'caution' : 'good',
          tone: 'ink',
        },
        {
          id: 'rt',
          name: deployment === 'cloud' ? 'Retool Cloud' : (zh ? 'Retool 自建' : 'Retool self-hosted'),
          planBadge: rtPlan,
          costLabel: rtCostLabel,
          monthlyUsd: external ? null : rtCost,
          note: deployment === 'existing'
            ? zh ? '先核对现有合同的续费、授权人数和功能范围。新增部署需单独确认。' : 'Check your renewal, seat limits and feature entitlements. Confirm new deployments separately.'
            : deployment === 'new'
            ? zh ? '新客户自建需向 Retool 询企业价。自管时另计基础设施和维护。' : 'Request an Enterprise quote for a new deployment. Budget separately for infrastructure and upkeep if you manage it yourself.'
            : rtNeedsEnt
            ? zh
              ? '完整管理员角色权限、Git 版本管理与 SAML SSO/SCIM 使用 Enterprise。Business 已提供应用和数据权限。'
              : 'Enterprise covers full admin role scopes, Git and SAML SSO/SCIM. App and data permissions are available on Business.'
            : external > 0
              ? zh ? `外部用户 ${external} 人，合计 ${formatUsd(portalCost)}/月，已计入。前 50 人免费，之后按年付阶梯价计费。`
                : `Includes ${formatUsd(portalCost)}/mo for ${external} external users. The first 50 are free, then annual Business tiers apply.`
            : auditLogs
              ? zh
                ? 'Retool Business（搭建者 $50 + 使用者 $15，按年计费）包含审计日志与应用和数据权限。'
                : 'Retool Business ($50/builder + $15/end-user, billed annually) includes audit logs and app/data permissions.'
              : zh
                ? staff <= 5 ? '免费版限 5 人，不含外部门户和高级权限。' : '年付 Team 每月按搭建者 $10、其他已启用内部用户 $5 计算。'
                : staff <= 5 ? 'Free covers up to five users without a portal or advanced permissions.'
                  : 'Team bills $10 per builder and $5 per other enabled internal user each month on an annual plan.',
          percent: rtCost === null || external ? 0 : Math.max(6, (rtCost / maxVal) * 100),
          dot: difference === null || difference > 0 ? 'caution' : 'good',
          tone: 'muted',
        },
      ],
      deltaText: deltaText + portalNote,
      copyText: zh
        ? `Appsmith 对比 Retool（${staff} 人）\nAppsmith ${asCostLabel}（${asPlan}）对 Retool ${retoolCopy}\nhttps://dceniac.com/zh/oss/vs/appsmith-vs-retool/`
        : `Appsmith vs Retool (${staff} staff)\nAppsmith ${asCostLabel} (${asPlan}) vs Retool ${retoolCopy}\nhttps://dceniac.com/oss/vs/appsmith-vs-retool/`,
    };
  }

  // =========================================================================
  // 6. Uptime Kuma vs Better Stack
  // =========================================================================
  if (slug === 'uptime-kuma-vs-better-stack') {
    const responders = sliderValue;
    const whiteLabel = toggles.whiteLabel ?? true;
    const visitorSso = toggles.visitorSso ?? false;
    const haPair = toggles.haPair ?? true;

    const ukCost = haPair ? 15 : 6;
    const ukPlan = haPair
      ? zh
        ? 'MIT 自建 ($0 + 2×$6 VPS + SMS)'
        : 'MIT ($0 + 2×$6 VPS + SMS)'
      : zh
        ? 'MIT 自建 ($0 + $6 VPS)'
        : 'MIT ($0 + 1×$6 VPS)';
    const ukCostLabel = zh ? `$${ukCost}/月` : `$${ukCost}/mo`;
    const ukNote = visitorSso
      ? zh
        ? '纯 MIT 无限监控与去品牌状态页免软件费；访客 SSO 须前置接入 Cloudflare Access 等反代鉴权（禁挂 NFS）。'
        : 'Unlimited MIT monitors & zero-branding pages; add Cloudflare Access / OAuth2-Proxy in front for status-page SSO (never mount NFS).'
      : haPair
        ? zh
          ? '按两台异地 $6 本地 SSD 小主机互检防单点漏报 + ~$3 Twilio 短信计入（禁挂 NFS，不含电话轮班表）。'
          : '2 independent $6 local-SSD VPS hosts cross-monitoring + ~$3/mo Twilio SMS buffer (NFS unsupported; no native phone rotation calendar).'
        : zh
          ? '单台 $6 本地 SSD VPS 自建可满足基础监控，但单节点断网时会有误报与漏报风险（禁挂 NFS）。'
          : 'Single $6 local-SSD VPS covers basic checks at $0 software cost; single-node outage or blip can still miss/noise alerts (no NFS).';

    const wlCost = whiteLabel ? 208 : 0;
    const ssoCost = visitorSso ? 208 : 0;
    const bsCost = responders * 29 + wlCost + ssoCost;
    const bsAddonParts = [
      whiteLabel ? (zh ? '+去标$208' : '+$208 WL') : '',
      visitorSso ? (zh ? '+访客SSO$208' : '+$208 SSO') : '',
    ].filter(Boolean);
    const bsPlan = bsAddonParts.length > 0
      ? `${zh ? '年付' : 'Annual'} ($29×${responders} ${bsAddonParts.join(' ')})`
      : zh
        ? `年付 ($29×${responders} 值班)`
        : `Annual ($29×${responders} resp)`;
    const bsCostLabel = zh ? `$${bsCost.toLocaleString()}/月` : `$${bsCost.toLocaleString()}/mo`;
    const bsNote = zh
      ? `按值班响应者年付 $29/人/月（月付 $34）算无限电话/SMS（仅 Slack 值班 $9）；${whiteLabel ? '含 $208/页去底部标；' : ''}${visitorSso ? '含 $208/页访客 SSO。' : '普通只读同事与 Google 登录 $0。'}`
      : `$29/responder/mo annual ($34 monthly) for unlimited voice/SMS alerts ($9 Slack-only, $0 non-responders)${whiteLabel ? ' + $208/mo white-label' : ''}${visitorSso ? ' + $208/mo status-page SSO' : ''}.`;

    const maxVal = Math.max(ukCost, bsCost, 120);
    const diff = bsCost - ukCost;
    const ssoCaveat = visitorSso
      ? zh
        ? '（注：Uptime Kuma 须前置 Cloudflare Access 等反代做访客 SSO）'
        : ' (front Uptime Kuma with Cloudflare Access / OAuth2-Proxy for SSO)'
      : '';
    const deltaText = zh
      ? `自建 Uptime Kuma（${ukCostLabel}）对比 Better Stack（${bsCostLabel} 年付）：每月少花 $${diff.toLocaleString()}，年省 $${(diff * 12).toLocaleString()}${ssoCaveat}`
      : `Uptime Kuma (${ukCostLabel}) vs Better Stack (${bsCostLabel} annual): save $${diff.toLocaleString()}/mo ($${(diff * 12).toLocaleString()}/yr)${ssoCaveat}`;
    const respWord = responders === 1 ? 'responder' : 'responders';

    return {
      sliderFormatted: zh ? `${responders} 名值班员` : `${responders} ${respWord}`,
      bars: [
        {
          id: 'uk',
          name: 'Uptime Kuma',
          planBadge: ukPlan,
          costLabel: ukCostLabel,
          monthlyUsd: ukCost,
          note: ukNote,
          percent: Math.max(6, (ukCost / maxVal) * 100),
          dot: 'good',
          tone: 'ink',
        },
        {
          id: 'bs',
          name: zh ? 'Better Stack (年付)' : 'Better Stack (Annual)',
          planBadge: bsPlan,
          costLabel: bsCostLabel,
          monthlyUsd: bsCost,
          note: bsNote,
          percent: Math.max(6, (bsCost / maxVal) * 100),
          dot: 'caution',
          tone: 'muted',
        },
      ],
      deltaText,
      copyText: zh
        ? `Uptime Kuma 对比 Better Stack（${responders} 名值班${whiteLabel ? '，去品牌状态页' : ''}${visitorSso ? '，访客SSO' : ''}）：Uptime Kuma ${ukCostLabel}（${ukPlan}）对 Better Stack ${bsCostLabel}（${bsPlan}）。https://dceniac.com/zh/oss/vs/uptime-kuma-vs-better-stack/`
        : `Uptime Kuma vs Better Stack (${responders} ${respWord}${whiteLabel ? ', white-label page' : ''}${visitorSso ? ', status-page SSO' : ''}): Uptime Kuma ${ukCostLabel} (${ukPlan}) vs Better Stack ${bsCostLabel} (${bsPlan}). https://dceniac.com/oss/vs/uptime-kuma-vs-better-stack/`,
    };
  }

  // =========================================================================
  // 7. Windmill vs n8n
  // =========================================================================
  if (slug === 'windmill-vs-n8n') {
    const builders = sliderValue;
    const sharing = toggles.sharing ?? true;
    const saml = toggles.saml ?? false;
    const externalSecrets = toggles.externalSecrets ?? false;
    const startup = toggles.startup ?? false;

    const vpsCost = 24;
    const eurToUsd = 1.08;

    const wmNeedsEe = saml || externalSecrets || (sharing && builders > 10);
    const wmLicense = wmNeedsEe ? builders * 20 + 100 : 0; // $20/builder + 2 standard workers ($100)
    const wmCost = wmLicense + vpsCost;
    const wmPlan = wmNeedsEe
      ? zh
        ? `EE 自建 ($20×${builders} + $100 Worker + VPS)`
        : `EE Self-Host ($20×${builders} + $100 workers + VPS)`
      : zh
        ? 'CE 自建 ($0 授权 + $24 VPS)'
        : 'CE Self-Host ($0 + $24 VPS)';
    const wmCostLabel = zh ? `$${wmCost.toLocaleString()}/月` : `$${wmCost.toLocaleString()}/mo`;
    const builderWord = builders === 1 ? 'builder' : 'builders';
    const wmNote = wmNeedsEe
      ? zh
        ? `含 2 个 2 GB Worker（$100/月）、${builders} 位开发（$${builders * 20}）、SAML/SCIM、审计日志与 Vault/AWS 外部密钥。${startup && builders < 10 ? '（若总员工<10且年收<$250k 可看官方 Pro 档）' : ''}`
        : `Includes 2× 2 GB workers ($100/mo), ${builders} ${builderWord} ($${builders * 20}/mo), SAML/SCIM, audit logs & Vault/AWS external secrets.${startup && builders < 10 ? ' Pro plan available if <10 staff & <$250k revenue.' : ''}`
      : sharing
        ? zh
          ? 'CE 免费含 3 个工作区、50 用户与最多 10 人内建 OAuth SSO（仅需 PG，官方 CE 镜像含专有代码）。'
          : 'Windmill CE includes 3 workspaces, 50 users & built-in OAuth SSO for up to 10 users on a Postgres-only VPS (CE image bundles proprietary code).'
        : zh
          ? '单人自建仅付 4 GB Postgres VPS 费用；注意官方预编译 CE 镜像带专有条款。'
          : 'Solo self-hosting pays only for your 4 GB Postgres VPS (note official CE images bundle non-public code).';

    const n8nQuoteText = zh ? 'Enterprise（联系销售报价）' : 'Enterprise (Custom quote)';
    let n8nCost: number | null = vpsCost;
    let n8nPlan = '';
    let n8nCostLabel = '';
    let n8nNote = '';

    if (externalSecrets) {
      n8nCost = null;
      n8nPlan = n8nQuoteText;
      n8nCostLabel = n8nQuoteText;
      n8nNote = zh
        ? 'n8n 将 Vault/AWS 外部密钥库、日志流与多主 HA 划归 Enterprise（须联系销售报价，€667 Business 不含）。'
        : 'n8n gates External Secrets (Vault/AWS/Azure), log streaming & multi-main HA to Enterprise (contact sales; not included in €667 Business).';
    } else if (sharing || saml) {
      const startupEligible = startup && builders < 20;
      const licenseUsd = startupEligible ? Math.round(333.5 * eurToUsd) : Math.round(667 * eurToUsd); // ~€333.50 Startup vs €667 Biz
      n8nCost = licenseUsd + vpsCost;
      n8nPlan = startupEligible
        ? zh
          ? 'Startup 五折自建 (~€333.50/月 + VPS)'
          : 'Startup 50% Off (~€333.50/mo + VPS)'
        : zh
          ? 'Business 自建 (€667/月年付 + VPS)'
          : 'Business Self-Host (€667/mo ann + VPS)';
      n8nCostLabel = zh ? `~$${n8nCost.toLocaleString()}/月（含 $24 VPS）` : `~$${n8nCost.toLocaleString()}/mo (incl. $24 VPS)`;
      n8nNote = startupEligible
        ? zh
          ? '总员工 <20 人可申请 n8n Startup Plan 五折 Business（约 €333.50/月年付），含共享项目与 SAML SSO；S3 二进制存储仍限付费版。'
          : 'Eligible under-20-staff teams halve Business to ~€333.50/mo annual (~$360) for shared projects & SAML SSO; External Secrets still require Enterprise.'
        : zh
          ? `自建 Business €667/月年付（<100 员工）解锁 6 共享项目与 SSO${startup && builders >= 20 ? '（20+ 编辑人数已超 <20 人初创门槛）' : ''}；外部密钥须 Enterprise。`
          : `Self-hosted Business (€667/mo annual, <100 staff) unlocks 6 shared projects & SAML SSO${startup && builders >= 20 ? ' (20+ builders exceeds the <20 total-staff Startup cap)' : ''}.`;
    } else {
      n8nCost = vpsCost;
      n8nPlan = zh ? 'Community 自建 ($24 VPS)' : 'Community Self-Host ($24 VPS)';
      n8nCostLabel = zh ? '$24/月 (VPS)' : '$24/mo (VPS)';
      n8nNote = zh
        ? 'SUL 1.0 内部自建免授权费（限单人工作区、无共享/SSO）；社区队列模式勿用 S3 二进制存储。'
        : 'SUL 1.0 internal self-hosting has $0 software fee (single-owner workspace, no SSO; omit paid-only S3 binary storage).';
    }

    const maxVal = Math.max(wmCost, n8nCost ?? 0, 260);
    let deltaText: string;
    if (n8nCost === null) {
      deltaText = zh
        ? `启用外部密钥库时，Windmill ${wmCostLabel}（${wmPlan}），n8n 必须 ${n8nQuoteText}。`
        : `For External Secrets & audit logs, Windmill ${wmCostLabel} (${wmPlan}) vs n8n ${n8nQuoteText}.`;
    } else {
      const diff = n8nCost - wmCost;
      if (diff > 0) {
        deltaText = zh
          ? `均计 $24 VPS：Windmill ${wmCostLabel} 对比 n8n ${n8nCostLabel}，Windmill 每月省约 $${diff.toLocaleString()}`
          : `With $24 VPS each: Windmill ${wmCostLabel} costs ~$${diff.toLocaleString()}/mo less than n8n ${n8nCostLabel}`;
      } else if (diff < 0) {
        const triggerZh = saml && !sharing ? `${builders} 名开发启用 SAML` : `${builders} 人超 Windmill 10 人 SSO 上限`;
        const triggerEn = saml && !sharing ? 'with SAML on Windmill EE' : 'past Windmill’s 10-user OAuth cap';
        deltaText = zh
          ? `均计 $24 VPS：${triggerZh}且享 n8n 初创半价时，n8n ${n8nCostLabel} 较 Windmill ${wmCostLabel} 低约 $${Math.abs(diff).toLocaleString()}/月`
          : `With $24 VPS each: ${triggerEn} and n8n Startup 50% off, n8n ${n8nCostLabel} runs ~$${Math.abs(diff).toLocaleString()}/mo less than Windmill ${wmCostLabel}`;
      } else if (sharing || saml) {
        deltaText = zh
          ? `均计 $24 VPS：${builders} 名开发叠加 n8n 初创五折时，两家月成本恰好持平（Windmill ${wmCostLabel} 对比 n8n ${n8nCostLabel}）`
          : `With $24 VPS each: at ${builders} ${builderWord} with n8n Startup 50% off, both break even (Windmill ${wmCostLabel} vs n8n ${n8nCostLabel})`;
      } else {
        deltaText = zh
          ? `无需共享与 SSO 时，两家 4 GB VPS 自建均约 $24/月服务器费`
          : `Without team sharing or SSO, both self-host on a ~$24/mo 4 GB VPS`;
      }
    }

    const n8nCopyRef = n8nCost === null ? n8nQuoteText : `${n8nPlan} ${n8nCostLabel}`;
    const n8nWins = n8nCost !== null && n8nCost < wmCost;
    return {
      sliderFormatted: zh ? `${builders} 名工程师` : `${builders} ${builderWord}`,
      bars: [
        {
          id: 'windmill',
          name: 'Windmill',
          planBadge: wmPlan,
          costLabel: wmCostLabel,
          monthlyUsd: wmCost,
          note: wmNote,
          percent: Math.max(6, (wmCost / maxVal) * 100),
          dot: wmNeedsEe ? 'caution' : 'good',
          tone: wmNeedsEe && n8nWins ? 'muted' : 'ink',
        },
        {
          id: 'n8n',
          name: 'n8n',
          planBadge: n8nPlan,
          costLabel: n8nCostLabel,
          monthlyUsd: n8nCost,
          note: n8nNote,
          percent: n8nCost === null ? 0 : Math.max(6, (n8nCost / maxVal) * 100),
          dot: n8nCost === null || (sharing && !wmNeedsEe) ? 'bad' : n8nWins ? 'good' : 'caution',
          tone: n8nCost === null || (sharing && !wmNeedsEe) ? 'warn' : n8nWins ? 'ink' : 'muted',
          statusBadge: n8nCost === null
            ? { text: zh ? '须联系销售' : 'Enterprise only', variant: 'bad' }
            : !wmNeedsEe && sharing
              ? startup && builders < 20
                ? { text: zh ? '~€333.5 初创五折' : '~€333.5 Startup', variant: 'warn' }
                : { text: zh ? '€667 团队门槛' : '€667 Biz cliff', variant: 'warn' }
              : undefined,
        },
      ],
      deltaText,
      copyText: zh
        ? `Windmill 对比 n8n（${builders} 人${sharing ? '，共享+OAuth' : ''}${saml ? '，SAML' : ''}${externalSecrets ? '，外部密钥' : ''}${startup ? '，<20人初创' : ''}）：Windmill ${wmCostLabel}（${wmPlan}）对 n8n ${n8nCopyRef}。https://dceniac.com/zh/oss/vs/windmill-vs-n8n/`
        : `Windmill vs n8n (${builders} ${builderWord}${sharing ? ', sharing+OAuth' : ''}${saml ? ', SAML' : ''}${externalSecrets ? ', External Secrets' : ''}${startup ? ', <20 staff' : ''}): Windmill ${wmCostLabel} (${wmPlan}) vs n8n ${n8nCopyRef}. https://dceniac.com/oss/vs/windmill-vs-n8n/`,
    };
  }

  // =========================================================================
  // 8. NocoDB vs Baserow
  // =========================================================================
  if (slug === 'nocodb-vs-baserow') {
    const editors = sliderValue;
    const selfhost = toggles.selfhost ?? true;
    const kanbanViews = toggles.kanbanViews ?? true;
    const ssoFieldAcl = toggles.ssoFieldAcl ?? false;
    const rlsAudit = toggles.rlsAudit ?? false;

    const vpsCost = 24;
    const editorWord = editors === 1 ? 'editor' : 'editors';

    let ncCost = 0;
    let ncLicense = 0;
    let ncPlan = '';
    let ncNote = '';

    if (selfhost) {
      if (rlsAudit) {
        const billed = Math.max(3, editors);
        ncLicense = billed * 45;
        ncCost = ncLicense + vpsCost;
        ncPlan = zh
          ? `Scale 自建 ($45×${billed} + $24 VPS)`
          : `Scale Self-Host ($45×${billed} + $24 VPS)`;
        ncNote = zh
          ? '自建 Scale 年付 $45/席（3席起，无云端9席封顶），解锁行级权限（RLS）与审计日志；激活授权强制要求 PostgreSQL。'
          : 'Self-Hosted Scale ($45/editor/mo annual, 3-seat min, no 9-seat cap) unlocks RLS & Audit Logs; PostgreSQL mandatory.';
      } else if (ssoFieldAcl) {
        ncLicense = editors * 24;
        ncCost = ncLicense + vpsCost;
        ncPlan = zh
          ? `Business 自建 ($24×${editors} + $24 VPS)`
          : `Biz Self-Host ($24×${editors} + $24 VPS)`;
        ncNote = zh
          ? '自建 Business 年付 $24/席（无云端9席封顶），含 SAML/OIDC SSO 与表/字段权限；SQLite/MySQL 不可激活许可证。'
          : 'Self-Hosted Business ($24/editor/mo annual, no 9-seat cap) adds SAML/OIDC SSO & table/field ACLs on PostgreSQL.';
      } else {
        ncLicense = 0;
        ncCost = vpsCost;
        ncPlan = zh ? 'CE 自建 ($0 + $24 VPS)' : 'CE Self-Host ($0 + $24 VPS)';
        ncNote = zh
          ? 'SUL 1.0 内部自用 $0 免费含全部 6 种视图（含看板/日历/地图）与行评论，每库限 2 条 Workflows、每空间 2 个界面。'
          : 'SUL 1.0 internal use includes all 6 views (Kanban/Calendar/Map) & record comments at $0 (max 2 workflows/base).';
      }
    } else if (rlsAudit) {
      const billed = Math.max(3, editors);
      ncCost = billed * 45;
      ncPlan = zh ? `Cloud Scale ($45×${billed} 年付)` : `Cloud Scale ($45×${billed} ann)`;
      ncNote = zh
        ? 'Cloud Scale 年付 $45/席（3席起，无9席封顶），含 100 万行、行级权限（RLS）与操作审计日志。'
        : 'Cloud Scale ($45/seat/mo annual, 3-seat min, no 9-seat cap) covers 1M rows, RLS & Audit Logs.';
    } else if (ssoFieldAcl) {
      const billed = Math.min(editors, 9);
      ncCost = billed * 24;
      ncPlan = editors >= 9
        ? zh ? 'Cloud Business ($216/月 9席封顶)' : 'Cloud Biz ($216/mo 9-seat cap)'
        : zh ? `Cloud Business ($24×${editors} 年付)` : `Cloud Biz ($24×${editors} ann)`;
      ncNote = zh
        ? 'NocoDB Cloud Business 年付 $24/席，付满 9 席（$216/月）享无限用户，含 SAML SSO 与 30 万行上限。'
        : 'Cloud Business ($24/seat annual) caps at $216/mo (9 seats) for unlimited users, SAML SSO & 300k rows.';
    } else if (editors <= 3) {
      ncCost = 0;
      ncPlan = zh ? 'Cloud Free ($0 · 限3席/1k行)' : 'Cloud Free ($0 · <=3u / 1k rows)';
      ncNote = zh
        ? '云端免费档支持最多 3 名编辑与 6 种视图，但总记录数上限仅 1,000 行。'
        : 'Cloud Free covers up to 3 editors and 6 views, capped at 1,000 records and 100 automation runs.';
    } else {
      const billed = Math.min(editors, 9);
      ncCost = billed * 12;
      ncPlan = editors >= 9
        ? zh ? 'Cloud Plus ($108/月 9席封顶)' : 'Cloud Plus ($108/mo 9-seat cap)'
        : zh ? `Cloud Plus ($12×${editors} 年付)` : `Cloud Plus ($12×${editors} ann)`;
      ncNote = zh
        ? 'Cloud Plus 年付 $12/席，付满 9 席（$108/月）享无限用户与 5 万行（不支持外接外部 SQL 库）。'
        : 'Cloud Plus ($12/seat annual) caps at $108/mo (9 seats) for unlimited users & 50k rows (no external DBs).';
    }

    const brNeedAdv = ssoFieldAcl || rlsAudit;
    const brNeedPrem = !brNeedAdv && kanbanViews;
    let brLicense = 0;
    let brCost = 0;
    let brPlan = '';
    let brNote = '';

    if (selfhost) {
      if (brNeedAdv) {
        brLicense = editors * 18;
        brCost = brLicense + vpsCost;
        brPlan = zh
          ? `Advanced 自建 ($18×${editors} + $24 VPS)`
          : `Adv Self-Host ($18×${editors} + $24 VPS)`;
        brNote = zh
          ? '自建 Advanced 年付 $18/人（月付 $22），一次包含 RBAC、字段权限、SAML/OIDC SSO 与审计日志，且只读/评论员免费。'
          : 'Self-Hosted Advanced ($18/user/mo annual) bundles RBAC, field ACLs, SAML/OIDC SSO, Audit Logs & free read/comment users.';
      } else if (brNeedPrem) {
        brLicense = editors * 10;
        brCost = brLicense + vpsCost;
        brPlan = zh
          ? `Premium 自建 ($10×${editors} + $24 VPS)`
          : `Prem Self-Host ($10×${editors} + $24 VPS)`;
        brNote = zh
          ? 'MIT 免费版缺看板/日历/评论与导 Excel，需升年付 $10/人 Premium（不限自托管行数与 API 并发）。'
          : 'Kanban/Calendar/Timeline views, row comments & Excel export require $10/user/mo annual Premium on self-hosted.';
      } else {
        brLicense = 0;
        brCost = vpsCost;
        brPlan = zh ? 'MIT OSE 自建 ($0 + $24 VPS)' : 'MIT OSE ($0 + $24 VPS)';
        brNote = zh
          ? 'MIT 核心自建永久不限行数与 API 并发，含 Grid/Form/Gallery、应用构建器（500 访客）与 75+ MCP 工具。'
          : 'MIT core self-hosts with unlimited rows & API calls, Grid/Form/Gallery, App Builder (500 users) & 75+ MCP tools.';
      }
    } else if (brNeedAdv) {
      brCost = editors * 18;
      brPlan = zh ? `Cloud Advanced ($18×${editors} 年付)` : `Cloud Adv ($18×${editors} ann)`;
      brNote = zh
        ? 'Cloud Advanced 年付 $18/人按实数累加（无席位封顶），每空间限 25 万行与最高 10 并发 API。'
        : 'Cloud Advanced ($18/user/mo annual, uncapped seats) covers SSO/Audit Logs, 250k rows & max 10 concurrent APIs.';
    } else if (brNeedPrem) {
      brCost = editors * 10;
      brPlan = zh ? `Cloud Premium ($10×${editors} 年付)` : `Cloud Prem ($10×${editors} ann)`;
      brNote = zh
        ? 'Cloud Premium 年付 $10/人解锁看板/日历/评论与导 Excel，每空间限 5 万行与 10 并发 API。'
        : 'Cloud Premium ($10/user/mo annual) unlocks all views & Excel export, capped at 50k rows & 10 concurrent APIs.';
    } else {
      brCost = 0;
      brPlan = zh ? 'Cloud Free ($0 · 限3k行)' : 'Cloud Free ($0 · 3k rows cap)';
      brNote = zh
        ? 'Baserow 云免费档仅含 Grid/Form/Gallery，每工作区严限 3,000 行与最高 10 个并发 API。'
        : 'Baserow Cloud Free includes Grid/Form/Gallery only, capped at 3,000 rows/workspace & 10 concurrent APIs.';
    }

    const ncCostLabel = zh ? `$${ncCost.toLocaleString()}/月` : `$${ncCost.toLocaleString()}/mo`;
    const brCostLabel = zh ? `$${brCost.toLocaleString()}/月` : `$${brCost.toLocaleString()}/mo`;
    const maxVal = Math.max(ncCost, brCost, 120);
    const diff = brCost - ncCost; // >0 means NocoDB cheaper; <0 means Baserow cheaper

    let deltaText: string;
    if (ncCost === 0 && brCost === 0) {
      deltaText = zh
        ? '两家云端免费档均为 $0/月（注意 NocoDB 云限 1,000 行，Baserow 云限 3,000 行）'
        : 'Both Cloud Free tiers are $0/mo (capped at 1,000 rows on NocoDB Cloud and 3,000 rows on Baserow Cloud)';
    } else if (diff === 0 && selfhost && ncLicense === 0 && brLicense === 0) {
      deltaText = zh
        ? '仅用基础表格时两家自建均约 $24/月（4 GB VPS）；Baserow 为宽松 MIT，NocoDB 为 SUL 1.0'
        : 'For basic Grid/Form self-hosting, both run ~$24/mo (4 GB VPS); Baserow ships MIT core vs NocoDB SUL 1.0';
    } else if (diff === 0) {
      deltaText = zh
        ? `当前配置下两家月均账单恰好持平（均为 ${ncCostLabel} 年付口径）`
        : `At ${editors} ${editorWord}, both break even at ${ncCostLabel} (annual billing)`;
    } else if (diff > 0) {
      deltaText = zh
        ? `NocoDB（${ncCostLabel}）较 Baserow（${brCostLabel}）每月少花 $${diff.toLocaleString()}，年省 $${(diff * 12).toLocaleString()}`
        : `NocoDB (${ncCostLabel}) costs $${diff.toLocaleString()}/mo less than Baserow (${brCostLabel}), saving $${(diff * 12).toLocaleString()}/yr`;
    } else {
      const save = Math.abs(diff);
      deltaText = zh
        ? `Baserow（${brCostLabel}）较 NocoDB（${ncCostLabel}）每月少花 $${save.toLocaleString()}，年省 $${(save * 12).toLocaleString()}`
        : `Baserow (${brCostLabel}) costs $${save.toLocaleString()}/mo less than NocoDB (${ncCostLabel}), saving $${(save * 12).toLocaleString()}/yr`;
    }

    return {
      sliderFormatted: zh ? `${editors} 名编辑` : `${editors} ${editorWord}`,
      bars: [
        {
          id: 'nocodb',
          name: 'NocoDB',
          planBadge: ncPlan,
          costLabel: ncCostLabel,
          monthlyUsd: ncCost,
          note: ncNote,
          percent: Math.max(6, (ncCost / maxVal) * 100),
          dot: rlsAudit ? 'caution' : 'good',
          tone: diff >= 0 ? 'ink' : 'muted',
        },
        {
          id: 'baserow',
          name: 'Baserow',
          planBadge: brPlan,
          costLabel: brCostLabel,
          monthlyUsd: brCost,
          note: brNote,
          percent: Math.max(6, (brCost / maxVal) * 100),
          dot: brNeedPrem && !brNeedAdv && selfhost ? 'caution' : 'good',
          tone: diff < 0 ? 'ink' : 'muted',
        },
      ],
      deltaText,
      copyText: zh
        ? `NocoDB 对比 Baserow（${editors} 名编辑，${selfhost ? '自建' : '云端'}${kanbanViews ? '，看板/导出' : ''}${ssoFieldAcl ? '，SSO/权限' : ''}${rlsAudit ? '，RLS/审计' : ''}）：NocoDB ${ncCostLabel}（${ncPlan}）对 Baserow ${brCostLabel}（${brPlan}）。https://dceniac.com/zh/oss/vs/nocodb-vs-baserow/`
        : `NocoDB vs Baserow (${editors} ${editorWord}, ${selfhost ? 'Self-Host' : 'Cloud'}${kanbanViews ? ', Kanban/Excel' : ''}${ssoFieldAcl ? ', SSO/ACL' : ''}${rlsAudit ? ', RLS/Audit' : ''}): NocoDB ${ncCostLabel} (${ncPlan}) vs Baserow ${brCostLabel} (${brPlan}). https://dceniac.com/oss/vs/nocodb-vs-baserow/`,
    };
  }

  // =========================================================================
  // 9. n8n vs Zapier
  // =========================================================================
  if (slug === 'n8n-vs-zapier') {
    const runsK = sliderValue;
    const multiStep = toggles.multiStep ?? true;
    const selfhost = toggles.selfhost ?? true;
    const teamSso = toggles.teamSso ?? false;
    const startup = toggles.startup ?? false;

    const stepsPerRun = multiStep ? 5 : 2;
    const tasks = runsK * 1000 * stepsPerRun;
    const tasksK = runsK * stepsPerRun;
    const vpsCost = 24;
    const eurToUsd = 1.08;

    const ZAPIER_PRO_ANNUAL: readonly [number, number][] = [
      [2000, 49],
      [5000, 89],
      [10000, 129],
      [20000, 189],
      [50000, 289],
      [100000, 489],
      [200000, 769],
      [300000, 1069],
      [400000, 1269],
      [500000, 1499],
    ];
    const ZAPIER_TEAM_ANNUAL: readonly [number, number][] = [
      [2000, 69],
      [5000, 119],
      [10000, 169],
      [20000, 249],
      [50000, 399],
      [100000, 599],
      [200000, 999],
      [300000, 1199],
      [400000, 1399],
      [500000, 1799],
    ];

    const tierList = teamSso ? ZAPIER_TEAM_ANNUAL : ZAPIER_PRO_ANNUAL;
    const matchedTier = tierList.find(([cap]) => cap >= tasks) ?? tierList[tierList.length - 1];
    const [zpTierTasks, zpCost] = matchedTier;
    const zpTierK = `${zpTierTasks / 1000}K`;
    const zpPlan = teamSso
      ? zh
        ? `Team ${zpTierK} 年付（含25席+SAML）`
        : `Team ${zpTierK} Annual (25u + SAML)`
      : zh
        ? `Professional ${zpTierK} 年付（限1席）`
        : `Professional ${zpTierK} Annual (1 seat)`;
    const zpCostLabel = zh ? `$${zpCost.toLocaleString()}/月` : `$${zpCost.toLocaleString()}/mo`;
    const zpNote = zh
      ? `${runsK}k 次运行 × ${stepsPerRun} 步 = ${tasksK}k Tasks/月，落入 Zapier ${zpTierK} 阶梯（月付账单比年付再高约 50%）。`
      : `${runsK}k runs × ${stepsPerRun} action steps = ${tasksK}k tasks/mo, landing on Zapier’s ${zpTierK}-task annual tier (monthly billing runs ~50% higher).`;

    let n8nCost: number | null = vpsCost;
    let n8nPlan = '';
    let n8nCostLabel = '';
    let n8nNote = '';

    if (selfhost) {
      if (!teamSso) {
        n8nCost = vpsCost;
        n8nPlan = zh ? 'Community 自建 ($24 VPS)' : 'Community Self-Host ($24 VPS)';
        n8nCostLabel = zh ? '$24/月 (VPS)' : '$24/mo (VPS)';
        n8nNote = zh
          ? 'SUL 1.0 内部自用 $0 授权费，不限执行次数与每流步数（单人个人工作区，不含共享项目与 SSO）。'
          : 'SUL 1.0 internal self-hosting has $0 software fee with unlimited runs & steps (single-owner workspace, no SSO).';
      } else if (runsK > 40) {
        const quote = zh ? 'Enterprise（超4万次执行询价）' : 'Enterprise (>40k runs quote)';
        n8nCost = null;
        n8nPlan = quote;
        n8nCostLabel = quote;
        n8nNote = zh
          ? '自建 Business（€667/月年付）标准配额含 40,000 次月执行；更高团队合规并发需联系官方扩展或签 Enterprise。'
          : 'Self-hosted Business (€667/mo annual) bundles 40,000 monthly executions; higher SSO volumes require expansion or Enterprise quotes.';
      } else if (startup) {
        n8nCost = Math.round(333.5 * eurToUsd) + vpsCost; // ~$384/mo
        n8nPlan = zh ? 'Startup 五折自建 (~€333.50 + $24 VPS)' : 'Startup 50% Off (~€333.50 + $24 VPS)';
        n8nCostLabel = zh ? `~$${n8nCost}/月` : `~$${n8nCost}/mo`;
        n8nNote = zh
          ? '<20 人初创享 Business 半价（约 €333.50/月年付 ≈ $360 + $24 VPS），含 4 万次整条执行、6 共享项目与 SAML/LDAP SSO。'
          : 'Under-20-staff Startup halves Business to ~€333.50/mo annual (~$360 + $24 VPS) with 40k executions, 6 shared projects & SAML SSO.';
      } else {
        n8nCost = Math.round(667 * eurToUsd) + vpsCost; // ~$744/mo
        n8nPlan = zh ? 'Business 自建 (€667/月年付 + $24 VPS)' : 'Biz Self-Host (€667/mo ann + $24 VPS)';
        n8nCostLabel = zh ? `~$${n8nCost}/月` : `~$${n8nCost}/mo`;
        n8nNote = zh
          ? '自建 Business 年付 €667/月（≈$720 + $24 VPS）含 4 万次执行、共享项目与 SAML SSO（<100 员工）。'
          : 'Self-hosted Business (€667/mo annual ≈ $720 + $24 VPS) covers 40k executions, shared projects & SAML SSO (<100 staff).';
      }
    } else if (teamSso) {
      const quote = zh ? 'Cloud Enterprise（云端SSO询价）' : 'Cloud Enterprise (Custom quote)';
      n8nCost = null;
      n8nPlan = quote;
      n8nCostLabel = quote;
      n8nNote = zh
        ? 'n8n 云端 Starter/Pro 含 1–3 个共享项目但不含 SAML SSO，云端 SAML SSO 须联系销售签 Enterprise。'
        : 'n8n Cloud Starter/Pro include 1–3 shared projects without SAML; Cloud SAML SSO requires an Enterprise quote.';
    } else if (runsK <= 2) {
      n8nCost = 22;
      n8nPlan = zh ? 'Cloud Starter (€20/月年付 ≈ $22)' : 'Cloud Starter (€20/mo ann ≈ $22)';
      n8nCostLabel = zh ? '~$22/月' : '~$22/mo';
      n8nNote = zh
        ? 'Cloud Starter（€20/月年付）含 2,500 次不限步数工作流执行与 1 个共享项目。'
        : 'n8n Cloud Starter (€20/mo annual) covers up to 2,500 multi-step workflow executions and 1 shared project.';
    } else if (runsK <= 10) {
      n8nCost = 54;
      n8nPlan = zh ? 'Cloud Pro (€50/月年付 ≈ $54)' : 'Cloud Pro (€50/mo ann ≈ $54)';
      n8nCostLabel = zh ? '~$54/月' : '~$54/mo';
      n8nNote = zh
        ? 'Cloud Pro（€50/月年付）含 10,000 次不限步数执行与 3 个共享项目（同量级 5 步流在 Zapier 已达 5 万 Tasks）。'
        : 'n8n Cloud Pro (€50/mo annual) covers 10,000 multi-step executions and 3 shared projects.';
    } else {
      const quote = zh ? 'Cloud 高执行包 / 建议转 $24 自建' : 'Cloud >10k pack (or $24 VPS CE)';
      n8nCost = null;
      n8nPlan = quote;
      n8nCostLabel = quote;
      n8nNote = zh
        ? '超过 1 万次月执行超出 €50 基础 Pro 卡，需加购更高云配额包或直接勾选“自建 VPS”跑无限次数。'
        : 'Past 10,000 monthly runs exceeds base €50 Cloud Pro; select a higher Cloud execution tier or toggle $24 VPS self-hosting for unlimited runs.';
    }

    const maxVal = Math.max(n8nCost ?? 0, zpCost, 200);
    let deltaText: string;
    if (n8nCost === null) {
      deltaText = zh
        ? `当前选项下 n8n 需 ${n8nCostLabel}；Zapier 对应 ${zpPlan} 为 ${zpCostLabel}（${tasksK}k Tasks/月）。`
        : `Under these settings n8n uses ${n8nCostLabel}; Zapier ${zpPlan} is ${zpCostLabel} (${tasksK}k tasks/mo).`;
    } else if (zpCost > n8nCost) {
      const save = zpCost - n8nCost;
      deltaText = zh
        ? `${tasksK}k 月度动作下：n8n（${n8nCostLabel}）较 Zapier（${zpCostLabel}）每月省约 $${save.toLocaleString()}，年省约 $${(save * 12).toLocaleString()}`
        : `At ${tasksK}k monthly action steps: n8n (${n8nCostLabel}) saves ~$${save.toLocaleString()}/mo (~$${(save * 12).toLocaleString()}/yr) vs Zapier (${zpCostLabel})`;
    } else if (zpCost < n8nCost) {
      const save = n8nCost - zpCost;
      deltaText = zh
        ? `低任务量且刚需 SAML SSO 时：Zapier Team（${zpCostLabel}）反而比 n8n（${n8nCostLabel}）每月少花约 $${save.toLocaleString()}`
        : `At low task volume (${tasksK}k tasks) with SAML SSO: Zapier Team (${zpCostLabel}) costs ~$${save.toLocaleString()}/mo less than n8n (${n8nCostLabel})`;
    } else {
      deltaText = zh
        ? `当前参数下两家月均估算持平（约 ${zpCostLabel}）`
        : `At ${tasksK}k monthly tasks, both land at the same ~${zpCostLabel} estimate`;
    }

    const n8nCopy = n8nCost === null ? n8nCostLabel : `${n8nCostLabel} (${n8nPlan})`;
    return {
      sliderFormatted: zh ? `${runsK}k 次运行 (${tasksK}k 步)` : `${runsK}k runs (${tasksK}k steps)`,
      bars: [
        {
          id: 'n8n',
          name: 'n8n',
          planBadge: n8nPlan,
          costLabel: n8nCostLabel,
          monthlyUsd: n8nCost,
          note: n8nNote,
          percent: n8nCost === null ? 0 : Math.max(6, (n8nCost / maxVal) * 100),
          dot: n8nCost === null || (n8nCost > zpCost) ? 'caution' : 'good',
          tone: n8nCost !== null && n8nCost <= zpCost ? 'ink' : 'muted',
        },
        {
          id: 'zapier',
          name: zh ? 'Zapier (年付阶梯)' : 'Zapier (Annual)',
          planBadge: zpPlan,
          costLabel: zpCostLabel,
          monthlyUsd: zpCost,
          note: zpNote,
          percent: Math.max(6, (zpCost / maxVal) * 100),
          dot: n8nCost !== null && zpCost > n8nCost ? 'caution' : 'good',
          tone: n8nCost !== null && zpCost < n8nCost ? 'ink' : 'muted',
        },
      ],
      deltaText,
      copyText: zh
        ? `n8n 对比 Zapier（${runsK}k 次运行 × ${stepsPerRun} 步 = ${tasksK}k Tasks，${selfhost ? '自建' : '云端'}${teamSso ? '，SAML团队' : ''}）：n8n ${n8nCopy} 对 Zapier ${zpCostLabel}（${zpPlan}）。https://dceniac.com/zh/oss/vs/n8n-vs-zapier/`
        : `n8n vs Zapier (${runsK}k runs × ${stepsPerRun} steps = ${tasksK}k tasks, ${selfhost ? 'Self-Host' : 'Cloud'}${teamSso ? ', SAML Team' : ''}): n8n ${n8nCopy} vs Zapier ${zpCostLabel} (${zpPlan}). https://dceniac.com/oss/vs/n8n-vs-zapier/`,
    };
  }

  // =========================================================================
  // 10. Firecrawl vs Crawl4AI
  // =========================================================================
  if (slug === 'firecrawl-vs-crawl4ai') {
    const pagesK = sliderValue;
    const selfhost = toggles.selfhost ?? false;
    const jsonExtract = !selfhost && !!toggles.jsonExtract;
    const hard = !selfhost && !jsonExtract && !!toggles.hard;
    const plain = !selfhost && !jsonExtract && !hard && !!toggles.plain;
    const annual = toggles.annual ?? true;
    const enterpriseSso = !selfhost && !!toggles.enterpriseSso;

    const pages = pagesK * 1000;
    // /scrape with JSON adds four Firecrawl credits. Crawl4AI extract is a
    // standalone call including 5,000 model tokens, independent of rendering.
    const fcRate = jsonExtract ? 5 : 1;
    const fcCredits = pages * fcRate;
    const c4Rate = jsonExtract || hard ? 3 : plain ? 0.1 : 0.8;
    const c4Credits = Math.round(pages * c4Rate);
    const credits = (n: number) => n.toLocaleString('en-US') + (zh ? ' 积分' : ' credits');
    const workload = jsonExtract ? (zh ? 'JSON 提取' : 'JSON extraction')
      : hard ? (zh ? '高难度页面' : 'Hard pages')
      : plain ? (zh ? '静态 HTML' : 'Static HTML') : (zh ? '浏览器渲染' : 'Browser rendering');

    let fcCost: number | null;
    let fcPlan: string;
    let fcCostLabel: string;
    let fcNote: string;
    let upgradeNote: string | undefined;

    let c4Cost: number | null;
    let c4Plan: string;
    let c4CostLabel: string;
    let c4Note: string;

    if (selfhost) {
      fcCost = pagesK <= 100 ? 48 : 96;
      fcPlan = zh ? 'AGPL-3.0 自建（7 服务栈）' : 'AGPL-3.0 Self-Host (7-service)';
      fcCostLabel = zh ? `~$${fcCost}/月 (VPS)` : `~$${fcCost}/mo (VPS)`;
      fcNote = enterpriseSso
        ? zh
          ? '自建无原生 SSO，需前置反代鉴权；含 FoundationDB + RabbitMQ + Playwright 等 7 服务，且不含云端 Browser/Agent 与反爬代理。'
          : 'Self-hosting omits Enterprise SSO (add an auth proxy), Cloud Browser/Agent & anti-bot proxies while running 7 Docker services incl. FoundationDB.'
        : zh
          ? '官方 docker-compose 含 FoundationDB、RabbitMQ、Postgres、Redis 与 Playwright 等 7 容器（不含云端增强反爬代理与自备抽取模型费）。'
          : 'Runs 7 Docker services (Playwright, API, Redis, RabbitMQ, Postgres & FoundationDB); excludes Cloud anti-bot proxies & LLM keys.';

      c4Cost = pagesK <= 100 ? 24 : 48;
      c4Plan = zh ? 'Apache-2.0 自建（单容器）' : 'Apache-2.0 Self-Host (1 container)';
      c4CostLabel = zh ? `~$${c4Cost}/月 (VPS)` : `~$${c4Cost}/mo (VPS)`;
      c4Note = zh
        ? 'Apache-2.0 宽松许可 + 单容器部署（0.9.0+ 强制设 CRAWL4AI_API_TOKEN 鉴权）；困难反爬站需自购住宅代理与抽取模型 API。'
        : 'Permissive Apache-2.0 single-container Docker image (0.9.0+ requires CRAWL4AI_API_TOKEN); bring your own proxies & LLM keys.';
    } else if (enterpriseSso) {
      fcCost = null;
      fcPlan = zh ? 'Cloud Enterprise（SSO/零留存询价）' : 'Cloud Enterprise (SSO quote)';
      fcCostLabel = zh ? 'Enterprise（联系销售报价）' : 'Enterprise (Custom quote)';
      fcNote = zh ? '向 Firecrawl 确认企业单点登录、数据保留和用量条款。'
        : 'Ask Firecrawl to confirm SSO, retention terms and usage allowances.';

      c4Cost = null;
      c4Plan = zh ? 'Crawl4AI Enterprise（定制询价）' : 'Crawl4AI Enterprise (Custom quote)';
      c4CostLabel = zh ? 'Enterprise（联系销售报价）' : 'Enterprise (Custom quote)';
      c4Note = zh
        ? 'Crawl4AI Cloud 企业专属 SSO/定制合规须联系官方销售，或改用单容器 Apache-2.0 自建置于内网认证网关之后。'
        : 'Crawl4AI Cloud Enterprise security/SSO uses custom quotes; alternatively self-host Apache-2.0 behind your internal auth gateway.';
    } else {
      const cycleLabel = annual ? (zh ? '年付' : 'annual') : (zh ? '月付' : 'monthly');
      let fcBreakdown = '';
      let c4Breakdown = '';
      const packPrice = 5;
      const fcTiers = [
        { name: 'Hobby', base: annual ? 16 : 19, included: 5000, packCr: 1000 },
        { name: 'Standard', base: annual ? 83 : 99, included: 100000, packCr: 2000 },
        { name: 'Growth', base: annual ? 333 : 399, included: 500000, packCr: 2500 },
        { name: 'Scale', base: annual ? 599 : 749, included: 1000000, packCr: 5000 },
      ];
      const [hobby, standard] = fcTiers;
      // A tie is still affordable on Hobby. Show the first page that makes it cost more.
      const packs = Math.floor((standard.base - hobby.base) / packPrice);
      const limit = Math.floor((hobby.included + packs * hobby.packCr) / fcRate);
      const nextHobby = formatUsd(hobby.base + (packs + 1) * packPrice);
      const nextPage = (limit + 1).toLocaleString('en-US');
      const output = jsonExtract ? 'JSON' : 'Markdown';
      upgradeNote = zh
        ? `按${annual ? '年付月均价' : '月付价'}，第 ${nextPage} 页 ${output} 会让 Hobby 多买一包积分，合计 ${nextHobby}。同样用量选 Standard 只需 ${formatUsd(standard.base)}。`
        : `At ${annual ? 'annual' : 'monthly'} rates, ${nextPage} ${output} pages trigger another credit pack on Hobby. That brings the month to ${nextHobby}, compared with ${formatUsd(standard.base)} on Standard.`;
      if (fcCredits <= 1000) {
        fcCost = 0;
        fcPlan = zh ? 'Free ($0 · 1千积分)' : 'Free ($0 · 1k credits)';
        fcCostLabel = zh ? '$0/月' : '$0/mo';
      } else {
        let bestFc = { name: 'Scale', cost: Number.POSITIVE_INFINITY, extraPacks: 0, included: 1000000 };
        for (const tier of fcTiers) {
          const extraPacks = fcCredits > tier.included ? Math.ceil((fcCredits - tier.included) / tier.packCr) : 0;
          const total = tier.base + extraPacks * packPrice;
          if (total <= bestFc.cost) {
            bestFc = { name: tier.name, cost: total, extraPacks, included: tier.included };
          }
        }
        fcCost = bestFc.cost;
        if (bestFc.extraPacks) {
          const base = formatUsd(bestFc.cost - bestFc.extraPacks * packPrice);
          fcBreakdown = zh ? ` 基础费 ${base} + ${bestFc.extraPacks} 包 × ${formatUsd(packPrice)}。`
            : ` ${base} base + ${bestFc.extraPacks} packs × ${formatUsd(packPrice)}.`;
        }
        fcPlan =
          bestFc.extraPacks > 0
            ? zh
              ? `${bestFc.name} + 加购 (${cycleLabel} · ${fmtZhCount(fcCredits)}积分)`
              : `${bestFc.name} + PAYG (${cycleLabel} · ${(fcCredits / 1000).toLocaleString()}k cr)`
            : zh
              ? `${bestFc.name} (${cycleLabel} · ${fmtZhCount(bestFc.included)}积分)`
              : `${bestFc.name} (${cycleLabel} · ${(bestFc.included / 1000).toLocaleString()}k cr)`;
        fcCostLabel = zh ? `${formatUsd(fcCost)}/月` : `${formatUsd(fcCost)}/mo`;
      }
      fcNote = (zh
        ? `${pages.toLocaleString('en-US')} 页 × ${jsonExtract ? '5（基础 1 + JSON 4）' : '1'} = ${credits(fcCredits)}。`
        : `${pages.toLocaleString('en-US')} pages × ${jsonExtract ? '5 (1 base + 4 JSON)' : '1'} = ${credits(fcCredits)}.`) + fcBreakdown;

      if (c4Credits <= 1000) {
        c4Cost = 0;
        c4Plan = zh ? 'Free ($0 · 1千积分)' : 'Free ($0 · 1k credits)';
        c4CostLabel = zh ? '$0/月' : '$0/mo';
      } else {
        const c4Tiers = [
          { name: 'Starter', base: annual ? 8.33 : 10, included: 10000, extraPerK: 1.0 },
          { name: 'Builder', base: annual ? 82.5 : 99, included: 125000, extraPerK: 0.79 },
          { name: 'Scale', base: annual ? 415.83 : 499, included: 750000, extraPerK: 0.67 },
        ];
        // Budget for a fresh balance. Top-ups start at $10 and unused extras carry forward.
        // https://crawl4ai.com/docs/credits
        const bestC4 = c4Tiers.map(tier => {
          const extra = Math.max(0, c4Credits - tier.included);
          const topUp = extra ? Math.max(10, Math.ceil(extra * Math.round(tier.extraPerK * 100) / 1000) / 100) : 0;
          return { ...tier, cost: roundCents(tier.base + topUp), topUp };
        }).reduce((a, b) => a.cost < b.cost ? a : b);
        c4Cost = bestC4.cost;
        if (bestC4.topUp) {
          c4Breakdown = zh ? ` 基础费 ${formatUsd(bestC4.base)} + 加购 ${formatUsd(bestC4.topUp)}（最低 $10，余额可结转）。`
            : ` ${formatUsd(bestC4.base)} base + ${formatUsd(bestC4.topUp)} top-up ($10 minimum, unused extras roll over).`;
        }
        c4Plan =
          bestC4.topUp > 0
            ? zh
              ? `${bestC4.name} + 加购 (${cycleLabel} · ${fmtZhCount(c4Credits)}积分)`
              : `${bestC4.name} + PAYG (${cycleLabel} · ${(c4Credits / 1000).toLocaleString()}k cr)`
            : zh
              ? `${bestC4.name} (${cycleLabel} · ${fmtZhCount(bestC4.included)}积分)`
              : `${bestC4.name} (${cycleLabel} · ${(bestC4.included / 1000).toLocaleString()}k cr)`;
        c4CostLabel = zh ? `${formatUsd(c4Cost)}/月` : `${formatUsd(c4Cost)}/mo`;
      }
      c4Note = (zh
        ? `${workload}，${pages.toLocaleString('en-US')} 页 × ${c4Rate} = ${credits(c4Credits)}。`
        : `${workload} · ${pages.toLocaleString('en-US')} pages × ${c4Rate} = ${credits(c4Credits)}.`) + c4Breakdown;
    }

    const maxVal = Math.max(fcCost ?? 0, c4Cost ?? 0, 120);
    let deltaText: string;
    if (fcCost === null || c4Cost === null) {
      deltaText = zh ? '两家企业单点登录的费用都需询价，请按相同用量索取报价。'
        : 'Ask both providers for SSO quotes covering the same usage.';
    } else if (selfhost) {
      const save = roundCents(fcCost - c4Cost);
      deltaText = zh
        ? `按示例主机预算，Crawl4AI 每月少花约 ${formatUsd(save)}。请另计运维、代理和模型用量。`
        : `Crawl4AI costs about ${formatUsd(save)} less per month on these example servers. Budget separately for upkeep, proxies and models.`;
    } else if (fcCost !== c4Cost) {
      const lower = fcCost < c4Cost ? 'Firecrawl' : 'Crawl4AI';
      const save = formatUsd(Math.abs(fcCost - c4Cost));
      deltaText = zh
        ? `按${annual ? '年付月均价' : '月付价'}和零初始余额估算，${lower} 这个月少花 ${save}。`
        : `${lower} costs ${save} less this month at ${annual ? 'annual rates' : 'monthly rates'}, starting with no spare credits.`;
    } else {
      deltaText = zh ? `两家本月估算相同，均为 ${fcCostLabel}。` : `Both estimates come to ${fcCostLabel}.`;
    }

    return {
      sliderFormatted: zh ? `每月 ${fmtZhCount(pages)}页` : `${pagesK}k pages/mo`,
      upgradeNote,
      bars: [
        {
          id: 'firecrawl',
          name: 'Firecrawl',
          planBadge: fcPlan,
          costLabel: fcCostLabel,
          monthlyUsd: fcCost,
          creditLabel: selfhost || enterpriseSso ? undefined : credits(fcCredits),
          note: fcNote,
          percent: fcCost === null ? 0 : Math.max(6, (fcCost / maxVal) * 100),
          dot: fcCost === null || selfhost || jsonExtract ? 'caution' : 'good',
          tone: fcCost !== null && c4Cost !== null && fcCost <= c4Cost ? 'ink' : 'muted',
        },
        {
          id: 'crawl4ai',
          name: 'Crawl4AI',
          planBadge: c4Plan,
          costLabel: c4CostLabel,
          monthlyUsd: c4Cost,
          creditLabel: selfhost || enterpriseSso ? undefined : credits(c4Credits),
          note: c4Note,
          percent: c4Cost === null ? 0 : Math.max(6, (c4Cost / maxVal) * 100),
          dot: 'good',
          tone: c4Cost !== null && (fcCost === null || c4Cost < fcCost) ? 'ink' : 'muted',
        },
      ],
      deltaText,
      copyText: [
        `Firecrawl vs Crawl4AI · ${zh ? fmtZhCount(pages) + '页/月' : pagesK + 'k pages/mo'} · ${selfhost
          ? (zh ? '自建主机示例' : 'Self-hosted servers only')
          : enterpriseSso ? 'Enterprise SSO' : workload + (annual ? (zh ? '，年付' : ', annual') : (zh ? '，月付' : ', monthly'))}`,
        `Firecrawl ${fcCostLabel} (${fcPlan})`,
        `Crawl4AI ${c4CostLabel} (${c4Plan})`,
        ...(!selfhost && !enterpriseSso ? [fcNote, c4Note] : []),
        `https://dceniac.com/${zh ? 'zh/' : ''}oss/vs/firecrawl-vs-crawl4ai/`,
      ].join('\\n'),
    };
  }

  // =========================================================================
  // 11. Pipecat vs LiveKit
  // =========================================================================
  if (slug === 'pipecat-vs-livekit') {
    const minsK = sliderValue;
    const selfhost = toggles.selfhost ?? false;
    const video = toggles.video ?? false;
    const outbound = toggles.outbound ?? false;
    const telephony = outbound || !!toggles.telephony;
    const hipaaRbac = toggles.hipaaRbac ?? false;

    const mins = minsK * 1000;

    let pcCost: number | null;
    let pcPlan: string;
    let pcCostLabel: string;
    let pcNote: string;

    let lkCost: number;
    let lkPlan: string;
    let lkCostLabel: string;
    let lkNote: string;

    if (selfhost) {
      const selfUnpricedZh = [
        video ? '视频 Egress/高配 SFU' : '',
        telephony ? '外部 PSTN 线路费' : '',
        hipaaRbac ? '自建 HIPAA 合规运维' : '',
      ].filter(Boolean);
      const selfUnpricedEn = [
        video ? 'video Egress/SFU scale' : '',
        telephony ? 'SIP/PSTN carrier trunks' : '',
        hipaaRbac ? 'HIPAA compliance ops' : '',
      ].filter(Boolean);
      const extraWarnZh = selfUnpricedZh.length > 0 ? `；当前仅算基础算力，另须自付${selfUnpricedZh.join('、')}` : '';
      const extraWarnEn = selfUnpricedEn.length > 0 ? `; excludes ${selfUnpricedEn.join(', ')}` : '';

      pcCost = minsK <= 20 ? 30 : 65;
      pcPlan = zh ? 'BSD-2 自建（Python 流水线）' : 'BSD-2 Self-Host (Python worker)';
      pcCostLabel = zh ? `~$${pcCost}/月 (算力)` : `~$${pcCost}/mo (compute)`;
      pcNote = zh
        ? `BSD-2-Clause 开源框架本身 $0（不含自带 STT/LLM/TTS 费用）；须自配 Daily/LiveKit/SmallWebRTC 传输与电话中继${extraWarnZh}。`
        : `BSD-2-Clause framework is $0 (excl. BYO STT/LLM/TTS); pair with Daily, LiveKit, SmallWebRTC or Twilio Media Streams${extraWarnEn}.`;

      lkCost = minsK <= 20 ? 40 : 85;
      lkPlan = zh ? 'Apache-2.0 自建（Server+Redis）' : 'Apache-2.0 Self-Host (SFU+Redis)';
      lkCostLabel = zh ? `~$${lkCost}/月 (主机)` : `~$${lkCost}/mo (infra)`;
      lkNote = zh
        ? `Apache-2.0 自建含 LiveKit Server + Redis + Agents（不含自带模型推理）；需独立域名、UDP 50000–60000，录制时按负载配置 Egress，每个实例建议至少 4 核 4 GB${extraWarnZh}。`
        : `Apache-2.0 Server + Redis + Agents (excl. BYO inference); requires domain, UDP 50000–60000, and at least 4 CPUs and 4 GB per Egress instance${extraWarnEn}.`;
    } else {
      const inbound = telephony && !outbound ? mins : 0;
      const buildOk = !hipaaRbac && !video && mins <= 1000 && liveKitInbound(inbound, 'Build') !== null;
      const plan = hipaaRbac || mins >= 50000 ? 'Scale' : buildOk ? 'Build' : 'Ship';
      const lkTel = liveKitInbound(inbound, plan) ?? 0;
      if (hipaaRbac) {
        pcCost = null;
        pcPlan = zh ? 'Pipecat Enterprise（自托管集群）' : 'Pipecat Enterprise (BYOC K8s)';
        pcCostLabel = zh ? 'Enterprise（联系销售报价）' : 'Enterprise (Custom quote)';
        pcNote = zh
          ? 'Pipecat Enterprise 支持把数据面装进自有 Kubernetes 集群（控制面由 Daily 托管），合规条款须联系 Daily 定制报价。'
          : 'Pipecat Enterprise deploys a self-hosted Kubernetes region under Pipecat Cloud’s control plane on custom org contracts.';

        const lkBvc = Math.max(0, mins - 10000) * 0.0012;
        lkCost = roundCents(500 + Math.max(0, mins - 50000) * 0.01 + lkTel + lkBvc);
        lkPlan = zh ? 'Scale ($500/月起 · 含5万分)' : 'Scale ($500/mo · 50k min)';
        lkCostLabel = zh ? `${formatUsd(lkCost)}/月` : `${formatUsd(lkCost)}/mo`;
        lkNote = zh
          ? `Scale 档起包含 HIPAA/RBAC 与区域锁定（含 5 万会话分钟与 1 万分 Krisp BVC，超出 $0.0012/分${video ? '，视频流量另计' : ''}；控制台 SSO 须另签 Enterprise，推理另计）。`
          : `Scale unlocks HIPAA, RBAC & region pinning (50k agent min + 10k Krisp BVC incl., $0.0012/min after${video ? '; video transfer extra' : ''}; UI SSO needs Enterprise, inference extra).`;
      } else {
        const compute = mins * (video ? 0.02 : 0.01);
        const transport = video ? mins * 0.004 : 0;
        const krisp = mins > 10000 ? (mins - 10000) * 0.0015 : 0;
        const pcTel = telephony ? mins * 0.018 : 0;
        pcCost = roundCents(compute + transport + krisp + pcTel);
        pcPlan = video
          ? zh
            ? 'Cloud agent-2x ($0.02/分+视频)'
            : 'Cloud agent-2x ($0.02/min + video)'
          : zh
            ? 'Cloud agent-1x ($0.01/分·1:1免费)'
            : 'Cloud agent-1x ($0.01/min · free 1:1)';
        pcCostLabel = zh ? `${formatUsd(pcCost)}/月` : `${formatUsd(pcCost)}/mo`;
        pcNote = zh
          ? `$0 月租保底且不限并发；1:1 语音免传输费，Krisp VIVA 前 1 万分免费（超出 $0.0015/分）${telephony ? '，Daily 电话约 $0.018/分' : ''}（常驻预热与自带 STT/LLM/TTS 另计）。`
          : `$0 base fee & unlimited concurrency; 1:1 Daily voice is free, Krisp VIVA free <=10k min ($0.0015/min after)${telephony ? ', Daily PSTN ~$0.018/min' : ''} (warm min-agents & BYO STT/LLM/TTS extra).`;

        if (buildOk) {
          lkCost = roundCents(lkTel);
          lkPlan = zh ? 'Build ($0 · 含1千分/限5并发)' : 'Build ($0 · 1k min / 5 conc)';
          lkCostLabel = zh ? `${formatUsd(lkCost)}/月` : `${formatUsd(lkCost)}/mo`;
          lkNote = zh
            ? `Build 免费档含 1,000 分钟、1 个免费美国号码及普通降噪（限 5 并发且无防冷启动预热；Krisp BVC 限 100 分钟）。`
            : `Build $0 covers 1,000 agent min, 1 free number & Enhanced NC (5 concurrent max, no warm slots; Krisp BVC caps at 100 min).`;
        } else if (mins < 50000) {
          const lkBvc = Math.max(0, mins - 1000) * 0.0012;
          lkCost = roundCents(50 + Math.max(0, mins - 5000) * 0.01 + lkTel + lkBvc);
          lkPlan = zh ? 'Ship ($50/月 · 含5千分/限20并发)' : 'Ship ($50/mo · 5k min / 20 conc)';
          lkCostLabel = zh ? `${formatUsd(lkCost)}/月` : `${formatUsd(lkCost)}/mo`;
          lkNote = zh
            ? `Ship 月租 $50 含 5,000 分钟（超出 $0.01/分）与 1,000 分 Krisp BVC（超出 $0.0012/分），限 20 并发${video ? '（视频流量/Egress 另计）' : ''}；STT/LLM/TTS 另计。`
            : `Ship starts at $50/mo incl. 5k agent min ($0.01/min overage, 20 conc max) + 1k Krisp BVC ($0.0012/min after${video ? '; video transfer/Egress extra' : ''}); inference extra.`;
        } else {
          const lkBvc = Math.max(0, mins - 10000) * 0.0012;
          lkCost = roundCents(500 + Math.max(0, mins - 50000) * 0.01 + lkTel + lkBvc);
          lkPlan = zh ? 'Scale ($500/月 · 含5万分)' : 'Scale ($500/mo · 50k min)';
          lkCostLabel = zh ? `${formatUsd(lkCost)}/月` : `${formatUsd(lkCost)}/mo`;
          lkNote = zh
            ? `Scale 月租 $500 含 50,000 分钟（超出 $0.01/分，最多 600 并发）与 1 万分 Krisp BVC（超出 $0.0012/分${video ? '，视频流量另计' : ''}）；推理另计。`
            : `Scale starts at $500/mo incl. 50k agent min ($0.01/min overage, up to 600 conc) + 10k Krisp BVC ($0.0012/min after${video ? '; video transfer extra' : ''}); inference extra.`;
        }
      }
      if (inbound) {
        lkNote += zh
          ? ` 美国本地来电已扣除套餐内额度，超额费用为 ${formatUsd(lkTel)}。`
          : ` US local inbound overage after included minutes is ${formatUsd(lkTel)}.`;
      }
    }
    if (outbound && !selfhost) {
      const carrier = zh ? '外呼需第三方 SIP 报价' : 'Outbound calls need a third-party SIP quote';
      const detail = zh
        ? 'LiveKit 自有号码仅支持来电。请先确认 SIP 中继和运营商报价，再比较总价。'
        : 'LiveKit numbers only receive calls. Confirm SIP trunk and carrier charges before comparing totals.';
      return {
        sliderFormatted: zh ? `每月 ${fmtZhCount(mins)}分钟` : `${minsK}k min/mo`,
        bars: [
          { id: 'pipecat', name: 'Pipecat', planBadge: pcPlan, costLabel: pcCostLabel, monthlyUsd: null, note: pcNote, percent: 0, dot: 'caution', tone: 'muted' },
          { id: 'livekit', name: 'LiveKit', planBadge: 'SIP', costLabel: carrier, monthlyUsd: null, note: detail, percent: 0, dot: 'caution', tone: 'muted' },
        ],
        deltaText: detail,
        copyText: zh
          ? `每月 ${fmtZhCount(mins)} 分钟外呼，Pipecat ${pcCostLabel}，LiveKit ${carrier}。https://dceniac.com/zh/oss/vs/pipecat-vs-livekit/`
          : `Pipecat vs LiveKit (${minsK}k outbound minutes/month). Pipecat ${pcCostLabel}. ${carrier} for LiveKit. https://dceniac.com/oss/vs/pipecat-vs-livekit/`,
      };
    }
    const maxVal = Math.max(pcCost ?? 0, lkCost, 120);
    let deltaText: string;
    if (pcCost === null) {
      deltaText = zh
        ? `合规/RBAC 模式下：Pipecat 须签 ${pcCostLabel}，LiveKit Cloud Scale 档明码 ${lkCostLabel}${mins <= 50000 && !telephony ? ' 起' : ''}`
        : `With HIPAA/RBAC enabled: Pipecat uses ${pcCostLabel} while LiveKit Cloud Scale lists ${lkCostLabel}`;
    } else if (selfhost) {
      const save = roundCents(lkCost - pcCost);
      const hasUnpriced = video || telephony || hipaaRbac;
      deltaText = zh
        ? `全自托管下两者软件费均为 $0（未计外部模型${hasUnpriced ? '、PSTN/Egress 视频与 HIPAA 合规成本' : ''}），Pipecat 单管道比 LiveKit SFU+Redis 栈省约 ${formatUsd(save)}/月基建费`
        : `Both OSS licenses are $0 (excl. AI APIs${hasUnpriced ? ', PSTN/Egress video & HIPAA ops' : ''}); Pipecat worker infra runs ~${formatUsd(save)}/mo lighter than LiveKit SFU + Redis`;
    } else if (pcCost < lkCost) {
      const save = roundCents(lkCost - pcCost);
      deltaText = zh
        ? `当前用量下 Pipecat Cloud（${pcCostLabel}）较 LiveKit Cloud（${lkCostLabel}）每月少花 ${formatUsd(save)}（无月租且不限并发）`
        : `At ${minsK}k min/mo on Cloud: Pipecat (${pcCostLabel}) saves ${formatUsd(save)}/mo vs LiveKit (${lkCostLabel}) with $0 base fee & unlimited concurrency`;
    } else if (lkCost < pcCost) {
      const save = roundCents(pcCost - lkCost);
      const reasonZh = telephony ? '按美国本地来电和降噪费率估算' : video ? '含打包会话分钟，未计视频流量' : 'Krisp BVC 超额费率更低 ($0.0012 对 $0.0015)';
      const reasonEn = telephony ? 'for US local inbound calls with noise suppression' : video ? 'via bundled agent minutes (excl. video transfer)' : 'via lower Krisp BVC overage ($0.0012 vs $0.0015/min)';
      deltaText = zh
        ? `当前用量下 LiveKit Cloud（${lkCostLabel}）较 Pipecat Cloud（${pcCostLabel}）每月少花 ${formatUsd(save)}（${reasonZh}）`
        : `At ${minsK}k min/mo on Cloud: LiveKit (${lkCostLabel}) saves ${formatUsd(save)}/mo vs Pipecat (${pcCostLabel}) ${reasonEn}`;
    } else {
      deltaText = zh
        ? `当前用量下两家云端月费持平（均为 ${pcCostLabel}；Pipecat 胜在 $0 月租与无限并发，LiveKit Ship 含 20 并发防冷启动）`
        : `At ${minsK}k min/mo, both Clouds break even at ${pcCostLabel} (Pipecat gives unlimited concurrency; LiveKit Ship includes cold-start prevention)`;
    }

    const selfhostScopeSuffixZh = selfhost && (video || telephony || hipaaRbac) ? '，纯基础算力（不含视频Egress/PSTN/HIPAA）' : '';
    const selfhostScopeSuffixEn = selfhost && (video || telephony || hipaaRbac) ? ', compute only (excl. video/PSTN/HIPAA)' : '';

    return {
      sliderFormatted: zh ? `每月 ${fmtZhCount(mins)}分钟` : `${minsK}k min/mo`,
      bars: [
        {
          id: 'pipecat',
          name: 'Pipecat',
          planBadge: pcPlan,
          costLabel: pcCostLabel,
          monthlyUsd: pcCost,
          note: pcNote,
          percent: pcCost === null ? 0 : Math.max(6, (pcCost / maxVal) * 100),
          dot: pcCost === null ? 'caution' : 'good',
          tone: pcCost !== null && pcCost <= lkCost ? 'ink' : 'muted',
        },
        {
          id: 'livekit',
          name: 'LiveKit',
          planBadge: lkPlan,
          costLabel: lkCostLabel,
          monthlyUsd: lkCost,
          note: lkNote,
          percent: Math.max(6, (lkCost / maxVal) * 100),
          dot: hipaaRbac ? 'caution' : 'good',
          tone: pcCost === null || lkCost < pcCost ? 'ink' : 'muted',
        },
      ],
      deltaText,
      copyText: zh
        ? `Pipecat 对比 LiveKit（每月 ${fmtZhCount(mins)}分钟，${selfhost ? '自建' : '云端'}${selfhost ? selfhostScopeSuffixZh : `${video ? '，多模态视频' : ''}${telephony ? '，美国本地来电' : ''}${hipaaRbac ? '，HIPAA/RBAC' : ''}`}）：Pipecat ${pcCostLabel}（${pcPlan}）对 LiveKit ${lkCostLabel}（${lkPlan}）。https://dceniac.com/zh/oss/vs/pipecat-vs-livekit/`
        : `Pipecat vs LiveKit (${minsK}k min/mo, ${selfhost ? 'Self-Host' : 'Cloud'}${selfhost ? selfhostScopeSuffixEn : `${video ? ', Video' : ''}${telephony ? ', US local inbound calls' : ''}${hipaaRbac ? ', HIPAA/RBAC' : ''}`}): Pipecat ${pcCostLabel} (${pcPlan}) vs LiveKit ${lkCostLabel} (${lkPlan}). https://dceniac.com/oss/vs/pipecat-vs-livekit/`,
    };
  }

  // =========================================================================
  // 5. Medusa vs Saleor
  // =========================================================================
  const gmv = sliderValue;
  const cloud = toggles.cloud ?? true;
  const rbac = toggles.rbac ?? false;

  const medusaCost = cloud ? (gmv > 150000 ? 299 : 99) : 35;
  const medusaPlan = rbac
    ? zh
      ? '需 Enterprise 协议（RBAC/SSO）'
      : 'Needs Enterprise Contract'
    : cloud
      ? gmv > 150000
        ? zh
          ? 'Scale ($299 · 0%抽成)'
          : 'Scale ($299 · 0% GMV)'
        : zh
          ? 'Launch ($99 · 0%抽成)'
          : 'Launch ($99 · 0% GMV)'
      : zh
        ? 'MIT 自建 (~$35 主机)'
        : 'MIT Self-Host (~$35 VM)';

  const saleorOverage = gmv > 200000 ? Math.round((gmv - 200000) * 0.008) : 0;
  const saleorCost = cloud ? 1599 + saleorOverage : 85;
  const saleorPlan = cloud
    ? zh
      ? `Saleor Cloud ($1,599${saleorOverage > 0 ? `+$${saleorOverage}` : ''})`
      : `Saleor Cloud ($1,599${saleorOverage > 0 ? ` + $${saleorOverage}` : ''})`
    : zh
      ? 'BSD-3 自建 (~$85 六服务集群)'
      : 'BSD-3 Self-Host (~$85 6-service)';

  const maxVal = Math.max(medusaCost, saleorCost, 300);
  const diff = saleorCost - medusaCost;
  const deltaText = rbac
    ? zh
      ? '提示：若不签商业合同仍坚持原生 RBAC/SSO，只能选 BSD-3 单版本全开放的 Saleor 自建'
      : 'RBAC/SSO without an Enterprise agreement blocks Medusa Core — Saleor BSD-3 unlocks permissions free'
    : cloud
      ? zh
        ? `托管云模式 Medusa Cloud 每月便宜 $${diff.toLocaleString()} 且无 GMV 抽成`
        : `Medusa Cloud costs $${diff.toLocaleString()}/mo less at $${(gmv / 1000).toFixed(0)}k GMV (0% commission)`
      : zh
        ? '全自建模式下两者软件费均为 $0；Medusa 四件套运维显著轻于 Saleor 六服务'
        : 'Both are $0 software fee when self-hosted; Medusa runs lighter (4 services vs 6)';

  return {
    sliderFormatted: zh ? `月 GMV $${gmv.toLocaleString()}` : `$${gmv.toLocaleString()}/mo GMV`,
    bars: [
      {
        id: 'medusa',
        name: 'Medusa',
        planBadge: medusaPlan,
        costLabel: rbac ? (zh ? 'Enterprise 议价' : 'Ent Required') : `$${medusaCost}/mo`,
        monthlyUsd: rbac ? null : medusaCost,
        note: rbac
          ? zh
            ? 'ENTERPRISE-LICENSE.md 规定员工分级权限与 SSO 不属 MIT，须与 MedusaJS 签约。'
            : 'RBAC & SSO are commercial-only under ENTERPRISE-LICENSE.md; requires MedusaJS agreement.'
          : cloud
            ? zh
              ? '正式线上商店按 Launch ($99) 或 Scale ($299) 档计算（另有 $29 开发测试档），成交额零抽佣。'
              : 'Live stores run Launch ($99) or Scale ($299) with 0% GMV fee ($29 Develop is for staging).'
            : zh
              ? '2 GB+ 内存服务器即可运行：服务端 + Worker + Postgres + Redis 四组件。'
              : '2 GB+ RAM minimum across server, worker, PostgreSQL and Redis.',
        percent: rbac ? 18 : Math.max(6, (medusaCost / maxVal) * 100),
        dot: rbac ? 'bad' : 'good',
        tone: rbac ? 'warn' : 'ink',
        statusBadge: rbac ? { text: zh ? '受商业条款锁定' : 'RBAC paywalled', variant: 'bad' } : undefined,
      },
      {
        id: 'saleor',
        name: 'Saleor',
        planBadge: saleorPlan,
        costLabel: `$${saleorCost.toLocaleString()}/mo`,
        monthlyUsd: saleorCost,
        note: cloud
          ? zh
            ? '商业托管最低 $1,599/月含 20 万美金月成交额，超额部分抽 0.8%。'
            : 'Commercial Cloud starts at $1,599/mo covering $200k monthly sales + 0.8% on overage.'
          : zh
            ? 'BSD-3 单版本全解锁权限无限制，但须自行搭建六套容器服务（本机约需 5 GB+ 内存）。'
            : 'BSD-3 single edition omits all feature walls, at the cost of running a 6-service stack.',
        percent: Math.max(6, (saleorCost / maxVal) * 100),
        dot: cloud && gmv < 200000 ? 'caution' : 'good',
        tone: cloud ? 'muted' : 'good',
      },
    ],
    deltaText,
    copyText: zh
      ? `Medusa 对比 Saleor（月流水 $${gmv.toLocaleString()}，${cloud ? '官方云' : '自建'}${rbac ? '，需 RBAC/SSO' : ''}）：Medusa ${rbac ? 'Enterprise 联系报价' : `$${medusaCost}/月`} 对 Saleor $${saleorCost}/月。https://dceniac.com/zh/oss/vs/medusa-vs-saleor/`
      : `Medusa vs Saleor ($${gmv.toLocaleString()}/mo GMV${cloud ? ', Cloud' : ', Self-Host'}${rbac ? ', RBAC needed' : ''}): Medusa ${rbac ? 'Enterprise quote' : `$${medusaCost}/mo`} vs Saleor $${saleorCost}/mo. https://dceniac.com/oss/vs/medusa-vs-saleor/`,
  };
}
