import type { OssVerdict } from '@/types/oss';
import type { Language } from '@/lib/i18n-path';
import type { SourceCitationData } from '@/components/motion/MotionPrimitives';

export type AuditGroup = 'all' | 'license' | 'pricing';

export interface VsPreset {
  id: string;
  labelEn: string;
  labelZh: string;
  sliderValue: number;
  toggles: Record<string, boolean>;
}

export interface VsToggleDef {
  key: string;
  labelEn: string;
  labelZh: string;
  hintEn: string;
  hintZh: string;
  defaultValue: boolean;
}

export interface VsCalcBarView {
  id: string;
  name: string;
  planBadge: string;
  costLabel: string;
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
  deltaText: string;
  copyText: string;
}

export interface VsSideView {
  id: string;
  name: string;
  monogram: string;
  projectId?: string;
  winnerBadge: string;
  tagline: string;
  highlighted?: boolean;
  pricePills: string[];
  chooseIf: string[];
  watchOut: string[];
  ctaLabel: string;
  ctaUrl: string;
  ctaSponsored?: boolean;
  secondaryLabel: string;
  secondaryUrl: string;
  disclosure: string;
}

export interface VsMatrixRowView {
  group: 'license' | 'pricing';
  dimension: string;
  citations: SourceCitationData[];
  leftVerdict: OssVerdict;
  leftHeadline: string;
  leftDetail: string;
  rightVerdict: OssVerdict;
  rightHeadline: string;
  rightDetail: string;
}

export interface VsComparisonSummary {
  slug: string;
  href: string;
  title: string;
  subtitle: string;
  categoryId: string;
  categoryLabel: string;
  checkedAt: string;
  leftName: string;
  rightName: string;
  winnerTag: string;
  pricingHighlight: string;
  linkedProjectIds: string[];
}

export interface VsComparisonView extends VsComparisonSummary {
  metaTitle: string;
  metaDescription: string;
  starsBadge: string;
  stickyWinnerBadge: string;
  stickyCtaLabel: string;
  stickyCtaUrl: string;
  stickyCtaSponsored?: boolean;
  left: VsSideView;
  right: VsSideView;
  trap: {
    title: string;
    body: string;
    citation: SourceCitationData;
  };
  calc: {
    title: string;
    subtitle: string;
    sliderLabel: string;
    min: number;
    max: number;
    step: number;
    defaultSlider: number;
    scaleTicks: string[];
    presets: { id: string; label: string; sliderValue: number; toggles: Record<string, boolean> }[];
    toggles: { key: string; label: string; hint: string; defaultValue: boolean }[];
  };
  matrix: VsMatrixRowView[];
  faqs: { q: string; a: string }[];
}

interface BilingualText {
  en: string;
  zh: string;
}

interface VsSideRaw {
  id: string;
  name: string;
  monogram: string;
  projectId?: string;
  highlighted?: boolean;
  winnerBadge: BilingualText;
  tagline: BilingualText;
  pricePills: { en: string[]; zh: string[] };
  chooseIf: { en: string[]; zh: string[] };
  watchOut: { en: string[]; zh: string[] };
  ctaLabel: BilingualText;
  ctaUrl: string;
  ctaSponsored?: boolean;
  secondaryLabel: BilingualText;
  secondaryUrl: string;
  disclosure: BilingualText;
}

interface VsCitationRaw {
  label: string;
  url: string;
  date: string;
  quote: string | BilingualText;
  sponsored?: boolean;
}

interface VsMatrixRowRaw {
  group: 'license' | 'pricing';
  dimension: BilingualText;
  citations: VsCitationRaw[];
  leftVerdict: OssVerdict;
  leftHeadline: BilingualText;
  leftDetail: BilingualText;
  rightVerdict: OssVerdict;
  rightHeadline: BilingualText;
  rightDetail: BilingualText;
}

interface VsPairRaw {
  slug: string;
  categoryId: string;
  categoryLabel: BilingualText;
  checkedAt: string;
  metaTitle: BilingualText;
  metaDescription: BilingualText;
  title: BilingualText;
  subtitle: BilingualText;
  winnerTag: BilingualText;
  pricingHighlight: BilingualText;
  starsBadge: string;
  stickyWinnerBadge: BilingualText;
  stickyCtaLabel: BilingualText;
  stickyCtaUrl: string;
  stickyCtaSponsored?: boolean;
  linkedProjectIds: string[];
  left: VsSideRaw;
  right: VsSideRaw;
  trap: {
    title: BilingualText;
    body: BilingualText;
    citation: VsCitationRaw;
  };
  calcMeta: {
    title: BilingualText;
    subtitle: BilingualText;
    sliderLabel: BilingualText;
    min: number;
    max: number;
    step: number;
    defaultSlider: number;
    scaleTicks: { en: string[]; zh: string[] };
    presets: VsPreset[];
    toggles: VsToggleDef[];
  };
  matrix: VsMatrixRowRaw[];
  faqs: { q: BilingualText; a: BilingualText }[];
}

const ALL_VS_RAW: VsPairRaw[] = [
  // =========================================================================
  // 1. Cal.com vs Calendly
  // =========================================================================
  {
    slug: 'cal-vs-calendly',
    categoryId: 'scheduling',
    categoryLabel: { en: 'Scheduling', zh: '预约排期' },
    checkedAt: '2026-11-15',
    metaTitle: {
      en: 'Cal.com vs Calendly: Pricing, cal.diy Trap & SSO Math',
      zh: 'Cal.com 对比 Calendly：定价与自建',
    },
    metaDescription: {
      en: 'Side-by-side audit of Cal.com vs Calendly in Nov 2026: $0 solo vs 1 event type, $12 vs $16/seat Teams, why MIT cal.diy excludes Teams/SSO, and SSO break-even.',
      zh: '2026年11月实测 Cal.com 与 Calendly 定价、MIT 仓库 cal.diy 自建限制，以及 Teams 到企业 SSO 坐席成本分界线。',
    },
    title: { en: 'Cal.com vs Calendly', zh: 'Cal.com 对比 Calendly' },
    subtitle: {
      en: 'Cal.com Cloud costs less across solo ($0 unlimited) and standard Teams ($12 vs $16/seat), and beats Calendly’s ~$15k/yr Enterprise SSO floor up to 44 seats — just do not count on MIT cal.diy for team self-hosting.',
      zh: 'Cal.com 托管云在个人版（$0 不限类型）、常规 Teams（年付 $12 对 $16/席）及 44 席以内的企业 SSO 场景均更省；但别指望靠开源 cal.diy 免费跑团队生产环境。',
    },
    winnerTag: { en: 'Solo, Teams & <45 SSO: Cal.com', zh: '个人/Teams及44席内SSO选 Cal.com' },
    pricingHighlight: { en: '$0 solo · $12 vs $16 Teams · $15k Calendly SSO floor', zh: '个人 $0 · Teams $12 对 $16 · SSO 门槛' },
    starsBadge: 'calcom/cal.diy · 50,053 ★ MIT',
    stickyWinnerBadge: { en: 'Cheaper on Teams & 1–44 SSO seats', zh: '常规 Teams 与 44 席内 SSO 更省' },
    stickyCtaLabel: { en: 'Check Cal.com Cloud', zh: '查看 Cal.com 方案' },
    stickyCtaUrl: 'https://cal.com/pricing',
    stickyCtaSponsored: false,
    linkedProjectIds: ['cal-com'],
    left: {
      id: 'cal-com',
      name: 'Cal.com',
      monogram: 'Cal',
      projectId: 'cal-com',
      highlighted: true,
      winnerBadge: { en: 'Winner: Teams & <45 SSO seats', zh: '常规 Teams 与 44 席内 SSO 胜出' },
      tagline: { en: 'Open-core Cloud + MIT personal repo (cal.diy)', zh: '开放核心托管云 + MIT 个人仓库 (cal.diy)' },
      pricePills: {
        en: ['Solo $0 unlimited', 'Teams $12/u', 'Org SSO $28/u'],
        zh: ['个人版 $0 不限量', 'Teams $12/人', 'Org SSO $28/人'],
      },
      chooseIf: {
        en: [
          'You want unlimited solo event types, multiple calendars & workflows for $0/month.',
          'Your multi-seat team needs round-robin & routing forms ($12/u vs Calendly $16 at any headcount).',
          'You need SAML SSO for up to 44 seats without a $15,000/yr contract floor.',
        ],
        zh: [
          '需要免费个人版就支持不限预约类型、多日历与自动化 Workflows。',
          '多人团队需要轮询排班和路由表单（年付 $12/人，任意席位数均低于 Calendly $16）。',
          '44 席以内想按人头自助开通 SAML SSO，不愿签每年 1.5 万美元保底合同。',
        ],
      },
      watchOut: {
        en: [
          'Public MIT repo cal.diy omits Teams, Routing & SSO; official README flags it for personal non-prod use.',
        ],
        zh: [
          '公开 MIT 仓库 cal.diy 移除了团队轮询与 SSO，官方注明仅限个人非生产环境。',
        ],
      },
      ctaLabel: { en: 'Try Cal.com Cloud Pricing', zh: '查看 Cal.com Cloud 定价' },
      ctaUrl: 'https://cal.com/pricing',
      ctaSponsored: false,
      secondaryLabel: { en: 'cal.diy repo', zh: 'cal.diy 仓库' },
      secondaryUrl: 'https://github.com/calcom/cal.diy',
      disclosure: {
        en: 'Standard reference link (no affiliate tracking) · Checked against cal.com/pricing (2026-11-15).',
        zh: '普通参考链接（无返佣追踪）· 价格核对自 cal.com/pricing（2026-11-15）。',
      },
    },
    right: {
      id: 'calendly',
      name: 'Calendly',
      monogram: 'CL',
      highlighted: false,
      winnerBadge: { en: 'Winner: 55+ SSO orgs', zh: '55+ 席位企业可比价' },
      tagline: { en: 'Closed-source incumbent SaaS', zh: '纯闭源成熟商业 SaaS' },
      pricePills: {
        en: ['Free: 1 event type', 'Teams $16/seat', 'Ent $15k/yr+'],
        zh: ['免费限 1 种预约', 'Teams $16/席', '企业 $1.5万/年起'],
      },
      chooseIf: {
        en: [
          'You run 55+ sales seats needing negotiated Enterprise SSO pricing (~$15k/yr floor).',
          'You want Calendly’s bundled meeting notes and calendar tooling on paid tiers.',
          'Procurement already approves Calendly as a turnkey SaaS vendor.',
        ],
        zh: [
          '团队达 55 人以上且走企业年度谈判价，每年 1.5 万美元保底分摊更划算。',
          '团队已深度习惯 Calendly 既有界面与销售工具插件生态。',
          '采购清单已白名单批准 Calendly，无需再走新供应商合规审批。',
        ],
      },
      watchOut: {
        en: [
          'Free plan limits you to 1 event type & 1 calendar; no self-hosted option exists at any tier.',
        ],
        zh: [
          '免费版仅限 1 个预约类型与 1 个日历；所有版本均不提供任何自建部署。',
        ],
      },
      ctaLabel: { en: 'View Calendly Official Pricing', zh: '查看 Calendly 官方报价' },
      ctaUrl: 'https://calendly.com/pricing',
      ctaSponsored: false,
      secondaryLabel: { en: 'BuilderStack Cal.com Audit', zh: '看 Cal.com 五项核对' },
      secondaryUrl: '/oss/cal-com/',
      disclosure: {
        en: 'Standard reference link · Checked against calendly.com/pricing (2026-11-15).',
        zh: '普通参考链接 · 核对自 calendly.com/pricing（2026-11-15）。',
      },
    },
    trap: {
      title: {
        en: 'Critical Self-Hosting Trap: Closed commercial core vs MIT cal.diy',
        zh: '关键避坑提示：商业主仓闭源 vs MIT 个人仓库 cal.diy',
      },
      body: {
        en: 'Many comparisons still claim Cal.com gives you free self-hosted team round-robin and workflows. In reality, Cal.com’s commercial codebase moved closed-source; the public MIT repo (calcom/cal.diy) leaves out Teams, Organizations, Routing Forms & SAML SSO and explicitly warns it is “strictly recommended for personal, non-production use.”',
        zh: '大量旧文章仍以为“自建开源 Cal.com 就能免费用上团队轮询排班和工作流”。实际情况是商业主库已闭源，公开 MIT 仓库（calcom/cal.diy）不含 Teams、Routing Forms、Workflows 与 SAML SSO，且 README 明文建议“严格限于个人、非生产环境”。',
      },
      citation: {
        label: 'cal.diy README',
        url: 'https://github.com/calcom/cal.diy#readme',
        date: '2026-11-15',
        quote: '“Cal.diy is the open source community edition... strictly recommended for personal, non-production use. For any commercial and enterprise-ready scheduling infrastructure, use Cal.com, not Cal.diy.”',
      },
    },
    calcMeta: {
      title: { en: 'Interactive Seat & License Calculator', zh: '坐席与企业 SSO 成本试算' },
      subtitle: {
        en: 'Compare Cal.com Cloud, Calendly SaaS, and cal.diy across team sizes, billing cycles, and SSO floors.',
        zh: '按团队人数、年付/月付、SAML SSO 需求及服务器成本实时对照两套云端方案与自建边界。',
      },
      sliderLabel: { en: 'Active team seats', zh: '团队席位数' },
      min: 1,
      max: 60,
      step: 1,
      defaultSlider: 10,
      scaleTicks: {
        en: ['1 (Solo)', '15', '30', '45', '60 (Org)'],
        zh: ['1 (个人)', '15', '30', '45', '60 (组织)'],
      },
      presets: [
        { id: 'solo', labelEn: '1 Solo', labelZh: '1 个人', sliderValue: 1, toggles: { annual: true, sso: false, vps: false } },
        { id: 'team5', labelEn: '5 Team', labelZh: '5 团队', sliderValue: 5, toggles: { annual: true, sso: false, vps: false } },
        { id: 'growth15', labelEn: '15 Growth', labelZh: '15 增长', sliderValue: 15, toggles: { annual: true, sso: false, vps: false } },
        { id: 'scale35', labelEn: '35 Scale', labelZh: '35 扩展', sliderValue: 35, toggles: { annual: true, sso: false, vps: false } },
        { id: 'sso55', labelEn: '55 Enterprise', labelZh: '55 企业SSO', sliderValue: 55, toggles: { annual: true, sso: true, vps: false } },
      ],
      toggles: [
        {
          key: 'annual',
          labelEn: 'Annual billing',
          labelZh: '按年计费',
          hintEn: 'Toggle off for monthly rates ($15 vs $12; $20 vs $16)',
          hintZh: '关闭则切换按月计费（$15 对 $12；$20 对 $16）',
          defaultValue: true,
        },
        {
          key: 'sso',
          labelEn: 'Require SAML SSO / SCIM',
          labelZh: '需要 SAML SSO / SCIM',
          hintEn: 'Switches to Cal.com Org ($28/u) vs Calendly $15k/yr floor',
          hintZh: '开启后按 Cal.com Org ($28/人) 对照 Calendly 年保底 $15,000',
          defaultValue: false,
        },
        {
          key: 'vps',
          labelEn: 'Include $12/mo Linux VPS',
          labelZh: '计入 $12/月 VPS 主机费',
          hintEn: 'Applies baseline server cost to cal.diy personal self-host',
          hintZh: '用于核算个人自建 cal.diy 的基础主机费用',
          defaultValue: false,
        },
      ],
    },
    matrix: [
      {
        group: 'license',
        dimension: { en: 'Open Source License', zh: '开源许可证与闭源边界' },
        citations: [
          {
            label: 'MIT License',
            url: 'https://github.com/calcom/cal.diy/blob/main/LICENSE',
            date: '2026-11-15',
            quote: 'calcom/cal.diy core is MIT-licensed; Teams, Organizations, Workflows & SSO moved to closed-source commercial Cal.com.',
          },
        ],
        leftVerdict: 'caution',
        leftHeadline: { en: 'MIT (cal.diy) + closed commercial Cloud', zh: 'MIT (cal.diy) + 闭源商业版' },
        leftDetail: {
          en: 'You can modify MIT cal.diy, but commercial team features (Teams, Routing, SSO) live exclusively in closed-source Cal.com Cloud or Enterprise.',
          zh: 'cal.diy 仓库代码为 MIT 可改写；但多人 Teams、路由与 SSO 等商用能力已独立于闭源主库与商业云中。',
        },
        rightVerdict: 'bad',
        rightHeadline: { en: '100% Closed-Source SaaS', zh: '100% 闭源商业 SaaS' },
        rightDetail: {
          en: 'No public repository or self-hosted source code at any pricing tier.',
          zh: '全线闭源订阅产品，没有任何公开代码仓库。',
        },
      },
      {
        group: 'license',
        dimension: { en: 'Self-Hosting Viability', zh: '自建生产可用性' },
        citations: [
          {
            label: 'Self-Host Docs',
            url: 'https://cal.com/docs/self-hosting/installation',
            date: '2026-11-15',
            quote: 'Requires Node.js >=18, PostgreSQL >=13, Yarn and OAuth credentials; README warns cal.diy is non-production.',
          },
        ],
        leftVerdict: 'caution',
        leftHeadline: { en: 'Personal / non-prod only (cal.diy)', zh: '仅个人/非生产可用 (cal.diy)' },
        leftDetail: {
          en: 'Requires Node >=18, PostgreSQL >=13 and Yarn; fine for single-person demos, not intended for team production.',
          zh: '需维护 Node >=18、PostgreSQL >=13 与 OAuth 密钥；官方明确不建议团队将 cal.diy 用于商用生产。',
        },
        rightVerdict: 'bad',
        rightHeadline: { en: 'Cloud only (no self-host)', zh: '不支持自建部署' },
        rightDetail: {
          en: 'Managed multi-tenant cloud only; custom data residency is handled inside vendor agreements.',
          zh: '仅支持官方多租户云端运行，无私有化镜像。',
        },
      },
      {
        group: 'pricing',
        dimension: { en: 'Solo Free Tier', zh: '个人免费档配额' },
        citations: [
          {
            label: 'Cal.com Pricing',
            url: 'https://cal.com/pricing',
            date: '2026-11-15',
            quote: 'Individuals: $0 forever — unlimited event types, multiple calendar connections, workflows and Stripe payments.',
          },
          {
            label: 'Calendly Pricing',
            url: 'https://calendly.com/pricing',
            date: '2026-11-15',
            quote: 'Calendly Free limits accounts to 1 active event type and 1 calendar connection.',
          },
        ],
        leftVerdict: 'good',
        leftHeadline: { en: '$0 — Unlimited event types', zh: '$0 — 不限预约类型与多日历' },
        leftDetail: {
          en: 'Multiple calendar connections, unlimited event types, basic workflows and Stripe booking payments are included free.',
          zh: '个人 0 美元起即不限预约类型，支持多日历同步、基础工作流及 Stripe 收款。',
        },
        rightVerdict: 'caution',
        rightHeadline: { en: '$0 — Capped at 1 event type', zh: '$0 — 限 1 种预约类型' },
        rightDetail: {
          en: 'More than one active event type or extra calendar requires upgrading to $10/seat/month Standard.',
          zh: '免费档只能开 1 种预约链接与 1 个日历，多链接需升 $10/席/月 Standard。',
        },
      },
      {
        group: 'pricing',
        dimension: { en: 'Team Round-Robin & Routing', zh: '团队轮询与路由表单' },
        citations: [
          {
            label: 'Teams Compare',
            url: 'https://cal.com/pricing',
            date: '2026-11-15',
            quote: 'Cal.com Teams $12/user/mo annual ($15 monthly) vs Calendly Teams $16/seat/mo annual ($20 monthly).',
          },
        ],
        leftVerdict: 'good',
        leftHeadline: { en: '$12/user/mo ($15 monthly)', zh: '$12/人/月（月付 $15）' },
        leftDetail: {
          en: 'Teams tier bundles round-robin assignments, collective scheduling, webhooks and routing forms from $12/u.',
          zh: 'Teams 档含团队轮询、联合排期、Webhook 与路由表单，每席年付比 Calendly 便宜 25%。',
        },
        rightVerdict: 'caution',
        rightHeadline: { en: '$16/seat/mo ($20 monthly)', zh: '$16/席/月（月付 $20）' },
        rightDetail: {
          en: 'Round-robin and Salesforce/HubSpot routing sit in Calendly Teams at 33% higher per-seat cost.',
          zh: '轮询排班和 CRM 路由仅在 $16/席/月 的 Teams 及以上档开放。',
        },
      },
      {
        group: 'pricing',
        dimension: { en: 'SAML SSO & SCIM Gate', zh: 'SAML SSO 与企业门禁门槛' },
        citations: [
          {
            label: 'Enterprise Floors',
            url: 'https://cal.com/pricing',
            date: '2026-11-15',
            quote: 'Cal.com Organizations $28/user/mo annual (self-serve SSO/SCIM). Calendly Enterprise SSO starts around $15,000/year.',
          },
        ],
        leftVerdict: 'good',
        leftHeadline: { en: '$28/u self-serve Org tier', zh: '$28/人/月自助开通 Org 档' },
        leftDetail: {
          en: 'Add SAML SSO, SCIM and sub-teams transparently per user — no minimum seat contract wall.',
          zh: '支持按人头自助升级 SAML SSO 与 SCIM，无需 50 人保底年起订额。',
        },
        rightVerdict: 'caution',
        rightHeadline: { en: '~$15,000/yr Enterprise floor', zh: '企业合同约 $15,000/年起' },
        rightDetail: {
          en: 'SSO and audit logs require Enterprise sales quote (starts around 50 seats / $1,250/mo equivalent).',
          zh: 'SSO 与审计日志须签企业版销售合同，按 50 席起步年度合同约 1.5 万美元。',
        },
      },
      {
        group: 'license',
        dimension: { en: 'API, Embeds & White-Label', zh: 'API、组件嵌入与去品牌' },
        citations: [
          {
            label: 'Cal.com Docs',
            url: 'https://cal.com/docs',
            date: '2026-11-15',
            quote: 'Cal.com offers Cal Platform atoms and white-label sub-teams on Organizations.',
          },
        ],
        leftVerdict: 'good',
        leftHeadline: { en: 'Custom subdomain & React Atoms', zh: '自定义二级域名与嵌入组件' },
        leftDetail: {
          en: 'Remove Cal branding on Organizations ($28/u) or embed scheduling flows natively via API/SDK.',
          zh: 'Org 档可彻底去品牌与自定义域名，且对 SaaS 内嵌排班场景开放专门 API。',
        },
        rightVerdict: 'caution',
        rightHeadline: { en: 'Hosted widget; minimal branding control', zh: '主要通过嵌入弹窗且保留品牌规范' },
        rightDetail: {
          en: 'Best suited for out-of-the-box links and embeds rather than custom-owned booking infrastructure.',
          zh: '更适合直接引流外链或弹出小窗，难以深度拆改白标架构。',
        },
      },
    ],
    faqs: [
      {
        q: { en: 'Can my team self-host Cal.com for free under the MIT license?', zh: '团队能按 MIT 协议免费自建 Cal.com 替代付费团队版吗？' },
        a: {
          en: 'No for production team workflows. While calcom/cal.diy is MIT-licensed, its official README warns it is strictly for personal, non-production use and removes Teams round-robin, Routing Forms, Workflows and SAML SSO.',
          zh: '不适合用于正式团队排班。虽然 calcom/cal.diy 仓库采用 MIT 协议，但官方 README 明确限制其仅用于个人非生产用途，且移除了多人轮询、路由表单和 SSO。',
        },
      },
      {
        q: { en: 'When is Cal.com Cloud cheaper than Calendly?', zh: '什么团队规模下 Cal.com Cloud 比 Calendly 更省钱？' },
        a: {
          en: 'Cal.com Cloud wins for 1 user ($0 unlimited event types vs Calendly 1-event cap) and across all standard team seat counts ($12/u vs $16/seat annual Teams). With SAML SSO enabled ($28/u), Cal.com stays cheaper than Calendly’s ~$15,000/yr Enterprise floor up to 44 annual seats.',
          zh: '1 人个人版（Cal.com 免费版不限预约类型）以及所有规模的常规团队版（年付 $12/人对比 $16/人）均是 Cal.com 更省。若需开启 SAML SSO，在 44 席以内 Cal.com Org（年付 $28/人）仍低于 Calendly 每年 1.5 万美元的企业保底门槛。',
        },
      },
      {
        q: { en: 'What does Calendly do better than Cal.com?', zh: 'Calendly 相对 Cal.com 有哪些优势？' },
        a: {
          en: 'Calendly requires zero setup, bundles meeting assistance tools on paid tiers, holds long-standing enterprise procurement approvals, and becomes price-competitive above ~55 seats on negotiated Enterprise contracts.',
          zh: 'Calendly 无需任何运维配置，销售工具与既有采购白名单普及度高；55 席以上走企业年度合同议价后，其大客户折扣往往具备竞争力。',
        },
      },
      {
        q: { en: 'Do I need PostgreSQL to test self-hosted cal.diy?', zh: '本地或自建测试 cal.diy 必须配 PostgreSQL 吗？' },
        a: {
          en: 'Yes. The calcom/cal.diy README specifies Node.js 18+, PostgreSQL 13+, Yarn, NEXTAUTH_SECRET, CALENDSO_ENCRYPTION_KEY and individual OAuth keys for calendar/video providers.',
          zh: '是的。cal.diy 仓库文档要求至少 Node.js 18+、PostgreSQL 13+ 与 Yarn，并须自备加密密钥及 Google/Microsoft/Zoom 等第三方 OAuth 凭据。',
        },
      },
    ],
  },

  // =========================================================================
  // 2. n8n vs Activepieces
  // =========================================================================
  {
    slug: 'n8n-vs-activepieces',
    categoryId: 'automation',
    categoryLabel: { en: 'Workflow automation', zh: '工作流自动化' },
    checkedAt: '2026-11-17',
    metaTitle: {
      en: 'n8n vs Activepieces: License, Sharing & Team Pricing',
      zh: 'n8n 对比 Activepieces：许可与价格',
    },
    metaDescription: {
      en: 'Compare n8n (Sustainable Use License, €667/mo self-hosted Business) vs Activepieces (MIT Expat core + $200/mo 25-user Team SSO) for internal and AI workflows.',
      zh: '2026年11月实测 n8n 与 Activepieces：SUL 源码可用协议对 MIT 核心，n8n 自建团队共享 €667/月对比 Activepieces $200/月包 25 人。',
    },
    title: { en: 'n8n vs Activepieces', zh: 'n8n 对比 Activepieces' },
    subtitle: {
      en: 'n8n wins for deep technical self-hosted internal pipelines; Activepieces wins on true MIT core licensing and $200/mo 25-user Team SSO (capped at 50,000 credits/mo).',
      zh: '重度技术流内部自建选 n8n；需要真正 MIT 开源核心、或不想为多人共享工作流与 SSO 付 €667/月大额年费选 Activepieces（Team $200/月，每月 5 万积分封顶）。',
    },
    winnerTag: { en: 'MIT & Team cost: Activepieces', zh: 'MIT 与 25 人团队价看 Activepieces' },
    pricingHighlight: { en: 'SUL (€667/mo Biz) vs MIT ($200/mo 25-seat Team)', zh: 'n8n SUL（€667/月）对 MIT 核心（$200/月包 25 人）' },
    starsBadge: 'n8n 211k+ ★ SUL · Activepieces 25,540 ★ MIT',
    stickyWinnerBadge: { en: 'SUL vs MIT · €667 vs $200 Team', zh: '协议与团队成本差异极大' },
    stickyCtaLabel: { en: 'Check n8n Review', zh: '查看 n8n 五项核对' },
    stickyCtaUrl: '/oss/n8n/',
    stickyCtaSponsored: false,
    linkedProjectIds: ['n8n', 'activepieces'],
    left: {
      id: 'n8n',
      name: 'n8n',
      monogram: 'N8',
      projectId: 'n8n',
      highlighted: true,
      winnerBadge: { en: 'Winner: Solo devs & complex logic', zh: '单人技术流 / 复杂节点胜出' },
      tagline: { en: 'Sustainable Use License 1.0 + node-based engine', zh: 'Sustainable Use License 1.0 + 成熟节点引擎' },
      pricePills: {
        en: ['Self-host $0 Community', 'Business €667/mo', 'Cloud €20 / €50'],
        zh: ['社区自建 $0', '自建 Business €667/月', '云端 €20 / €50'],
      },
      chooseIf: {
        en: [
          'Internal engineering ops run workflows on your own 4 GB RAM VPS with custom code/JS.',
          'An agency builds and hosts automations on its own instance while editing flows alone.',
          'Teams replacing expiring AI no-code builders (like Flowise Cloud EOL) want mature AI Agent + webhook nodes.',
        ],
        zh: [
          '内部开发/运维团队在 4 GB 内存 VPS 上自建自用，重度依赖 Code 节点与丰富集成。',
          '外包机构在自有实例内仅由内部员工配置并替客户跑自动化。',
          '团队迁移 AI 编排底座（如 Flowise Cloud 下线迁移），看重 n8n 成熟的 AI Agent 与重试机制。',
        ],
      },
      watchOut: {
        en: [
          'Community omits workflow/credential sharing, SSO & Git (€667/mo annual Business); SUL forbids letting external clients edit workflows.',
        ],
        zh: [
          '社区版砍掉了团队流程共享、凭据共享、SSO 与 Git（需升 €667/月年付）；SUL 禁外部客户登录配流程。',
        ],
      },
      ctaLabel: { en: 'View n8n Official Pricing', zh: '查看 n8n 官方报价' },
      ctaUrl: 'https://n8n.io/pricing/',
      ctaSponsored: false,
      secondaryLabel: { en: 'BuilderStack n8n Audit', zh: '看 n8n 五项核对' },
      secondaryUrl: '/oss/n8n/',
      disclosure: {
        en: 'Reference link · Pricing & SUL checked Nov 2026.',
        zh: '普通参考链接 · SUL 许可与价格核对于 2026 年 11 月。',
      },
    },
    right: {
      id: 'activepieces',
      name: 'Activepieces',
      monogram: 'AP',
      highlighted: false,
      winnerBadge: { en: 'Winner: MIT core & Team SSO value', zh: 'MIT 商业自由度 & 团队平价胜出' },
      tagline: { en: 'MIT Expat core + commercial packages/ee/', zh: 'MIT Expat 开源核心 + packages/ee 商业目录' },
      pricePills: {
        en: ['MIT core $0', 'Plus $20 ($16.67 ann, 5u)', 'Team $200 ($166.67 ann, 25u)'],
        zh: ['MIT 核心自建 $0', 'Plus $20/月(年付$16.67,5人)', 'Team $200/月(年付$166.67,25人)'],
      },
      chooseIf: {
        en: [
          'You require true OSI-approved MIT core licensing outside enterprise directories.',
          'A 5–25 person team wants shared projects, SSO & standard roles at $200/mo (Cloud or on-prem, 50,000 credits/mo included).',
          'You want clean AI Agents, Tables & MCPs bundled inside Plus ($20/mo) or Team plans.',
        ],
        zh: [
          '法务要求 OSI 认证的 MIT 宽松开源核心（剥离 packages/ee/ 商业目录）。',
          '5–25 人团队需要共享项目、标准角色与 SSO，预算锁定在 $200/月（云端或自建同价，每月含 5 万积分）。',
          '希望在一个后台顺带用上 AI Agents、Tables 与 MCP 协议接口。',
        ],
      },
      watchOut: {
        en: [
          'Team is capped at 50,000 credits/mo (+$0.007/credit overage), not unlimited flat; audit logs, custom RBAC, SCIM & Git Sync need custom Ultimate; production self-hosting requires S3 object storage; white-label Embed starts at $36k/year.',
        ],
        zh: [
          'Team 每月封顶 5 万积分（超出 $0.007/积分），并非无限扁平价；审计日志、自定义 RBAC、SCIM 与 Git 同步需 Ultimate 定制报价；生产自建强依赖 S3 对象存储；SaaS 贴牌 Embed 年度合同 $36,000 起。',
        ],
      },
      ctaLabel: { en: 'View Activepieces Pricing', zh: '查看 Activepieces 官方报价' },
      ctaUrl: 'https://www.activepieces.com/pricing',
      ctaSponsored: false,
      secondaryLabel: { en: 'BuilderStack Activepieces Audit', zh: '看 Activepieces 五项核对' },
      secondaryUrl: '/oss/activepieces/',
      disclosure: {
        en: 'Standard reference link · Checked against activepieces.com/pricing (2026-11-15).',
        zh: '普通参考链接 · 核对自 activepieces.com/pricing（2026-11-15）。',
      },
    },
    trap: {
      title: {
        en: 'Critical Cost & License Cliff: Shared workflows + SSO (€667/mo vs $200/mo)',
        zh: '最关键分水岭：多人共享流程 + SSO 的断崖式定价（€667 对 $200）',
      },
      body: {
        en: 'Most teams start self-hosting n8n Community for $0, then discover two walls: Community omits Projects, workflow/credential sharing, Git & SSO (jumping to €667/month annual Business, or about €333.50/month on the Startup Plan for companies under 20 staff), AND Sustainable Use License 1.0 forbids external clients editing workflows. Activepieces separates MIT core cleanly and bundles 25 users + SSO on its $200/mo Team tier (Cloud or on-prem), capped at 50,000 credits/mo with $0.007/credit overage; production self-hosting also needs S3 object storage.',
        zh: '很多团队 $0 自建 n8n 社区版后才发现两个坎：一是社区版没有跨成员项目隔离、凭据共享与 SSO，一跨过这个需求自建 Business 就跳到每月 667 欧元（年付；员工少于 20 人可申请 Startup Plan，约每月 333.50 欧元）；二是 SUL 禁止外部客户自己登录配置流程。而 Activepieces 核心代码是正宗 MIT，Team $200/月（云端或自建同价）即可含 25 人、共享项目与 SSO，但每月封顶 5 万积分、超出 $0.007/积分，生产自建另需 S3 对象存储。',
      },
      citation: {
        label: 'n8n Community vs Activepieces',
        url: 'https://docs.n8n.io/deploy/host-n8n/community-edition-features',
        date: '2026-11-15',
        quote: 'n8n Community leaves out Projects, workflow/credential sharing, SAML SSO and Git version control (unlocked on Business at €667/mo annual). Activepieces Team is $200/mo for 25 users with SSO, including 50,000 credits/mo.',
      },
    },
    calcMeta: {
      title: { en: 'Team Automation & SSO Cost Estimator', zh: '团队成员与 SSO 月成本对照试算' },
      subtitle: {
        en: 'Compares monthly-equivalent cost across n8n (EUR € billed annually ≈ USD at 1 EUR ≈ $1.08, with cloud execution tiers) and Activepieces (USD monthly list rates vs annual).',
        zh: '按月等效成本对照（按 €1 ≈ $1.08 换算 n8n 年付欧元标价，并与 Activepieces 美元月付/年付及云端高执行量档联动），观察费用跳变点。',
      },
      sliderLabel: { en: 'Team builders & automation users', zh: '参与搭建/使用人数' },
      min: 1,
      max: 30,
      step: 1,
      defaultSlider: 8,
      scaleTicks: {
        en: ['1 Solo', '5', '15', '25 Team', '30'],
        zh: ['1 单人', '5', '15', '25 人', '30'],
      },
      presets: [
        { id: 'solo', labelEn: '1 Solo Dev', labelZh: '1 个人开发者', sliderValue: 1, toggles: { sharing: false, selfhost: true, highExec: false } },
        { id: 'small5', labelEn: '5 Team Cloud', labelZh: '5 人云端', sliderValue: 5, toggles: { sharing: false, selfhost: false, highExec: false } },
        { id: 'shared10', labelEn: '10 Shared + SSO', labelZh: '10 人共享+SSO', sliderValue: 10, toggles: { sharing: true, selfhost: true, highExec: false } },
        { id: 'scale25', labelEn: '25 Ops Team', labelZh: '25 人团队', sliderValue: 25, toggles: { sharing: true, selfhost: false, highExec: true } },
      ],
      toggles: [
        {
          key: 'sharing',
          labelEn: 'Require team workflow sharing & SSO',
          labelZh: '需要跨成员工作流共享与 SSO',
          hintEn: 'n8n SSO uses self-hosted Business or Cloud Enterprise (quote). Activepieces Team covers up to 25 users.',
          hintZh: 'n8n SSO 使用自建 Business 或云端 Enterprise（询价）。Activepieces Team 支持最多 25 人。',
          defaultValue: false,
        },
        {
          key: 'selfhost',
          labelEn: 'Self-host on $24/mo Linux VPS (4 GB)',
          labelZh: '部署在自有 $24/月 4GB 服务器',
          hintEn: 'Turn off to compare managed Cloud plans instead of a $24/mo 4 GB VPS',
          hintZh: '关闭后切换为双方官方托管云套餐对比',
          defaultValue: true,
        },
        {
          key: 'highExec',
          labelEn: 'High cloud volume (>2,500 workflow runs/mo)',
          labelZh: '高频云端执行（月超 2,500 次运行）',
          hintEn: 'For cloud without SSO, moves from Starter (€20/mo, 2.5k runs) to Pro (€50/mo, 10k runs).',
          hintZh: '无需 SSO 的云端用户，月执行超过 2,500 次时由 Starter（€20）升至 Pro（€50）。',
          defaultValue: false,
        },
      ],
    },
    matrix: [
      {
        group: 'license',
        dimension: { en: 'License & External Use Rules', zh: '协议性质与对外商用限制' },
        citations: [
          {
            label: 'Activepieces MIT',
            url: 'https://github.com/activepieces/activepieces/blob/main/LICENSE',
            date: '2026-11-15',
            quote: 'Code outside packages/ee/ is MIT Expat. n8n uses Sustainable Use License 1.0 barring external user workflow config.',
          },
        ],
        leftVerdict: 'caution',
        leftHeadline: { en: 'Sustainable Use License 1.0 (fair-code)', zh: 'Sustainable Use License 1.0（源码可用）' },
        leftDetail: {
          en: 'Internal use allowed. External users cannot configure workflows/AI agents via UI or API without a commercial license.',
          zh: '内部自用免费，但禁止外部客户自行配置工作流或转售托管 SaaS。',
        },
        rightVerdict: 'good',
        rightHeadline: { en: 'MIT Expat core + packages/ee/', zh: '核心 MIT Expat + ee 商业目录' },
        rightDetail: {
          en: 'OSI-approved MIT for all non-ee packages; enterprise features reside separately under packages/ee/LICENSE.',
          zh: '剥离 ee 目录后的核心完全符合 OSI MIT 规范；企业功能单独置于商业目录。',
        },
      },
      {
        group: 'license',
        dimension: { en: 'Workflow & Credential Sharing', zh: '流程与凭据多人共享' },
        citations: [
          {
            label: 'n8n Community Limits',
            url: 'https://docs.n8n.io/deploy/host-n8n/community-edition-features',
            date: '2026-11-15',
            quote: 'n8n Community omits Projects and cross-user workflow/credential sharing; only creator & owner see credentials.',
          },
        ],
        leftVerdict: 'caution',
        leftHeadline: { en: 'Paid-only on self-hosted n8n (€667/mo)', zh: '自建社区版缺失（需 €667/月 Business）' },
        leftDetail: {
          en: 'Community restricts a workflow and credential to its creator and instance owner unless you license Business.',
          zh: '社区版无 Projects 权限隔离，凭据与流程仅创建人和实例所有者能改。',
        },
        rightVerdict: 'good',
        rightHeadline: { en: 'Included in $200/mo 25-user Team', zh: '$200/月 Team 版直接包含项目共享' },
        rightDetail: {
          en: 'Unlimited projects, global connections and standard roles bundle into the $200/mo Team plan (50,000 credits/mo included, $0.007/credit overage).',
          zh: '无限项目空间、全局凭据复用与标准角色包含在 $200/月 Team 套餐内（每月含 5 万积分，超出 $0.007/积分）。',
        },
      },
      {
        group: 'pricing',
        dimension: { en: 'Cloud Entry & Team Pricing', zh: '官方云端起步与团队价' },
        citations: [
          {
            label: 'Activepieces Pricing',
            url: 'https://www.activepieces.com/pricing',
            date: '2026-11-15',
            quote: 'Activepieces Free $0 (1k credits, 5u), Plus $20/mo ($16.67 ann, 10k credits, 5u), Team $200/mo ($166.67 ann, 50k credits + $0.007/credit overage, 25u + SSO).',
          },
        ],
        leftVerdict: 'good',
        leftHeadline: { en: '€20 Starter (2.5k exec) / €50 Pro', zh: '€20 Starter（2.5k次）/ €50 Pro' },
        leftDetail: {
          en: 'Billed per workflow execution count annually; queue workers require higher plans or self-hosting.',
          zh: '按工作流执行次数阶梯计价（年付 €20–€50/月），团队 SSO 跨档较贵。',
        },
        rightVerdict: 'good',
        rightHeadline: { en: '$0 Free / $20 Plus / $200 Team (25u)', zh: '$0 免费 / $20 Plus / $200 Team (25人)' },
        rightDetail: {
          en: 'Monthly plan prices ($16.67 / $166.67 billed annually) with BYO AI keys on Plus+; Team bundles 25 seats + SSO at $200/mo but caps usage at 50,000 credits/mo ($0.007/credit overage).',
          zh: '支持自带 AI Key；Plus $20/月（年付 $16.67）封顶 5 人，Team $200/月（年付 $166.67）涵盖 25 席与 SSO，但每月封顶 5 万积分（超出 $0.007/积分）。',
        },
      },
      {
        group: 'pricing',
        dimension: { en: 'Self-Hosted Hardware Baseline', zh: '自建服务器硬件门槛' },
        citations: [
          {
            label: 'n8n Docker Docs',
            url: 'https://docs.n8n.io/deploy/host-n8n/install-options/install-using-docker-compose',
            date: '2026-11-15',
            quote: 'n8n’s Docker Compose guide lists 2 vCPUs and 4 GB of RAM for a stack that includes the AI Assistant sandbox-runner-1 (Docker-in-Docker, dev/test); BuilderStack still recommends 4 GB in production for Node.js + Postgres + Queue Mode headroom.',
          },
        ],
        leftVerdict: 'good',
        leftHeadline: { en: '2 vCPU / 4 GB RAM (SQLite or Postgres)', zh: '2 核 4 GB 内存（Docker + Postgres）' },
        leftDetail: {
          en: 'Single Docker command boots locally on SQLite; production Compose template uses Postgres + Redis workers.',
          zh: '本地一条命令即可跑起，生产环境推荐 Postgres 与队列 Worker 模式。',
        },
        rightVerdict: 'caution',
        rightHeadline: { en: 'Postgres + Redis + S3 (production)', zh: 'Postgres + Redis + S3（生产必需）' },
        rightDetail: {
          en: 'A hobby container boots on a 2 vCPU / 4 GB VPS, but the official Production Setup requires PostgreSQL, Redis and S3-compatible object storage (billed outside the VPS).',
          zh: '体验单容器可在 2 核 4 GB 主机拉起，但官方 Production Setup 要求 PostgreSQL、Redis 与 S3 兼容对象存储（存储费用另计）。',
        },
      },
      {
        group: 'pricing',
        dimension: { en: 'SSO, Git Sync, External Secrets & Embed', zh: 'SSO、Git 同步、外部密钥与白标嵌入' },
        citations: [
          {
            label: 'n8n Pricing',
            url: 'https://n8n.io/pricing/',
            date: '2026-11-17',
            quote: 'n8n self-hosted Business €667/mo annual unlocks SSO & Git (<100 staff); External secrets, log streaming & multi-main HA require n8n Enterprise (contact sales); Activepieces Embed starts at $36k/year.',
          },
        ],
        leftVerdict: 'caution',
        leftHeadline: { en: '€667/mo Business (SSO/Git) · External secrets: Enterprise', zh: '€667/月 Business 含 SSO/Git · 外部密钥须签企业版' },
        leftDetail: {
          en: 'SAML/LDAP SSO and Git version control unlock at €667/month annual Business; External secrets, log streaming and multi-main HA require n8n Enterprise (contact sales).',
          zh: 'SAML/LDAP SSO 与 Git 版本控制于 Business（€667/月年付）解锁；外部密钥库（External secrets）、日志流推送与多主节点高可用则须联系销售采购 n8n Enterprise。',
        },
        rightVerdict: 'caution',
        rightHeadline: { en: '$200/mo SSO · Audit/SCIM/Git: Ultimate · Embed $36k/yr', zh: '$200/月含 SSO · 审计/SCIM/Git 需 Ultimate · OEM 嵌入 $3.6万/年' },
        rightDetail: {
          en: 'Standard roles + SSO unlock early at $200/mo Team; audit logs, custom RBAC, SCIM and Git Sync move to custom-quoted Ultimate; Embed starts at $36k/year.',
          zh: '标准角色与 SSO $200/月 Team 即得；审计日志、自定义 RBAC、SCIM 与 Git 同步需定制报价的 Ultimate，OEM 嵌入年度合同 $3.6 万美元起。',
        },
      },
      {
        group: 'license',
        dimension: { en: 'AI Agents & Ecosystem Maturity', zh: 'AI Agent 与生态节点成熟度' },
        citations: [
          {
            label: 'n8n Repo',
            url: 'https://github.com/n8n-io/n8n',
            date: '2026-11-15',
            quote: 'n8n ships extensive native nodes & LangChain AI agents; Activepieces advertises 770+ integrations, Flows, Tables & MCP.',
          },
        ],
        leftVerdict: 'good',
        leftHeadline: { en: 'Richest node library & debugging UI', zh: '节点库最全，调试重试面板极成熟' },
        leftDetail: {
          en: 'Unmatched long-tail SaaS nodes, inline JS/Python scripting and LangChain agent tooling.',
          zh: '长尾 SaaS 集成多、单步 pin 数据调试强，工程复杂流程首选。',
        },
        rightVerdict: 'good',
        rightHeadline: { en: '770+ integrations, Tables & MCP native', zh: '770+ 集成，原生带 Tables 与 MCP' },
        rightDetail: {
          en: 'Modern TypeScript piece SDK makes writing custom TypeScript connectors fast alongside built-in Tables & MCP.',
          zh: '基于 TypeScript 的 Piece 插件体系写新节点极快，内置表格与 MCP 工具调用。',
        },
      },
    ],
    faqs: [
      {
        q: { en: 'Is n8n truly open source compared to Activepieces?', zh: 'n8n 和 Activepieces 在开源协议上有什么本质区别？' },
        a: {
          en: 'Activepieces releases its core (everything outside packages/ee/) under the OSI-approved MIT Expat license. n8n uses the Sustainable Use License 1.0 (fair-code), which allows internal business use and agency-operated flows but restricts letting external paying customers build workflows.',
          zh: 'Activepieces 在剥离 packages/ee/ 商业目录后全部采用 OSI 认可的 MIT Expat 协议；而 n8n 采用源码可用的 Sustainable Use License 1.0，允许内部及机构托管代跑，但禁止外部付费客户自行配置工作流。',
        },
      },
      {
        q: { en: 'Which is cheaper for a 10-person team needing shared workflows and SSO?', zh: '10 人团队需要工作流共享和 SSO 时谁更便宜？' },
        a: {
          en: 'Activepieces is far cheaper: its Team plan is $200/month (Cloud or on-prem) including 25 users, unlimited shared projects, global connections and SSO, capped at 50,000 credits/month with $0.007/credit overage. n8n Community omits project sharing and SSO, requiring Business at €667/month billed annually (about €333.50/month on the Startup Plan for companies under 20 staff).',
          zh: 'Activepieces 便宜得多：Team 档 $200/月（云端或自建同价）即含 25 人、无限共享项目与 SSO，但每月封顶 5 万积分、超出 $0.007/积分；而 n8n 社区版不支持跨人流程共享与 SSO，自建或上 Business 需每月 667 欧元（年付；员工少于 20 人可申请 Startup Plan，约每月 333.50 欧元）。',
        },
      },
      {
        q: { en: 'Should teams migrating from hosted AI agent builders pick n8n or Activepieces?', zh: '从早期 AI 流程编排工具迁移时该选 n8n 还是 Activepieces？' },
        a: {
          en: 'Pick self-hosted n8n Community when one or two engineers run complex webhook + AI agent pipelines internally and want $0 execution caps. Pick Activepieces if non-technical teammates need shared workspaces or you require an MIT codebase.',
          zh: '若只有 1–2 名工程师维护复杂后端管道与 AI Agent，零执行次数限制的 n8n 社区自建最稳妥；若业务同学需多人协作面板或要求纯粹 MIT 核心，选 Activepieces。',
        },
      },
      {
        q: { en: 'What hardware does self-hosted n8n need vs Activepieces?', zh: '自建 n8n 和 Activepieces 对服务器配置要求一样吗？' },
        a: {
          en: 'n8n fits on a 2 vCPU, 4 GB RAM Linux VPS running Docker Compose with PostgreSQL (plus Redis for Queue Mode). Activepieces’ official Production Setup additionally makes S3-compatible object storage mandatory alongside PostgreSQL and Redis.',
          zh: 'n8n 生产环境建议至少 2 核 4 GB 内存的 Linux 服务器（Docker Compose 配 PostgreSQL，Queue Mode 再加 Redis）；Activepieces 官方 Production Setup 则在 PostgreSQL 与 Redis 之外强制要求 S3 兼容对象存储。',
        },
      },
    ],
  },

  // =========================================================================
  // 3. Papermark vs DocSend
  // =========================================================================
  {
    slug: 'papermark-vs-docsend',
    categoryId: 'data-room',
    categoryLabel: { en: 'Document sharing & data rooms', zh: '文档追踪与资料室' },
    checkedAt: '2026-11-15',
    metaTitle: {
      en: 'Papermark vs DocSend: Self-Host Stack & Seat Pricing',
      zh: 'Papermark 对比 DocSend：价格与自建',
    },
    metaDescription: {
      en: 'Papermark vs DocSend breakdown in Nov 2026: €24 Pro & €99 Data Rooms vs DocSend $45/seat & $180 Data Rooms, plus Papermark Postgres + S3 + Tinybird reality.',
      zh: '2026年11月实测 Papermark 对比 DocSend：云端 €24–€99 对比 $45/席及 $180 资料室，揭秘 Papermark 自建所需的 Tinybird/S3 组件。',
    },
    title: { en: 'Papermark vs DocSend', zh: 'Papermark 对比 DocSend' },
    subtitle: {
      en: 'Papermark Cloud undercuts DocSend sharply on custom domains and data rooms (€59–€99 vs $150–$180+); just note self-hosting Papermark still requires S3 and Tinybird.',
      zh: '想省掉 DocSend 高昂按人月费直接选 Papermark Cloud（€59–€99 含 3 人对比 $150–$180+）；但自建开源版仍需串起 Postgres、S3 和 Tinybird 四个云组件。',
    },
    winnerTag: { en: 'Value & custom domain: Papermark Cloud', zh: '性价比首选 Papermark 云端' },
    pricingHighlight: { en: '€24–€99/mo vs DocSend $45–$180+/mo', zh: '€24–€99/月 对 $45–$180+/月' },
    starsBadge: 'papermark/papermark · 9,367 ★ AGPLv3 + ee/',
    stickyWinnerBadge: { en: 'Papermark Cloud ~45–60% lower', zh: 'Papermark 云端总价显著更低' },
    stickyCtaLabel: { en: 'Check Papermark Pricing', zh: '查看 Papermark 方案' },
    stickyCtaUrl: 'https://www.papermark.com/pricing',
    stickyCtaSponsored: false,
    linkedProjectIds: ['papermark'],
    left: {
      id: 'papermark',
      name: 'Papermark',
      monogram: 'PM',
      projectId: 'papermark',
      highlighted: true,
      winnerBadge: { en: 'Winner: Cost & startups', zh: '高性价比与初创融资胜出' },
      tagline: { en: 'AGPLv3 core + commercial ee/ directory', zh: 'AGPLv3 核心 + ee 商业目录' },
      pricePills: {
        en: ['Pro €24/mo (1u)', 'Business €59 (3u)', 'Data Rooms €99 (3u)'],
        zh: ['Pro €24/月(1人)', 'Business €59(3人)', 'Data Rooms €99(3人)'],
      },
      chooseIf: {
        en: [
          'You want unlimited data rooms, unlimited visitors & custom branding starting at €24–€59/mo.',
          'You need Virtual Data Rooms with NDA agreements & dynamic watermarks at €99/mo for 3 seats.',
          'You want an inspectable AGPL codebase plus API / MCP / CLI automation.',
        ],
        zh: [
          '融资路演或 B2B 获客需要逐页阅读统计、去品牌与自定义域名（Pro €24 / Business €59 起）。',
          '尽调阶段需要 NDA、动态水印与精细权限资料室（€99/月含 3 席）。',
          '看重代码可审计（AGPLv3），同时需要 REST API / CLI 与 MCP 接口。',
        ],
      },
      watchOut: {
        en: [
          'Self-hosting requires PostgreSQL, S3/Vercel Blob, Resend email AND Tinybird CLI; white-label sits under ee/.',
        ],
        zh: [
          '自建强依赖外部 S3、Resend 邮件与 Tinybird 数据管线；企业全白标代码位于商业目录 ee/。',
        ],
      },
      ctaLabel: { en: 'Try Papermark Pricing', zh: '查看 Papermark 定价' },
      ctaUrl: 'https://www.papermark.com/pricing',
      ctaSponsored: false,
      secondaryLabel: { en: 'GitHub Repository', zh: 'GitHub 仓库' },
      secondaryUrl: 'https://github.com/papermark/papermark',
      disclosure: {
        en: 'Standard reference link (no affiliate tracking) · Annual rates checked against papermark.com/pricing (2026-11-15).',
        zh: '普通参考链接（无返佣追踪）· 按年计费价格核对自 papermark.com/pricing（2026-11-15）。',
      },
    },
    right: {
      id: 'docsend',
      name: 'DocSend',
      monogram: 'DS',
      highlighted: false,
      winnerBadge: { en: 'Winner: Dropbox M&A procurement', zh: '大厂 M&A 尽调体系内' },
      tagline: { en: 'Dropbox-owned closed SaaS', zh: 'Dropbox 旗下老牌闭源资料室' },
      pricePills: {
        en: ['Personal $10/u', 'Standard $45/u', 'Data Rooms $180 (3u)'],
        zh: ['Personal $10/人', 'Standard $45/人', 'Data Rooms $180(3人)'],
      },
      chooseIf: {
        en: [
          'Institutional LP/M&A counterparties expect DocSend links under existing Dropbox contracts.',
          'You only need single-user basic pitch tracking ($10/mo Personal) without branding or custom domain.',
          'You rely heavily on built-in eSignatures bundled inside Standard ($45/seat).',
        ],
        zh: [
          '机构尽调或大企业法务明确要求延续原有 Dropbox / DocSend 采购账户。',
          '只需个人版最基础的单文件统计且不在意去品牌（年付 $10/人/月）。',
          '高频使用 Standard 档（$45/席/月）自带的无限电子签 eSignatures 功能。',
        ],
      },
      watchOut: {
        en: [
          'Zero self-hosting; multi-file sharing and custom branding jump straight to $45/user/month (annual).',
        ],
        zh: [
          '完全闭源无自建；多文件链接与自定义品牌起步即 $45/席/月（年付）。',
        ],
      },
      ctaLabel: { en: 'View DocSend Official Site', zh: '访问 DocSend 官网' },
      ctaUrl: 'https://www.docsend.com/',
      ctaSponsored: false,
      secondaryLabel: { en: 'BuilderStack Papermark Audit', zh: '看 Papermark 五项核对' },
      secondaryUrl: '/oss/papermark/',
      disclosure: {
        en: 'Standard reference link · Annual base tiers verified Nov 2026.',
        zh: '普通参考链接 · 按公开年付档位价格核对于 2026 年 11 月。',
      },
    },
    trap: {
      title: {
        en: 'Self-Hosting Reality Check: Papermark is NOT a single Docker container',
        zh: '自建避坑提醒：Papermark 并非单容器开箱即跑',
      },
      body: {
        en: 'Developers expecting to run one SQLite container to dodge DocSend subscriptions hit four required cloud services in Papermark’s README: Node.js + PostgreSQL, AWS S3 or Vercel Blob storage, Resend email, and Tinybird analytics pipelines initialized via Python tinybird-cli. Unless you need data residency, €59–€99/mo hosted Papermark saves ops cost.',
        zh: '不少研发以为拉起单个 Docker 容器就能零成本自建，但官方 README 明确要求配齐 Node + PostgreSQL、AWS S3 或 Vercel Blob 对象存储、Resend 发信服务，以及用 Python tinybird-cli 推送的 Tinybird 分析管线。小团队通常直接订 €59–€99/月托管比维护四家云账号更省。',
      },
      citation: {
        label: 'Papermark README',
        url: 'https://github.com/papermark/papermark#readme',
        date: '2026-11-15',
        quote: 'Prerequisites: Node.js >=18.17, PostgreSQL, AWS S3 or Vercel Blob, Resend email, plus Tinybird CLI datasources.',
      },
    },
    calcMeta: {
      title: { en: 'Pitch Deck & Data Room Cost Estimator', zh: '融资路演与资料室团队月费试算' },
      subtitle: {
        en: 'Compare Papermark Cloud, DocSend annual tiers, and self-hosted infrastructure across seats and VDR security needs.',
        zh: '按成员席位与是否需要 NDA/动态水印资料室，对照 Papermark、DocSend 与自建基础资源成本（1 EUR ≈ 1.08 USD 口径换算显示）。',
      },
      sliderLabel: { en: 'Team seats', zh: '团队席位数' },
      min: 1,
      max: 15,
      step: 1,
      defaultSlider: 5,
      scaleTicks: {
        en: ['1 Founder', '3 Included', '6', '10', '15 Team'],
        zh: ['1 创始人', '3 基准', '6', '10', '15 团队'],
      },
      presets: [
        { id: 'founder', labelEn: '1 Founder', labelZh: '1 创始人', sliderValue: 1, toggles: { vdr: false, customDomain: true } },
        { id: 'seed3', labelEn: '3 Fundraising VDR', labelZh: '3 融资资料室', sliderValue: 3, toggles: { vdr: true, customDomain: true } },
        { id: 'sales5', labelEn: '5 Sales Team', labelZh: '5 销售团队', sliderValue: 5, toggles: { vdr: false, customDomain: true } },
        { id: 'deal10', labelEn: '10 M&A Team', labelZh: '10 尽调团队', sliderValue: 10, toggles: { vdr: true, customDomain: true } },
      ],
      toggles: [
        {
          key: 'vdr',
          labelEn: 'Need Virtual Data Room + NDA + Dynamic Watermark',
          labelZh: '需要资料室（VDR）+ NDA + 动态水印',
          hintEn: 'Moves to Papermark Data Rooms (€99 + €33/u) vs DocSend $180 (3u)',
          hintZh: '开启后按双方 Data Room 安全档位对比计算',
          defaultValue: false,
        },
        {
          key: 'customDomain',
          labelEn: 'Remove vendor branding (custom logo)',
          labelZh: '去除官方标识 / 自定义品牌',
          hintEn: 'Moves 1-seat accounts from Free (€0) / Personal ($10) to Pro (€24) / Standard ($45)',
          hintZh: '开启后单人档从免费版 / Personal ($10) 升至去品牌的 Pro (€24) 与 Standard ($45)',
          defaultValue: true,
        },
      ],
    },
    matrix: [
      {
        group: 'license',
        dimension: { en: 'License Model', zh: '许可证架构' },
        citations: [
          {
            label: 'Papermark LICENSE',
            url: 'https://github.com/papermark/papermark/blob/main/LICENSE',
            date: '2026-11-15',
            quote: 'Files under ee/ and app/(ee) are licensed under ee/LICENSE.md; core outside those directories is AGPLv3.',
          },
        ],
        leftVerdict: 'caution',
        leftHeadline: { en: 'AGPLv3 core + commercial ee/', zh: 'AGPLv3 核心 + ee/ 商业目录' },
        leftDetail: {
          en: 'Inspectable core under AGPLv3; enterprise white-labeling & gated features sit under ee/LICENSE.md.',
          zh: '核心 AGPLv3 可审校，但商业与企业白标模块位于 ee/ 商业协议目录下。',
        },
        rightVerdict: 'bad',
        rightHeadline: { en: 'Closed-source SaaS', zh: '纯闭源商业 SaaS' },
        rightDetail: {
          en: 'Proprietary Dropbox service with zero source visibility or self-hosted option.',
          zh: '完全闭源，不开放源代码，也不允许私有部署。',
        },
      },
      {
        group: 'license',
        dimension: { en: 'Self-Hosting Requirements', zh: '自建依赖栈复杂度' },
        citations: [
          {
            label: 'Papermark README',
            url: 'https://github.com/papermark/papermark#readme',
            date: '2026-11-15',
            quote: 'Needs Node.js >=18.17, PostgreSQL, S3/Vercel Blob, Resend email and Tinybird CLI analytics setup.',
          },
        ],
        leftVerdict: 'bad',
        leftHeadline: { en: 'Hard (Postgres + S3 + Resend + Tinybird)', zh: '较重（Postgres + S3 + Resend + Tinybird）' },
        leftDetail: {
          en: 'Four external services needed even on self-host; no zero-external-dependency Docker image.',
          zh: '自建需同时接好四套基础设施组件（尤其 Tinybird 分析），非单机一键包。',
        },
        rightVerdict: 'bad',
        rightHeadline: { en: 'Unavailable (Cloud only)', zh: '不可自建（仅官网云）' },
        rightDetail: {
          en: 'Hosted solely on DocSend infrastructure.',
          zh: '仅可在官方云端使用。',
        },
      },
      {
        group: 'pricing',
        dimension: { en: 'Solo Branding Removal & Custom Links', zh: '个人去品牌与不限追踪链接' },
        citations: [
          {
            label: 'Papermark Pricing',
            url: 'https://www.papermark.com/pricing',
            date: '2026-11-15',
            quote: 'Papermark Free €0 (50 docs/links); Pro €24/mo (1 user, unlimited links, branding removed). DocSend Standard $45/u annual removes branding.',
          },
        ],
        leftVerdict: 'good',
        leftHeadline: { en: 'Free €0 / Pro €24/mo (no branding)', zh: '免费 €0 / Pro €24/月（去官方标）' },
        leftDetail: {
          en: 'Includes unlimited links, 100 docs and custom branding at €24/month (~$26).',
          zh: 'Pro 每月 €24 即去除 Papermark 标识，支持自定义 LOGO 与配色。',
        },
        rightVerdict: 'caution',
        rightHeadline: { en: 'Personal $10/u · Standard $45/u', zh: 'Personal $10/人 · 去品牌需 $45/人' },
        rightDetail: {
          en: 'Personal skips branding controls; multi-file & custom branding push solo founders to $45/mo Standard.',
          zh: '自定义品牌和多文件组合链接须上 Standard（年付 $45/人/月，约 €42）。',
        },
      },
      {
        group: 'pricing',
        dimension: { en: '3-Seat Business & Custom Domain', zh: '3 人团队与自定义域名' },
        citations: [
          {
            label: 'Papermark Business',
            url: 'https://www.papermark.com/pricing',
            date: '2026-11-15',
            quote: 'Papermark Business €59/mo includes 3 users (+€20/seat), 1,000 docs, custom domain, webhooks, MCP, API & CLI.',
          },
        ],
        leftVerdict: 'good',
        leftHeadline: { en: '€59/mo for 3 seats (+€20 extra)', zh: '€59/月含 3 席（超额 €20/人）' },
        leftDetail: {
          en: 'Bundles custom domain, screenshot protection, API, CLI & MCP at roughly a third of DocSend Advanced.',
          zh: '打包自定义域名、防截屏、Webhook、CLI 与 MCP 接口，3 人月成本明显更低。',
        },
        rightVerdict: 'caution',
        rightHeadline: { en: '$135/mo Standard × 3 · $150/mo Adv (3u)', zh: '3 人 Standard $135 · Advanced $150/月' },
        rightDetail: {
          en: 'Three Standard seats run $135/mo annual, or $150/mo for 3-seat Advanced Spaces.',
          zh: '3 个 Standard 席位年付约 $135/月，如需基础空间管控则升到 $150/月 Advanced。',
        },
      },
      {
        group: 'pricing',
        dimension: { en: 'Data Rooms, NDA & Dynamic Watermark', zh: '加密资料室、NDA 与动态水印' },
        citations: [
          {
            label: 'VDR Tiers',
            url: 'https://www.papermark.com/pricing',
            date: '2026-11-15',
            quote: 'Papermark Data Rooms Base Plus €99/mo (3 seats + €33/seat) includes NDA, dynamic watermark and granular permissions vs DocSend Advanced Data Rooms $180/mo (3 seats).',
          },
        ],
        leftVerdict: 'good',
        leftHeadline: { en: '€99/mo Base Plus (3 seats + €33/u)', zh: '€99/月含 3 席（加席 €33/人）' },
        leftDetail: {
          en: 'Unlimited data rooms, encrypted storage without file cap, custom VDR domain, NDA gating & dynamic watermarks.',
          zh: '不限资料室数量与单个文件体积上限，带 NDA 签署、水印及精细文件权限。',
        },
        rightVerdict: 'caution',
        rightHeadline: { en: '$180/mo Advanced Data Rooms (3u)', zh: '$180/月（含 3 席，加席另算）' },
        rightDetail: {
          en: 'Provides group visitor permissions and automatic file indexing at roughly double Papermark’s base fee.',
          zh: '包含文件自动编号、群组权限与审计记录，起步价接近 Papermark 的两倍。',
        },
      },
      {
        group: 'pricing',
        dimension: { en: 'APIs, Webhooks & Automation', zh: 'API、Webhook 与 MCP 自动化' },
        citations: [
          {
            label: 'Papermark Features',
            url: 'https://www.papermark.com/pricing',
            date: '2026-11-15',
            quote: 'Business and Data Rooms include webhooks, REST API, CLI and MCP access.',
          },
        ],
        leftVerdict: 'good',
        leftHeadline: { en: 'API, CLI, Webhooks & MCP from €59/mo', zh: '€59/月即含 Webhooks、API、CLI 与 MCP' },
        leftDetail: {
          en: 'Modern developer-friendly API plus Model Context Protocol server integration.',
          zh: '对开发团队极其友好，可直接在 Business 档里用 CLI 或 MCP 生成追踪链接。',
        },
        rightVerdict: 'caution',
        rightHeadline: { en: 'Enterprise custom for advanced API', zh: '高阶接口多绑定企业定制' },
        rightDetail: {
          en: 'Standard plans focus on web UI workflows and Dropbox integrations rather than open API scripting.',
          zh: '主攻常规网页交互及 Dropbox 原生协同，开放脚本集成空间有限。',
        },
      },
    ],
    faqs: [
      {
        q: { en: 'Can I self-host Papermark with one Docker container for free?', zh: 'Papermark 可以单机一条 Docker 命令零外链自建免费跑吗？' },
        a: {
          en: 'No. According to its GitHub README, self-hosting requires Node.js 18.17+, PostgreSQL, external object storage (AWS S3 or Vercel Blob), Resend email, and configuring a Tinybird analytics workspace with tinybird-cli.',
          zh: '不能纯离线单容器跑通统计。官方 README 说明自建除 Node.js 与 PostgreSQL 外，还依赖 S3/Vercel Blob 存储、Resend 邮件及用 Tinybird CLI 配置好的分析数据源。',
        },
      },
      {
        q: { en: 'How much cheaper is Papermark Cloud than DocSend for 3 to 5 users?', zh: '3–5 人团队买官方云，Papermark 比 DocSend 省多少？' },
        a: {
          en: 'At 3 seats for Data Rooms + NDA + dynamic watermarking, Papermark Base Plus is €99/month (~$107) versus DocSend Advanced Data Rooms at $180/month — over 40% less.',
          zh: '以 3 人需加密资料室+NDA+动态水印为例：Papermark Base Plus 为 €99/月（约 $107），对比 DocSend Advanced Data Rooms $180/月，省逾 40%。',
        },
      },
      {
        q: { en: 'Does Papermark remove all branding on paid plans?', zh: 'Papermark 商业云付多少钱才能彻底去掉官方标识与换域名？' },
        a: {
          en: 'Removing Papermark branding unlocks at Pro (€24/month for 1 user). Custom domain for documents unlocks at Business (€59/month for 3 users); custom data room domain unlocks at Data Rooms (€99/month).',
          zh: '去官方标在 Pro（€24/月）即可；绑定自定义文档域名在 Business（€59/月）；Data Rooms 专属域名在 €99/月档。',
        },
      },
      {
        q: { en: 'When should a team stay on DocSend instead of switching?', zh: '哪些团队仍然值得留在 DocSend？' },
        a: {
          en: 'Teams inside large Dropbox enterprise agreements, M&A advisors requiring automatic file indexing for institutional buyers, or solo founders needing integrated eSignatures on Standard ($45/mo).',
          zh: '已签 Dropbox 大企业采购协议的券商/律所、依赖 M&A 自动资料编号与传统机构合规背书，或重度依赖自带电子签（eSignatures）的用户。',
        },
      },
    ],
  },

  // =========================================================================
  // 4. Appsmith vs Retool
  // =========================================================================
  {
    slug: 'appsmith-vs-retool',
    categoryId: 'internal-tools',
    categoryLabel: { en: 'Internal tools', zh: '内部工具与后台' },
    checkedAt: '2026-11-17',
    metaTitle: {
      en: 'Appsmith vs Retool: Self-Host RAM, SSO & Seat Costs',
      zh: 'Appsmith 对比 Retool：自建与坐席价',
    },
    metaDescription: {
      en: 'Appsmith vs Retool pricing & self-hosting audit (Nov 2026): $0 Apache-2.0 self-host (8 GB RAM) vs Retool $10–$50/builder + $5–$15/end-user, plus SAML SSO cliffs.',
      zh: '2026年11月实测 Appsmith 对比 Retool：Apache-2.0 免费自建（需 8 GB 内存）对 Retool 按搭建者+内部使用人员双端计费及 SSO 门槛。',
    },
    title: { en: 'Appsmith vs Retool', zh: 'Appsmith 对比 Retool' },
    subtitle: {
      en: 'Self-hosted Appsmith CE eliminates per-end-user SaaS taxes on an 8 GB RAM server — just watch Appsmith’s $2,500/mo SAML SSO cliff vs Retool’s $5–$15/user pricing.',
      zh: '自建 Apache-2.0 版 Appsmith-CE 能让几十名运营/客服零软件费使用内部后台（需 8 GB 内存主机）；但如需 SAML SSO，Appsmith 起步跃升至 $2,500/月。',
    },
    winnerTag: { en: 'Standard self-host: Appsmith CE', zh: '常规内网后台首选 Appsmith CE' },
    pricingHighlight: { en: '$0 CE self-host (8 GB RAM) vs $5–$15/user Retool', zh: 'CE 自建 $0（8 GB 内存）对 $5–$15/人 Retool' },
    starsBadge: 'appsmithorg/appsmith · 41,253 ★ Apache-2.0',
    stickyWinnerBadge: { en: 'Zero per-user cost on Appsmith CE', zh: 'Appsmith CE 自建零按人头税' },
    stickyCtaLabel: { en: 'Check Appsmith Plans', zh: '查看 Appsmith 方案' },
    stickyCtaUrl: 'https://www.appsmith.com/pricing',
    stickyCtaSponsored: false,
    linkedProjectIds: ['appsmith'],
    left: {
      id: 'appsmith',
      name: 'Appsmith',
      monogram: 'AS',
      projectId: 'appsmith',
      highlighted: true,
      winnerBadge: { en: 'Winner: Zero per-user tax', zh: '自建无按人头税胜出' },
      tagline: { en: 'Apache-2.0 CE + Docker EE commercial image', zh: 'Apache-2.0 社区版 + 商业镜像' },
      pricePills: {
        en: ['CE Self-Host $0 unlimited', 'Business $15/user', 'Ent SSO $2,500/mo'],
        zh: ['CE 自建 $0 不限人数', 'Business $15/人', '企业 SSO $2,500/月'],
      },
      chooseIf: {
        en: [
          'You have 15–100+ internal staff viewing ops panels and refuse $5–$15/end-user monthly fees.',
          'You want OSI-approved Apache-2.0 code via the appsmith-ce Docker image.',
          'Google OAuth / standard 3-role access control is enough on your 8 GB RAM host.',
        ],
        zh: [
          '公司有几十上百名客服/财务要使用内部后台，不想给每位查看员工每月交 $5–$15 费用。',
          '需要正宗 Apache-2.0 宽松开源协议（部署 appsmith-ce 镜像）。',
          '有 8 GB 内存以上 Docker 主机，且内置 Google 登录与标准角色已够用。',
        ],
      },
      watchOut: {
        en: [
          'All-in-one Docker requires 8 GB RAM; SAML / OIDC SSO & SCIM jump straight to $2,500/month (100 users).',
        ],
        zh: [
          '默认一体容器需至少 8 GB 内存；SAML / OIDC SSO 和 SCIM 直接锁在 $2,500/月（100 人）企业版。',
        ],
      },
      ctaLabel: { en: 'Try Appsmith Pricing', zh: '查看 Appsmith 官方定价' },
      ctaUrl: 'https://www.appsmith.com/pricing',
      ctaSponsored: false,
      secondaryLabel: { en: 'Docker Install Docs', zh: 'Docker 安装指南' },
      secondaryUrl: 'https://docs.appsmith.com/getting-started/setup/installation-guides/docker',
      disclosure: {
        en: 'Standard reference link (no affiliate tracking) · Checked against appsmith.com/pricing (2026-11-15).',
        zh: '普通参考链接（无返佣追踪）· 核对自 appsmith.com/pricing（2026-11-15）。',
      },
    },
    right: {
      id: 'retool',
      name: 'Retool',
      monogram: 'RT',
      highlighted: false,
      winnerBadge: { en: 'Winner: Rapid Dev SaaS <15 users', zh: '15人内极速云开发 / 企业生态' },
      tagline: { en: 'Closed-source market leader (per-builder + per-user)', zh: '闭源标杆（按搭建者 + 普通使用员双计费）' },
      pricePills: {
        en: ['Team $10 builder + $5 user', 'Biz $50 + $15', 'Ent SSO Custom'],
        zh: ['Team $10+$5/人', 'Business $50+$15', '企业 SSO 面议'],
      },
      chooseIf: {
        en: [
          'You have a small team (<15 total staff) willing to pay $5–$15/user for Retool’s polished component suite.',
          'You need Retool Workflows, Mobile, external portals & Audit Logs without managing MongoDB/Redis.',
          'You already have an Enterprise budget for air-gapped self-hosting with SAML SSO + Git sync.',
        ],
        zh: [
          '15 人以内小团队不想自维服务器，看重 Retool 开箱即用的桌面/移动端与表格组件细腻度。',
          '需要零运维云端运行并按 Business 价使用 Retool Workflows、移动端、外部门户与审计日志。',
          '需要私有化、气隙隔离、Git、完整管理员角色权限或 SSO 时评估 Retool Enterprise。',
        ],
      },
      watchOut: {
        en: [
          'Business includes audit logs and app/data permissions. Full admin role scopes, Git and SSO require Enterprise.',
        ],
        zh: [
          'Business 包含审计日志与应用和数据权限。完整管理员角色权限、Git 同步与 SSO 需 Enterprise。',
        ],
      },
      ctaLabel: { en: 'View Retool Official Pricing', zh: '查看 Retool 官方定价' },
      ctaUrl: 'https://retool.com/pricing',
      ctaSponsored: false,
      secondaryLabel: { en: 'BuilderStack Appsmith Audit', zh: '看 Appsmith 五项核对' },
      secondaryUrl: '/oss/appsmith/',
      disclosure: {
        en: 'Standard reference link · Checked against retool.com/pricing (2026-11-15).',
        zh: '普通参考链接 · 核对自 retool.com/pricing（2026-11-15）。',
      },
    },
    trap: {
      title: {
        en: 'Two Pricing Cliffs Most Teams Miss: Appsmith $2,500 SSO & Retool End-User Billing',
        zh: '两个易踩坑的价格断层：Appsmith $2,500 企业 SSO 门槛 vs Retool 日常使用人员按席计费',
      },
      body: {
        en: 'Retool bills separately for Builders ($10 Team / $50 Business) AND daily Internal Users ($5 Team / $15 Business), which quietly turns a 40-person ops tool into a hefty SaaS bill — AND omits Git + SAML SSO below Enterprise. Appsmith CE self-hosts for $0 unlimited users on 8 GB RAM, but SAML/OIDC SSO sits in Appsmith’s $2,500/mo Enterprise plan.',
        zh: 'Retool 采用“搭建者（$10/$50）+ 日常使用者（$5/$15）”双端计费，团队一上 30–50 名运营就会产生高额年费，且 Git 控制与 SAML SSO 仍仅开放给企业版；Appsmith 社区自建 $0 不限人数，但须备 8 GB 内存，且若强要求 SAML SSO 会立刻跳到每月 2,500 美元（100 席）起订。',
      },
      citation: {
        label: 'Appsmith vs Retool Pricing',
        url: 'https://retool.com/pricing',
        date: '2026-11-15',
        quote: 'Retool Team $10/builder + $5/user, Business $50/builder + $15/user (Git & SSO in Enterprise). Appsmith Business $15/user (no SAML), Enterprise $2,500/mo (100 users).',
      },
    },
    calcMeta: {
      title: { en: 'Internal Tooling TCO Estimator (~20% builders / 80% end-users)', zh: '内部员工规模与权限月费试算（按 20% 研发搭建 / 80% 业务使用）' },
      subtitle: {
        en: 'Test how Appsmith CE self-hosting compares to Retool Team/Business as internal headcount and compliance grow.',
        zh: '拖动公司内部使用后台的总员工数，开关审计日志/权限或 SAML SSO，对比真实月成本。',
      },
      sliderLabel: { en: 'Total internal staff (builders + daily viewers)', zh: '总内部用户数（搭建者 + 业务使用人员）' },
      min: 5,
      max: 100,
      step: 1,
      defaultSlider: 25,
      scaleTicks: {
        en: ['5 Free cap', '25', '50', '75', '100 Ent'],
        zh: ['5 免费上限', '25', '50', '75', '100 企业'],
      },
      presets: [
        { id: 'small5', labelEn: '5 Cloud Free', labelZh: '5 人云免费', sliderValue: 5, toggles: { auditLogs: false, customRoles: false, sso: false, selfhost: false } },
        { id: 'ops25', labelEn: '25 Ops Staff', labelZh: '25 人运营后台', sliderValue: 25, toggles: { auditLogs: false, customRoles: false, sso: false, selfhost: true } },
        { id: 'audit40', labelEn: '40 + Audit Logs', labelZh: '40 人需审计日志', sliderValue: 40, toggles: { auditLogs: true, customRoles: false, sso: false, selfhost: false } },
        { id: 'sso80', labelEn: '80 + SAML SSO', labelZh: '80 人需 SAML SSO', sliderValue: 80, toggles: { auditLogs: true, customRoles: true, sso: true, selfhost: true } },
      ],
      toggles: [
        {
          key: 'auditLogs',
          labelEn: 'Require Audit Logs',
          labelZh: '需要操作审计日志（Audit Logs）',
          hintEn: 'Moves to Appsmith Business ($15/u) & Retool Business ($50+$15 annual)',
          hintZh: '开启后双方切至 Business 档（Appsmith $15/人；Retool 年付 $50+$15）',
          defaultValue: false,
        },
        {
          key: 'customRoles',
          labelEn: 'Require full organization role scopes',
          labelZh: '需要完整的组织管理员权限范围',
          hintEn: 'Appsmith Business offers custom roles up to 99 users. Retool quotes Enterprise for full organization role scopes.',
          hintZh: 'Appsmith Business 为 99 人以内提供自定义角色。Retool 的完整管理员权限需 Enterprise 询价。',
          defaultValue: false,
        },
        {
          key: 'sso',
          labelEn: 'Require SAML / OIDC SSO & SCIM',
          labelZh: '强制要求 SAML / OIDC SSO 与 SCIM',
          hintEn: 'Appsmith requires $2,500/mo Enterprise; Retool Enterprise custom quote',
          hintZh: 'Appsmith 跳至 $2,500/月（100人）；Retool 须走企业谈判报价',
          defaultValue: false,
        },
        {
          key: 'selfhost',
          labelEn: 'Self-host Appsmith ($40/mo 8 GB VM)',
          labelZh: '自建 Appsmith（计入 $40/月 8GB 服务器）',
          hintEn: 'Adds the estimated single-VM cost to the applicable Appsmith license.',
          hintZh: '在匹配的 Appsmith 授权价上计入单台云主机的估算费用。',
          defaultValue: true,
        },
      ],
    },
    matrix: [
      {
        group: 'license',
        dimension: { en: 'Open Source License', zh: '开源协议与源码掌控' },
        citations: [
          {
            label: 'Apache-2.0',
            url: 'https://github.com/appsmithorg/appsmith/blob/release/LICENSE',
            date: '2026-11-15',
            quote: 'appsmithorg/appsmith core Community Edition (appsmith-ce) is Apache-2.0 licensed.',
          },
        ],
        leftVerdict: 'good',
        leftHeadline: { en: 'Apache-2.0 (appsmith-ce image)', zh: 'Apache-2.0（appsmith-ce 镜像）' },
        leftDetail: {
          en: 'Permissive OSI open source with zero copyleft obligations when you run appsmith-ce.',
          zh: '切换至 appsmith-ce 镜像即遵循纯正 Apache-2.0 协议，可内部深度改造无传染义务。',
        },
        rightVerdict: 'bad',
        rightHeadline: { en: '100% Proprietary / Closed-Source', zh: '100% 商业闭源软件' },
        rightDetail: {
          en: 'Closed-source product; self-hosting is strictly a commercial enterprise/team license.',
          zh: '全部代码闭源，自建版本亦为闭源商业授权。',
        },
      },
      {
        group: 'license',
        dimension: { en: 'Self-Host Infrastructure & RAM', zh: '自建服务器与内存要求' },
        citations: [
          {
            label: 'Appsmith Docker',
            url: 'https://docs.appsmith.com/getting-started/setup/installation-guides/docker',
            date: '2026-11-15',
            quote: 'Default all-in-one Docker container runs MongoDB, Redis & Postgres internally; requires at least 8 GB RAM + access to cs.appsmith.com.',
          },
        ],
        leftVerdict: 'caution',
        leftHeadline: { en: 'Single Docker Compose (8 GB RAM min)', zh: '单容器快速起服，硬要求 8 GB 内存' },
        leftDetail: {
          en: 'Easy to boot, but embeds MongoDB, Redis and PostgreSQL together — plan 8 GB+ RAM unless externalizing DBs.',
          zh: 'Docker 镜像自带数据库与 Redis，官方明确要求至少 8 GB 宿主机内存并放行 cs.appsmith.com。',
        },
        rightVerdict: 'caution',
        rightHeadline: { en: 'Multi-container licensed Enterprise only', zh: '仅付费企业档开放自建部署' },
        rightDetail: {
          en: 'Team & Business run on Retool Cloud; self-hosted / air-gapped containers unlock on Enterprise.',
          zh: '日常付费档默认跑在 Retool 云端，私有与离线容器部署绑定企业合同。',
        },
      },
      {
        group: 'pricing',
        dimension: { en: 'Seat & User Billing Model', zh: '计费模式与内部用户单价' },
        citations: [
          {
            label: 'Retool Pricing',
            url: 'https://retool.com/pricing',
            date: '2026-11-15',
            quote: 'Retool bills $10/builder + $5/internal user on Team (annual) and $50/builder + $15/internal user on Business.',
          },
        ],
        leftVerdict: 'good',
        leftHeadline: { en: 'Free unlimited CE / $15 uniform Business', zh: '自建社区版不限人 / Business 统一 $15/人' },
        leftDetail: {
          en: 'One flat per-user tier on Business ($15/u, up to 99 users) — no separate builder vs viewer penalties.',
          zh: 'Appsmith 自建免费版零席位限制；Business 档统一 $15/人/月（99人内），不区分开发或普通查看者。',
        },
        rightVerdict: 'caution',
        rightHeadline: { en: 'Two-part: Builders ($10–$50) + Users ($5–$15)', zh: '双轨税：搭建者 $10–$50 + 使用者 $5–$15' },
        rightDetail: {
          en: 'Every employee who opens an app monthly adds $5 (Team) or $15 (Business) on top of builder seats.',
          zh: '每位日常点开管理后台的运营同事都算作内部用户，Team 档加 $5/人，Business 档加 $15/人。',
        },
      },
      {
        group: 'pricing',
        dimension: { en: 'Git, Custom Roles & Audit Logs', zh: 'Git 同步、自定义角色与审计日志' },
        citations: [
          {
            label: 'Appsmith Pricing',
            url: 'https://www.appsmith.com/pricing',
            date: '2026-11-17',
            quote: 'Appsmith Free includes 3 Git repos; Business ($15/u) unlocks unlimited Git, audit logs, custom roles & white-label.',
          },
          {
            label: 'Retool Permissions Quickstart',
            url: 'https://docs.retool.com/permissions/quickstart',
            date: '2026-11-18',
            quote: 'Business supports custom groups and access scopes. Enterprise adds sensitive organization-wide scopes.',
          },
        ],
        leftVerdict: 'good',
        leftHeadline: { en: '3 Git repos Free · Custom roles & Audit $15/u Biz', zh: '免费版带 3 Git · 自定义角色与审计在 $15/人' },
        leftDetail: {
          en: 'Even Free gives Git sync (up to 3 repos); Business ($15/u) unlocks audit logs, workflows & Granular Custom Roles (RBAC).',
          zh: '免费版即体验 3 个 Git 同步；商业合规所需审计日志与细粒度自定义角色（Granular Custom Roles）仅需 $15/人 Business。',
        },
        rightVerdict: 'caution',
        rightHeadline: { en: 'Business audit logs and access controls · Full admin scopes on Enterprise', zh: 'Business 提供审计和访问控制 · 完整管理员权限在 Enterprise' },
        rightDetail: {
          en: 'Business ($50/$15 per month billed annually) adds audit logs, custom groups and app/data access controls. Full administrative scopes, Git and SSO require Enterprise.',
          zh: 'Business（按年计费的月价 $50/$15）包含审计日志、自定义组和应用及数据访问权限。完整管理员角色权限、Git 和 SSO 需 Enterprise。',
        },
      },
      {
        group: 'pricing',
        dimension: { en: 'SAML / OIDC SSO & SCIM', zh: 'SAML / OIDC 单点登录与 SCIM' },
        citations: [
          {
            label: 'Enterprise SSO Gate',
            url: 'https://www.appsmith.com/pricing',
            date: '2026-11-15',
            quote: 'Appsmith SAML/OIDC SSO & SCIM start at Enterprise ($2,500/month for 100 users); Retool lists SSO/SCIM under Enterprise.',
          },
        ],
        leftVerdict: 'caution',
        leftHeadline: { en: 'Locked in $2,500/mo Enterprise (100u)', zh: '锁死在 $2,500/月企业档（含 100 人）' },
        leftDetail: {
          en: 'Free offers Google OAuth only; SAML/OIDC & group sync jump straight from $15/u Business to $2,500/mo.',
          zh: '免费与 Business 只带 Google SSO 等基础登录，SAML/OIDC 一跳即每月 2,500 美元。',
        },
        rightVerdict: 'caution',
        rightHeadline: { en: 'Locked in Custom Enterprise quote', zh: '同样锁在定制 Enterprise 企业档' },
        rightDetail: {
          en: 'Both Team and Business explicitly exclude SSO, SCIM and 2FA enforcement; requires Enterprise deal.',
          zh: 'Retool 价格表写明 Team 与 Business 均不含 SSO/SCIM，需签企业协议。',
        },
      },
      {
        group: 'license',
        dimension: { en: 'AI Credits & Workflow Engine', zh: 'AI 额度与内置后端工作流' },
        citations: [
          {
            label: 'Retool AI Credits',
            url: 'https://retool.com/pricing',
            date: '2026-11-15',
            quote: 'Retool pools 250 / 1,000 / 3,000 AI credits/mo across Free/Team/Business; BYO AI key only on Enterprise.',
          },
        ],
        leftVerdict: 'good',
        leftHeadline: { en: 'Workflows in Business · Self-managed integrations', zh: 'Workflows 在 Business · 可直连自有 AI Key' },
        leftDetail: {
          en: 'Connect any LLM API endpoint via REST datasource directly without rigid credit-pack throttling.',
          zh: '通过 REST 数据源自由调任何模型 API，不受 SaaS 按次积分墙卡脖子。',
        },
        rightVerdict: 'good',
        rightHeadline: { en: 'Polished Retool Workflows + 1k–3k AI credits', zh: '原生 Retool Workflows，月送 1k–3k AI 点数' },
        rightDetail: {
          en: 'Tightly integrated JS/SQL workflows and UI components; BYO AI provider keys require Enterprise.',
          zh: '云端组件库和后台定时任务体验最顺滑，自带 AI Key 需企业版。',
        },
      },
    ],
    faqs: [
      {
        q: { en: 'How much RAM does self-hosted Appsmith really need?', zh: '自建 Appsmith 到底要多大内存的服务器？' },
        a: {
          en: 'Appsmith’s official Docker installation documentation states at least 8 GB of host RAM for the default all-in-one container because it bundles MongoDB, Redis and PostgreSQL inside the container.',
          zh: '官方文档明文要求至少 8 GB 宿主机内存，因为默认一体容器里同时打包了 Appsmith、MongoDB、Redis 和 PostgreSQL。',
        },
      },
      {
        q: { en: 'Is Appsmith completely Apache-2.0 open source?', zh: 'Appsmith 默认安装就全都是 Apache-2.0 吗？' },
        a: {
          en: 'Not automatically unless you check the image tag. The Docker install docs pull appsmith-ee (the free Commercial image) by default; replace appsmith-ee with appsmith-ce in docker-compose.yml for pure Apache-2.0 code.',
          zh: '不是默认全 Apache-2.0——Docker 教程默认拉的是免费商业版镜像 appsmith-ee，若要纯正 Apache-2.0 需手动改为 appsmith-ce。',
        },
      },
      {
        q: { en: 'When does Appsmith cost less than Retool?', zh: '什么情况下用 Appsmith 比 Retool 省钱？' },
        a: {
          en: 'Whenever you have 15+ daily internal viewers and standard auth (no SAML SSO) suffices: self-hosted Appsmith CE charges $0 per user, whereas Retool Team/Business charges $5 to $15 per internal user every month.',
          zh: '只要日常使用后台的员工超过 15 人且无需 SAML SSO，自建 Appsmith CE 按 0 美元人头计费能立刻省下 Retool 每月 $5–$15/人的端到端坐席成本。',
        },
      },
      {
        q: { en: 'Does Retool Business include Git source control or SAML SSO?', zh: '买到 Retool $50+$15 的 Business 档就能用 Git 管理和 SSO 吗？' },
        a: {
          en: 'No. Retool’s November 2026 pricing matrix explicitly marks both Git source control and SSO/SCIM/2FA as “Not included” on Team and Business; both require Retool Enterprise.',
          zh: '不能。Retool 定价矩阵写明 Team 与 Business 档均不含 Git 版本同步和 SSO/SCIM/2FA，必须升到定制报价的 Enterprise。',
        },
      },
    ],
  },

  // =========================================================================
  // 5. Medusa vs Saleor
  // =========================================================================
  {
    slug: 'medusa-vs-saleor',
    categoryId: 'headless',
    categoryLabel: { en: 'Headless commerce', zh: '电商后端' },
    checkedAt: '2026-11-15',
    metaTitle: {
      en: 'Medusa vs Saleor: License, Stack Sizing & Cloud Cost',
      zh: 'Medusa 对比 Saleor：许可与云端定价',
    },
    metaDescription: {
      en: 'Headless commerce comparison: Medusa (TypeScript, MIT core + Enterprise RBAC/SSO, $29–$299 Cloud) vs Saleor (Python GraphQL, BSD-3 single edition, $1,599 Cloud).',
      zh: '2026实测无头电商引擎 Medusa 与 Saleor：TS 对 Python/GraphQL，MIT 核心锁 RBAC/SSO 对比 BSD-3 单版本全解锁但 6 服务重自建。',
    },
    title: { en: 'Medusa vs Saleor', zh: 'Medusa 对比 Saleor' },
    subtitle: {
      en: 'Medusa wins on lighter TypeScript ops and affordable $29–$299 Cloud hosting; Saleor wins if you must avoid any Enterprise RBAC/SSO license wall on self-hosting.',
      zh: '中小开发团队图省心选 TypeScript 架构且官方云 $99–$299/月（开发档 $29）的 Medusa；只要能运维 6 服务集群且彻底不想被 RBAC/SSO 企业授权卡住选 BSD-3 单版本 Saleor。',
    },
    winnerTag: { en: 'Lighter ops & Cloud: Medusa', zh: '轻量化部署与托管推荐 Medusa' },
    pricingHighlight: { en: '$29–$299 Cloud vs $1,599/mo + 0.8% Saleor', zh: '$29–$299 云托管 对 $1,599/月 + 0.8%' },
    starsBadge: 'Medusa MIT+Ent · Saleor BSD-3-Clause',
    stickyWinnerBadge: { en: 'TS 4-piece ($29–$299) vs Python 6-piece ($1,599+)', zh: 'TS 四件套对 Python 六服务' },
    stickyCtaLabel: { en: 'View Medusa Review', zh: '查看 Medusa 五项核对' },
    stickyCtaUrl: '/oss/medusa/',
    stickyCtaSponsored: false,
    linkedProjectIds: ['medusa', 'saleor'],
    left: {
      id: 'medusa',
      name: 'Medusa',
      monogram: 'MD',
      projectId: 'medusa',
      highlighted: true,
      winnerBadge: { en: 'Winner: Small TS dev teams & Cloud', zh: 'TS 团队与中小云托管胜出' },
      tagline: { en: 'TypeScript + Next.js starter · MIT core + Enterprise RBAC/SSO', zh: 'TypeScript + Next.js 模板 · MIT 核心 + 企业 RBAC/SSO' },
      pricePills: {
        en: ['2 GB RAM self-host', 'Cloud $29 / $99 / $299', '0% GMV fee'],
        zh: ['2 GB 内存起自建', '云 $29 / $99 / $299', '成交额 0 抽成'],
      },
      chooseIf: {
        en: [
          'Your frontend and backend devs already work in TypeScript and Next.js.',
          'You want lighter self-hosting (4 pieces: server, worker, Postgres, Redis on 2 GB+ RAM).',
          'You prefer predictable Medusa Cloud tiers ($29, $99, $299/mo) with zero GMV commission.',
        ],
        zh: [
          '全栈团队主打 TypeScript / Node.js，想与 Next.js 店面共用技术栈。',
          '运维预算轻量：官方仅需 2 GB+ 内存服务器配 Postgres、Redis、应用与 Worker 四件套。',
          '不想自维运维时，Medusa Cloud 每月 29/99/299 美元且零成交额抽佣。',
        ],
      },
      watchOut: {
        en: [
          'Staff role-based access control (RBAC) and SAML SSO sit under ENTERPRISE-LICENSE.md (commercial deal required).',
        ],
        zh: [
          '员工分级权限（RBAC）与单点登录（SSO）属企业许可，未签约不得擅自开启企业开关。',
        ],
      },
      ctaLabel: { en: 'View Medusa Pricing', zh: '查看 Medusa 官方定价' },
      ctaUrl: 'https://medusajs.com/pricing/',
      ctaSponsored: false,
      secondaryLabel: { en: 'BuilderStack Medusa Audit', zh: '看 Medusa 五项核对' },
      secondaryUrl: '/oss/medusa/',
      disclosure: {
        en: 'Reference link · Verified against ENTERPRISE-LICENSE.md & medusajs.com/pricing.',
        zh: '普通参考链接 · 核对自仓库 ENTERPRISE-LICENSE.md 与官网报价。',
      },
    },
    right: {
      id: 'saleor',
      name: 'Saleor',
      monogram: 'SL',
      projectId: 'saleor',
      highlighted: false,
      winnerBadge: { en: 'Winner: Zero feature paywall', zh: '全开源无任何功能分级' },
      tagline: { en: 'Python GraphQL-only · BSD-3-Clause single edition', zh: 'Python 纯 GraphQL 架构 · BSD-3-Clause 单一开源版本' },
      pricePills: {
        en: ['BSD-3 single edition', '5 GB+ Docker local', 'Cloud $1,599/mo + 0.8%'],
        zh: ['BSD-3 全无阉割', '本机需 5 GB 内存', '云端 $1,599/月+0.8%'],
      },
      chooseIf: {
        en: [
          'You demand 100% BSD-3-Clause licensing with zero enterprise RBAC or SSO paywalls.',
          'Your engineering team runs Python / GraphQL microservices comfortably across 6 components.',
          'You prefer extending commerce via external webhook apps rather than monolithic plugins.',
        ],
        zh: [
          '法务或业务要求一个完全不拆社区版/企业版、RBAC 全开源放行的 BSD-3 引擎。',
          '资深 Python / GraphQL 团队具备运维六组件容器集群（含对象存储与调度器）能力。',
          '倾向于用 Webhook 外挂微服务应用做扩展。',
        ],
      },
      watchOut: {
        en: [
          'Heavy 6-piece production stack (5 GB+ Docker local); commercial Saleor Cloud starts at $1,599/mo + 0.8% over $200k.',
        ],
        zh: [
          '官方提醒对 1–2 人小微团队偏重（本地即需 5 GB Docker 内存）；官网商用云每月 $1,599 起外加超额 0.8% 抽佣。',
        ],
      },
      ctaLabel: { en: 'View Saleor Pricing', zh: '查看 Saleor 官方定价' },
      ctaUrl: 'https://saleor.io/pricing',
      ctaSponsored: false,
      secondaryLabel: { en: 'BuilderStack Saleor Audit', zh: '看 Saleor 五项核对' },
      secondaryUrl: '/oss/saleor/',
      disclosure: {
        en: 'Reference link · Verified against saleor/saleor README & docs.saleor.io.',
        zh: '普通参考链接 · 核对自 saleor/saleor README 及官方文档。',
      },
    },
    trap: {
      title: {
        en: 'Hidden Trade-Off: Medusa’s Enterprise RBAC Lock vs Saleor’s 6-Service Ops & $1,599 Cloud Floor',
        zh: '选型核心矛盾：Medusa 把员工分权放进企业协议 vs Saleor 全免费开源但运维与托管门槛极高',
      },
      body: {
        en: 'Both Medusa and Saleor are developer-only headless backends (neither ships a non-coder storefront). Medusa stays easy to deploy (2 GB RAM) and cheap to host ($29–$299/mo), yet locks staff RBAC and SSO under a commercial Enterprise agreement. Saleor ships a single unrestricted BSD-3 codebase, but self-hosting requires 6 moving pieces and its commercial Cloud jumps to $1,599/mo + 0.8% GMV.',
        zh: '两者都没有无需编程即可直接开店的成品主题。Medusa 胜在 TS 轻便（2 GB 内存 + $29–$299 托管），但把公司内部最常用的员工分级权限（RBAC）与 SSO 放进了闭源商业条款；Saleor 是真正的 BSD-3-Clause 全开放单一版本，但生产级自建涉及六大服务组件，且官网商业云 $1,599/月起步。',
      },
      citation: {
        label: 'Medusa Ent License',
        url: 'https://github.com/medusajs/medusa/blob/develop/ENTERPRISE-LICENSE.md',
        date: '2026-11-15',
        quote: 'Medusa ENTERPRISE-LICENSE.md governs RBAC and SSO feature flags. Saleor README notes a single BSD-3 version, recommending simpler tools for solo low-traffic shops.',
      },
    },
    calcMeta: {
      title: { en: 'Monthly Store Volume & Hosting TCO Estimator', zh: '月营业额与无头部署成本试算' },
      subtitle: {
        en: 'Compare official Cloud vs self-hosting across GMV volume (testing Saleor Cloud’s $200k threshold) and Staff RBAC needs.',
        zh: '拖动预计月交易额（GMV），测试托管免运维或要求员工 RBAC 权限下两套引擎的成本走向。',
      },
      sliderLabel: { en: 'Monthly store GMV ($ USD)', zh: '预计月成交额 GMV（美元）' },
      min: 10000,
      max: 500000,
      step: 10000,
      defaultSlider: 80000,
      scaleTicks: {
        en: ['$10k', '$100k', '$200k cap', '$350k', '$500k'],
        zh: ['$1万', '$10万', '$20万封顶', '$35万', '$50万'],
      },
      presets: [
        { id: 'indie', labelEn: '$20k Launch', labelZh: '$2万 起步', sliderValue: 20000, toggles: { cloud: false, rbac: false } },
        { id: 'mid80', labelEn: '$80k Cloud', labelZh: '$8万 托管云', sliderValue: 80000, toggles: { cloud: true, rbac: false } },
        { id: 'rbac150', labelEn: '$150k + RBAC', labelZh: '$15万 需分权', sliderValue: 150000, toggles: { cloud: false, rbac: true } },
        { id: 'high350', labelEn: '$350k Cloud', labelZh: '$35万 超20万阈值', sliderValue: 350000, toggles: { cloud: true, rbac: true } },
      ],
      toggles: [
        {
          key: 'cloud',
          labelEn: 'Use Official Managed Cloud (zero DevOps)',
          labelZh: '使用官方托管云（免自维集群）',
          hintEn: 'Medusa Cloud $99–$299 (0% GMV) vs Saleor Cloud $1,599 + 0.8% >$200k',
          hintZh: 'Medusa 云 $99–$299 零抽成对 Saleor 云 $1,599+0.8% 超额抽成',
          defaultValue: true,
        },
        {
          key: 'rbac',
          labelEn: 'Require multi-staff RBAC & SSO without Enterprise contract',
          labelZh: '不买企业合同仍要求完整员工分权与 SSO',
          hintEn: 'Medusa requires an Enterprise agreement; Saleor BSD-3 includes it free',
          hintZh: '开启后 Medusa 社区版受限需谈企业合同；Saleor BSD-3 原生包含',
          defaultValue: false,
        },
      ],
    },
    matrix: [
      {
        group: 'license',
        dimension: { en: 'License & Enterprise Walls', zh: '开源协议与功能分级墙' },
        citations: [
          {
            label: 'Saleor BSD-3',
            url: 'https://github.com/saleor/saleor/blob/main/LICENSE',
            date: '2026-11-15',
            quote: 'Saleor is single-edition BSD-3-Clause with zero gated features. Medusa core is MIT with ENTERPRISE-LICENSE.md covering RBAC & SSO.',
          },
        ],
        leftVerdict: 'caution',
        leftHeadline: { en: 'MIT core + Enterprise RBAC / SSO', zh: 'MIT 核心 + 企业许可锁 RBAC/SSO' },
        leftDetail: {
          en: 'Enabling Enterprise feature flags in Medusa constitutes claiming a paid agreement for RBAC and SSO.',
          zh: '核心免费可用可改，但打开仓库内 RBAC/SSO 企业开关须持 Medusa 官方商业合同。',
        },
        rightVerdict: 'good',
        rightHeadline: { en: 'BSD-3-Clause (Single edition)', zh: 'BSD-3-Clause（单版本全功能开放）' },
        rightDetail: {
          en: 'Zero enterprise edition split; full permissions and core commerce features ship in one codebase.',
          zh: '明确声明“只有一个版本”，没有社区/企业版功能切割。',
        },
      },
      {
        group: 'license',
        dimension: { en: 'Tech Stack & Extensibility', zh: '开发栈与扩展架构' },
        citations: [
          {
            label: 'Saleor Architecture',
            url: 'https://docs.saleor.io/setup/architecture',
            date: '2026-11-15',
            quote: 'Saleor splits core API, dashboard and storefront across repos using Python & GraphQL. Medusa provides TypeScript plugins + Next.js starter.',
          },
        ],
        leftVerdict: 'good',
        leftHeadline: { en: 'TypeScript + REST/Admin + Next.js starter', zh: 'TypeScript 全栈 + Next.js 店面模板' },
        leftDetail: {
          en: 'create-medusa-app scaffolds backend, admin UI and Next.js storefront starter in one TS ecosystem.',
          zh: '脚手架一站生成 TS 后端、管理界面与 Next.js 店面模板，插件扩展门槛较低。',
        },
        rightVerdict: 'caution',
        rightHeadline: { en: 'Python + GraphQL-only + Webhook apps', zh: 'Python + 纯 GraphQL + 外置 Webhook App' },
        rightDetail: {
          en: 'Extensions are built as separate HTTP/webhook microservices; dashboard and storefront live in separate repos.',
          zh: '扩展靠独立部署应用与 Webhook，管理后台、核心接口和店面分属三个仓库。',
        },
      },
      {
        group: 'license',
        dimension: { en: 'Self-Hosting Footprint', zh: '自建生产部署复杂度' },
        citations: [
          {
            label: 'Medusa Deploy',
            url: 'https://docs.medusajs.com/learn/deployment/general',
            date: '2026-11-15',
            quote: 'Medusa prod needs 2 GB+ RAM running Postgres, Redis, server and worker; Saleor local Docker needs 5 GB+ and prod needs 6 components.',
          },
        ],
        leftVerdict: 'good',
        leftHeadline: { en: 'Moderate: 4 services (2 GB+ RAM)', zh: '中等：4 个服务（2 GB+ 内存）' },
        leftDetail: {
          en: 'Server mode + worker mode + PostgreSQL + Redis with explicit 2 GB RAM minimum guideline.',
          zh: '服务端、后台 Worker、Postgres 与 Redis，官方起跑仅需 2 GB 内存。',
        },
        rightVerdict: 'bad',
        rightHeadline: { en: 'Hard: 6 services (5 GB+ local Docker)', zh: '门槛高：6 大组件（本机需 5 GB+ 内存）' },
        rightDetail: {
          en: 'API, background worker, task scheduler, Postgres, Redis & object storage assembled manually + separate dashboard.',
          zh: '须自行编排接口、Worker、定时调度、Postgres、Redis 与对象存储，另起后台和店面。',
        },
      },
      {
        group: 'pricing',
        dimension: { en: 'Managed Official Cloud Price', zh: '官方托管 Cloud 价格台阶' },
        citations: [
          {
            label: 'Cloud Pricing',
            url: 'https://saleor.io/pricing',
            date: '2026-11-15',
            quote: 'Medusa Cloud starts at $29, $99 and $299/mo (0% sales fee). Saleor commercial Cloud starts at $1,599/mo ($200k GMV cap + 0.8% overage).',
          },
        ],
        leftVerdict: 'good',
        leftHeadline: { en: '$29 / $99 / $299/mo (0% GMV fee)', zh: '$29 / $99 / $299/月（零营业额抽成）' },
        leftDetail: {
          en: 'Approachable startup pricing on Medusa Cloud without percentage cuts on monthly sales.',
          zh: '起步仅 $29/月，增长档 $99–$299/月，均不按 GMV 比例抽取佣金。',
        },
        rightVerdict: 'caution',
        rightHeadline: { en: '$1,599/mo ($200k cap + 0.8% overage)', zh: '$1,599/月起（含 20 万额 + 超额 0.8%）' },
        rightDetail: {
          en: 'Free sandbox is non-commercial only; lowest commercial tier jumps straight to $1,599/mo or $3,999/mo.',
          zh: '免费沙盒禁商用，商业起跳门槛即每月 $1,599（含 20 万美元成交额，超额再抽 0.8%）。',
        },
      },
      {
        group: 'pricing',
        dimension: { en: 'Telemetry & Operational Control', zh: '遥测统计与隐私控制' },
        citations: [
          {
            label: 'Saleor Telemetry',
            url: 'https://docs.saleor.io/setup/usage-telemetry',
            date: '2026-11-15',
            quote: 'Self-hosted Saleor reports anonymous usage stats by default unless SEND_USAGE_TELEMETRY=false is set.',
          },
        ],
        leftVerdict: 'good',
        leftHeadline: { en: 'Self-contained TS runtime', zh: '自包含 TS 运行时，社区文档集中' },
        leftDetail: {
          en: 'Clear separation between MIT codebase and documented Enterprise license flags.',
          zh: 'MIT 模块与商业授权界线标注清楚，部署可完全私有化控制。',
        },
        rightVerdict: 'caution',
        rightHeadline: { en: 'Opt-out telemetry via env flag', zh: '自建默认开启匿名遥测（可环境变量关闭）' },
        rightDetail: {
          en: 'Set SEND_USAGE_TELEMETRY=false in production if strict outbound silence is required.',
          zh: '对内网出站敏感的环境记得显式设置 SEND_USAGE_TELEMETRY=false 关闭统计回传。',
        },
      },
      {
        group: 'pricing',
        dimension: { en: 'Small-Team Viability (1–2 Devs)', zh: '1–2 人小研发团队适用性' },
        citations: [
          {
            label: 'Saleor README',
            url: 'https://github.com/saleor/saleor#readme',
            date: '2026-11-15',
            quote: 'Saleor README acknowledges small single-developer low-traffic shops will find its multi-service model heavier than WordPress-style monoliths.',
          },
        ],
        leftVerdict: 'good',
        leftHeadline: { en: 'Practical with 1–2 TypeScript engineers', zh: '1–2 名 TS 工程师可落地掌控' },
        leftDetail: {
          en: 'Still heavier than WooCommerce, yet manageable cleanly for custom headless storefronts.',
          zh: '相比 WooCommerce 仍属定制后端，但在 TypeScript 生态里小团队最容易上手。',
        },
        rightVerdict: 'bad',
        rightHeadline: { en: 'Overbuilt for 1–2 person low-traffic stores', zh: '官方自承：不适合人手少的小店面' },
        rightDetail: {
          en: 'Best reserved for multi-engineer Python orgs running dedicated DevOps pipelines.',
          zh: '更适合拥有专职 DevOps 与多工程师配额的中大型品牌独立站。',
        },
      },
    ],
    faqs: [
      {
        q: { en: 'Which has the more permissive open-source license: Medusa or Saleor?', zh: 'Medusa 和 Saleor 谁的开源许可限制更少？' },
        a: {
          en: 'Saleor has fewer licensing walls: its entire codebase ships as a single BSD-3-Clause edition with no locked Enterprise features. Medusa uses MIT for its core, but reserves staff RBAC and SSO under a commercial Enterprise license.',
          zh: 'Saleor 授权更彻底：只有一个 BSD-3-Clause 版本，没有社区/企业版功能锁。Medusa 核心为 MIT，但员工 RBAC 分权和 SSO 属于企业版授权范围。',
        },
      },
      {
        q: { en: 'Why is Saleor Cloud $1,599/month when Medusa Cloud starts at $29?', zh: '为什么同样是无头电商官方托管，Saleor 要 $1,599/月而 Medusa 仅 $29 起？' },
        a: {
          en: 'Medusa Cloud targets small and mid-market developer teams with $29, $99 and $299 monthly plans and 0% GMV commission. Saleor Cloud targets mid-to-enterprise merchants at $1,599/mo covering $200,000 in monthly sales plus 0.8% overage.',
          zh: '两者市场定位不同：Medusa Cloud 主打开发创业团队，按基础设施梯次月付 $29/$99/$299 且 0 抽佣；Saleor Cloud 瞄准年销百万美元级商业客户，$1,599/月含 20 万月销配额且超额收 0.8%。',
        },
      },
      {
        q: { en: 'Can a solo developer self-host either platform easily?', zh: '独立开发者适合自己托管这两套中的哪一套？' },
        a: {
          en: 'Medusa is much lighter (4 services on 2 GB+ RAM in TypeScript). Even Saleor’s own README warns single developers running smaller shops that its 6-service GraphQL stack is heavier than WooCommerce or monolith stores.',
          zh: '能选的话 Medusa 轻得多（TS 架构 4 组件、2 GB 内存起）；Saleor 官方 README 甚至提醒单人维护的小流量店面慎选多服务拆件模式。',
        },
      },
      {
        q: { en: 'Does either Medusa or Saleor include a plug-and-play storefront?', zh: '这两套系统带现成给老板装完就能卖货的前台商城吗？' },
        a: {
          en: 'No. Both are headless commerce back ends requiring developers to build and deploy the customer-facing storefront (though Medusa provides an official Next.js starter template).',
          zh: '都不自带傻瓜式免开发店面，前端都由开发者自建并对接接口（但 Medusa 官方提供现成的 Next.js 店面模板可加速起步）。',
        },
      },
    ],
  },

  // =========================================================================
  // 6. Uptime Kuma vs Better Stack
  // =========================================================================
  {
    slug: 'uptime-kuma-vs-better-stack',
    categoryId: 'monitoring',
    categoryLabel: { en: 'Uptime monitoring', zh: '拨测监控与状态页' },
    checkedAt: '2026-11-29',
    metaTitle: {
      en: 'Uptime Kuma vs Better Stack: Status Page & On-Call TCO',
      zh: 'Uptime Kuma 对比 Better Stack：监控与状态页算账',
    },
    metaDescription: {
      en: 'Uptime Kuma vs Better Stack audit (Nov 2026): $0 MIT Docker monitor & free custom status pages vs $29/responder paging and $208/mo white-label add-ons.',
      zh: '2026年11月实测 Uptime Kuma 对比 Better Stack：MIT 免费自建无限拨测与自定义状态页，对比按 $29/值班员语音电话告警及每页 $208/月去品牌费。',
    },
    title: { en: 'Uptime Kuma vs Better Stack', zh: 'Uptime Kuma 对比 Better Stack' },
    subtitle: {
      en: 'Uptime Kuma gives you unlimited MIT monitors and zero-branding status pages on a $5–$12 VPS; Better Stack charges $29/responder and $208/mo each to remove branding or gate status-page SSO.',
      zh: 'Uptime Kuma 在 $5–$12 VPS 上免费提供不限监控与去品牌状态页；Better Stack 语音值班按 $29/人/月，去状态页底部标与状态页访客 SSO 各自加收 $208/页/月。',
    },
    winnerTag: { en: 'MIT TCO & White-Label: Uptime Kuma', zh: '去品牌状态页与低成本胜出：Uptime Kuma' },
    pricingHighlight: { en: '$0 MIT ($6–$15 VPS) vs $29/responder + $208/mo WL', zh: '$0 MIT（$6–$15 VPS）对 $29/值班 + $208/月去标' },
    starsBadge: 'louislam/uptime-kuma · 95,025 ★ MIT',
    stickyWinnerBadge: { en: '$0 software · Free white-label pages', zh: '零软件费 · 免费去品牌状态页' },
    stickyCtaLabel: { en: 'Check Uptime Kuma Audit', zh: '看 Uptime Kuma 核对' },
    stickyCtaUrl: '/oss/uptime-kuma/',
    stickyCtaSponsored: false,
    linkedProjectIds: ['uptime-kuma'],
    left: {
      id: 'uptime-kuma',
      name: 'Uptime Kuma',
      monogram: 'UK',
      projectId: 'uptime-kuma',
      highlighted: true,
      winnerBadge: { en: 'Winner: White-label & lean TCO', zh: '零许可费与白标状态页胜出' },
      tagline: { en: 'Pure MIT single container · SQLite / MariaDB', zh: '纯 MIT 单容器 · SQLite / MariaDB' },
      pricePills: {
        en: ['$0 MIT unlimited monitors', '$0 white-label status pages', '$6–$15/mo VPS'],
        zh: ['$0 MIT 不限监控项', '$0 自定义域名无角标', '$6–$15/月 VPS'],
      },
      chooseIf: {
        en: [
          'You want unlimited custom-domain status pages without "Powered by" footers or $208/mo add-ons.',
          'Slack, Discord, Telegram, Email, or PagerDuty/Twilio webhooks satisfy your alerting workflow.',
          'You can run 1–2 cheap local-SSD VPS nodes (cross-monitoring each other) instead of NFS mounts.',
        ],
        zh: [
          '需要免费配置无限自定义域名且无“Powered by”版权角标的状态页，拒绝 $208/页/月加价。',
          '团队主要用 Slack、Telegram、邮件或自接 Webhook/Twilio 告警，不需要内置值班电话轮换台。',
          '能用 1–2 台本地 SSD 的廉价 VPS 互监部署（绝不挂 NFS 网络卷）。',
        ],
      },
      watchOut: {
        en: [
          'Single-node architecture (no multi-region probe quorum), NFS volumes unsupported, no native status-page visitor SSO or subscriber mailer.',
        ],
        zh: [
          '单节点无多区域仲裁、官方明文禁止挂 NFS 卷，且无内置状态页访客 SSO 与邮件订阅名单管理。',
        ],
      },
      ctaLabel: { en: 'View Uptime Kuma GitHub', zh: '查看 Uptime Kuma 仓库' },
      ctaUrl: 'https://github.com/louislam/uptime-kuma',
      ctaSponsored: false,
      secondaryLabel: { en: 'BuilderStack Kuma Audit', zh: '看 Uptime Kuma 五项核对' },
      secondaryUrl: '/oss/uptime-kuma/',
      disclosure: {
        en: 'Standard reference link · Checked against README & MIT LICENSE (2026-11-29).',
        zh: '普通参考链接 · 核对自 README 与 MIT LICENSE（2026-11-29）。',
      },
    },
    right: {
      id: 'better-stack',
      name: 'Better Stack',
      monogram: 'BS',
      highlighted: false,
      winnerBadge: { en: 'Winner: Multi-region & PSTN on-call', zh: '多地拨测与全球电话值班' },
      tagline: { en: 'Closed SaaS · Uptime + On-call + Status', zh: '闭源托管 SaaS · 拨测 + 排班电话' },
      pricePills: {
        en: ['Free (10 monitors)', '$29/responder ann', '$208/mo white-label'],
        zh: ['Free (10 个监控)', '$29/值班年付', '$208/月去品牌'],
      },
      chooseIf: {
        en: [
          'SREs need turnkey unlimited PSTN phone call + SMS escalation rotations and screenshots on downtime.',
          'Multi-region probe consensus matters and 10 monitors + Google SSO on the $0 Free tier cover your startup.',
          'Enterprise compliance already pays $208/page/mo for status-page visitor SSO & custom email domains.',
        ],
        zh: [
          'SRE 团队需要开箱即用的全球 PSTN 语音电话/SMS 值班升级与故障页面截图取证。',
          '需要多区域探针联合防误报，或目前不到 10 个监控、用官网 $0 免费版（含团队谷歌登录）即可覆盖。',
          '公司预算充足，愿为状态页访客 SSO 或自定义发信域支付单项 $208/月插件费。',
        ],
      },
      watchOut: {
        en: [
          'Removing "Powered by Better Stack", visitor SSO, and IP allowlists cost $208/page/mo each ($250 monthly).',
        ],
        zh: [
          '移除“Powered by Better Stack”角标、状态页访客 SSO、IP 白名单每项年付 $208/页/月（月付 $250）。',
        ],
      },
      ctaLabel: { en: 'View Better Stack Pricing', zh: '查看 Better Stack 定价' },
      ctaUrl: 'https://betterstack.com/pricing',
      ctaSponsored: false,
      secondaryLabel: { en: 'Compare On-Call TCO Below', zh: '用下方计算器算账' },
      secondaryUrl: '#tco-section',
      disclosure: {
        en: 'Standard reference link · Checked against betterstack.com/pricing (2026-11-29).',
        zh: '普通参考链接 · 核对自 betterstack.com/pricing（2026-11-29）。',
      },
    },
    trap: {
      title: {
        en: 'Hidden Cost vs Self-Host Cliff: $208/mo white-label add-ons vs single-node limits',
        zh: '双方真实边界：$208/月白标插件税 对比 单节点无多地仲裁',
      },
      body: {
        en: 'Better Stack looks cheap at $29/responder/month, yet small SaaS founders hit an abrupt $208/page/month ($250 monthly) wall just to hide the "Powered by Better Stack" footer or add status-page visitor SSO. Uptime Kuma gives white-label status pages at $0, but runs single-instance without NFS support or multi-region quorum—budget two independent VPS hosts so one host blip does not mute your alerts.',
        zh: 'Better Stack 看起来仅 $29/值班员/月，但小团队想去掉状态页“Powered by Better Stack”底标或开状态页 SSO 时每项都要年付 $208/页/月（月付 $250）。Uptime Kuma 白标状态页全免费，但属单节点且禁挂 NFS——务必在不同机房部署两台廉价主机互检以防漏报。',
      },
      citation: {
        label: 'Better Stack Pricing',
        url: 'https://betterstack.com/pricing',
        date: '2026-11-29',
        quote: 'Responder $29/mo annual ($34 monthly). Remove Powered by Better Stack footer $208/page/mo annual ($250 monthly); Status-page SSO $208/page/mo.',
      },
    },
    calcMeta: {
      title: { en: 'Status Page & On-Call Monitoring Estimator', zh: '拨测状态页与值班告警月成本对照试算' },
      subtitle: {
        en: 'Compares Uptime Kuma VPS + BYO Twilio vs Better Stack annual rates across responder seats and status-page add-ons.',
        zh: '按值班电话告警人数、状态页去品牌与访客 SSO 等高频付费项，对照 Uptime Kuma 自建与 Better Stack 年付标价。',
      },
      sliderLabel: { en: 'On-call responders (phone/SMS)', zh: '需要语音/SMS值班人数' },
      min: 1,
      max: 20,
      step: 1,
      defaultSlider: 4,
      scaleTicks: {
        en: ['1 Dev', '4 On-Call', '10', '15', '20 SRE'],
        zh: ['1 个人', '4 值班', '10', '15', '20 SRE'],
      },
      presets: [
        { id: 'indie', labelEn: '1 Dev + WL Page', labelZh: '1人+去标页', sliderValue: 1, toggles: { whiteLabel: true, visitorSso: false, haPair: false } },
        { id: 'team4', labelEn: '4 On-Call + WL', labelZh: '4人+去标页', sliderValue: 4, toggles: { whiteLabel: true, visitorSso: false, haPair: true } },
        { id: 'plain4', labelEn: '4 Paging Only', labelZh: '4人仅电话告警', sliderValue: 4, toggles: { whiteLabel: false, visitorSso: false, haPair: true } },
        { id: 'corp10', labelEn: '10 + Private SSO', labelZh: '10人+访客SSO', sliderValue: 10, toggles: { whiteLabel: true, visitorSso: true, haPair: true } },
      ],
      toggles: [
        {
          key: 'whiteLabel',
          labelEn: 'White-label status page (no vendor footer)',
          labelZh: '状态页彻底去品牌版权底标',
          hintEn: 'Uptime Kuma is $0; Better Stack adds $208/page/mo (annual)',
          hintZh: 'Uptime Kuma 原生 $0 去标；Better Stack 需加收年付 $208/页/月',
          defaultValue: true,
        },
        {
          key: 'visitorSso',
          labelEn: 'Private status-page visitor SSO',
          labelZh: '私有状态页访客单点登录（SSO）',
          hintEn: 'Better Stack adds $208/page/mo; Uptime Kuma relies on external reverse-proxy auth',
          hintZh: 'Better Stack 加收 $208/页/月；Uptime Kuma 须在反代前置接入 Cloudflare Access 等鉴权',
          defaultValue: false,
        },
        {
          key: 'haPair',
          labelEn: '2-region VPS cross-check + Twilio SMS buffer',
          labelZh: '双区独立 VPS 互监 + Twilio 短信备用 ($15)',
          hintEn: 'Two $6/mo VPS hosts cross-monitor each other (~$3 SMS); turn off for 1× $6 VPS',
          hintZh: '用两台 $6 异地 VPS 互检避免单机误报漏报并含约 $3 Twilio 短信；关闭按单台 $6 计',
          defaultValue: true,
        },
      ],
    },
    matrix: [
      {
        group: 'license',
        dimension: { en: 'License & Code Ownership', zh: '开源协议与闭源边界' },
        citations: [
          {
            label: 'Uptime Kuma LICENSE',
            url: 'https://github.com/louislam/uptime-kuma/blob/master/LICENSE',
            date: '2026-11-29',
            quote: 'Permissive MIT license with no ee/ split or per-monitor caps.',
          },
        ],
        leftVerdict: 'good',
        leftHeadline: { en: '100% MIT (zero ee/ gates)', zh: '100% 纯 MIT（无任何 ee 闭源墙）' },
        leftDetail: {
          en: 'All monitors, custom-domain status pages and webhooks ship free under MIT.',
          zh: '全量代码基于 MIT 协议，没有任何企业版功能锁或按探针收费门槛。',
        },
        rightVerdict: 'bad',
        rightHeadline: { en: 'Closed SaaS platform', zh: '纯闭源托管商业 SaaS' },
        rightDetail: {
          en: 'Proprietary cloud service; no source access or on-prem Docker option.',
          zh: '完全闭源，只提供官网云服务，不支持私有化自建。',
        },
      },
      {
        group: 'license',
        dimension: { en: 'Infrastructure & Quorum Reality', zh: '架构与多区域防误报' },
        citations: [
          {
            label: 'Uptime Kuma README',
            url: 'https://github.com/louislam/uptime-kuma#readme',
            date: '2026-11-29',
            quote: 'NFS (Network File System) is NOT supported. Single-instance architecture with local disk volume.',
          },
        ],
        leftVerdict: 'caution',
        leftHeadline: { en: 'Single-node · NFS unsupported', zh: '单节点容器 · 明确禁用 NFS' },
        leftDetail: {
          en: 'Fits in 1 GB RAM on local SSD; use 2 independent VPS instances to avoid single-node blind spots.',
          zh: '1 GB 内存本地盘即可稳跑，但无内置多区仲裁且禁挂 NFS，高可用须双机互监。',
        },
        rightVerdict: 'good',
        rightHeadline: { en: 'Multi-region probes + error screenshots', zh: '多区域探针仲裁 + 故障截图取证' },
        rightDetail: {
          en: 'Re-checks from multiple regions before paging and captures page screenshots + traceroute.',
          zh: '从全球多节点复核再触发电话告警，附带超时截图、响应日志与路由追踪。',
        },
      },
      {
        group: 'pricing',
        dimension: { en: 'On-Call Phone Calls & SMS Paging', zh: '值班语音电话与短信叫醒' },
        citations: [
          {
            label: 'Better Stack Pricing',
            url: 'https://betterstack.com/pricing',
            date: '2026-11-29',
            quote: 'Responder license $29/mo annual ($34 monthly) includes unlimited phone/SMS alerts; Slack-only responder $9/mo; viewers $0.',
          },
        ],
        leftVerdict: 'caution',
        leftHeadline: { en: '90+ webhooks free · BYO Twilio for PSTN', zh: '内置 90+ 通知免费 · 电话短信须自接 Twilio' },
        leftDetail: {
          en: 'No native shift calendar or PSTN bundle; pair with Twilio or PagerDuty if phone wakeups are needed.',
          zh: '无开箱即用的值班排班表或电话呼出包，语音电话与短信须自行绑定 Twilio 等第三方渠道。',
        },
        rightVerdict: 'good',
        rightHeadline: { en: '$29/responder/mo (unlimited voice/SMS)', zh: '$29/值班员/月（无限电话短信）' },
        rightDetail: {
          en: 'Team teammates without paging duties are $0; Slack-only responders run $9/mo.',
          zh: '非值班普通团队成员 $0，只收 Slack 告警者 $9/月，开启电话短信 $29/人/月年付。',
        },
      },
      {
        group: 'pricing',
        dimension: { en: 'White-Label Status Pages', zh: '自定义域名与去品牌状态页' },
        citations: [
          {
            label: 'Status Page Add-ons',
            url: 'https://betterstack.com/pricing',
            date: '2026-11-29',
            quote: 'Extra status page $12/mo annual ($15 monthly); Remove "Powered by Better Stack" footer $208/page/mo annual ($250 monthly).',
          },
        ],
        leftVerdict: 'good',
        leftHeadline: { en: '$0 unlimited custom white-label pages', zh: '$0 无限自定义白标状态页' },
        leftDetail: {
          en: 'Create unlimited status pages on custom domains with zero forced footer badge.',
          zh: '可建任意多个状态页并绑定自定义域名，默认即可自定义展示、无高额版权角标费。',
        },
        rightVerdict: 'bad',
        rightHeadline: { en: '$208/page/mo to remove footer ($250 monthly)', zh: '去除官网底标需 $208/页/月（月付 $250）' },
        rightDetail: {
          en: '1 branded page is free (extra page $12/mo); white-label removal jumps sharply to $208/page/mo.',
          zh: '免费送 1 个带官网角标的状态页（加购每页 $12/月），去品牌即跨入 $208/页/月高阶附加项。',
        },
      },
      {
        group: 'pricing',
        dimension: { en: 'Private Status SSO & Subscribers', zh: '状态页访客 SSO 与邮箱订阅' },
        citations: [
          {
            label: 'Better Stack Status Add-ons',
            url: 'https://betterstack.com/pricing',
            date: '2026-11-29',
            quote: 'Password auth $42/page/mo annual; Visitor SSO $208/page/mo; IP allowlist $208/page/mo; >1,000 subscribers +$40/1,000/mo.',
          },
        ],
        leftVerdict: 'caution',
        leftHeadline: { en: 'Omitted natively (use reverse proxy auth)', zh: '原生缺失（须在外层反代挂 SSO / 自建通知）' },
        leftDetail: {
          en: 'No built-in public subscriber list or SAML page gate; put Cloudflare Access / OAuth2-Proxy in front.',
          zh: '没有面向用户的订阅者邮件列表与 SAML 访客网关，私有页通常由反代层前置鉴权拦截。',
        },
        rightVerdict: 'caution',
        rightHeadline: { en: '$42/mo password · $208/mo SSO · $40/1k subs', zh: '密码访问 $42 · 访客 SSO $208 · 订阅加量 $40' },
        rightDetail: {
          en: 'Bundles turnkey customer subscriptions (1k free) and audited enterprise page gating at add-on rates.',
          zh: '原生自带 1,000 名状态页订阅配额与安全网关，但密码/SSO/IP 白名单均按页叠加高额月费。',
        },
      },
      {
        group: 'license',
        dimension: { en: 'Team Workspace SSO', zh: '后台团队成员单点登录' },
        citations: [
          {
            label: 'Better Stack Security',
            url: 'https://betterstack.com/pricing',
            date: '2026-11-29',
            quote: 'Google SSO included free; Azure AD / Okta $5/user/mo; Generic SAML SSO on Enterprise custom plan.',
          },
        ],
        leftVerdict: 'caution',
        leftHeadline: { en: 'Local username/password + 2FA only', zh: '仅内置本地账号与 2FA 两步验证' },
        leftDetail: {
          en: 'No built-in SAML/OIDC IdP sync inside Uptime Kuma itself.',
          zh: '应用本身无原生 SAML/OIDC 团队管理接口，靠内置登录加两步验证或前置反代解决。',
        },
        rightVerdict: 'good',
        rightHeadline: { en: 'Google SSO $0 · Azure/Okta $5/u · SAML Ent', zh: 'Google SSO 免费 · Azure/Okta $5/人 · SAML 企业版' },
        rightDetail: {
          en: 'Free Google Workspace SSO avoids paywalls for small teams; Okta/Azure sit at $5/member/mo.',
          zh: '团队 Google 登录完全免费，Azure AD 与 Okta 为每人每月 $5，通用 SAML 2.0 需企业版。',
        },
      },
    ],
    faqs: [
      {
        q: { en: 'Is Uptime Kuma safe to run on shared NFS or EFS storage?', zh: '能把 Uptime Kuma 数据卷挂载在 NFS 或云共享盘上吗？' },
        a: {
          en: 'No. Uptime Kuma’s official GitHub README states in bold that Network File Systems (NFS) are NOT supported because SQLite locking breaks over network mounts. Always bind /app/data to local block storage.',
          zh: '不能。Uptime Kuma 官方 README 明确加粗警告不支持 NFS 网络文件系统（会导致 SQLite 锁损坏），必须将 /app/data 映射至本地块存储目录或磁盘卷。',
        },
      },
      {
        q: { en: 'How do you make self-hosted Uptime Kuma reliable against single-node outages?', zh: '既然 Uptime Kuma 是单节点架构，怎样避免这台主机自己宕机导致漏报？' },
        a: {
          en: 'Deploy two independent $5–$6/month VPS nodes in separate cloud regions, point each instance at your core production endpoints plus a heartbeat monitor checking the peer Kuma node.',
          zh: '常见做法是在两个不同云区域或不同服务商各买一台 $5–$6/月小机器运行独立 Kuma，除拨测线上业务外互设一条健康检查或心跳探针，一机失联另一机立刻告警。',
        },
      },
      {
        q: { en: 'When does Better Stack cost more than self-hosting Uptime Kuma?', zh: '什么情况下用 Better Stack 会比自建 Uptime Kuma 贵出很多？' },
        a: {
          en: 'Whenever you need white-label status pages without the "Powered by Better Stack" badge ($208/page/mo annual), status-page visitor SSO ($208/mo), or 4+ on-call engineers receiving phone/SMS paging ($29/responder/mo).',
          zh: '只要需要去掉状态页底部“Powered by Better Stack”角标（年付 $208/页/月）、开启状态页 SSO（$208/页/月），或值班需要接听电话短信的人数超过 3–4 名（$29/人/月）时，年花费很快来到数千美元。',
        },
      },
      {
        q: { en: 'Does Better Stack charge for team members who do not receive phone alerts?', zh: 'Better Stack 里只看不接值班电话的团队同事也要按 $29 付费吗？' },
        a: {
          en: 'No. Better Stack lists $0/member/mo for teammates without an On-Call Responder license (and free Google SSO), while Slack-only responders run $9/mo and unlimited phone/SMS responders cost $29/mo billed annually.',
          zh: '不用。无需语音/短信排班的普通团队成员与 Google 登录本身为 $0/月；只用 Slack 接告警的值班员 $9/月，需要无限语音电话与短信的才按 $29/人/月年付计费。',
        },
      },
    ],
  },

  // =========================================================================
  // 7. Windmill vs n8n
  // =========================================================================
  {
    slug: 'windmill-vs-n8n',
    categoryId: 'automation',
    categoryLabel: { en: 'Workflow automation', zh: '工作流自动化' },
    checkedAt: '2026-11-29',
    metaTitle: {
      en: 'Windmill vs n8n: Self-Host License, SSO & Worker TCO',
      zh: 'Windmill 对比 n8n：自建协议、SSO 与成本算账',
    },
    metaDescription: {
      en: 'Windmill vs n8n self-hosted audit (Nov 2026): AGPLv3 + proprietary CE builds (10-user OAuth SSO) vs n8n SUL single-owner CE and €667/mo Business.',
      zh: '2026年11月实测 Windmill 对比 n8n：AGPLv3 源码+专有 CE 镜像（免费含 10 人 OAuth SSO）对比 n8n SUL 单人社区版与 €667/月 Business 断层。',
    },
    title: { en: 'Windmill vs n8n', zh: 'Windmill 对比 n8n' },
    subtitle: {
      en: 'Windmill CE includes built-in OAuth SSO for up to 10 users and shared workspaces at $0 on Postgres-only stacks, while n8n locks sharing and SSO behind €667/mo Business (Enterprise for Vault/HA).',
      zh: 'Windmill 社区版免装 Redis 且 $0 内置 10 人 OAuth SSO 与 3 个共享工作区；n8n 社区版仅限单人个人工作区，团队共享与 SSO 直跳 €667/月 Business（外部密钥须再升 Enterprise）。',
    },
    winnerTag: { en: '≤10 devs & External Secrets: Windmill', zh: '10人内工程团队与密钥集成：Windmill' },
    pricingHighlight: { en: 'Windmill $0 CE (≤10 SSO) / $120+ EE vs n8n €667/mo Biz', zh: 'Windmill $0 CE（含10人SSO）/ $120+ 对 n8n €667/月' },
    starsBadge: 'windmill-labs/windmill AGPLv3 · n8n-io/n8n SUL 1.0',
    stickyWinnerBadge: { en: '10-user OAuth SSO free on Windmill CE', zh: 'Windmill CE 免费含 10 人 OAuth SSO' },
    stickyCtaLabel: { en: 'Read n8n RAM Benchmark', zh: '查看 n8n 内存实测' },
    stickyCtaUrl: '/guides/self-hosting-n8n-vps-ram-benchmark/',
    stickyCtaSponsored: false,
    linkedProjectIds: ['windmill', 'n8n'],
    left: {
      id: 'windmill',
      name: 'Windmill',
      monogram: 'WM',
      projectId: 'windmill',
      highlighted: true,
      winnerBadge: { en: 'Winner: Code-first & 10-user SSO', zh: '工程脚本流与 10 人内 SSO 胜出' },
      tagline: { en: 'AGPLv3 source · Official CE builds bundle non-public code', zh: 'AGPLv3 源码 · 官方 CE 镜像含非公开专有代码' },
      pricePills: {
        en: ['CE $0 (≤10 OAuth SSO)', 'EE from $120/mo', '$20/builder + $50/worker'],
        zh: ['CE $0（含10人 OAuth SSO）', 'EE $120/月起', '$20/开发 + $50/Worker'],
      },
      chooseIf: {
        en: [
          'Engineers prefer writing Python, TypeScript, Go or SQL with Git-friendly diffs over node graphs.',
          'A team of ≤10 developers wants shared workspaces and built-in OAuth SSO at $0 on Postgres-only hosting.',
          'You need Vault/AWS/Azure external secrets & audit logs at predictable $20/builder + $50/worker EE pricing.',
        ],
        zh: [
          '工程师更愿意直接写 Python / TypeScript / Go / SQL，而不是在画布上拖几十个连线节点。',
          '10 人以内技术团队希望免 Redis 仅靠 Postgres 自建，且 $0 就拿到共享工作区与内置 OAuth SSO。',
          '合规需要 HashiCorp Vault / AWS 外部密钥库与审计日志，不希望遇上企业询价黑盒。',
        ],
      },
      watchOut: {
        en: [
          'Official ghcr.io CE images bundle proprietary non-public code (pure AGPL needs source build); SAML/SCIM & >10 SSO need EE ($120+/mo).',
        ],
        zh: [
          '注意官方 ghcr.io CE 镜像含不可转售/修改的专有代码（纯 AGPL 需自编译）；SAML/SCIM 与 >10 人 SSO 须升 EE。',
        ],
      },
      ctaLabel: { en: 'View Windmill Official Pricing', zh: '查看 Windmill 官方定价' },
      ctaUrl: 'https://www.windmill.dev/pricing',
      ctaSponsored: false,
      secondaryLabel: { en: 'BuilderStack Windmill Audit', zh: '看 Windmill 五项核对' },
      secondaryUrl: '/oss/windmill/',
      disclosure: {
        en: 'Standard reference link · Checked against Windmill LICENSE & pricing (2026-11-29).',
        zh: '普通参考链接 · 核对自 Windmill LICENSE 与定价页（2026-11-29）。',
      },
    },
    right: {
      id: 'n8n',
      name: 'n8n',
      monogram: 'N8',
      projectId: 'n8n',
      highlighted: false,
      winnerBadge: { en: 'Winner: Solo ops & visual connectors', zh: '单人无代码连线与长尾 SaaS 胜出' },
      tagline: { en: 'Sustainable Use License 1.0 · Node + Postgres', zh: 'SUL 1.0 源码可用 · 400+ SaaS 连接器' },
      pricePills: {
        en: ['CE $0 (single-owner)', 'Self-Host Biz €667/mo', 'Startup ~€333.50/mo'],
        zh: ['CE $0（单人使用）', '自建 Business €667/月', 'Startup 五折 ~€333.50'],
      },
      chooseIf: {
        en: [
          'Solo builders or ops leads want visual node debugging, pin data and 400+ prebuilt SaaS/LangChain nodes.',
          'You only need single-owner personal workflows at $0, or qualify for the <20 staff Startup Plan (~€333.50/mo).',
          'Non-developers need to inspect executions visually without reading TypeScript or Python scripts.',
        ],
        zh: [
          '业务/增长同学重度依赖可视化连线调试与 400+ 现成 SaaS/AI Agent 节点，而非手写脚本。',
          '单人运维只需 $0 个人版自建，或员工 <20 人的初创公司符合 Startup Plan 五折资格（~€333.50/月）。',
          '主要使用者是非研发成员，需要可视化查看每步入参出参而非维护代码库。',
        ],
      },
      watchOut: {
        en: [
          'Free CE has zero workflow sharing and zero SSO (€667/mo Biz); External Secrets, multi-main HA & S3 binary storage sit higher.',
        ],
        zh: [
          '社区版无流程共享与 SSO（Business €667/月年付）；外部密钥库、多主 HA 与 S3 二进制存储均属更高付费授权。',
        ],
      },
      ctaLabel: { en: 'View n8n Official Pricing', zh: '查看 n8n 官方报价' },
      ctaUrl: 'https://n8n.io/pricing/',
      ctaSponsored: false,
      secondaryLabel: { en: 'BuilderStack n8n Audit', zh: '看 n8n 五项核对' },
      secondaryUrl: '/oss/n8n/',
      disclosure: {
        en: 'Standard reference link · Checked against n8n.io/pricing (2026-11-19).',
        zh: '普通参考链接 · 核对自 n8n.io/pricing（2026-11-19）。',
      },
    },
    trap: {
      title: {
        en: 'Binary Purity vs Team Paywall: 10-user OAuth SSO vs €667/mo cliff & Startup cross',
        zh: '架构与门槛交叉点：10 人 OAuth SSO 免付费 对比 €667/月团队墙',
      },
      body: {
        en: 'Windmill CE lets teams of up to 10 developers share 3 workspaces and OAuth SSO at $0 software cost—avoiding n8n Business’s €667/mo (~$720/mo) wall. Two caveats to weigh: official Windmill ghcr.io CE images bundle proprietary code (unlike pure-AGPL source builds), and once builders exceed 10, Windmill EE ($20/builder + $100 workers) can actually pass n8n’s 50% Startup Plan (~€333.50/mo for <20 staff).',
        zh: 'Windmill 社区版允许最多 10 人用内置 OAuth SSO 共享 3 个工作区，直接避开 n8n Business 年付 €667/月（~$720）的大额墙；但须权衡两点：1) 官方 ghcr.io CE 镜像本身带专有代码，并非纯 AGPL；2) 一旦工程师超 10 人，Windmill EE（$20/人+$100起）反而可能高过 20 人以下初创半价的 n8n Startup（~€333.50/月）。',
      },
      citation: {
        label: 'Windmill Pricing',
        url: 'https://www.windmill.dev/pricing',
        date: '2026-11-29',
        quote: 'Windmill Free self-hosted: 3 workspaces, 50 users, 4 groups, max 10 SSO users. Enterprise from $120/mo ($20/builder + $50/worker compute unit).',
      },
    },
    calcMeta: {
      title: { en: 'Self-Hosted Team, SSO & Worker TCO Estimator', zh: '自建工作流团队规模、SSO 与安全成本试算' },
      subtitle: {
        en: 'Compares self-hosted Windmill (CE vs EE $20/builder + $100 worker floor) against n8n (Community vs Business €667/mo, Startup 50%, or Enterprise quote; €1 ≈ $1.08 + $24 4 GB VPS).',
        zh: '按工程搭建人数与安全/合规需求，对比自建 Windmill（$20/开发 + $100 双 Worker 起）与 n8n（社区版 / €667 Business / 半价 Startup / 企业询价；均含 $24 4GB VPS）。',
      },
      sliderLabel: { en: 'Engineering builders & editors', zh: '流程开发 / 编辑人员数' },
      min: 1,
      max: 30,
      step: 1,
      defaultSlider: 8,
      scaleTicks: {
        en: ['1 Solo', '8 Team', '10 SSO Cap', '19', '30 Team'],
        zh: ['1 单人', '8 团队', '10 SSO上限', '19', '30 人'],
      },
      presets: [
        { id: 'solo', labelEn: '1 Solo Dev', labelZh: '1 个人开发者', sliderValue: 1, toggles: { sharing: false, saml: false, externalSecrets: false, startup: false } },
        { id: 'team8', labelEn: '8 Devs + OAuth SSO', labelZh: '8人+OAuth共享', sliderValue: 8, toggles: { sharing: true, saml: false, externalSecrets: false, startup: false } },
        { id: 'startup15', labelEn: '15 Devs (n8n Startup)', labelZh: '15人+初创五折', sliderValue: 15, toggles: { sharing: true, saml: false, externalSecrets: false, startup: true } },
        { id: 'sec20', labelEn: '20 + Vault + SAML', labelZh: '20人+Vault+SAML', sliderValue: 20, toggles: { sharing: true, saml: true, externalSecrets: true, startup: false } },
      ],
      toggles: [
        {
          key: 'sharing',
          labelEn: 'Team shared workspaces & OAuth SSO',
          labelZh: '需要多人工作区共享与 OAuth SSO',
          hintEn: 'Windmill CE includes built-in OAuth SSO up to 10 users ($0); n8n requires Business (€667/mo)',
          hintZh: 'Windmill CE 免费含 10 人内建 OAuth SSO；n8n 社区版不含共享与 SSO，须升 €667/月',
          defaultValue: true,
        },
        {
          key: 'saml',
          labelEn: 'SAML 2.0 / SCIM & custom OAuth',
          labelZh: '需要 SAML 2.0 / SCIM 或自定义 OAuth',
          hintEn: 'Moves Windmill to EE ($20/builder + $100 workers) and n8n to Business/Enterprise',
          hintZh: '开启后 Windmill 升企业版（$20/人+$100 Worker），n8n 需 Business 以上授权',
          defaultValue: false,
        },
        {
          key: 'externalSecrets',
          labelEn: 'External Secrets (Vault/AWS) & Audit Logs',
          labelZh: '需要 Vault/AWS 外部密钥库与审计日志',
          hintEn: 'Included in standard Windmill EE ($120+/mo); n8n requires Enterprise (custom quote)',
          hintZh: 'Windmill 标准 EE（$120/月起）已含外接密钥与审计日志；n8n 需联系销售签 Enterprise',
          defaultValue: false,
        },
        {
          key: 'startup',
          labelEn: 'Company under 20 total staff (n8n Startup Plan)',
          labelZh: '公司总员工少于 20 人（n8n Startup 五折）',
          hintEn: 'Applies 50% off n8n self-hosted Business (~€333.50/mo) when under 20 staff',
          hintZh: '员工少于 20 人可享 n8n Business 五折（约 €333.50/月）；10 人内且无 SAML 时 Windmill 仍免费',
          defaultValue: false,
        },
      ],
    },
    matrix: [
      {
        group: 'license',
        dimension: { en: 'License & Official Binary Purity', zh: '协议与官方镜像纯净度' },
        citations: [
          {
            label: 'Windmill LICENSE',
            url: 'https://github.com/windmill-labs/windmill/blob/main/LICENSE',
            date: '2026-11-29',
            quote: 'Official ghcr.io CE Docker images & binaries contain proprietary non-public code with no-resale/no-wrapping terms; pure AGPL requires source build without enterprise flag.',
          },
        ],
        leftVerdict: 'caution',
        leftHeadline: { en: 'AGPLv3 source + proprietary CE builds', zh: 'AGPLv3 源码 + 官方 CE 镜像含专有代码' },
        leftDetail: {
          en: 'Prebuilt CE Docker images disallow resale/wrapping; pure AGPL needs compiling from source.',
          zh: '官方预编译 CE 镜像禁止包装转售，想获纯 AGPL 需不加 enterprise 开关自行源码编译。',
        },
        rightVerdict: 'caution',
        rightHeadline: { en: 'Sustainable Use License 1.0 (fair-code)', zh: 'Sustainable Use License 1.0（源码可用）' },
        rightDetail: {
          en: 'Internal business use free; prohibits external customers configuring flows via UI or API.',
          zh: '允许内部商用，但禁止外部付费客户登录配置流程或作为托管 SaaS 转售。',
        },
      },
      {
        group: 'license',
        dimension: { en: 'Free CE Sharing & OAuth SSO', zh: '免费社区版多人共享与 SSO' },
        citations: [
          {
            label: 'Windmill vs n8n CE',
            url: 'https://docs.n8n.io/deploy/host-n8n/community-edition-features',
            date: '2026-11-19',
            quote: 'Windmill CE: 3 workspaces, 50 users, OAuth SSO for 10 users. n8n CE: single-owner Personal workspace, no credential sharing or SSO.',
          },
        ],
        leftVerdict: 'good',
        leftHeadline: { en: '$0: 3 workspaces, 50 users, 10 OAuth SSO', zh: '$0：3 工作区 / 50 用户 / 10 人 OAuth SSO' },
        leftDetail: {
          en: 'Small engineering teams collaborate cleanly at $0 until needing SAML/SCIM or >10 SSO seats.',
          zh: '10 人内开发团队即可 $0 用上共享空间与 OAuth 登录，超 10 人或 SAML 才入企业版。',
        },
        rightVerdict: 'bad',
        rightHeadline: { en: 'Single-owner Personal only (0 SSO)', zh: '仅单人个人工作区（0 共享 / 0 SSO）' },
        rightDetail: {
          en: 'Community blocks credential/project sharing and SSO, forcing Business (€667/mo) early.',
          zh: '免费自建不支持项目或凭据共享，一旦协作就面临 €667/月年付跳档。',
        },
      },
      {
        group: 'pricing',
        dimension: { en: 'Self-Hosted Stack & Binary Storage', zh: '自建架构与外部存储限制' },
        citations: [
          {
            label: 'Stack & Storage Docs',
            url: 'https://docs.n8n.io/deploy/host-n8n/configure-n8n/scaling/use-external-storage',
            date: '2026-11-19',
            quote: 'Windmill needs PostgreSQL only (no Redis). n8n Queue Mode needs Redis; S3 external binary storage requires a paid n8n license.',
          },
        ],
        leftVerdict: 'good',
        leftHeadline: { en: 'PostgreSQL only (no Redis) · 2 GB/worker', zh: '仅依赖 PostgreSQL（免 Redis）· 2GB/Worker' },
        leftDetail: {
          en: 'Simpler 2 GB/worker Compose setup; S3 distributed dependency cache sits in Enterprise.',
          zh: 'Postgres 一库兼具状态与队列、架构轻简；S3 分布式依赖缓存在 Enterprise 版。',
        },
        rightVerdict: 'caution',
        rightHeadline: { en: 'Node + PG (+ Redis Queue; S3 is paid)', zh: 'Node + PG（队列需 Redis · S3 须付费）' },
        rightDetail: {
          en: 'Budget 4 GB RAM for Postgres + Queue Mode; never rely on S3 binary storage on free CE.',
          zh: '建议 4 GB 内存跑 PG 与 Redis 队列；S3 外部二进制存储属付费授权，CE 应留默认库存储。',
        },
      },
      {
        group: 'pricing',
        dimension: { en: 'Self-Hosted Paid Floor', zh: '自建商业版起步门槛' },
        citations: [
          {
            label: 'Official Self-Host Pricing',
            url: 'https://www.windmill.dev/pricing',
            date: '2026-11-29',
            quote: 'Windmill EE starts at $120/mo (1 builder $20 + 2 workers $100; non-builders $10). n8n Business is €667/mo annual (~€333.50 Startup <20 staff).',
          },
        ],
        leftVerdict: 'good',
        leftHeadline: { en: '$120/mo EE ($20/builder + $50/worker)', zh: '$120/月起（$20/开发 + $50/Worker）' },
        leftDetail: {
          en: '10 builders + 2 workers runs $300/mo; Pro discounts exist for <10 staff & <$250k revenue.',
          zh: '10 位开发+双 Worker 为 $300/月；<10 人且年收 <$250k 小队有 Pro 档可选。',
        },
        rightVerdict: 'caution',
        rightHeadline: { en: '€667/mo annual (~€333.50 Startup <20)', zh: '€667/月年付（20人内初创五折 ~€333.50）' },
        rightDetail: {
          en: 'Business covers up to 100 employees & 40k runs with 6 shared projects and SAML/Git.',
          zh: 'Business 含 4 万月执行与 6 共享项目，超过 100 人或高并发需再转企业谈判。',
        },
      },
      {
        group: 'pricing',
        dimension: { en: 'External Secrets, Audit Logs & HA', zh: '外部密钥库、审计日志与多主高可用' },
        citations: [
          {
            label: 'Enterprise Boundaries',
            url: 'https://n8n.io/pricing/',
            date: '2026-11-19',
            quote: 'Windmill EE bundles Vault/AWS/Azure external secrets & audit logs; n8n restricts External Secrets, log streaming and multi-main HA to Enterprise.',
          },
        ],
        leftVerdict: 'good',
        leftHeadline: { en: 'Included in standard $120+/mo EE', zh: '标准 $120+/月 EE 直接标配' },
        leftDetail: {
          en: 'Vault / AWS / Azure Secrets, SAML SCIM and audit logs stay on published per-seat EE rates.',
          zh: 'Vault / AWS / Azure 密钥集成、审计日志、SAML/SCIM 全部按公开标价直接开通。',
        },
        rightVerdict: 'bad',
        rightHeadline: { en: 'Enterprise custom quote only (not Biz)', zh: '仅限联系销售签 Enterprise（非 Business）' },
        rightDetail: {
          en: 'External Secrets, log streaming and multi-main HA sit above €667/mo Business.',
          zh: '外部密钥库、日志流推送与多主节点高可用不包含在 Business 档内，须单独签约。',
        },
      },
      {
        group: 'license',
        dimension: { en: 'Developer vs Ops Ergonomics', zh: '工程脚本 vs 可视化门槛' },
        citations: [
          {
            label: 'Windmill Docs',
            url: 'https://www.windmill.dev/docs/enterprise/plans_details',
            date: '2026-11-29',
            quote: 'Windmill runs Python, TypeScript, Go, Bash & SQL directly and generates UIs; n8n provides 400+ GUI connectors and LangChain agents.',
          },
        ],
        leftVerdict: 'good',
        leftHeadline: { en: 'Python / TS / Go / SQL + auto UIs', zh: '直接写 Python/TS/Go/SQL 并生成后台界面' },
        leftDetail: {
          en: 'Ideal for developers wanting real git-tracked code, typing and internal admin panels.',
          zh: '极适合想保留代码评审、Git 版本管理与强类型的研发团队。',
        },
        rightVerdict: 'good',
        rightHeadline: { en: 'Visual node debugging + 400+ SaaS', zh: '可视化节点调试 + 400+ SaaS 连接器' },
        rightDetail: {
          en: 'Faster for ops/growth staff connecting CRMs, Slack, Notion and webhook retries visually.',
          zh: '运营、营销或非全职开发更容易用拖拽画布直接串接业务 SaaS 接口。',
        },
      },
    ],
    faqs: [
      {
        q: { en: 'Is Windmill’s official Docker image pure AGPLv3?', zh: 'Windmill 官方 Docker Hub / ghcr.io CE 镜像是纯正 AGPLv3 吗？' },
        a: {
          en: 'No. Windmill’s LICENSE explicitly states that official ghcr.io/windmill-labs/windmill CE Docker images and binaries bundle proprietary non-public code with no-resale and no-modification clauses. A pure AGPLv3 build requires compiling from source without the enterprise flag.',
          zh: '不完全是。仓库根目录 LICENSE 写明：官方预编译 CE 镜像与二进制包含非公开专有代码并附带禁转售与禁修改条款；需要纯 AGPLv3 构建必须自己拉源码且关闭 enterprise 编译标志。',
        },
      },
      {
        q: { en: 'When does self-hosted Windmill beat n8n on total cost?', zh: '什么团队配置下自建 Windmill 明显比 n8n 省钱？' },
        a: {
          en: 'Any team of 2 to 10 developers needing shared workspaces and OAuth SSO pays $0 in license fees on Windmill CE versus €667/month (~$720) on n8n Business, or teams needing External Secrets / Audit Logs pay predictable $120+/mo EE rates instead of n8n Enterprise quotes.',
          zh: '10 人以内的研发团队需共享空间与 OAuth SSO 时，Windmill CE 授权费为 $0，对比 n8n Business 的 €667/月；若公司需 Vault/AWS 外部密钥与审计日志，Windmill 按 $120/月起可算价，而 n8n 须签自定义企业合同。',
        },
      },
      {
        q: { en: 'Can n8n ever cost less than Windmill Enterprise for larger teams?', zh: '超过 10 人后会出现 n8n 反而比 Windmill 便宜的情况吗？' },
        a: {
          en: 'Yes. Above 10 SSO users, Windmill moves to $20/builder + $100 for 2 workers ($400/mo at 15 builders), which passes n8n’s Startup Plan (~€333.50/mo, ~$360 USD incl. SSO/SAML for companies under 20 staff) when External Secrets are not needed.',
          zh: '会的。若公司总员工少于 20 人但参与开发流程的人超 10 名（如 15 名）且无需 Vault 等外部密钥库，Windmill 须按 EE 计费 $400/月（不含机器），反而可能略高于已含 SAML 的 n8n Startup 五折（约 €333.50/月 ≈ $360）。',
        },
      },
      {
        q: { en: 'Do I need Redis or S3 to self-host Windmill vs n8n?', zh: '自建 Windmill 和 n8n 分别需要 Redis 和 S3 对象存储吗？' },
        a: {
          en: 'Windmill needs only PostgreSQL (handling state and job queues, no Redis); S3 is optional for Enterprise dependency caching. n8n uses PostgreSQL plus Redis once enabling Queue Mode, and reserves S3 external binary storage for paid licenses.',
          zh: 'Windmill 只需 PostgreSQL（免 Redis），S3 仅企业版依赖缓存可选；n8n 开启 Queue Mode 队列需配 Redis，且 S3 外部二进制存储仅向付费授权开放，社区版应保持数据库存储。',
        },
      },
    ],
  },

  // =========================================================================
  // 8. NocoDB vs Baserow
  // =========================================================================
  {
    slug: 'nocodb-vs-baserow',
    categoryId: 'database-tables',
    categoryLabel: { en: 'Spreadsheet databases', zh: '多维表与在线数据库' },
    checkedAt: '2026-12-02',
    metaTitle: {
      en: 'NocoDB vs Baserow: SUL 1.0 vs MIT, Views & Seat TCO (2026)',
      zh: 'NocoDB 对比 Baserow：SUL 1.0 对比 MIT、视图与席位算账',
    },
    metaDescription: {
      en: 'Primary-source NocoDB vs Baserow audit (Dec 2026): free Kanban/comments & Cloud 9-seat cap vs MIT core & $18/user self-hosted SSO + Audit Logs.',
      zh: '2026年12月一手核对 NocoDB 对比 Baserow：免费含看板/评论与云端9席封顶 对比 MIT核心及自建 $18/人 SSO+审计日志。',
    },
    title: { en: 'NocoDB vs Baserow', zh: 'NocoDB 对比 Baserow' },
    subtitle: {
      en: 'NocoDB Community gives internal teams all 6 views and record comments at $0 under SUL 1.0 (plus a 9-seat Cloud cap), while Baserow pairs a permissive MIT core with $18/user Advanced bundling RBAC, SSO and Audit Logs.',
      zh: 'NocoDB 社区版（SUL 1.0）免费给齐全部 6 种视图与行评论，且官方云设 9 席封顶；Baserow 则采用更宽松的 MIT 核心，并在自建 $18/人/月 Advanced 一次性打包 RBAC、SSO 与审计日志。',
    },
    winnerTag: { en: 'Free Kanban: NocoDB · Self-Host SSO/Audit: Baserow', zh: '免费看板选 NocoDB · 自建合规选 Baserow' },
    pricingHighlight: { en: 'NocoDB $0 CE / $24–$45 EE vs Baserow $0 MIT / $10–$18 EE', zh: 'NocoDB $0 CE / $24–$45 对 Baserow $0 MIT / $10–$18' },
    starsBadge: 'nocodb/nocodb SUL 1.0 · baserow/baserow MIT + ee/',
    stickyWinnerBadge: { en: 'Free Kanban on NocoDB; $18 SSO+Audit on Baserow', zh: 'NocoDB 免费含看板；Baserow $18 含 SSO+审计' },
    stickyCtaLabel: { en: 'Compare Seat & Cloud TCO', zh: '测算团队与云端成本' },
    stickyCtaUrl: '/oss/vs/nocodb-vs-baserow/#tco-section',
    stickyCtaSponsored: false,
    linkedProjectIds: ['nocodb', 'baserow'],
    left: {
      id: 'nocodb',
      name: 'NocoDB',
      monogram: 'NC',
      projectId: 'nocodb',
      highlighted: true,
      winnerBadge: { en: 'Winner: $0 Kanban/Comments & Cloud 9-seat cap', zh: '$0 看板/评论与云端 9 席封顶胜出' },
      tagline: { en: 'Sustainable Use License 1.0 · Postgres/MySQL/SQLite', zh: 'SUL 1.0 源码可用 · 原生挂载外部 SQL 库' },
      pricePills: {
        en: ['CE $0 (all 6 views)', 'Self-Host $24 / $45 seat', 'Cloud $108 / $216 cap'],
        zh: ['CE $0（含6种视图）', '自建 $24 / $45 每席', '云端 $108 / $216 封顶'],
      },
      chooseIf: {
        en: [
          'Internal teams want Kanban, Calendar, Map views and record comments at $0 without a per-seat upgrade.',
          'You have 10+ editors on Cloud and want Plus ($108/mo) or Business ($216/mo) capped at 9 paid seats.',
          'You want to turn an existing external PostgreSQL or MySQL database into a spreadsheet UI.',
        ],
        zh: [
          '内部团队希望 $0 自建就直接用上看板、日历、地图全部 6 种视图和行级评论，不按人头买视图包。',
          '10 人以上团队想直接用官方云，吃满 Plus（$108/月）或 Business（$216/月含 SAML）付满 9 席无限用户的红利。',
          '需要连接公司现成的外部业务 SQL 数据库直接生成多维表视图。',
        ],
      },
      watchOut: {
        en: [
          'SUL 1.0 bars commercial SaaS resale; self-hosted Business ($24) & Scale ($45 for RLS/Audit) have NO 9-seat cap and require PostgreSQL.',
        ],
        zh: [
          'SUL 1.0 禁外部托管转售；自建 Business（$24）与含 RLS/审计的 Scale（$45）无 9 席封顶，且激活授权强制要求 PostgreSQL。',
        ],
      },
      ctaLabel: { en: 'View NocoDB Official Pricing', zh: '查看 NocoDB 官方定价' },
      ctaUrl: 'https://nocodb.com/pricing',
      ctaSponsored: false,
      secondaryLabel: { en: 'BuilderStack NocoDB Audit', zh: '看 NocoDB 五项核对' },
      secondaryUrl: '/oss/nocodb/',
      disclosure: {
        en: 'Standard unsponsored reference link · Checked against NocoDB LICENSE.md & pricing (2026-12-02).',
        zh: '无返佣普通参考链接 · 核对自 NocoDB LICENSE.md 与官方定价页（2026-12-02）。',
      },
    },
    right: {
      id: 'baserow',
      name: 'Baserow',
      monogram: 'BR',
      projectId: 'baserow',
      highlighted: false,
      winnerBadge: { en: 'Winner: Permissive MIT core & $18 SSO + Audit Logs', zh: 'MIT 宽松核心与 $18 合规全家桶胜出' },
      tagline: { en: 'MIT Expat core + proprietary premium/ & enterprise/', zh: 'MIT 开源核心 + 专有付费插件目录' },
      pricePills: {
        en: ['OSE $0 (unlimited rows)', 'Premium $10/user/mo', 'Advanced $18/user (SSO+Audit)'],
        zh: ['OSE $0（无限行数）', 'Premium $10/人/月', 'Advanced $18/人（含SSO+审计）'],
      },
      chooseIf: {
        en: [
          'Legal policy requires an OSI MIT core rather than NocoDB’s January 2026 Sustainable Use License.',
          'Self-hosted compliance needs RBAC, field ACLs, SAML/OIDC SSO and Audit Logs at $18/user/mo (vs $45 on NocoDB Scale).',
          'You are building portals with Application Builder (500 external app users & 75+ MCP tools in free self-hosted OSE).',
        ],
        zh: [
          '法务要求底层采用标准 OSI MIT 协议，而非 NocoDB 的 SUL 1.0 限制性许可。',
          '自托管合规同时要求 RBAC、字段权限、SAML/OIDC SSO 与审计日志——Advanced 仅 $18/人/月年付（且只读/评论员免费），比 NocoDB Scale 省 60%。',
          '需要内置门户应用搭建器（免费自建含 500 名外部应用用户与 75+ MCP 工具）。',
        ],
      },
      watchOut: {
        en: [
          'Free self-hosted OSE omits Kanban/Calendar/Timeline, row comments & Excel export ($10/u Premium); Cloud Free caps at 3,000 rows & 10 concurrent APIs.',
        ],
        zh: [
          '免费自建版不含看板/日历/时间线、行评论与 Excel 导出（须升 $10/人 Premium）；官方云免费版严限 3,000 行与 10 并发 API。',
        ],
      },
      ctaLabel: { en: 'View Baserow Official Pricing', zh: '查看 Baserow 官方定价' },
      ctaUrl: 'https://baserow.io/pricing',
      ctaSponsored: false,
      secondaryLabel: { en: 'BuilderStack Baserow Audit', zh: '看 Baserow 五项核对' },
      secondaryUrl: '/oss/baserow/',
      disclosure: {
        en: 'Standard unsponsored reference link · Checked against Baserow LICENSE & pricing (2026-12-02).',
        zh: '无返佣普通参考链接 · 核对自 Baserow LICENSE 与官方定价页（2026-12-02）。',
      },
    },
    trap: {
      title: {
        en: 'Two Opposite Crossovers: Cloud 9-Seat Cap vs Self-Hosted $18 Audit/SSO Bundle',
        zh: '双向价格反转：云端 9 席封顶红利 对比 自建 $18 合规差价',
      },
      body: {
        en: 'Do not apply NocoDB’s Cloud cap to self-hosting: NocoDB Cloud Business caps at $216/mo annual (9 seats) for unlimited editors, beating Baserow Cloud above 12 users. On self-hosted servers, however, NocoDB bills every editor ($24 Business, $45 Scale for RLS/Audit Logs on mandatory PostgreSQL), whereas Baserow Advanced bundles RBAC, SSO and Audit Logs at $18/user/mo annual with free read/comment seats.',
        zh: '切忌把 NocoDB 云端封顶规则套到自建版：在云端，NocoDB Business 付满 9 席（$216/月年付）即享无限编辑席位，13 人起反超 Baserow 云端；但回到自托管服务器，NocoDB 无 9 席封顶（SSO 档 $24/席，含行级权限与审计日志的 Scale 升至 $45/席且强制要求 PostgreSQL），此时 Baserow Advanced（$18/人/月年付，只读/评论员免费）在合规成本上便宜一大截。',
      },
      citation: {
        label: 'NocoDB & Baserow Pricing',
        url: 'https://nocodb.com/docs/self-hosting/purchase-license',
        date: '2026-12-02',
        quote: 'NocoDB Self-Hosted Business ($24/seat annual) & Scale ($45/seat annual, 3-seat min) bill per editor and require Postgres; Baserow Self-Hosted Advanced is $18/user/mo annual.',
      },
    },
    calcMeta: {
      title: { en: 'NocoDB vs Baserow Monthly TCO Calculator', zh: 'NocoDB 对比 Baserow 月度总成本算账器' },
      subtitle: {
        en: 'Models annual-billing rates across Self-Hosted (4 GB Postgres VPS at $24/mo) and Official Cloud, accounting for Kanban/Excel gates, SAML SSO, RLS/Audit Logs and NocoDB Cloud’s 9-seat cap.',
        zh: '按年付口径对比自托管（计入 $24/月 4GB Postgres VPS）与官方云账单，覆盖看板/导出门槛、SAML SSO、行级权限/审计日志与 NocoDB 云端 9 席封顶。',
      },
      sliderLabel: { en: 'Active workspace editors', zh: '活跃编辑成员数（Editors）' },
      min: 1,
      max: 50,
      step: 1,
      defaultSlider: 15,
      scaleTicks: {
        en: ['1 Solo', '9 Cloud Cap', '15 Team', '30 Dept', '50 Org'],
        zh: ['1 单人', '9 云封顶线', '15 团队', '30 部门', '50 规模'],
      },
      presets: [
        { id: 'freeKanban15', labelEn: '15 Self-Host + Kanban', labelZh: '15人自建+看板评论', sliderValue: 15, toggles: { selfhost: true, kanbanViews: true, ssoFieldAcl: false, rlsAudit: false } },
        { id: 'shAudit15', labelEn: '15 Self-Host + SSO & Audit', labelZh: '15人自建+SSO+审计', sliderValue: 15, toggles: { selfhost: true, kanbanViews: true, ssoFieldAcl: true, rlsAudit: true } },
        { id: 'cloudSso20', labelEn: '20 Cloud + SAML SSO', labelZh: '20人云端+SAML SSO', sliderValue: 20, toggles: { selfhost: false, kanbanViews: true, ssoFieldAcl: true, rlsAudit: false } },
        { id: 'gridOnly5', labelEn: '5 Self-Host Grid Only', labelZh: '5人自建仅基础表格', sliderValue: 5, toggles: { selfhost: true, kanbanViews: false, ssoFieldAcl: false, rlsAudit: false } },
      ],
      toggles: [
        {
          key: 'selfhost',
          labelEn: 'Self-host on your own 4 GB PostgreSQL VPS ($24/mo)',
          labelZh: '使用自有 4 GB PostgreSQL 服务器自建（$24/月）',
          hintEn: 'Uncheck to compare NocoDB Cloud (9-seat cap on Plus/Business) vs Baserow Cloud',
          hintZh: '取消勾选则对比官方云端（NocoDB Plus/Business 享 9 席封顶，Baserow 按人数无封顶）',
          defaultValue: true,
        },
        {
          key: 'kanbanViews',
          labelEn: 'Kanban / Calendar views, row comments & Excel export',
          labelZh: '需要看板/日历视图、行级评论或 Excel 导出',
          hintEn: 'Free on NocoDB CE (CSV/views/comments); triggers Baserow Premium ($10/user/mo annual)',
          hintZh: 'NocoDB 社区版免费包含看板/日历与评论；Baserow 需升 $10/人/月 Premium',
          defaultValue: true,
        },
        {
          key: 'ssoFieldAcl',
          labelEn: 'SAML / OIDC SSO & table / field-level permissions',
          labelZh: '需要 SAML / OIDC SSO 及表级/字段级权限',
          hintEn: 'Triggers NocoDB Business ($24/seat, Cloud capped at $216) and Baserow Advanced ($18/user)',
          hintZh: 'NocoDB 需升 Business（$24/席，云端 $216 封顶）；Baserow 需升 Advanced（$18/人）',
          defaultValue: false,
        },
        {
          key: 'rlsAudit',
          labelEn: 'Row-level security (restricted views) & Audit Logs',
          labelZh: '需要行级权限隔离（RLS）与安全审计日志',
          hintEn: 'Included in Baserow Advanced ($18/u); pushes NocoDB to Scale ($45/seat, 3-seat min, no 9-seat cap)',
          hintZh: 'Baserow Advanced ($18/人) 已含审计日志与受限视图；NocoDB 须跳至 Scale ($45/席，无9席封顶)',
          defaultValue: false,
        },
      ],
    },
    matrix: [
      {
        group: 'license',
        dimension: { en: 'Core Repository License (2026)', zh: '核心仓库许可证（2026 现行）' },
        citations: [
          {
            label: 'NocoDB SUL 1.0 & Baserow LICENSE',
            url: 'https://github.com/nocodb/nocodb/blob/develop/LICENSE.md',
            date: '2026-12-02',
            quote: 'NocoDB switched LICENSE.md to Sustainable Use License v1.0 on Jan 29, 2026 (internal business use only). Baserow OSE outside premium/ & enterprise/ is MIT Expat.',
          },
        ],
        leftVerdict: 'caution',
        leftHeadline: { en: 'Sustainable Use License v1.0 (Jan 2026)', zh: 'Sustainable Use License v1.0（2026-01 改）' },
        leftDetail: {
          en: 'Free for internal business use; forbids commercial SaaS hosting/resale.',
          zh: '内部业务免费可用，但禁止对外提供商业托管转售服务。',
        },
        rightVerdict: 'good',
        rightHeadline: { en: 'OSI MIT Expat core (+ premium/ & enterprise/)', zh: 'OSI MIT 核心（+ 闭源专有目录）' },
        rightDetail: {
          en: 'Core Baserow OSE is permissive MIT; paid features live in separate proprietary folders.',
          zh: 'Baserow OSE 核心保持标准 MIT 宽松许可，商业特性隔离在专有目录。',
        },
      },
      {
        group: 'pricing',
        dimension: { en: '$0 Self-Hosted Free Tier Scope', zh: '$0 免费自托管版能力边界' },
        citations: [
          {
            label: 'Official Plan Matrices',
            url: 'https://nocodb.com/pricing',
            date: '2026-12-02',
            quote: 'NocoDB CE: unlimited rows/seats, all 6 views & comments, max 2 workflows/base & 2 interfaces/workspace. Baserow OSE: unlimited rows/APIs, Grid/Form/Gallery only.',
          },
        ],
        leftVerdict: 'good',
        leftHeadline: { en: 'All 6 views & comments free (2 workflows/base)', zh: '免费含全部 6 视图与行评论（限2流/库）' },
        leftDetail: {
          en: 'Grid, Kanban, Gallery, Form, Calendar and Map views plus 5 base roles cost $0.',
          zh: '免费给齐看板、日历、地图与评论，仅限制每库 2 条自动流和每空间 2 个界面。',
        },
        rightVerdict: 'caution',
        rightHeadline: { en: 'Unlimited rows/APIs + App Builder (Grid/Form/Gallery)', zh: '无限行/API + 应用构建器（仅3基础视图）' },
        rightDetail: {
          en: 'Includes 500 external app users & 75+ MCP tools, but Kanban, Calendar & Excel export cost $10/u.',
          zh: '含 500 外部应用访客与 MCP，但看板、日历、行评论与导 Excel 均锁在 $10/人档。',
        },
      },
      {
        group: 'pricing',
        dimension: { en: 'Self-Hosted SSO, Field ACL & Audit Logs', zh: '自托管 SSO、字段权限与审计日志单价' },
        citations: [
          {
            label: 'Self-Hosted Paid Tiers',
            url: 'https://baserow.io/pricing',
            date: '2026-12-02',
            quote: 'Baserow Self-Hosted Advanced ($18/u annual) includes RBAC, field permissions, SSO, Audit Logs & free read/comment users. NocoDB splits Business ($24) and Scale ($45).',
          },
        ],
        leftVerdict: 'caution',
        leftHeadline: { en: '$24/seat Business (SSO/ACL) · $45/seat Scale (RLS/Audit)', zh: '$24/席 Business（SSO）· $45/席 Scale（RLS/审计）' },
        leftDetail: {
          en: 'Self-hosted plans have NO 9-seat cap, require PostgreSQL, and charge extra for SCIM/white-label.',
          zh: '自托管按每位编辑逐席计费（无 9 席封顶），强制要求 PostgreSQL，SCIM 与白标另购。',
        },
        rightVerdict: 'good',
        rightHeadline: { en: '$18/user/mo Advanced bundles SSO + RBAC + Audit', zh: '$18/人/月 Advanced 打包 SSO + 权限 + 审计' },
        rightDetail: {
          en: 'Annual Advanced ($22 monthly) includes SAML/OIDC SSO, Audit Logs and free read/comment seats.',
          zh: '年付 $18/人一步到位解锁 SSO、字段权限与审计日志，且只读与评论成员免费。',
        },
      },
      {
        group: 'pricing',
        dimension: { en: 'Cloud Scaling & Row / API Caps', zh: '官方云端扩容封顶与行数/并发限制' },
        citations: [
          {
            label: 'Cloud Pricing Rules',
            url: 'https://nocodb.com/pricing',
            date: '2026-12-02',
            quote: 'NocoDB Cloud Plus ($108/mo) and Business ($216/mo) cap billing at 9 seats for unlimited users (50k/300k rows). Baserow Cloud caps Free at 3k rows and 10 concurrent APIs.',
          },
        ],
        leftVerdict: 'good',
        leftHeadline: { en: '9-seat flat cap ($108 Plus / $216 Biz) up to 300k rows', zh: '付满 9 席封顶（$108 Plus / $216 Biz 含30万行）' },
        leftDetail: {
          en: 'Cloud Business caps seat spend at $216/mo annual (Scale $45/seat for 1M rows has no seat cap).',
          zh: '10–50 人团队在云端用 Business 封顶仅 $216/月年付（100 万行 Scale 档不封顶）。',
        },
        rightVerdict: 'caution',
        rightHeadline: { en: 'Per-user linear ($10 / $18) + 10 concurrent API cap', zh: '按人数线性累加 + 云端限 10 并发 API' },
        rightDetail: {
          en: 'Cloud Free stops at 3,000 rows (Premium 50k, Advanced 250k) and caps concurrent APIs at 10.',
          zh: '云端免费档仅 3,000 行且全云端限最高 10 个并发 API 请求，重度 API 场景应转自建。',
        },
      },
      {
        group: 'license',
        dimension: { en: 'Docker Architecture & Database Backend', zh: 'Docker 部署形态与数据库要求' },
        citations: [
          {
            label: 'Compose & License Docs',
            url: 'https://nocodb.com/docs/self-hosting/purchase-license',
            date: '2026-12-02',
            quote: 'NocoDB Compose runs 4 services (Postgres mandatory for license keys). Baserow ships an all-in-one Docker image or a 10-service Compose stack.',
          },
        ],
        leftVerdict: 'good',
        leftHeadline: { en: '4-service Compose (nocodb, worker, pg, redis)', zh: '4 服务轻量栈（激活付费码必装 Postgres）' },
        leftDetail: {
          en: 'Light Node.js footprint (2–4 GB RAM); avoid SQLite/MySQL metadata if you may buy a license key.',
          zh: 'Node 栈内存开销轻（2–4 GB），但切记 SQLite/MySQL 无法激活付费许可证。',
        },
        rightVerdict: 'caution',
        rightHeadline: { en: 'All-in-one image or 10-service Celery Compose', zh: '单容器一体包 或 10 容器 Celery 生产栈' },
        rightDetail: {
          en: 'Django + Nuxt + 3 Celery worker pools recommend 4 GB+ RAM; bind Docker ports carefully with ufw.',
          zh: '多 Celery 队列常驻建议预留 4 GB+ 内存，部署时留意 Docker 端口绕过 ufw 防火墙问题。',
        },
      },
      {
        group: 'pricing',
        dimension: { en: 'External Apps, Forms & White-Labeling', zh: '外部门户应用、表单与去品牌白标' },
        citations: [
          {
            label: 'NocoDB White Label & Baserow App Builder',
            url: 'https://nocodb.com/docs/self-hosting/white-label',
            date: '2026-12-02',
            quote: 'NocoDB instance-wide white labeling & SCIM are paid add-ons across all tiers. Baserow free self-hosted OSE includes 500 external app users; Advanced removes Made with Baserow.',
          },
        ],
        leftVerdict: 'caution',
        leftHeadline: { en: '2 interfaces free; white-label & SCIM are add-ons', zh: '免费限 2 界面；全局白标与 SCIM 需另购' },
        leftDetail: {
          en: 'Business unlocks unlimited interfaces; full instance white-labeling costs extra even on Enterprise.',
          zh: 'Business 解锁无限内部界面；彻底替换实例名称与登录页品牌需额外购买白标插件。',
        },
        rightVerdict: 'good',
        rightHeadline: { en: '500 external app users free; $18 removes badge', zh: '免费含 500 外部应用用户；$18 去底部徽标' },
        rightDetail: {
          en: 'Advanced ($18/u annual) removes “Made with Baserow” on portals; full tool co-branding is Enterprise.',
          zh: 'Advanced（$18/人年付）即可移除外部应用徽标，完整后台联合品牌归属 Enterprise。',
        },
      },
    ],
    faqs: [
      {
        q: { en: 'Is NocoDB still open-source MIT or AGPL in 2026?', zh: '2026 年 NocoDB 还是开源协议吗？' },
        a: {
          en: 'No. On January 29, 2026, NocoDB updated its repository LICENSE.md to Sustainable Use License Version 1.0 (fair-code), permitting internal business and non-commercial use while prohibiting commercial hosting/resale. Baserow’s core Open Source Edition remains MIT Expat.',
          zh: '不是。NocoDB 已于 2026-01-29 将仓库 LICENSE.md 改为 Sustainable Use License v1.0（仅限内部业务或非商业使用，禁商业托管转售）；Baserow 核心 OSE 仍保持标准 MIT 协议。',
        },
      },
      {
        q: { en: 'Does NocoDB’s “Pay for 9 users, unlimited free after” apply to self-hosted?', zh: 'NocoDB 官网写“付 9 人享无限用户”适用于私有化自建吗？' },
        a: {
          en: 'No. The 9-seat billing cap ($108/mo Plus, $216/mo Business billed annually) applies exclusively to NocoDB Cloud. Self-hosted Business ($24/editor/mo annual) and Scale ($45/editor/mo annual, 3-seat minimum) bill every editor seat and require PostgreSQL.',
          zh: '不适用。9 席封顶（Plus $108/月、Business $216/月年付）仅限官方 NocoDB Cloud；自托管 Business（$24/席）与 Scale（$45/席）均按每位编辑实数计费，且强制要求 PostgreSQL。',
        },
      },
      {
        q: { en: 'Which is cheaper when self-hosting with SAML SSO and Audit Logs?', zh: '自建环境如果硬性要求 SAML SSO 与审计日志，哪家更划算？' },
        a: {
          en: 'Baserow is 60% cheaper per editor: Self-Hosted Advanced ($18/user/mo billed yearly) includes SAML/OIDC SSO, RBAC, field permissions, Audit Logs and free read/comment users, whereas NocoDB places Audit Logs and Row-Level Security in Scale at $45/editor/mo billed yearly.',
          zh: 'Baserow 便宜 60%：自建 Advanced 年付 $18/人/月已包齐 SAML/OIDC SSO、RBAC、字段权限与审计日志（且只读/评论员免费），而 NocoDB 将审计日志与行级权限放在 $45/席/月的 Scale 档。',
        },
      },
    ],
  },

  // =========================================================================
  // 9. n8n vs Zapier
  // =========================================================================
  {
    slug: 'n8n-vs-zapier',
    categoryId: 'automation',
    categoryLabel: { en: 'Workflow automation', zh: '工作流自动化' },
    checkedAt: '2026-12-02',
    metaTitle: {
      en: 'n8n vs Zapier: Execution vs Task TCO Calculator (2026)',
      zh: 'n8n 对比 Zapier：按整条执行 vs 按步扣费算账器（2026）',
    },
    metaDescription: {
      en: 'Primary-source n8n vs Zapier cost audit (Dec 2026): 1 workflow execution vs per-step Zapier tasks ($49–$1,499/mo), plus the SAML SSO & €667 Business crossover.',
      zh: '2026年12月一手核对 n8n 对比 Zapier：整条流程计 1 次执行 对比 Zapier 每步扣 1 Task（$49–$1,499/月），及 SAML SSO 团队价格交叉点。',
    },
    title: { en: 'n8n vs Zapier', zh: 'n8n 对比 Zapier' },
    subtitle: {
      en: 'Zapier bills every single action step as a task ($289–$399/mo annual at 50k tasks), while n8n counts one full multi-step run as 1 execution ($24 VPS Community or €50 Cloud Pro)—except low-volume SAML SSO teams where Zapier Team ($69–$169/mo) undercuts n8n Business (€667/mo).',
      zh: 'Zapier 每执行一个动作步骤就扣 1 个 Task（5 万步年付 $289–$399/月），而 n8n 无论几十步或千次循环只算 1 次工作流执行（自建 $24 VPS 或云端 €50 Pro）——唯独低频但刚需 SAML SSO 的小团队，Zapier Team（$69–$169/月）反而低于 n8n Business（€667/月）。',
    },
    winnerTag: { en: 'Multi-step scale: n8n · Low-volume SAML SSO: Zapier', zh: '多步高频流选 n8n · 低量刚需 SAML 选 Zapier' },
    pricingHighlight: { en: 'n8n $24 VPS / €20–€50 Cloud vs Zapier $19.99–$1,799/mo tasks', zh: 'n8n $24 自建 / €20–€50 云 对比 Zapier 按步阶梯' },
    starsBadge: 'n8n-io/n8n SUL 1.0 · Zapier SaaS (proprietary)',
    stickyWinnerBadge: { en: '5-step flows burn 5x tasks on Zapier vs 1 run on n8n', zh: '5 步流程在 Zapier 扣 5 倍配额，n8n 仅计 1 次' },
    stickyCtaLabel: { en: 'Read n8n VPS RAM Benchmark', zh: '查看 n8n 内存实测报告' },
    stickyCtaUrl: '/guides/self-hosting-n8n-vps-ram-benchmark/',
    stickyCtaSponsored: false,
    linkedProjectIds: ['n8n'],
    left: {
      id: 'n8n',
      name: 'n8n',
      monogram: 'N8',
      projectId: 'n8n',
      highlighted: true,
      winnerBadge: { en: 'Winner: Multi-step, loops & AI agent economics', zh: '多步长流程、循环批处理与 AI 算账胜出' },
      tagline: { en: 'Sustainable Use License 1.0 · Billed per full execution', zh: 'SUL 1.0 源码可用 · 按整条工作流执行计费' },
      pricePills: {
        en: ['CE $0 (+~$24 VPS)', 'Cloud €20 (2.5k) / €50 (10k)', 'Self-Host Biz €667/mo'],
        zh: ['CE $0（+~$24 VPS）', '云端 €20 (2.5k) / €50 (10k)', '自建 Business €667/月'],
      },
      chooseIf: {
        en: [
          'Workflows run 5–30 steps, branches, array loops or LangChain/MCP tool calls that multiply Zapier task burn.',
          'Internal ops can run Community Edition on a $24/mo 4 GB VPS for unlimited executions without team SSO.',
          'Under-20-staff startups needing self-hosted SAML SSO qualify for 50% off Business (~€333.50/mo annual).',
        ],
        zh: [
          '单条工作流包含 5–30 个步骤、数组循环或 AI Agent 多次工具调用，不希望每步都被拆成独立 Task 扣钱。',
          '公司内部自动化无跨部门共享/SAML 刚需，用一台 $24/月 4 GB VPS 自建社区版即可跑无限执行次数。',
          '20 人以内初创团队若需自托管共享与 SAML SSO，可申请官方 Startup Plan 半价（约 €333.50/月年付）。',
        ],
      },
      watchOut: {
        en: [
          'Free CE is single-owner with zero SSO; self-hosted Business jumps to €667/mo (40k runs), and Cloud SAML SSO requires Enterprise quotes.',
        ],
        zh: [
          '免费社区版无项目共享与 SSO；自建 Business 门槛达 €667/月年付（含 4 万次执行），云端开启 SAML SSO 须谈 Enterprise。',
        ],
      },
      ctaLabel: { en: 'View n8n Official Pricing', zh: '查看 n8n 官方定价' },
      ctaUrl: 'https://n8n.io/pricing/',
      ctaSponsored: false,
      secondaryLabel: { en: 'BuilderStack n8n Audit', zh: '看 n8n 五项核对' },
      secondaryUrl: '/oss/n8n/',
      disclosure: {
        en: 'Standard unsponsored reference link · Checked against n8n.io/pricing (2026-12-02).',
        zh: '无返佣普通参考链接 · 核对自 n8n.io/pricing（2026-12-02）。',
      },
    },
    right: {
      id: 'zapier',
      name: 'Zapier',
      monogram: 'ZP',
      highlighted: false,
      winnerBadge: { en: 'Winner: 10,000+ long-tail apps & low-task SAML SSO', zh: '万级长尾 SaaS 连接器与轻量 SAML 团队胜出' },
      tagline: { en: 'Proprietary SaaS · Billed per completed action task', zh: '纯商业托管 SaaS · 每个成功动作计 1 Task' },
      pricePills: {
        en: ['Free $0 (100 tasks, 2-step)', 'Pro $19.99–$489+ (1 seat)', 'Team $69–$599+ (25u + SAML)'],
        zh: ['Free $0（100步/双步限）', 'Pro $19.99起（限1席）', 'Team $69起（含25席+SAML）'],
      },
      chooseIf: {
        en: [
          'Non-technical teams rely on niche SaaS apps among Zapier’s 10,000+ managed OAuth integrations with zero server ops.',
          'A team of <=25 users needs shared folders and SAML SSO under 10,000 monthly tasks ($69–$169/mo annual vs n8n €667/mo).',
          'Workflows are simple 2-step triggers running only a few thousand times per month.',
        ],
        zh: [
          '非技术业务团队依赖 Zapier 独有的冷门垂直 SaaS 官方连接器（10,000+ 应用），不想碰任何服务器或 Webhook 鉴权。',
          '25 人以内团队每月总动作数低于 10,000 步且硬性要求共享目录与 SAML SSO（Team 年付 $69–$169/月，显著低于 n8n €667/月）。',
          '自动化以简单“触发→1步通知”低频流程为主。',
        ],
      },
      watchOut: {
        en: [
          'Every action step, loop iteration, MCP call and SDK run burns tasks from one pool; >25 seats, SCIM & Audit Logs require Enterprise quotes.',
        ],
        zh: [
          '流程内每一步动作、循环子项、AI/MCP 调用共用同一 Task 池高速消耗；超 25 席位、SCIM 与审计日志须签 Enterprise。',
        ],
      },
      ctaLabel: { en: 'View Zapier Official Pricing', zh: '查看 Zapier 官方定价' },
      ctaUrl: 'https://zapier.com/pricing',
      ctaSponsored: false,
      secondaryLabel: { en: 'Compare n8n vs Activepieces', zh: '对比 n8n 与 Activepieces' },
      secondaryUrl: '/oss/vs/n8n-vs-activepieces/',
      disclosure: {
        en: 'Standard unsponsored reference link · Checked against zapier.com/pricing (2026-12-02).',
        zh: '无返佣普通参考链接 · 核对自 zapier.com/pricing（2026-12-02）。',
      },
    },
    trap: {
      title: {
        en: 'The 5-Step Multiplier vs The SAML SSO Surprise',
        zh: '两大算账盲区：5 步流程的 Task 乘数 对比 SAML SSO 反向交叉',
      },
      body: {
        en: '10,000 monthly webhook runs with 5 action steps equal 10,000 executions on n8n (€50/mo Cloud Pro or $24 VPS Community) but 50,000 tasks on Zapier ($289/mo solo Pro or $399/mo Team billed yearly). Yet the reverse holds at low volume with corporate SSO: Zapier Team bundles 25 seats and SAML SSO starting at $69/mo annual (2k tasks) to $169/mo (10k tasks), beating n8n’s €667/mo Business floor.',
        zh: '每月 1 万次触发、每次跑 5 个动作节点：在 n8n 里只算 10,000 次执行（云端 Pro €50/月年付，自建社区版仅 $24 VPS）；而在 Zapier 里会膨胀为 50,000 个 Tasks（单人 Pro 年付 $289/月，团队版 $399/月）。但反过来，如果团队每月总步数不到 1 万步却必须开 SAML SSO，Zapier Team（年付 $69–$169/月即含 25 席与 SAML SSO）反而远低于 n8n Business 的 €667/月门槛。',
      },
      citation: {
        label: 'Zapier & n8n Pricing',
        url: 'https://zapier.com/pricing',
        date: '2026-12-02',
        quote: 'Zapier counts 1 task per completed action step (Pro 50K = $289/mo annual; Team 2K = $69/mo, 50K = $399/mo annual with 25 seats & SAML SSO). n8n bills per full workflow execution.',
      },
    },
    calcMeta: {
      title: { en: 'Execution vs Task Multiplier TCO Calculator', zh: '按整条执行 vs 按动作步数 TCO 算账器' },
      subtitle: {
        en: 'Slide monthly workflow runs (1k–100k) and toggle step complexity, self-hosting and SAML SSO using verified Dec 2026 annual rates (€1 ≈ $1.08; $24 4 GB VPS).',
        zh: '拖动每月工作流触发次数（1千–10万次），切换单流步数、自建/上云与团队 SAML SSO，按 2026-12 官方年付阶梯实时折算（€1 ≈ $1.08，自建含 $24 4GB VPS）。',
      },
      sliderLabel: { en: 'Monthly workflow runs (in thousands)', zh: '每月工作流运行次数（千次 / 月）' },
      min: 1,
      max: 100,
      step: 1,
      defaultSlider: 10,
      scaleTicks: {
        en: ['1k runs', '10k Pro cap', '40k Biz cap', '70k', '100k runs'],
        zh: ['1千次', '1万 (Pro线)', '4万 (Biz线)', '7万', '10万次'],
      },
      presets: [
        { id: 'ops10k', labelEn: '10k runs × 5 steps (Self-Host)', labelZh: '1万次×5步（自建CE）', sliderValue: 10, toggles: { multiStep: true, selfhost: true, teamSso: false, startup: false } },
        { id: 'cloud10k', labelEn: '10k runs × 5 steps (Cloud)', labelZh: '1万次×5步（官方云）', sliderValue: 10, toggles: { multiStep: true, selfhost: false, teamSso: false, startup: false } },
        { id: 'lowSso2k', labelEn: '2k runs × 2 steps + SAML SSO', labelZh: '2千次×2步+SAML团队', sliderValue: 2, toggles: { multiStep: false, selfhost: true, teamSso: true, startup: false } },
        { id: 'scale40k', labelEn: '40k runs × 5 steps + Startup SSO', labelZh: '4万次×5步+初创SSO', sliderValue: 40, toggles: { multiStep: true, selfhost: true, teamSso: true, startup: true } },
      ],
      toggles: [
        {
          key: 'multiStep',
          labelEn: 'Multi-step workflows (avg 5 action steps per run vs 2 steps)',
          labelZh: '多步骤业务流（平均每次触发含 5 个动作节点，关闭按 2 步计）',
          hintEn: 'Multiplies Zapier task consumption 5x per run; n8n still counts 1 workflow execution',
          hintZh: 'Zapier 按成功动作步数扣减 5 倍 Tasks；n8n 不论多少步仍计为 1 次执行',
          defaultValue: true,
        },
        {
          key: 'selfhost',
          labelEn: 'Self-host n8n on a 4 GB Linux VPS ($24/mo)',
          labelZh: '在自有 4 GB Linux VPS 上自建 n8n（$24/月）',
          hintEn: 'Uncheck to compare n8n Cloud Starter (€20 / 2.5k) & Pro (€50 / 10k) against Zapier',
          hintZh: '取消勾选则按 n8n 官方托管云 Starter（€20）与 Pro（€50）对比 Zapier',
          defaultValue: true,
        },
        {
          key: 'teamSso',
          labelEn: 'Shared team workspace & SAML SSO (up to 25 users)',
          labelZh: '需要多人共享目录与 SAML SSO（25 人以内）',
          hintEn: 'Moves Zapier to Team ($69+/mo) and n8n to self-hosted Business (€667/mo) or Cloud Enterprise',
          hintZh: 'Zapier 切至 Team（$69/月起已含 SAML）；n8n 自建切至 €667 Business，云端需谈 Enterprise',
          defaultValue: false,
        },
        {
          key: 'startup',
          labelEn: 'Under 20 total employees (n8n Startup Plan 50% off Business)',
          labelZh: '公司总员工少于 20 人（享 n8n Startup 半价 Business）',
          hintEn: 'Halves self-hosted n8n Business from €667/mo to ~€333.50/mo annual (~$360 + VPS)',
          hintZh: '符合 <20 人初创条件可将 n8n 自建 Business 降至约 €333.50/月年付',
          defaultValue: false,
        },
      ],
    },
    matrix: [
      {
        group: 'pricing',
        dimension: { en: 'Metering Unit (Execution vs Action Task)', zh: '核心计费单位（整条执行 vs 单步动作）' },
        citations: [
          {
            label: 'n8n & Zapier Pricing Rules',
            url: 'https://n8n.io/pricing/',
            date: '2026-12-02',
            quote: 'n8n: pricing is based on monthly workflow executions with unlimited steps. Zapier: a task is used each time Zapier completes an action step, MCP call or SDK action.',
          },
        ],
        leftVerdict: 'good',
        leftHeadline: { en: '1 execution = entire workflow (unlimited steps)', zh: '1 次执行 = 整条流程跑完（不限步数与循环）' },
        leftDetail: {
          en: 'A 20-node webhook processing 500 items in one loop still counts as 1 execution (or $0 on CE).',
          zh: '20 个节点加内部批处理循环只扣 1 次执行配额；自建社区版更是不限执行次数。',
        },
        rightVerdict: 'bad',
        rightHeadline: { en: '1 task = every completed action / loop / MCP call', zh: '1 Task = 每个成功动作 / 循环子项 / MCP 调用' },
        rightDetail: {
          en: '10k runs × 5 steps = 50k tasks ($289/mo Pro or $399/mo Team annual; $433.50/$598.50 monthly).',
          zh: '1 万次触发 × 5 步直接烧掉 5 万 Tasks（年付 Pro $289/月、Team $399/月）。',
        },
      },
      {
        group: 'pricing',
        dimension: { en: 'Team Collaboration & SAML SSO Floor', zh: '团队共享与 SAML SSO 起步门槛' },
        citations: [
          {
            label: 'Zapier Team vs n8n Business',
            url: 'https://zapier.com/pricing',
            date: '2026-12-02',
            quote: 'Zapier Team starts at $69/mo annual ($103.50 monthly) for 2k tasks, 25 users, shared Zaps & SAML SSO. n8n Business is €667/mo annual self-hosted (Cloud SSO is Enterprise).',
          },
        ],
        leftVerdict: 'caution',
        leftHeadline: { en: '€667/mo self-hosted Biz (~€333.50 Startup <20)', zh: '自建 Business €667/月（初创五折 ~€333.50）' },
        leftDetail: {
          en: 'Cloud Starter (€20) & Pro (€50) include 1–3 shared projects without SAML; Cloud SAML needs Enterprise.',
          zh: '云端 Pro 含 3 个共享项目但无 SAML；开启 SAML SSO 在自建需 €667/月，在云端需询价。',
        },
        rightVerdict: 'good',
        rightHeadline: { en: '$69/mo annual Team includes 25 seats & SAML SSO', zh: 'Team 年付 $69/月起即含 25 席与 SAML SSO' },
        rightDetail: {
          en: 'Low-task teams needing SAML SSO get turnkey cloud governance without managing servers (SCIM/Audit need Enterprise).',
          zh: '低任务量但要求 SAML 单点登录的 25 人内团队可直接低门槛启用（SCIM 与审计日志仍在 Enterprise）。',
        },
      },
      {
        group: 'license',
        dimension: { en: 'Self-Hosting, Data Residency & License', zh: '私有化自建、数据驻留与开源许可' },
        citations: [
          {
            label: 'n8n Sustainable Use License',
            url: 'https://docs.n8n.io/sustainable-use-license/',
            date: '2026-11-19',
            quote: 'n8n runs in your VPC under Sustainable Use License 1.0 (491 MB peak Docker working set in our hands-on test). Zapier is cloud-only SaaS.',
          },
        ],
        leftVerdict: 'good',
        leftHeadline: { en: 'Full VPC self-hosting under SUL 1.0 (~$24 VPS)', zh: '支持内网/VPC 完整自托管（~$24 4GB VPS）' },
        leftDetail: {
          en: 'Payloads stay inside your database and VPC; prohibited only from reselling hosted workflow access to external clients.',
          zh: '敏感业务载荷不出公司内网；仅禁止将 n8n 包装成商业 SaaS 给外部客户配流程。',
        },
        rightVerdict: 'caution',
        rightHeadline: { en: 'Cloud-only proprietary SaaS (US-hosted)', zh: '纯公有云闭源 SaaS（不支持私有部署）' },
        rightDetail: {
          en: 'Zero server maintenance, but every webhook payload transits Zapier’s multi-tenant cloud.',
          zh: '免去一切服务器与升级运维，但所有业务数据均须流经 Zapier 云端。',
        },
      },
      {
        group: 'license',
        dimension: { en: 'Connector Breadth vs Code & AI Flexibility', zh: '长尾连接器数量 vs 代码与 AI 深度' },
        citations: [
          {
            label: 'Zapier & n8n Platform Specs',
            url: 'https://zapier.com/pricing',
            date: '2026-12-02',
            quote: 'Zapier connects 10,000+ apps (Code step capped at 30s on Pro/Team, 2 min on Enterprise). n8n offers 400+ nodes, full JS/Python, sub-workflows and LangChain/MCP.',
          },
        ],
        leftVerdict: 'good',
        leftHeadline: { en: '400+ nodes + unrestricted JS/Python & LangChain', zh: '400+ 节点 + 原生 JS/Python 与 AI Agent 编排' },
        leftDetail: {
          en: 'No 30-second code-step timeout on self-hosted workers; first-class HTTP/GraphQL, webhooks and local LLMs.',
          zh: '自建 Worker 无 30 秒脚本硬超时，支持任意 npm 包、复杂分支合并与本地大模型。',
        },
        rightVerdict: 'good',
        rightHeadline: { en: '10,000+ turnkey SaaS integrations + Zapier MCP', zh: '10,000+ 官方托管连接器 + Zapier MCP' },
        rightDetail: {
          en: 'Unmatched long-tail SMB apps with managed OAuth refresh; Code by Zapier steps cap at 30s on Pro/Team.',
          zh: '长尾小众 SaaS 覆盖率全行业第一；但 Pro/Team 代码节点单步限 30 秒运行时间。',
        },
      },
      {
        group: 'license',
        dimension: { en: 'Polling Latency, Concurrency & Error Replay', zh: '触发轮询延迟、并发执行与报错重试' },
        citations: [
          {
            label: 'Zapier & n8n Plan Comparison',
            url: 'https://zapier.com/pricing',
            date: '2026-12-02',
            quote: 'Zapier polling: 15 min Free, 2 min Professional, 1 min Team/Enterprise. n8n Cloud: 5 concurrent runs on Starter, 50 on Pro, 200+ on Enterprise (uncapped on self-hosted workers).',
          },
        ],
        leftVerdict: 'good',
        leftHeadline: { en: 'Instant webhooks + uncapped self-hosted workers', zh: '实时 Webhook + 自建队列并发不设软上限' },
        leftDetail: {
          en: 'Cloud allows 5 (Starter) or 50 (Pro) concurrent runs; self-hosted Redis Queue Mode scales with CPU/RAM.',
          zh: '云端 Starter/Pro 限 5/50 并发；自托管开启 Redis 队列模式后并发仅取决于服务器规格。',
        },
        rightVerdict: 'caution',
        rightHeadline: { en: '15m Free · 2m Pro · 1m Team polling + Autoreplay', zh: '轮询间隔 15m/2m/1m + 报错自动重放' },
        rightDetail: {
          en: 'Autoreplay and 2-minute polling start on Professional ($19.99+/mo); 1-minute polling starts on Team ($69+/mo).',
          zh: '报错自动重放（Autoreplay）在 Pro 开启，1 分钟高频轮询需升级至 Team（$69/月起）。',
        },
      },
      {
        group: 'pricing',
        dimension: { en: 'Enterprise Governance (SCIM, Audit Logs & Secrets)', zh: '企业级安全治理（SCIM、审计日志与密钥库）' },
        citations: [
          {
            label: 'Enterprise Feature Gates',
            url: 'https://n8n.io/pricing/',
            date: '2026-12-02',
            quote: 'n8n gates External Secrets, log streaming & 365-day history to Enterprise. Zapier gates SCIM, Audit Log, Static IP & custom data retention to Enterprise.',
          },
        ],
        leftVerdict: 'caution',
        leftHeadline: { en: 'External Secrets, Log Streaming & HA = Enterprise', zh: '外部密钥库、日志流推送与多主 HA 锁在 Enterprise' },
        leftDetail: {
          en: '€667/mo Business covers SAML/LDAP and Git control, but Vault/AWS Secrets and log streaming need Enterprise.',
          zh: '€667/月 Business 含 SAML/LDAP 与 Git 版本控制，但外部密钥与日志外发仍需谈 Enterprise。',
        },
        rightVerdict: 'caution',
        rightHeadline: { en: 'SCIM, Audit Log & Static IP = Enterprise quote', zh: 'SCIM 同步、审计日志与固定出口 IP 锁在 Enterprise' },
        rightDetail: {
          en: 'Team ($69+/mo) includes SAML SSO, while SCIM provisioning, Audit Logs and Static IP require Enterprise.',
          zh: 'Team 虽含 SAML SSO，但自动开户销户（SCIM）、操作审计日志与白名单固定 IP 均需签企业合同。',
        },
      },
    ],
    faqs: [
      {
        q: { en: 'How do Zapier tasks translate to n8n workflow executions?', zh: 'Zapier 的 Tasks 和 n8n 的工作流执行次数（Executions）怎么换算？' },
        a: {
          en: 'Zapier deducts 1 task for every completed action step (so 10,000 runs of a 5-step Zap consume 50,000 tasks = $289/mo Pro or $399/mo Team billed yearly). n8n counts the entire 5-step run—including internal loops—as 1 workflow execution (€50/mo Cloud Pro for 10k runs, or $0 software fee on self-hosted Community).',
          zh: 'Zapier 每成功跑完 1 个动作步骤扣 1 个 Task（1 万次 × 5 步 = 5 万 Tasks，年付 Pro $289/月、Team $399/月）；n8n 则将整条流程从触发到结束计为 1 次执行（云端 Pro 年付 €50/月含 1 万次，自建社区版不限次数）。',
        },
      },
      {
        q: { en: 'When is Zapier actually cheaper than n8n?', zh: '什么场景下用 Zapier 反而比 n8n 更便宜？' },
        a: {
          en: 'When a team of 2 to 25 people runs relatively low task volume (2,000–10,000 monthly tasks) but requires shared folders and SAML SSO with zero DevOps: Zapier Team costs $69–$169/mo billed yearly with SAML SSO included, whereas self-hosted n8n Business starts at €667/mo (~$720/mo, or ~€333.50 Startup) and n8n Cloud SAML requires Enterprise.',
          zh: '当 2–25 人团队每月总动作数较低（2,000–10,000 Tasks）但硬性要求共享目录与 SAML SSO 且不想招运维时：Zapier Team 年付仅 $69–$169/月即含 SAML SSO，显著低于 n8n 自建 Business 的 €667/月门槛。',
        },
      },
      {
        q: { en: 'Can I self-host n8n for client agencies to replace Zapier?', zh: '代运营机构可以免费自建 n8n 给外部客户替代 Zapier 吗？' },
        a: {
          en: 'Only for workflows operated internally by your own agency staff without exposing n8n credentials or UI/API configuration to external clients. Under n8n’s Sustainable Use License, letting external paying clients log in or supply credentials requires an n8n Embed / commercial license.',
          zh: '仅限机构内部员工自用管理流程；根据 n8n Sustainable Use License，一旦让外部付费客户登录配置或通过页面接入其账号凭据，就超出了免费内部使用范围，须采购官方商业 Embed 授权。',
        },
      },
    ],
  },
];

// =========================================================================
// Pure Cost Calculation Engine for Each Comparison Pair
// =========================================================================
export function evaluateVsCalculator(
  slug: string,
  sliderValue: number,
  toggles: Record<string, boolean>,
  lang: Language
): VsCalcResult {
  const zh = lang === 'zh';

  if (slug === 'cal-vs-calendly') {
    const seats = sliderValue;
    const annual = toggles.annual ?? true;
    const sso = toggles.sso ?? false;
    const vps = toggles.vps ?? false;

    let calCost = 0;
    let calPlan = '';
    let calNote = '';
    if (sso) {
      const rate = annual ? 28 : 37;
      calCost = seats * rate;
      calPlan = zh ? `Organizations ($${rate}/人)` : `Organizations ($${rate}/u)`;
      calNote = zh ? '含 SAML SSO、SCIM、子团队管理与去品牌。' : 'Includes SAML SSO, SCIM provisioning & custom subdomain.';
    } else if (seats === 1) {
      calCost = 0;
      calPlan = zh ? 'Individuals 个人免费' : 'Individuals Free';
      calNote = zh ? '1 人不限预约类型、多日历同步与 Stripe。' : 'Unlimited event types, multiple calendars & Stripe at $0.';
    } else {
      const rate = annual ? 12 : 15;
      calCost = seats * rate;
      calPlan = zh ? `Teams ($${rate}/人)` : `Teams ($${rate}/u)`;
      calNote = zh ? '含多人轮询排班、联合预约与路由表单。' : 'Round-robin assignments, collective events & routing forms.';
    }

    let clyCost = 0;
    let clyPlan = '';
    let clyNote = '';
    if (sso) {
      clyCost = seats > 50 ? Math.round((seats / 50) * 1250) : 1250;
      clyPlan = zh ? 'Enterprise ($15k/年起)' : 'Enterprise ($15k/yr floor)';
      clyNote = zh
        ? 'SAML SSO 须签企业年度合同，折合每月约 $1,250 保底（50 席起步）。'
        : 'SAML SSO & audit logs require ~$15,000/yr Enterprise contract (~50-seat floor).';
    } else if (seats === 1) {
      clyCost = annual ? 10 : 12;
      clyPlan = zh ? `Standard ($${clyCost}/人)` : `Standard ($${clyCost}/u)`;
      clyNote = zh ? 'Calendly 免费版限 1 种预约类型，对等多类型需升 Standard。' : 'Calendly Free caps at 1 event type; Standard unlocks multiple.';
    } else {
      const rate = annual ? 16 : 20;
      clyCost = seats * rate;
      clyPlan = zh ? `Teams ($${rate}/席)` : `Teams ($${rate}/seat)`;
      clyNote = zh ? '团队轮询与 CRM 路由须购买 Teams 档。' : 'Teams tier required for round-robin routing & forms.';
    }

    const diyViable = seats === 1 && !sso;
    const diyCost = vps ? 12 : 0;
    const maxVal = Math.max(calCost, clyCost, 120);
    const diff = clyCost - calCost;

    const deltaText =
      diff > 0
        ? zh
          ? `选 Cal.com Cloud 每月省 $${diff.toLocaleString()}（每年省 $${(diff * 12).toLocaleString()}）`
          : `Save $${diff.toLocaleString()}/mo ($${(diff * 12).toLocaleString()}/yr) on Cal.com Cloud`
        : diff < 0
          ? zh
            ? `此规模 Calendly 企业保底折算低 $${Math.abs(diff).toLocaleString()}/月（需谈约）`
            : `Calendly Enterprise floor runs ~$${Math.abs(diff).toLocaleString()}/mo lower above ${annual ? 44 : 33} SSO seats`
          : zh
            ? '两套方案当前档位月费接近'
            : 'Monthly baseline is tied';

    return {
      sliderFormatted: zh ? `${seats} 席位` : `${seats} ${seats === 1 ? 'seat' : 'seats'}`,
      bars: [
        {
          id: 'cal',
          name: 'Cal.com Cloud',
          planBadge: calPlan,
          costLabel: `$${calCost.toLocaleString()}/mo`,
          note: calNote,
          percent: Math.max(6, (calCost / maxVal) * 100),
          dot: 'good',
          tone: 'ink',
        },
        {
          id: 'cly',
          name: 'Calendly SaaS',
          planBadge: clyPlan,
          costLabel: sso && seats > 50 ? `~$${clyCost.toLocaleString()}/mo+` : `$${clyCost.toLocaleString()}/mo`,
          note: clyNote,
          percent: Math.max(6, (clyCost / maxVal) * 100),
          dot: diff > 0 ? 'caution' : 'good',
          tone: 'muted',
        },
        {
          id: 'diy',
          name: zh ? 'cal.diy MIT 自建' : 'cal.diy MIT Self-Host',
          planBadge: diyViable ? (zh ? '仅个人非生产' : 'Personal non-prod') : zh ? '不支持团队/SSO' : 'Omitted for teams',
          costLabel: diyViable ? `$${diyCost}/mo` : zh ? '不可行' : 'Not viable',
          note: diyViable
            ? zh
              ? '个人单用免授权费，仅计入 Linux VPS 成本；正式生产请谨慎评估维护。'
              : 'MIT self-host has $0 license fee for personal testing only.'
            : zh
              ? '官方 README 说明 cal.diy 移除了 Teams 轮询、路由及 SSO 且不建议用于团队生产。'
              : 'README warns cal.diy is personal/non-prod and strips Teams, Routing & SSO.',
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
      copyText: `Cal.com vs Calendly (${seats} seats, ${annual ? 'annual' : 'monthly'}${sso ? ', SAML SSO' : ''}): Cal.com Cloud $${calCost}/mo vs Calendly $${clyCost}/mo — ${deltaText}. https://dceniac.com/oss/vs/cal-vs-calendly/`,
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
      bars: [
        {
          id: 'n8n',
          name: 'n8n',
          planBadge: n8nPlan,
          costLabel: n8nCostLabel,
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
      copyText: `Papermark vs DocSend (${seats} seats${vdr ? ', VDR + NDA' : ''}): Papermark Cloud €${pmEur}/mo (~$${pmUsd}) vs DocSend ~$${dsUsd}/mo. https://dceniac.com/oss/vs/papermark-vs-docsend/`,
    };
  }

  if (slug === 'appsmith-vs-retool') {
    const staff = sliderValue;
    const builders = Math.max(2, Math.round(staff * 0.2));
    const viewers = staff - builders;
    const auditLogs = toggles.auditLogs ?? toggles.biz ?? false;
    const customRoles = toggles.customRoles ?? false;
    const sso = toggles.sso ?? false;
    const selfhost = toggles.selfhost ?? true;

    const asNeedsBiz = auditLogs || customRoles;
    const asNeedsEnt = sso || (staff > 99 && (asNeedsBiz || !selfhost));
    const rtNeedsEnt = sso || customRoles;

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
    if (rtNeedsEnt) {
      rtPlan = 'Enterprise';
      rtCostLabel = zh ? 'Enterprise 另行报价' : 'Enterprise (Custom quote)';
    } else if (auditLogs) {
      rtCost = builders * 50 + viewers * 15;
      rtPlan = zh ? `Business 年付 ($50×${builders} + $15×${viewers})` : `Biz Annual ($50×${builders}b + $15×${viewers}u)`;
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
    const difference = rtCost === null ? null : rtCost - asCost;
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
    const retoolCopy = rtCost === null ? rtCostLabel : zh ? `${rtCostLabel}（${rtPlan}）` : `${rtCostLabel} (${rtPlan})`;

    return {
      sliderFormatted: zh ? `${staff} 人（${builders}搭建/${viewers}使用）` : `${staff} staff (${builders} builders / ${viewers} users)`,
      bars: [
        {
          id: 'as',
          name: 'Appsmith',
          planBadge: asPlan,
          costLabel: asCostLabel,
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
          percent: Math.max(6, (asCost / maxVal) * 100),
          dot: asNeedsEnt ? 'caution' : 'good',
          tone: 'ink',
        },
        {
          id: 'rt',
          name: 'Retool (Annual)',
          planBadge: rtPlan,
          costLabel: rtCostLabel,
          note: rtNeedsEnt
            ? zh
              ? '完整管理员角色权限、Git 版本管理与 SAML SSO/SCIM 使用 Enterprise。Business 已提供应用和数据权限。'
              : 'Enterprise covers full admin role scopes, Git and SAML SSO/SCIM. App and data permissions are available on Business.'
            : auditLogs
              ? zh
                ? 'Retool Business（搭建者 $50 + 使用者 $15，按年计费）包含审计日志与应用和数据权限。'
                : 'Retool Business ($50/builder + $15/end-user, billed annually) includes audit logs and app/data permissions.'
              : zh
                ? '按搭建者（$10/$50）+ 日常使用者（$5/$15）按年计费报价叠加扣费（月付单价更高）。'
                : 'Annual billing rates combine builders ($10/$50) and daily end-users ($5/$15); monthly billing is higher.',
          percent: rtCost === null ? 0 : Math.max(6, (rtCost / maxVal) * 100),
          dot: difference === null || difference > 0 ? 'caution' : 'good',
          tone: 'muted',
        },
      ],
      deltaText,
      copyText: zh
        ? `Appsmith 对比 Retool（${staff} 人）：Appsmith ${asCostLabel}（${asPlan}）对 Retool ${retoolCopy}。https://dceniac.com/zh/oss/vs/appsmith-vs-retool/`
        : `Appsmith vs Retool (${staff} staff): Appsmith ${asCostLabel} (${asPlan}) vs Retool ${retoolCopy}. https://dceniac.com/oss/vs/appsmith-vs-retool/`,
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
        deltaText = zh
          ? `均计 $24 VPS：${builders} 人超 Windmill 10 人 SSO 上限且享 n8n 初创半价时，n8n ${n8nCostLabel} 较 Windmill ${wmCostLabel} 低约 $${Math.abs(diff).toLocaleString()}/月`
          : `With $24 VPS each: past Windmill’s 10-user OAuth cap with n8n Startup 50% off, n8n ${n8nCostLabel} runs ~$${Math.abs(diff).toLocaleString()}/mo less than Windmill ${wmCostLabel}`;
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
    copyText: `Medusa vs Saleor ($${gmv.toLocaleString()}/mo GMV${cloud ? ', Cloud' : ', Self-Host'}${rbac ? ', RBAC needed' : ''}): Medusa ${rbac ? 'Enterprise quote' : `$${medusaCost}/mo`} vs Saleor $${saleorCost}/mo. https://dceniac.com/oss/vs/medusa-vs-saleor/`,
  };
}

// =========================================================================
// Public Selectors (Localized clean slices — Zero CJK leaks on EN)
// =========================================================================
export function ossVsSlugs(): string[] {
  return ALL_VS_RAW.map((x) => x.slug);
}

export function ossVsPairForProject(projectId: string, lang: Language): VsComparisonSummary | undefined {
  const raw = ALL_VS_RAW.find((x) => x.linkedProjectIds.includes(projectId));
  return raw ? toSummary(raw, lang) : undefined;
}

export function ossVsSummaries(lang: Language): VsComparisonSummary[] {
  return ALL_VS_RAW.map((x) => toSummary(x, lang));
}

export function ossVsComparison(slug: string, lang: Language): VsComparisonView | undefined {
  const raw = ALL_VS_RAW.find((x) => x.slug === slug);
  if (!raw) return undefined;
  const t = (b: string | BilingualText) => (typeof b === 'string' ? b : lang === 'zh' ? b.zh : b.en);
  const en = lang === 'en';
  const summary = toSummary(raw, lang);

  return {
    ...summary,
    metaTitle: t(raw.metaTitle),
    metaDescription: t(raw.metaDescription),
    starsBadge: raw.starsBadge,
    stickyWinnerBadge: t(raw.stickyWinnerBadge),
    stickyCtaLabel: t(raw.stickyCtaLabel),
    stickyCtaUrl: raw.stickyCtaUrl,
    stickyCtaSponsored: raw.stickyCtaSponsored,
    left: {
      id: raw.left.id,
      name: raw.left.name,
      monogram: raw.left.monogram,
      projectId: raw.left.projectId,
      highlighted: raw.left.highlighted,
      winnerBadge: t(raw.left.winnerBadge),
      tagline: t(raw.left.tagline),
      pricePills: en ? raw.left.pricePills.en : raw.left.pricePills.zh,
      chooseIf: en ? raw.left.chooseIf.en : raw.left.chooseIf.zh,
      watchOut: en ? raw.left.watchOut.en : raw.left.watchOut.zh,
      ctaLabel: t(raw.left.ctaLabel),
      ctaUrl: raw.left.ctaUrl,
      ctaSponsored: raw.left.ctaSponsored,
      secondaryLabel: t(raw.left.secondaryLabel),
      secondaryUrl: raw.left.secondaryUrl,
      disclosure: t(raw.left.disclosure),
    },
    right: {
      id: raw.right.id,
      name: raw.right.name,
      monogram: raw.right.monogram,
      projectId: raw.right.projectId,
      highlighted: raw.right.highlighted,
      winnerBadge: t(raw.right.winnerBadge),
      tagline: t(raw.right.tagline),
      pricePills: en ? raw.right.pricePills.en : raw.right.pricePills.zh,
      chooseIf: en ? raw.right.chooseIf.en : raw.right.chooseIf.zh,
      watchOut: en ? raw.right.watchOut.en : raw.right.watchOut.zh,
      ctaLabel: t(raw.right.ctaLabel),
      ctaUrl: raw.right.ctaUrl,
      ctaSponsored: raw.right.ctaSponsored,
      secondaryLabel: t(raw.right.secondaryLabel),
      secondaryUrl: raw.right.secondaryUrl,
      disclosure: t(raw.right.disclosure),
    },
    trap: {
      title: t(raw.trap.title),
      body: t(raw.trap.body),
      citation: {
        label: raw.trap.citation.label,
        url: raw.trap.citation.url,
        date: raw.trap.citation.date,
        quote: t(raw.trap.citation.quote),
        sponsored: raw.trap.citation.sponsored,
      },
    },
    calc: {
      title: t(raw.calcMeta.title),
      subtitle: t(raw.calcMeta.subtitle),
      sliderLabel: t(raw.calcMeta.sliderLabel),
      min: raw.calcMeta.min,
      max: raw.calcMeta.max,
      step: raw.calcMeta.step,
      defaultSlider: raw.calcMeta.defaultSlider,
      scaleTicks: en ? raw.calcMeta.scaleTicks.en : raw.calcMeta.scaleTicks.zh,
      presets: raw.calcMeta.presets.map((p) => ({
        id: p.id,
        label: en ? p.labelEn : p.labelZh,
        sliderValue: p.sliderValue,
        toggles: p.toggles,
      })),
      toggles: raw.calcMeta.toggles.map((tg) => ({
        key: tg.key,
        label: en ? tg.labelEn : tg.labelZh,
        hint: en ? tg.hintEn : tg.hintZh,
        defaultValue: tg.defaultValue,
      })),
    },
    matrix: raw.matrix.map((row) => ({
      group: row.group,
      dimension: t(row.dimension),
      citations: row.citations.map((c) => ({
        label: c.label,
        url: c.url,
        date: c.date,
        quote: t(c.quote),
        sponsored: c.sponsored,
      })),
      leftVerdict: row.leftVerdict,
      leftHeadline: t(row.leftHeadline),
      leftDetail: t(row.leftDetail),
      rightVerdict: row.rightVerdict,
      rightHeadline: t(row.rightHeadline),
      rightDetail: t(row.rightDetail),
    })),
    faqs: raw.faqs.map((f) => ({ q: t(f.q), a: t(f.a) })),
  };
}

function toSummary(raw: VsPairRaw, lang: Language): VsComparisonSummary {
  const t = (b: BilingualText) => (lang === 'zh' ? b.zh : b.en);
  const prefix = lang === 'zh' ? '/zh' : '';
  return {
    slug: raw.slug,
    href: `${prefix}/oss/vs/${raw.slug}/`,
    title: t(raw.title),
    subtitle: t(raw.subtitle),
    categoryId: raw.categoryId,
    categoryLabel: t(raw.categoryLabel),
    checkedAt: raw.checkedAt,
    leftName: raw.left.name,
    rightName: raw.right.name,
    winnerTag: t(raw.winnerTag),
    pricingHighlight: t(raw.pricingHighlight),
    linkedProjectIds: raw.linkedProjectIds,
  };
}
