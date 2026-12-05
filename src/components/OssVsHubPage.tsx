'use client';

import React, { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { SiteFooter } from '@/components/SiteFooter';
import { Badge } from '@/components/ui/badge';
import type { VsComparisonSummary } from '@/data/oss-vs';
import { localePath, useI18n, X_HANDLE, type Language } from '@/lib/i18n';
import { pageGraph, SITE_URL, webPageNode } from '@/lib/schema';
import { cn } from '@/lib/utils';

interface OssVsHubPageProps {
  pairs: VsComparisonSummary[];
}

interface BilingualText {
  en: string;
  zh: string;
}

interface BrandIconSpec {
  type: 'img' | 'mono';
  src?: string;
  monogram?: string;
  bg?: string;
}

interface VsHubVisual {
  leftIcon: BrandIconSpec;
  rightIcon: BrandIconSpec;
  verdictTone: 'good' | 'warn';
  verdictPill: BilingualText;
  nuance: BilingualText;
  deltaBadge: BilingualText;
  primaryLabel: BilingualText;
  primaryPrice: BilingualText;
  primaryPct: number;
  baselineLabel: BilingualText;
  baselinePrice: BilingualText;
  baselinePct: number;
  trapNote: BilingualText;
}

const VS_HUB_VISUALS: Record<string, VsHubVisual> = {
  'cal-vs-calendly': {
    leftIcon: { type: 'img', src: '/oss/logos/cal-com.png' },
    rightIcon: { type: 'mono', monogram: 'C', bg: '#006BFF' },
    verdictTone: 'good',
    verdictPill: { en: 'Winner: Cal.com (<45 SSO)', zh: '44 席内 SSO 胜出：Cal.com' },
    nuance: {
      en: 'Skip MIT cal.diy for team production',
      zh: '勿用开源 cal.diy 跑团队生产环境',
    },
    deltaBadge: { en: '-25% Teams', zh: 'Teams 省 25%' },
    primaryLabel: { en: 'Cal.com Cloud', zh: 'Cal.com 托管云' },
    primaryPrice: { en: '$12/seat · $0 solo', zh: '$12/席 · 个人 $0' },
    primaryPct: 75,
    baselineLabel: { en: 'Calendly Teams / Ent', zh: 'Calendly Teams / 企业版' },
    baselinePrice: { en: '$16/seat · $15k SSO', zh: '$16/席 · SSO 保底 $15k' },
    baselinePct: 100,
    trapNote: {
      en: '$15k/yr Calendly Enterprise SSO floor',
      zh: 'Calendly 企业版 SAML SSO 约 $15k/年保底',
    },
  },
  'n8n-vs-activepieces': {
    leftIcon: { type: 'img', src: '/oss/logos/n8n.png' },
    rightIcon: { type: 'img', src: '/oss/logos/activepieces.png' },
    verdictTone: 'good',
    verdictPill: { en: 'MIT & Team: Activepieces', zh: 'MIT 与团队省钱：Activepieces' },
    nuance: {
      en: 'n8n leads deep self-hosted pipelines',
      zh: '重度自建代码流水线仍建议选 n8n',
    },
    deltaBadge: { en: '-72% Team SSO', zh: '团队 SSO 省 72%' },
    primaryLabel: { en: 'Activepieces Team', zh: 'Activepieces 团队版' },
    primaryPrice: { en: '$200/mo · 25 seats', zh: '$200/月 · 含 25 席' },
    primaryPct: 28,
    baselineLabel: { en: 'n8n Business (SUL)', zh: 'n8n Business (SUL)' },
    baselinePrice: { en: '€667/mo SSO wall', zh: '€667/月 门槛' },
    baselinePct: 100,
    trapNote: {
      en: 'MIT core + $200/mo 25-seat Team SSO (ee/) vs n8n SUL Business',
      zh: 'MIT 开源核心 + $200/月 25 席团队 SSO 对比 n8n Business',
    },
  },
  'papermark-vs-docsend': {
    leftIcon: { type: 'img', src: '/oss/logos/papermark.png' },
    rightIcon: { type: 'mono', monogram: 'DS', bg: '#2563EB' },
    verdictTone: 'good',
    verdictPill: { en: 'Winner: Papermark Cloud', zh: '性价比胜出：Papermark 云' },
    nuance: {
      en: 'Self-hosting requires S3 + Tinybird',
      zh: '自建仍依赖 S3 与 Tinybird 外部服务',
    },
    deltaBadge: { en: '~50% lower', zh: '约省一半' },
    primaryLabel: { en: 'Papermark Cloud', zh: 'Papermark 托管云' },
    primaryPrice: { en: '€24–99/mo', zh: '€24–99/月' },
    primaryPct: 48,
    baselineLabel: { en: 'DocSend Std–Adv', zh: 'DocSend 标准–高级版' },
    baselinePrice: { en: '$45–180+/mo', zh: '$45–180+/月' },
    baselinePct: 100,
    trapNote: {
      en: 'Undercuts DocSend sharply on custom domains & data rooms',
      zh: '自定义域名与数据室档位大幅低于 DocSend',
    },
  },
  'appsmith-vs-retool': {
    leftIcon: { type: 'img', src: '/oss/logos/appsmith.png' },
    rightIcon: { type: 'mono', monogram: 'RT', bg: '#18181B' },
    verdictTone: 'good',
    verdictPill: { en: 'Self-host: Appsmith CE', zh: '标准自建：Appsmith CE' },
    nuance: {
      en: '8 GB RAM min · $2.5k/mo SAML cliff',
      zh: '需 8 GB 内存 · SAML SSO 门槛 $2,500/月',
    },
    deltaBadge: { en: '$0 seat tax', zh: '零终端席位税' },
    primaryLabel: { en: 'Appsmith CE (8 GB)', zh: 'Appsmith CE (8 GB)' },
    primaryPrice: { en: '$0/user self-host', zh: '$0/人 开源自建' },
    primaryPct: 10,
    baselineLabel: { en: 'Retool Team / Biz', zh: 'Retool 按终端人数' },
    baselinePrice: { en: '$5–15/end-user', zh: '$5–15/终端用户' },
    baselinePct: 100,
    trapNote: {
      en: 'No per-end-user SaaS tax on standard self-hosted CE',
      zh: '标准内网工具自建免按终端使用者人数缴费',
    },
  },
  'medusa-vs-saleor': {
    leftIcon: { type: 'img', src: '/oss/logos/medusa.jpg' },
    rightIcon: { type: 'img', src: '/oss/logos/saleor.png' },
    verdictTone: 'good',
    verdictPill: { en: 'Cloud & Ops: Medusa', zh: '轻量运维与云：Medusa' },
    nuance: {
      en: 'Saleor avoids self-host RBAC/SSO walls',
      zh: 'Saleor 自建无企业级 RBAC/SSO 收费墙',
    },
    deltaBadge: { en: '-81% Cloud', zh: '托管云省 81%' },
    primaryLabel: { en: 'Medusa Cloud', zh: 'Medusa Cloud' },
    primaryPrice: { en: '$29–299/mo', zh: '$29–299/月' },
    primaryPct: 19,
    baselineLabel: { en: 'Saleor Cloud', zh: 'Saleor Cloud' },
    baselinePrice: { en: '$1,599/mo + 0.8%', zh: '$1,599/月 + 0.8%' },
    baselinePct: 100,
    trapNote: {
      en: '+0.8% GMV surcharge on Saleor Cloud tier',
      zh: 'Saleor Cloud 另含 +0.8% 交易额抽佣',
    },
  },
  'uptime-kuma-vs-better-stack': {
    leftIcon: { type: 'img', src: '/oss/logos/uptime-kuma.png' },
    rightIcon: { type: 'mono', monogram: 'BS', bg: '#4F46E5' },
    verdictTone: 'good',
    verdictPill: { en: 'MIT TCO: Uptime Kuma', zh: 'MIT 零白标税：Uptime Kuma' },
    nuance: {
      en: 'Unlimited MIT monitors on $6–15 VPS',
      zh: '$6–15 小鸡即可无限探针与白标状态页',
    },
    deltaBadge: { en: '-94% WL', zh: '白标省 94%' },
    primaryLabel: { en: 'Uptime Kuma (MIT)', zh: 'Uptime Kuma (MIT)' },
    primaryPrice: { en: '$6–15/mo VPS', zh: '$6–15/月 VPS' },
    primaryPct: 7,
    baselineLabel: { en: 'Better Stack (WL/SSO)', zh: 'Better Stack (去标/SSO)' },
    baselinePrice: { en: '$29/u + $208/mo', zh: '$29/人 + $208/月' },
    baselinePct: 100,
    trapNote: {
      en: '$208/mo each to remove branding or gate status-page SSO',
      zh: '去品牌白标或状态页 SSO 各需额外 $208/月',
    },
  },
  'windmill-vs-n8n': {
    leftIcon: { type: 'img', src: '/oss/logos/windmill.png' },
    rightIcon: { type: 'img', src: '/oss/logos/n8n.png' },
    verdictTone: 'good',
    verdictPill: { en: '≤10 Devs: Windmill CE', zh: '≤10 席选 Windmill CE' },
    nuance: {
      en: 'Postgres-only stack, OAuth SSO included',
      zh: '单 Postgres 架构，免费含 ≤10 人 OAuth SSO',
    },
    deltaBadge: { en: 'Free ≤10 SSO', zh: '≤10 席免费 SSO' },
    primaryLabel: { en: 'Windmill CE (≤10 SSO)', zh: 'Windmill CE (≤10 SSO)' },
    primaryPrice: { en: '$0 CE / $120+ EE', zh: '$0 社区 / $120+ 企业' },
    primaryPct: 18,
    baselineLabel: { en: 'n8n Business (SSO)', zh: 'n8n Business (SSO)' },
    baselinePrice: { en: '€667/mo Biz', zh: '€667/月 商业版' },
    baselinePct: 100,
    trapNote: {
      en: 'n8n locks workflow sharing & SSO behind €667/mo Business',
      zh: 'n8n 将团队共享与 SSO 锁在 €667/月 Business 档',
    },
  },
  'nocodb-vs-baserow': {
    leftIcon: { type: 'img', src: '/oss/logos/nocodb.png' },
    rightIcon: { type: 'img', src: '/oss/logos/baserow.png' },
    verdictTone: 'warn',
    verdictPill: { en: 'Split: Kanban vs MIT SSO', zh: '分场景：看板 vs MIT SSO' },
    nuance: {
      en: 'SUL 1.0 free views vs MIT + $18/u EE',
      zh: 'NocoDB 免费 6 视图；Baserow MIT + $18/人 SSO',
    },
    deltaBadge: { en: 'Use-case split', zh: '按场景分流' },
    primaryLabel: { en: 'Baserow (MIT + EE)', zh: 'Baserow (MIT + EE)' },
    primaryPrice: { en: '$0 MIT · $10–18/u', zh: '$0 MIT · $10–18/人' },
    primaryPct: 44,
    baselineLabel: { en: 'NocoDB (SUL + EE)', zh: 'NocoDB (SUL + EE)' },
    baselinePrice: { en: '$0 CE · $24–45/u', zh: '$0 社区 · $24–45/人' },
    baselinePct: 82,
    trapNote: {
      en: '9-seat Cloud cap on NocoDB; Baserow bundles RBAC/SSO/Audit at $18/u',
      zh: 'NocoDB 云端限 9 席；Baserow $18/人含 RBAC、SSO 与审计',
    },
  },
  'n8n-vs-zapier': {
    leftIcon: { type: 'img', src: '/oss/logos/n8n.png' },
    rightIcon: { type: 'mono', monogram: 'Z', bg: '#FF4F00' },
    verdictTone: 'warn',
    verdictPill: { en: 'Split: Scale vs Low-vol SSO', zh: '分流：高并发 n8n / 低量 SSO Zapier' },
    nuance: {
      en: 'Per-execution vs per-step task billing',
      zh: '整条流水线计 1 次执行 vs 按每步 Action 扣费',
    },
    deltaBadge: { en: '-92% at 50k', zh: '5万步省 92%' },
    primaryLabel: { en: 'n8n (1-run exec)', zh: 'n8n (按整条执行计费)' },
    primaryPrice: { en: '$24 VPS / €50 Cloud', zh: '$24 VPS / €50 云' },
    primaryPct: 8,
    baselineLabel: { en: 'Zapier (50k tasks)', zh: 'Zapier (5万步/月)' },
    baselinePrice: { en: '$289–399/mo', zh: '$289–399/月' },
    baselinePct: 100,
    trapNote: {
      en: 'Zapier Team ($69–169) undercuts n8n Business (€667) for low-vol SAML',
      zh: '低频跑量但刚需 SAML SSO 时 Zapier Team ($69–169) 更省',
    },
  },
  'firecrawl-vs-crawl4ai': {
    leftIcon: { type: 'img', src: '/oss/logos/firecrawl.png' },
    rightIcon: { type: 'img', src: '/oss/logos/crawl4ai.png' },
    verdictTone: 'warn',
    verdictPill: { en: 'Split: Crawl4AI TCO / FC Proxies', zh: '分流：算账 Crawl4AI / 强反爬 FC' },
    nuance: {
      en: '7-svc Compose vs 1-container Apache-2.0',
      zh: '7服务 Compose 对比 Apache 单容器',
    },
    deltaBadge: { en: '-84% at 12k ann', zh: '1.2万页省 84%' },
    primaryLabel: { en: 'Crawl4AI (12k ann)', zh: 'Crawl4AI (1.2万页年付)' },
    primaryPrice: { en: '$8.33/mo · $0 OSS', zh: '$8.33/月 · $0 自建' },
    primaryPct: 16,
    baselineLabel: { en: 'Firecrawl (12k PAYG)', zh: 'Firecrawl (1.2万页加购)' },
    baselinePrice: { en: '$51/mo · 7-svc OSS', zh: '$51/月 · 7服务自建' },
    baselinePct: 100,
    trapNote: {
      en: '12k browser pages annual ($8.33 vs $51); JSON bills 5 cr/page on FC',
      zh: '1.2万页浏览器年付 $8.33 对 $51；Firecrawl JSON 扣 5 分/页',
    },
  },
  'pipecat-vs-livekit': {
    leftIcon: { type: 'img', src: '/oss/logos/pipecat.png' },
    rightIcon: { type: 'img', src: '/oss/logos/livekit.png' },
    verdictTone: 'warn',
    verdictPill: { en: 'Split: Spiky Pipecat / PSTN LK', zh: '分流：高并发 Pipecat / 电话 LK' },
    nuance: {
      en: '$0 base unlimited conc vs 5/20 conc caps',
      zh: '零月租不限并发 对比 5/20 路并发上限',
    },
    deltaBadge: { en: '-43% at 3k voice', zh: '3千分省 43%' },
    primaryLabel: { en: 'Pipecat Cloud (3k)', zh: 'Pipecat Cloud (3千分)' },
    primaryPrice: { en: '$30/mo · 0 conc cap', zh: '$30/月 · 不限并发' },
    primaryPct: 57,
    baselineLabel: { en: 'LiveKit Ship (3k+BVC)', zh: 'LiveKit Ship (3千分+BVC)' },
    baselinePrice: { en: '$52.40/mo · 20 conc', zh: '$52.40/月 · 限20并发' },
    baselinePct: 100,
    trapNote: {
      en: '3k voice benchmark ($30 vs $52.40); LiveKit PSTN saves $412/mo at 50k',
      zh: '3千分语音 $30 对 $52.40；5万分电话 LiveKit 省 $412/月',
    },
  },
};

interface SpotlightItem {
  slug: string;
  tabLabel: string;
  title: string;
  leftIcon: BrandIconSpec;
  rightIcon: BrandIconSpec;
  scenario: BilingualText;
  ossLabel: BilingualText;
  ossPrice: BilingualText;
  ossWidth: string;
  saasLabel: BilingualText;
  saasPrice: BilingualText;
  saasWidth: string;
  savings: BilingualText;
}

const SPOTLIGHTS: SpotlightItem[] = [
  {
    slug: 'n8n-vs-zapier',
    tabLabel: 'n8n vs Zapier',
    title: 'n8n vs Zapier',
    leftIcon: { type: 'img', src: '/oss/logos/n8n.png' },
    rightIcon: { type: 'mono', monogram: 'Z', bg: '#FF4F00' },
    scenario: { en: '50,000 multi-step tasks / mo', zh: '月跑 50,000 多步工作流任务' },
    ossLabel: { en: 'n8n Community (4 GB VPS)', zh: 'n8n 社区版 (4 GB VPS)' },
    ossPrice: { en: '$24/mo', zh: '$24/月' },
    ossWidth: '8%',
    saasLabel: { en: 'Zapier Pro (50k tasks annual)', zh: 'Zapier Pro (5万步年付)' },
    saasPrice: { en: '$289/mo', zh: '$289/月' },
    saasWidth: '100%',
    savings: { en: 'Save $3,180/yr · -92%', zh: '年省 $3,180 · 降本 92%' },
  },
  {
    slug: 'windmill-vs-n8n',
    tabLabel: 'Windmill vs n8n',
    title: 'Windmill vs n8n',
    leftIcon: { type: 'img', src: '/oss/logos/windmill.png' },
    rightIcon: { type: 'img', src: '/oss/logos/n8n.png' },
    scenario: { en: '10-dev team · OAuth SSO + shared flows', zh: '10 人研发团队 · OAuth SSO 与共享空间' },
    ossLabel: { en: 'Windmill CE (Postgres + ≤10 SSO)', zh: 'Windmill CE (单 Postgres + ≤10 SSO)' },
    ossPrice: { en: '$0/mo CE', zh: '$0/月 社区版' },
    ossWidth: '6%',
    saasLabel: { en: 'n8n Business (required for SSO)', zh: 'n8n Business (SSO 最低门槛)' },
    saasPrice: { en: '€667/mo', zh: '€667/月' },
    saasWidth: '100%',
    savings: { en: 'Save €8,004/yr · Free ≤10 SSO', zh: '年省 €8,004 · ≤10 人免费 SSO' },
  },
  {
    slug: 'cal-vs-calendly',
    tabLabel: 'Cal.com vs Calendly',
    title: 'Cal.com vs Calendly',
    leftIcon: { type: 'img', src: '/oss/logos/cal-com.png' },
    rightIcon: { type: 'mono', monogram: 'C', bg: '#006BFF' },
    scenario: { en: '20-seat team · SAML SSO enabled', zh: '20 人团队 · 开启 SAML SSO' },
    ossLabel: { en: 'Cal.com Cloud Org ($28/seat)', zh: 'Cal.com Cloud Org ($28/席)' },
    ossPrice: { en: '$560/mo', zh: '$560/月' },
    ossWidth: '45%',
    saasLabel: { en: 'Calendly Enterprise SSO floor', zh: 'Calendly 企业版 SSO 保底价' },
    saasPrice: { en: '$1,250/mo', zh: '$1,250/月' },
    saasWidth: '100%',
    savings: { en: 'Save $8,280/yr · -55%', zh: '年省 $8,280 · 省 55%' },
  },
];

const PairLogos: React.FC<{
  left: BrandIconSpec;
  right: BrandIconSpec;
  ringColor?: string;
  eager?: boolean;
}> = ({ left, right, ringColor = '#ffffff', eager = false }) => {
  const renderOne = (spec: BrandIconSpec, overlapped: boolean) => {
    const overlapClass = overlapped ? '-ml-1.5' : '';
    const ringStyle = overlapped ? { boxShadow: `0 0 0 2px ${ringColor}` } : undefined;
    if (spec.type === 'img' && spec.src) {
      return (
        <img
          src={spec.src}
          alt=""
          width={28}
          height={28}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          style={ringStyle}
          className={cn(
            'block h-7 w-7 shrink-0 rounded-[7px] border border-[var(--line)] bg-white object-cover',
            overlapClass
          )}
        />
      );
    }
    return (
      <span
        aria-hidden="true"
        style={{ backgroundColor: spec.bg ?? '#18181B', ...ringStyle }}
        className={cn(
          'grid h-7 w-7 shrink-0 place-items-center rounded-[7px] font-mono text-[10.5px] font-bold tracking-[-0.02em] text-white',
          overlapClass
        )}
      >
        {spec.monogram ?? '?'}
      </span>
    );
  };

  return (
    <span className="inline-flex shrink-0 items-center">
      {renderOne(left, false)}
      {renderOne(right, true)}
    </span>
  );
};

export const OssVsHubPage: React.FC<OssVsHubPageProps> = ({ pairs }) => {
  const { lang, t } = useI18n();
  const router = useRouter();
  const o = t.oss;
  const pagePath = localePath(lang, '/oss/vs/');
  const latestChecked = pairs.map((p) => p.checkedAt).sort().pop() ?? '2026-12-02';

  const [activeSpotIdx, setActiveSpotIdx] = useState(0);
  const [selectedCat, setSelectedCat] = useState<string>('all');
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const activeSpot = SPOTLIGHTS[activeSpotIdx] ?? SPOTLIGHTS[0];

  const categories = useMemo(() => {
    const map = new Map<string, { id: string; label: string; count: number }>();
    for (const p of pairs) {
      const prev = map.get(p.categoryId);
      if (prev) prev.count += 1;
      else map.set(p.categoryId, { id: p.categoryId, label: p.categoryLabel, count: 1 });
    }
    return Array.from(map.values());
  }, [pairs]);

  const visiblePairs = useMemo(
    () => (selectedCat === 'all' ? pairs : pairs.filter((p) => p.categoryId === selectedCat)),
    [pairs, selectedCat]
  );

  const jsonLd = pageGraph([
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: o.crumb, item: `${SITE_URL}${localePath(lang, '/')}` },
        { '@type': 'ListItem', position: 2, name: t.nav.comparisons, item: `${SITE_URL}${pagePath}` },
      ],
    },
    webPageNode({
      path: pagePath,
      name: o.vsHubTitle,
      description: o.vsHubSub,
      lang: lang as Language,
      dateModified: latestChecked,
    }),
  ]);

  const methodItems =
    lang === 'zh'
      ? [
          {
            id: 'm1',
            q: '为什么对比要单独列出自建硬件与隐形企业门槛？',
            a: '很多榜单只对比“开源免费”和 SaaS 月费，却隐瞒了自建需要 8 GB 内存服务器（Appsmith）、四个外部云组件（Papermark）或把 Teams 与 SSO 移出免费仓（Cal.com cal.diy）等真实门槛。',
          },
          {
            id: 'm2',
            q: '计算器里的数字从哪里来？',
            a: '全部源自 2026 年 11 月至 12 月核对的官方定价页、GitHub LICENSE 原文与官方安装文档；每条关键判断均附可鼠标悬停核对的出处链接。',
          },
        ]
      : [
          {
            id: 'm1',
            q: 'Why do these audits highlight commercial license traps and RAM limits?',
            a: 'Ordinary comparison posts call self-hosting “$0 free” while glossing over 8 GB RAM minimums (Appsmith), four external cloud dependencies (Papermark), or MIT repos that omit production team features (cal.diy). We verify those walls first.',
          },
          {
            id: 'm2',
            q: 'Where do the calculator tiers and numbers come from?',
            a: 'Every tier threshold, seat rate, and hardware baseline comes directly from official pricing pages, GitHub LICENSE texts, and installation docs verified across Nov–Dec 2026.',
          },
        ];

  const isZh = lang === 'zh';

  return (
    <div className="flex flex-1 flex-col text-[15px] leading-[1.6]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <Navbar active="comparisons" />

      <main id="main-content" className="flex-1">
        {/* Split Studio Hero + Interactive Obsidian TCO Spotlight Console */}
        <section className="studio-hero-bg studio-dot-fade relative overflow-hidden border-b border-[var(--line)] py-10 sm:py-14">
          <div className="relative mx-auto grid w-full max-w-[1160px] grid-cols-1 items-center gap-8 px-5 sm:px-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-11">
            <div>
              <nav
                aria-label={lang === 'zh' ? '面包屑导航' : 'Breadcrumb'}
                className="mb-3.5 text-[12.5px] text-[var(--muted)]"
              >
                <Link href={localePath(lang, '/')} className="hover:text-[var(--ink)]">
                  {o.crumb}
                </Link>
                {' / '}
                <span aria-current="page">{t.nav.comparisons}</span>
              </nav>

              <div className="inline-flex items-center gap-2 rounded-md border border-[#FDE68A] bg-[#FFFBEB] px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.05em] text-[#92400E]">
                <span aria-hidden="true" className="dot-status h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
                <span className="tabular-nums">{o.vsHubBadge(pairs.length)}</span>
              </div>

              <h1 className="mt-4 text-[clamp(32px,4.2vw,48px)] font-semibold leading-[1.08] tracking-[-0.035em] text-[var(--ink)]">
                {o.vsHubTitle}
              </h1>

              <p className="mt-4 max-w-[50ch] text-[15.5px] leading-[1.6] text-[var(--sub)]">{o.vsHubSub}</p>

              <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 border-t border-[var(--line)] pt-4 font-mono text-[11.5px] tabular-nums text-[var(--sub)]">
                <span>
                  <strong className="font-semibold text-[var(--ink)]">{String(pairs.length).padStart(2, '0')}</strong>{' '}
                  {isZh ? '组交互算账器' : 'interactive calculators'}
                </span>
                <span>
                  <strong className="font-semibold text-[var(--ink)]">100%</strong>{' '}
                  {isZh ? '一手 LICENSE 原文引源' : 'primary LICENSE quotes'}
                </span>
                <span>
                  <strong className="font-semibold text-[var(--ink)]">$0</strong>{' '}
                  {isZh ? '赞助商干预裁决' : 'sponsored rankings'}
                </span>
              </div>
            </div>

            {/* Dark Obsidian Interactive TCO Spotlight Console */}
            <div
              aria-label={isZh ? '代表性 TCO 成本快照' : 'Interactive TCO snapshot'}
              className="relative overflow-hidden rounded-[14px] border border-[#27272A] bg-[#121215] text-[#F4F4F5] shadow-[0_20px_44px_-18px_rgba(18,18,21,0.35),0_2px_6px_rgba(18,18,21,0.14)]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-6 top-0 h-[2px] bg-gradient-to-r from-[#F59E0B] via-[#F59E0B]/25 to-transparent"
              />

              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#27272A] bg-[#16161A] px-4 py-3">
                <div className="flex flex-wrap gap-1.5" role="tablist" aria-label={isZh ? '切换算账快照' : 'Switch TCO snapshot'}>
                  {SPOTLIGHTS.map((item, idx) => {
                    const selected = idx === activeSpotIdx;
                    return (
                      <button
                        key={item.slug}
                        ref={(el) => {
                          tabRefs.current[idx] = el;
                        }}
                        id={`spotlight-tab-${item.slug}`}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        aria-controls="spotlight-tabpanel"
                        tabIndex={selected ? 0 : -1}
                        onClick={() => setActiveSpotIdx(idx)}
                        onKeyDown={(e) => {
                          let nextIdx: number | null = null;
                          if (e.key === 'ArrowRight') nextIdx = (idx + 1) % SPOTLIGHTS.length;
                          else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + SPOTLIGHTS.length) % SPOTLIGHTS.length;
                          else if (e.key === 'Home') nextIdx = 0;
                          else if (e.key === 'End') nextIdx = SPOTLIGHTS.length - 1;
                          if (nextIdx !== null) {
                            e.preventDefault();
                            setActiveSpotIdx(nextIdx);
                            tabRefs.current[nextIdx]?.focus();
                          }
                        }}
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[11.5px] transition-colors',
                          selected
                            ? 'border-[#F59E0B]/45 bg-[#222228] text-white'
                            : 'border-transparent text-[#A1A1AA] hover:bg-white/[0.06] hover:text-white'
                        )}
                      >
                        {selected && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />}
                        <span>{item.tabLabel}</span>
                      </button>
                    );
                  })}
                </div>
                <span className="font-mono text-[10.5px] tracking-[0.06em] text-[#A1A1AA]">
                  {isZh ? '算账快照' : 'TCO SNAPSHOT'}
                </span>
              </div>

              <div
                id="spotlight-tabpanel"
                role="tabpanel"
                aria-labelledby={`spotlight-tab-${activeSpot.slug}`}
                tabIndex={0}
                className="p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex items-center gap-3">
                    <PairLogos left={activeSpot.leftIcon} right={activeSpot.rightIcon} ringColor="#121215" eager />
                    <h2 className="text-[17px] font-semibold tracking-[-0.02em] text-white">{activeSpot.title}</h2>
                  </div>
                  <span className="rounded-md border border-[#2E2E36] bg-[#1F1F25] px-2.5 py-1 font-mono text-[11px] tabular-nums text-[#D4D4D8]">
                    {activeSpot.scenario[lang]}
                  </span>
                </div>

                <div className="mt-5 grid gap-3.5">
                  <div>
                    <div className="mb-1.5 flex items-baseline justify-between gap-3">
                      <span className="text-[13px] font-medium text-[#E4E4E7]">{activeSpot.ossLabel[lang]}</span>
                      <span className="font-mono text-[14px] font-semibold tabular-nums text-white">
                        {activeSpot.ossPrice[lang]}
                      </span>
                    </div>
                    <div className="bar-track h-2.5 overflow-hidden rounded-full bg-[#1E1E24]">
                      <div
                        className="bar-fill h-full rounded-full bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] transition-[width] duration-300"
                        style={{ width: activeSpot.ossWidth }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-baseline justify-between gap-3">
                      <span className="text-[13px] text-[#A1A1AA]">{activeSpot.saasLabel[lang]}</span>
                      <span className="font-mono text-[14px] font-semibold tabular-nums text-[#A1A1AA]">
                        {activeSpot.saasPrice[lang]}
                      </span>
                    </div>
                    <div className="bar-track h-2.5 overflow-hidden rounded-full bg-[#1E1E24]">
                      <div
                        className="bar-fill h-full rounded-full bg-[#52525B] transition-[width] duration-300"
                        style={{ width: activeSpot.saasWidth }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#27272A] pt-4">
                  <span className="font-mono text-[13px] font-semibold tabular-nums text-[#34D399]">
                    {activeSpot.savings[lang]}
                  </span>
                  <Link
                    href={localePath(lang, `/oss/vs/${activeSpot.slug}/`)}
                    className="inline-flex items-center gap-1.5 text-[13px] font-medium text-white transition-colors hover:text-[#FBBF24]"
                  >
                    <span>{isZh ? '打开完整试算器' : 'Open full calculator'}</span>
                    <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Category Filter Pills + Framed Folk Architectural Directory Table */}
        <section className="mx-auto w-full max-w-[1160px] px-5 py-8 sm:px-10 sm:py-10">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label={isZh ? '按分类筛选选型对比' : 'Filter comparisons by category'}>
              <button
                type="button"
                aria-pressed={selectedCat === 'all'}
                onClick={() => setSelectedCat('all')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[12.5px] font-medium transition-colors',
                  selectedCat === 'all'
                    ? 'border-[#121215] bg-[#121215] text-white'
                    : 'border-[var(--line)] bg-white text-[var(--sub)] hover:border-[var(--ink)] hover:text-[var(--ink)]'
                )}
              >
                <span>{o.all}</span>
                <span className="font-mono text-[11px] tabular-nums opacity-75">{pairs.length}</span>
              </button>

              {categories.map((cat) => {
                const active = selectedCat === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedCat(cat.id)}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[12.5px] font-medium transition-colors',
                      active
                        ? 'border-[#121215] bg-[#121215] text-white'
                        : 'border-[var(--line)] bg-white text-[var(--sub)] hover:border-[var(--ink)] hover:text-[var(--ink)]'
                    )}
                  >
                    <span>{cat.label}</span>
                    <span className="font-mono text-[11px] tabular-nums opacity-75">{cat.count}</span>
                  </button>
                );
              })}
            </div>

            <span className="font-mono text-[11.5px] text-[var(--muted)]">
              {isZh ? '比例条对比典型场景月度成本' : 'Proportional bars compare benchmark monthly costs'}
            </span>
          </div>

          <div className="vs-directory-frame overflow-clip rounded-xl border border-[var(--line)] bg-white shadow-[0_2px_10px_rgba(18,18,21,0.035)]">
            <table className="vs-directory-table w-full table-fixed border-collapse text-left">
              <colgroup>
                <col className="w-[29%]" />
                <col className="w-[27%]" />
                <col className="w-[38%]" />
                <col className="w-[6%]" />
              </colgroup>
              <thead>
                <tr className="border-b border-[var(--line)] bg-[#FAFAFB]">
                  <th
                    scope="col"
                    className="px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.07em] text-[var(--muted)]"
                  >
                    {isZh ? '对比双方' : 'Comparison'}
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.07em] text-[var(--muted)]"
                  >
                    {isZh ? '核心裁决与门槛' : 'Verdict & Trap'}
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.07em] text-[var(--muted)]"
                  >
                    {isZh ? '双边价格拐点对比' : 'Cost Inflection'}
                  </th>
                  <th scope="col" className="px-4 py-3">
                    <span className="sr-only">{o.compareTag}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {visiblePairs.map((p) => {
                  const v = VS_HUB_VISUALS[p.slug];
                  const isSplit = v?.verdictTone === 'warn';
                  const pillVariant = isSplit ? 'warn' : 'good';
                  const primaryName = v ? v.primaryLabel[lang] : p.leftName;
                  const primaryPrice = v ? v.primaryPrice[lang] : p.pricingHighlight;
                  const primaryPct = v ? v.primaryPct : 35;
                  const baselineName = v ? v.baselineLabel[lang] : p.rightName;
                  const baselinePrice = v ? v.baselinePrice[lang] : '';
                  const baselinePct = v ? v.baselinePct : 100;

                  return (
                    <tr
                      key={p.slug}
                      onClick={(e) => {
                        if ((e.target as HTMLElement).closest('a,button')) return;
                        router.push(p.href);
                      }}
                      className="vs-directory-row group cursor-pointer border-b border-[var(--line)] transition-colors last:border-b-0 hover:bg-[#FAFAFB]"
                    >
                      <th scope="row" className="min-w-0 overflow-hidden px-4 py-4 align-middle font-normal">
                        <Link
                          href={p.href}
                          className="flex min-w-0 items-center gap-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
                        >
                          {v ? (
                            <PairLogos left={v.leftIcon} right={v.rightIcon} eager />
                          ) : (
                            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-[7px] border border-[var(--line)] bg-[var(--wash)] font-mono text-[11px] font-semibold text-[var(--sub)]">
                              VS
                            </span>
                          )}
                          <span className="min-w-0">
                            <span className="block text-[15.5px] font-semibold leading-[1.3] tracking-[-0.02em] text-[var(--ink)] group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">
                              {p.title}
                            </span>
                            <span className="mt-1 block break-words font-mono text-[11px] leading-[1.4] tabular-nums text-[var(--muted)]">
                              {p.categoryLabel} · {o.checkedPrefix} {p.checkedAt}
                            </span>
                          </span>
                        </Link>
                      </th>

                      <td className="vs-verdict-cell px-4 py-4 align-middle">
                        <Badge variant={pillVariant} className="rounded-md px-2.5 py-0.5 text-[11.5px]">
                          <span
                            aria-hidden="true"
                            className={cn(
                              'dot-status h-1.5 w-1.5 rounded-full',
                              isSplit ? 'bg-[var(--warn)]' : 'bg-[var(--good)]'
                            )}
                          />
                          <span>{v ? v.verdictPill[lang] : p.winnerTag}</span>
                        </Badge>
                        <p className="mt-1.5 text-[12.5px] leading-[1.45] text-[var(--sub)]">
                          {v ? v.nuance[lang] : p.subtitle}
                        </p>
                      </td>

                      <td className="vs-cost-cell px-4 py-4 align-middle">
                        {/* Hybrid Option D explicit 2-side labeled cost well */}
                        <div className="rounded-lg border border-[var(--line)] bg-[#F8F9FB] px-3 py-2.5">
                          <div className="grid gap-2">
                            <div>
                              <div className="mb-1 flex items-baseline justify-between gap-2">
                                <span className="text-[12px] font-semibold text-[var(--ink)]">{primaryName}</span>
                                <span className="font-mono text-[12.5px] font-semibold tabular-nums text-[var(--ink)]">
                                  {primaryPrice}
                                </span>
                              </div>
                              <div className="bar-track h-[5px] overflow-hidden rounded-full bg-[#E6E9EF]">
                                <div
                                  className={cn(
                                    'bar-fill h-full rounded-full',
                                    isSplit ? 'bg-[#D97706]' : 'bg-[#059669]'
                                  )}
                                  style={{ width: `${primaryPct}%` }}
                                />
                              </div>
                            </div>

                            <div>
                              <div className="mb-1 flex items-baseline justify-between gap-2">
                                <span className="text-[12px] text-[var(--muted)]">{baselineName}</span>
                                <span className="font-mono text-[12px] font-medium tabular-nums text-[var(--muted)]">
                                  {baselinePrice}
                                </span>
                              </div>
                              <div className="bar-track h-[5px] overflow-hidden rounded-full bg-[#E6E9EF]">
                                <div
                                  className="bar-fill h-full rounded-full bg-[#94A3B8]"
                                  style={{ width: `${baselinePct}%` }}
                                />
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="mt-1.5 flex items-baseline justify-between gap-2 px-0.5">
                          <span className="font-mono text-[11px] leading-[1.4] text-[var(--muted)]">
                            {v ? v.trapNote[lang] : p.pricingHighlight}
                          </span>
                          {v && (
                            <span
                              className={cn(
                                'shrink-0 font-mono text-[11px] font-semibold tabular-nums',
                                isSplit ? 'text-[var(--warn-text)]' : 'text-[#065F46]'
                              )}
                            >
                              {v.deltaBadge[lang]}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="vs-action-cell px-4 py-4 text-right align-middle">
                        <Link
                          href={p.href}
                          aria-label={`${o.compareTag}: ${p.title}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--line)] bg-white text-[var(--sub)] transition-all group-hover:translate-x-0.5 group-hover:border-[#121215] group-hover:bg-[#121215] group-hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
                        >
                          <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Methodology Band */}
        <section id="methodology" className="border-t border-[var(--line)] bg-[#FAFAFB] py-12">
          <div className="mx-auto grid w-full max-w-[1160px] grid-cols-1 gap-7 px-5 sm:px-10 lg:grid-cols-[270px_1fr_1fr] lg:gap-9">
            <div>
              <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.07em] text-[var(--warn-text)]">
                [ {t.nav.methodology} ]
              </div>
              <h2 className="mt-2.5 text-[19px] font-semibold leading-[1.3] tracking-[-0.02em] text-[var(--ink)]">
                {o.vsMethodTitle}
              </h2>
            </div>

            {methodItems.map((m) => (
              <div key={m.id} className="rounded-xl border border-[var(--line)] bg-white p-5 sm:p-6">
                <h3 className="text-[14.5px] font-semibold leading-[1.4] text-[var(--ink)]">{m.q}</h3>
                <p className="mt-2 text-[13.5px] leading-[1.6] text-[var(--sub)]">{m.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Dark Obsidian Bookend CTA */}
        <section className="mx-auto w-full max-w-[1160px] px-5 pt-10 sm:px-10">
          <div className="flex flex-wrap items-center justify-between gap-5 rounded-[14px] border border-[#27272A] bg-[#121215] px-7 py-7 text-white">
            <div className="min-w-0 flex-[1_1_320px]">
              <h2 className="text-[20px] font-semibold tracking-[-0.02em]">
                {isZh ? '需要核对下一组开源或商业云选型？' : 'Need another open-source or cloud TCO audit?'}
              </h2>
              <p className="mt-1 text-[14px] text-[#A1A1AA]">{o.ctaBody}</p>
            </div>
            <a
              href={`https://x.com/${X_HANDLE}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-[#F59E0B] px-4 py-2.5 text-[13.5px] font-semibold text-[#111113] transition-colors hover:bg-[#FBBF24]"
            >
              <span>{o.ctaButton}</span>
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </a>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
};
