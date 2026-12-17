'use client';

import React, { useMemo, useRef, useState } from 'react';
import Link, { DirectoryLink } from './SiteLink';
import { useTabIndicator } from './motion/useTabIndicator';
import { useRouter } from 'next/navigation';
import { ArrowDown, ArrowRight, ArrowUpRight, ChevronDown, Search } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { SiteFooter } from '@/components/SiteFooter';
import { Button } from '@/components/ui/button';
import { ReviewTrail } from './ReviewLayout';
import styles from './Review.module.css';
import type { VsComparisonSummary } from '@/data/oss-vs';
import { evaluateVsCalculator } from '@/lib/vs-calculator';
import { saveComparisonInputs } from '@/lib/comparison-inputs';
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
  verdictPill: BilingualText;
  nuance: BilingualText;
  deltaBadge: BilingualText;
  primaryLabel: BilingualText;
  primaryPrice: BilingualText;
  baselineLabel: BilingualText;
  baselinePrice: BilingualText;
  trapNote: BilingualText;
}

const VS_HUB_VISUALS: Record<string, VsHubVisual> = {
  'cal-vs-calendly': {
    leftIcon: { type: 'img', src: '/oss/logos/cal-com.png' },
    rightIcon: { type: 'img', src: '/oss/logos/calendly.png' },
    verdictPill: { en: 'Cal.com for standard Teams', zh: '常规团队选 Cal.com' },
    nuance: {
      en: 'Skip MIT cal.diy for team production',
      zh: '勿用开源 cal.diy 跑团队生产环境',
    },
    deltaBadge: { en: '-25% at 20 seats', zh: '20 席年付省 25%' },
    primaryLabel: { en: 'Cal.com Cloud', zh: 'Cal.com 托管云' },
    primaryPrice: { en: '$12/seat on annual Teams', zh: '年付每席每月 $12' },
    baselineLabel: { en: 'Calendly Teams', zh: 'Calendly Teams' },
    baselinePrice: { en: '$16/seat for the first 30', zh: '年付前 30 席每月 $16/席' },
    trapNote: {
      en: 'Calendly annual Teams offers SSO at +$3/seat/mo',
      zh: 'Calendly 年付 Teams 可加购 SSO，每席每月 $3',
    },
  },
  'n8n-vs-activepieces': {
    leftIcon: { type: 'img', src: '/oss/logos/n8n.png' },
    rightIcon: { type: 'img', src: '/oss/logos/activepieces.png' },
    verdictPill: { en: 'MIT & Team: Activepieces', zh: 'MIT 与团队省钱：Activepieces' },
    nuance: {
      en: 'n8n leads deep self-hosted pipelines',
      zh: '重度自建代码流水线仍建议选 n8n',
    },
    deltaBadge: { en: '-72% Team SSO', zh: '团队 SSO 省 72%' },
    primaryLabel: { en: 'Activepieces Team', zh: 'Activepieces 团队版' },
    primaryPrice: { en: '$200/mo · 25 seats', zh: '$200/月 · 含 25 席' },
    baselineLabel: { en: 'n8n Business (SUL)', zh: 'n8n Business (SUL)' },
    baselinePrice: { en: '€667/mo SSO wall', zh: '€667/月 门槛' },
    trapNote: {
      en: 'MIT core + $200/mo 25-seat Team SSO (ee/) vs n8n SUL Business',
      zh: 'MIT 开源核心 + $200/月 25 席团队 SSO 对比 n8n Business',
    },
  },
  'papermark-vs-docsend': {
    leftIcon: { type: 'img', src: '/oss/logos/papermark.png' },
    rightIcon: { type: 'mono', monogram: 'DS', bg: '#2563EB' },
    verdictPill: { en: 'Winner: Papermark Cloud', zh: '性价比胜出：Papermark 云' },
    nuance: {
      en: 'Self-hosting requires S3 + Tinybird',
      zh: '自建仍依赖 S3 与 Tinybird 外部服务',
    },
    deltaBadge: { en: '~50% lower', zh: '约省一半' },
    primaryLabel: { en: 'Papermark Cloud', zh: 'Papermark 托管云' },
    primaryPrice: { en: '€24–99/mo', zh: '€24–99/月' },
    baselineLabel: { en: 'DocSend Std–Adv', zh: 'DocSend 标准–高级版' },
    baselinePrice: { en: '$45–180+/mo', zh: '$45–180+/月' },
    trapNote: {
      en: 'Undercuts DocSend sharply on custom domains & data rooms',
      zh: '自定义域名与数据室档位大幅低于 DocSend',
    },
  },
  'appsmith-vs-retool': {
    leftIcon: { type: 'img', src: '/oss/logos/appsmith.png' },
    rightIcon: { type: 'img', src: '/oss/logos/retool.png' },
    verdictPill: { en: 'Self-host: Appsmith CE', zh: '标准自建：Appsmith CE' },
    nuance: {
      en: '8 GB RAM min · $2.5k/mo SAML cliff',
      zh: '需 8 GB 内存 · SAML SSO 门槛 $2,500/月',
    },
    deltaBadge: { en: '$0 seat tax', zh: '零终端席位税' },
    primaryLabel: { en: 'Appsmith CE (8 GB)', zh: 'Appsmith CE (8 GB)' },
    primaryPrice: { en: '$0/user self-host', zh: '$0/人 开源自建' },
    baselineLabel: { en: 'Retool Team / Biz', zh: 'Retool 按终端人数' },
    baselinePrice: { en: '$5–15/end-user', zh: '$5–15/终端用户' },
    trapNote: {
      en: 'No per-end-user SaaS tax on standard self-hosted CE',
      zh: '标准内网工具自建免按终端使用者人数缴费',
    },
  },
  'medusa-vs-saleor': {
    leftIcon: { type: 'img', src: '/oss/logos/medusa.jpg' },
    rightIcon: { type: 'img', src: '/oss/logos/saleor.png' },
    verdictPill: { en: 'Cloud & Ops: Medusa', zh: '轻量运维与云：Medusa' },
    nuance: {
      en: 'Saleor avoids self-host RBAC/SSO walls',
      zh: 'Saleor 自建无企业级 RBAC/SSO 收费墙',
    },
    deltaBadge: { en: '-81% Cloud', zh: '托管云省 81%' },
    primaryLabel: { en: 'Medusa Cloud', zh: 'Medusa Cloud' },
    primaryPrice: { en: '$29–299/mo', zh: '$29–299/月' },
    baselineLabel: { en: 'Saleor Cloud', zh: 'Saleor Cloud' },
    baselinePrice: { en: '$1,599/mo + 0.8%', zh: '$1,599/月 + 0.8%' },
    trapNote: {
      en: '+0.8% GMV surcharge on Saleor Cloud tier',
      zh: 'Saleor Cloud 另含 +0.8% 交易额抽佣',
    },
  },
  'uptime-kuma-vs-better-stack': {
    leftIcon: { type: 'img', src: '/oss/logos/uptime-kuma.png' },
    rightIcon: { type: 'img', src: '/oss/logos/better-stack.png' },
    verdictPill: { en: 'MIT TCO: Uptime Kuma', zh: 'MIT 零白标税：Uptime Kuma' },
    nuance: {
      en: 'Unlimited MIT monitors on $6–15 VPS',
      zh: '$6–15 小鸡即可无限探针与白标状态页',
    },
    deltaBadge: { en: '-94% WL', zh: '白标省 94%' },
    primaryLabel: { en: 'Uptime Kuma (MIT)', zh: 'Uptime Kuma (MIT)' },
    primaryPrice: { en: '$6–15/mo VPS', zh: '$6–15/月 VPS' },
    baselineLabel: { en: 'Better Stack (WL/SSO)', zh: 'Better Stack (去标/SSO)' },
    baselinePrice: { en: '$29/u + $208/mo', zh: '$29/人 + $208/月' },
    trapNote: {
      en: '$208/mo each to remove branding or gate status-page SSO',
      zh: '去品牌白标或状态页 SSO 各需额外 $208/月',
    },
  },
  'windmill-vs-n8n': {
    leftIcon: { type: 'img', src: '/oss/logos/windmill.png' },
    rightIcon: { type: 'img', src: '/oss/logos/n8n.png' },
    verdictPill: { en: '≤10 Devs: Windmill CE', zh: '≤10 席选 Windmill CE' },
    nuance: {
      en: 'Postgres-only stack, OAuth SSO included',
      zh: '单 Postgres 架构，免费含 ≤10 人 OAuth SSO',
    },
    deltaBadge: { en: 'Free ≤10 SSO', zh: '≤10 席免费 SSO' },
    primaryLabel: { en: 'Windmill CE (≤10 SSO)', zh: 'Windmill CE (≤10 SSO)' },
    primaryPrice: { en: '$0 CE license + hosting', zh: '社区版授权免费，另付服务器费' },
    baselineLabel: { en: 'n8n Business (SSO)', zh: 'n8n Business (SSO)' },
    baselinePrice: { en: '€667/mo + hosting', zh: '€667/月，另付服务器费' },
    trapNote: {
      en: 'n8n locks workflow sharing & SSO behind €667/mo Business',
      zh: 'n8n 将团队共享与 SSO 锁在 €667/月 Business 档',
    },
  },
  'nocodb-vs-baserow': {
    leftIcon: { type: 'img', src: '/oss/logos/nocodb.png' },
    rightIcon: { type: 'img', src: '/oss/logos/baserow.png' },
    verdictPill: { en: 'Split: Kanban vs MIT SSO', zh: '分场景：看板 vs MIT SSO' },
    nuance: {
      en: 'SUL 1.0 free views vs MIT + $18/u EE',
      zh: 'NocoDB 免费 6 视图；Baserow MIT + $18/人 SSO',
    },
    deltaBadge: { en: 'Use-case split', zh: '按场景分流' },
    primaryLabel: { en: 'Baserow (MIT + EE)', zh: 'Baserow (MIT + EE)' },
    primaryPrice: { en: '$0 MIT · $10–18/u', zh: '$0 MIT · $10–18/人' },
    baselineLabel: { en: 'NocoDB (SUL + EE)', zh: 'NocoDB (SUL + EE)' },
    baselinePrice: { en: '$0 CE · $24–45/u', zh: '$0 社区 · $24–45/人' },
    trapNote: {
      en: '9-seat Cloud cap on NocoDB; Baserow bundles RBAC/SSO/Audit at $18/u',
      zh: 'NocoDB 云端限 9 席；Baserow $18/人含 RBAC、SSO 与审计',
    },
  },
  'n8n-vs-zapier': {
    leftIcon: { type: 'img', src: '/oss/logos/n8n.png' },
    rightIcon: { type: 'img', src: '/oss/logos/zapier.png' },
    verdictPill: { en: 'Split: Scale vs Low-vol SSO', zh: '分流：高并发 n8n / 低量 SSO Zapier' },
    nuance: {
      en: 'Per-execution vs per-step task billing',
      zh: '整条流水线计 1 次执行 vs 按每步 Action 扣费',
    },
    deltaBadge: { en: '-92% at 50k', zh: '5万步省 92%' },
    primaryLabel: { en: 'n8n (1-run exec)', zh: 'n8n (按整条执行计费)' },
    primaryPrice: { en: '$24 VPS / €50 Cloud', zh: '$24 VPS / €50 云' },
    baselineLabel: { en: 'Zapier (50k tasks)', zh: 'Zapier (5万步/月)' },
    baselinePrice: { en: '$289–399/mo', zh: '$289–399/月' },
    trapNote: {
      en: 'Zapier Team ($69–169) undercuts n8n Business (€667) for low-vol SAML',
      zh: '低频跑量但刚需 SAML SSO 时 Zapier Team ($69–169) 更省',
    },
  },
  'firecrawl-vs-crawl4ai': {
    leftIcon: { type: 'img', src: '/oss/logos/firecrawl.png' },
    rightIcon: { type: 'img', src: '/oss/logos/crawl4ai.png' },
    verdictPill: { en: 'Split: Crawl4AI TCO / FC Proxies', zh: '分流：算账 Crawl4AI / 强反爬 FC' },
    nuance: {
      en: '7-svc Compose vs 1-container Apache-2.0',
      zh: '7服务 Compose 对比 Apache 单容器',
    },
    deltaBadge: { en: '-84% at 12k ann', zh: '1.2万页省 84%' },
    primaryLabel: { en: 'Crawl4AI (12k ann)', zh: 'Crawl4AI (1.2万页年付)' },
    primaryPrice: { en: '$8.33/mo · $0 OSS', zh: '$8.33/月 · $0 自建' },
    baselineLabel: { en: 'Firecrawl (12k PAYG)', zh: 'Firecrawl (1.2万页加购)' },
    baselinePrice: { en: '$51/mo · 7-svc OSS', zh: '$51/月 · 7服务自建' },
    trapNote: {
      en: '12k browser pages annual ($8.33 vs $51); JSON bills 5 cr/page on FC',
      zh: '1.2万页浏览器年付 $8.33 对 $51；Firecrawl JSON 扣 5 分/页',
    },
  },
  'pipecat-vs-livekit': {
    leftIcon: { type: 'img', src: '/oss/logos/pipecat.png' },
    rightIcon: { type: 'img', src: '/oss/logos/livekit.png' },
    verdictPill: { en: 'Compare voice and US inbound', zh: '对比语音与美国本地来电' },
    nuance: {
      en: '$0 base unlimited conc vs 5/20 conc caps',
      zh: '零月租不限并发 对比 5/20 路并发上限',
    },
    deltaBadge: { en: '-43% at 3k voice', zh: '3千分省 43%' },
    primaryLabel: { en: 'Pipecat Cloud (3k)', zh: 'Pipecat Cloud (3千分)' },
    primaryPrice: { en: '$30/mo · 0 conc cap', zh: '$30/月 · 不限并发' },
    baselineLabel: { en: 'LiveKit Ship (3k+BVC)', zh: 'LiveKit Ship (3千分+BVC)' },
    baselinePrice: { en: '$52.40/mo · 20 conc', zh: '$52.40/月 · 限20并发' },
    trapNote: {
      en: '50k US local inbound minutes with noise suppression save $422/mo on LiveKit Scale',
      zh: '5 万分钟美国本地来电含降噪，LiveKit Scale 月省 $422',
    },
  },
};

interface SpotlightItem {
  slug: string;
  title: string;
  scenario: BilingualText;
  labels: [string, string];
  value: number;
  flags: Record<string, boolean>;
}

const SPOTLIGHTS: SpotlightItem[] = [
  {
    slug: 'n8n-vs-zapier',
    title: 'n8n vs Zapier',
    scenario: { en: '10,000 runs per month with 5 steps each', zh: '每月运行 1 万次，每次 5 步' },
    labels: ['n8n Community', 'Zapier Professional'],
    value: 10,
    flags: { multiStep: true, selfhost: true, teamSso: false, startup: false },
  },
  {
    slug: 'windmill-vs-n8n',
    title: 'Windmill vs n8n',
    scenario: { en: '10 developers sharing workflows, including hosting', zh: '10 名开发者共享工作流，含服务器费用' },
    labels: ['Windmill CE', 'n8n Business'],
    value: 10,
    flags: { sharing: true, saml: false, externalSecrets: false, startup: false },
  },
  {
    slug: 'cal-vs-calendly',
    title: 'Cal.com vs Calendly',
    scenario: { en: '20 seats billed annually, without SSO', zh: '20 人团队，按年付费，不含单点登录' },
    labels: ['Cal.com Teams', 'Calendly Teams'],
    value: 20,
    flags: { annual: true, sso: false },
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
  const tabList = useTabIndicator(activeSpotIdx);
  const [selectedCat, setSelectedCat] = useState<string>('all');
  const [query, setQuery] = useState('');
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const activeSpot = SPOTLIGHTS[activeSpotIdx];
  const { leftIcon, rightIcon } = VS_HUB_VISUALS[activeSpot.slug];
  const { bars } = evaluateVsCalculator(activeSpot.slug, activeSpot.value, activeSpot.flags, lang);
  const [left, right] = bars.map((bar) => bar.monthlyUsd);
  const maxCost = left != null && right != null ? Math.max(left, right) : 0;
  const annualGap = left != null && right != null ? Math.abs(left - right) * 12 : null;
  const usd = (amount: number) => '$' + amount.toLocaleString('en-US', { maximumFractionDigits: 2 });

  const categories = useMemo(() => {
    const map = new Map<string, { id: string; label: string; count: number }>();
    for (const p of pairs) {
      const prev = map.get(p.categoryId);
      if (prev) prev.count += 1;
      else map.set(p.categoryId, { id: p.categoryId, label: p.categoryLabel, count: 1 });
    }
    return Array.from(map.values());
  }, [pairs]);

  const term = query.trim().toLowerCase();
  const visiblePairs = pairs.filter((pair) =>
    (selectedCat === 'all' || pair.categoryId === selectedCat) &&
    (!term || [pair.title, pair.categoryLabel].some((v) => v.toLowerCase().includes(term)))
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

      <main id="main-content" className={styles.page}>
        <div className="bs-shell">
          <ReviewTrail parents={[]} current={t.nav.comparisons} checked={latestChecked} />
          <header className={`${styles.lead} ${styles.hubLead}`}>
            <div className={styles.copy}>
              <h1 className={styles.title}>{o.vsHubTitle}</h1>
              <p className={styles.description}>
                {isZh ? '对比商用许可、自建要求和云端费用，再按团队规模和用量试算。'
                  : 'Check commercial licenses, hosting requirements and cloud pricing. Adjust each estimate for your team and workload.'}
              </p>
              <div className={styles.actions}>
                <Button asChild size="lg"><a href="#comparisons">
                  {isZh ? `查看全部 ${pairs.length} 组对比` : `Browse ${pairs.length} comparisons`} <ArrowDown size={18} aria-hidden />
                </a></Button>
                <a href="#methodology" className="bs-link">{isZh ? '核验方法' : 'How we compare'}</a>
              </div>
            </div>
            <div className={`${styles.summary} ${styles.spotlight}`}>
              <div ref={tabList} role="tablist" aria-label={isZh ? '成本示例' : 'Cost examples'} className={`bs-tabs ${styles.spotTabs}`}>
                {SPOTLIGHTS.map((item, idx) => {
                  const selected = idx === activeSpotIdx;
                  return (
                    <button key={item.slug} type="button" role="tab" ref={el => { tabRefs.current[idx] = el; }}
                      id={`spotlight-tab-${item.slug}`} aria-selected={selected} aria-controls="spotlight-tabpanel"
                      tabIndex={selected ? 0 : -1} onClick={() => setActiveSpotIdx(idx)}
                      onKeyDown={event => {
                        const count = SPOTLIGHTS.length;
                        const next = { ArrowRight: (idx + 1) % count, ArrowLeft: (idx + count - 1) % count, Home: 0, End: count - 1 }[event.key];
                        if (next === undefined) return;
                        event.preventDefault();
                        setActiveSpotIdx(next);
                        tabRefs.current[next]?.focus();
                      }}>
                      {item.title}
                    </button>
                  );
                })}
              </div>
              <div id="spotlight-tabpanel" role="tabpanel" tabIndex={0} aria-labelledby={`spotlight-tab-${activeSpot.slug}`}>
                <h2 key={activeSpot.slug} className={`swap-in ${styles.spotTitle}`}>
                  <PairLogos left={leftIcon} right={rightIcon} eager />
                  {activeSpot.title}
                </h2>
                <p className="mt-2 text-sm text-[var(--sub)]">{activeSpot.scenario[lang]}</p>
                {activeSpot.labels.map((label, idx) => {
                  const { monthlyUsd, costLabel } = bars[idx];
                  const price = monthlyUsd == null ? costLabel : usd(monthlyUsd) + (isZh ? '/月' : '/mo');
                  return (
                    <div key={idx} className={styles.spotRow}>
                      <div><span>{label}</span><strong>{price}</strong></div>
                      {maxCost > 0 && monthlyUsd != null && (
                        <div className={styles.track} aria-hidden>
                          <span data-lower={monthlyUsd < maxCost} style={{ transform: `scaleX(${monthlyUsd / maxCost})` }} />
                        </div>
                      )}
                    </div>
                  );
                })}
                <div className={styles.previewFoot}>
                  {annualGap !== null && (
                    <strong>{isZh ? `每年相差约 ${usd(annualGap)}` : `Yearly gap ≈ ${usd(annualGap)}`}</strong>
                  )}
                  <Link className="bs-link" href={localePath(lang, `/oss/vs/${activeSpot.slug}/`) + '#tco-section'}
                    onNavigate={() => saveComparisonInputs(activeSpot.slug, activeSpot.value, activeSpot.flags)}>
                    {isZh ? '调整参数' : 'Adjust inputs'} <ArrowRight size={16} aria-hidden />
                  </Link>
                </div>
              </div>
            </div>
          </header>
        </div>

        <section className={styles.band} id="comparisons">
          <div className="bs-shell">
            <div className={styles.listTools}>
              <h2 className={styles.heading}>{isZh ? '选型对比' : 'All comparisons'}</h2>
              <search>
                <label>
                  <Search size={19} aria-hidden />
                  <input type="search" value={query} onChange={e => setQuery(e.currentTarget.value)}
                    placeholder={isZh ? '按产品名搜索' : 'Search products'} aria-label={isZh ? '按产品名搜索' : 'Search products'} />
                </label>
                <label>
                  <select value={selectedCat} aria-label={isZh ? '按分类筛选选型对比' : 'Filter comparisons by category'}
                    onChange={e => setSelectedCat(e.currentTarget.value)}>
                    <option value="all">{isZh ? '全部分类' : 'All categories'} ({pairs.length})</option>
                    {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.label} ({cat.count})</option>)}
                  </select>
                  <ChevronDown size={16} aria-hidden />
                </label>
              </search>
            </div>
            <span role="status" className="sr-only">{isZh ? `${visiblePairs.length} 组对比` : `${visiblePairs.length} results`}</span>
            {visiblePairs.length === 0 && (
              <div className="flex flex-wrap items-center gap-4 py-10">
                {isZh ? '没有符合条件的对比。' : 'No comparisons match your search.'}
                <button className="bs-link" type="button" onClick={() => { setSelectedCat('all'); setQuery(''); }}>
                  {isZh ? '清空筛选' : 'Clear filters'}
                </button>
              </div>
            )}
            <div hidden={!visiblePairs.length} className={`vs-directory-frame ${styles.hubTable}`}>
              <table className="vs-directory-table w-full table-fixed border-collapse text-left">
                <colgroup><col className="w-[29%]" /><col className="w-[28%]" /><col className="w-[37%]" /><col className="w-[6%]" /></colgroup>
                <thead>
                  <tr>
                    <th scope="col">{isZh ? '产品' : 'Comparison'}</th>
                    <th scope="col">{isZh ? '选型要点' : 'What to consider'}</th>
                    <th scope="col">{isZh ? '成本示例' : 'Example costs'}</th>
                    <th scope="col" className="sr-only">{o.compareTag}</th>
                  </tr>
                </thead>
                <tbody>
                  {visiblePairs.map(p => {
                    const v = VS_HUB_VISUALS[p.slug];
                    return (
                      <tr key={p.slug} className="vs-directory-row" onClick={e => {
                        if (!(e.target as Element).closest('a,button')) router.push(p.href);
                      }}>
                        <th scope="row">
                          <DirectoryLink href={p.href} className={styles.hubName}>
                            <PairLogos left={v.leftIcon} right={v.rightIcon} />
                            <span>{p.title}<small>{p.categoryLabel} · {p.checkedAt}</small></span>
                          </DirectoryLink>
                        </th>
                        <td className="vs-verdict-cell">
                          <strong>{v.verdictPill[lang]}</strong>
                          <p>{v.nuance[lang]}</p>
                        </td>
                        <td className="vs-cost-cell">
                          <div className={styles.hubPrice}><span>{v.primaryLabel[lang]}</span><strong>{v.primaryPrice[lang]}</strong></div>
                          <div className={styles.hubPrice}><span>{v.baselineLabel[lang]}</span><strong>{v.baselinePrice[lang]}</strong></div>
                          <p>{v.trapNote[lang]} · {v.deltaBadge[lang]}</p>
                        </td>
                        <td className="vs-action-cell">
                          <DirectoryLink href={p.href} aria-label={o.compareTag + ' ' + p.title}>
                            <ArrowRight size={20} aria-hidden />
                          </DirectoryLink>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
        <section id="methodology" className={`bs-shell ${styles.methodology}`}>
          <h2 className={styles.heading}>{o.vsMethodTitle}</h2>
          {methodItems.map(m => <div key={m.id}><h3>{m.q}</h3><p>{m.a}</p></div>)}
        </section>
        <section className={`bs-shell ${styles.request}`}>
          <h2>{isZh ? '想对比其他软件？' : 'Want another comparison?'}</h2>
          <Button asChild size="lg">
            <a href={`https://x.com/${X_HANDLE}`} target="_blank" rel="noopener noreferrer">{o.ctaButton}<ArrowUpRight size={17} aria-hidden /></a>
          </Button>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
};
