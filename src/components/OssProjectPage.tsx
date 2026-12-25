'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import Link from './SiteLink';
import { Activity, ArrowDown, ArrowRight, ArrowUpRight, BookOpen, Calculator, ChevronRight,
  Columns2, ExternalLink, GitBranch, Globe, ListChecks, Scale, Server, Users, Wallet } from 'lucide-react';
import { SiteFooter } from '@/components/SiteFooter';
import { ALL_FACTS, ROW_FACTS, Dot, OssCta, OssLogo, OssProjectView, RowFactKey } from '@/components/OssParts';
import { LicenseWatchSubscribe } from '@/components/LicenseWatchSubscribe';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ReviewNav, ReviewTrail } from './ReviewLayout';
import styles from './Review.module.css';
import { FadeUp, ReadingProgressBar } from '@/components/motion/MotionPrimitives';
import type { GuideSummary } from '@/types/guide';
import { useI18n, localePath, type Language } from '@/lib/i18n';
import { pageGraph, SITE_URL, webPageNode } from '@/lib/schema';
import { cn } from '@/lib/utils';

const ChatwootCalculator = dynamic(() =>
  import('@/components/ChatwootCalculator').then((m) => m.ChatwootCalculator)
);
const JupyterHubCalculator = dynamic(() =>
  import('@/components/JupyterHubCalculator').then((m) => m.JupyterHubCalculator)
);
const LiveKitCalculator = dynamic(() =>
  import('@/components/LiveKitCalculator').then((m) => m.LiveKitCalculator)
);
const SupabaseBudget = dynamic(() =>
  import('@/components/SupabaseBudget').then((m) => m.SupabaseBudget)
);
const CalPricing = dynamic(() =>
  import('@/components/CalPricing').then((m) => m.CalPricing)
);
const DirectusPricing = dynamic(() =>
  import('@/components/DirectusPricing').then((m) => m.DirectusPricing)
);
const WindmillPricing = dynamic(() =>
  import('@/components/WindmillPricing').then((m) => m.WindmillPricing)
);

export interface OssFitView {
  considerIf: string;
  lookElsewhereIf: string;
  confirmed: boolean;
}

export interface OssShotView {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  sourceUrl: string;
  sourceLabel: string;
  confirmed: boolean;
}

export interface OssComparisonView {
  otherId: string;
  otherName: string;
  otherHref: string;
  heading: string;
  pickThis: string;
  pickOther: string;
  confirmed: boolean;
}

interface OssProjectPageProps {
  modifiedAt?: string;
  metaTitle?: string;
  metaDescription?: string;
  project: OssProjectView;
  priceAnswer?: string;
  fit?: OssFitView;
  shot?: OssShotView;
  comparisons?: OssComparisonView[];
  alternatives: OssProjectView[];
  relatedGuides?: GuideSummary[];
}

const H2 = styles.heading;
const factIcons = { commercial: Scale, alive: Activity, deploy: Server, cost: Wallet };
const SOURCE_LINK =
  'text-[var(--sub)] underline decoration-[#CFCFCA] underline-offset-[3px] transition-colors hover:text-[var(--ink)] hover:decoration-[var(--ink)]';
const ALT_FACTS: RowFactKey[] = ['commercial', 'deploy'];

export const OssProjectPage: React.FC<OssProjectPageProps> = ({
  project: p,
  modifiedAt,
  metaTitle,
  metaDescription,
  priceAnswer,
  fit,
  shot,
  comparisons,
  alternatives,
  relatedGuides = [],
}) => {
  const { lang, t } = useI18n();
  const o = t.oss;
  const g = t.guides;
  const costFirst =
    p.id === 'livekit' ||
    p.id === 'supabase' ||
    p.id === 'cal-com' ||
    p.id === 'directus' ||
    p.id === 'windmill' ||
    (lang === 'en' && p.id === 'chatwoot');
  const hasInlineCalc = costFirst || (lang === 'en' && p.id === 'jupyterhub');
  // 主 CTA 优先指向本项目专属的实测报告（如 /oss/n8n/ → n8n RAM 基准），否则退回首个关联报告
  const projectGuide =
    relatedGuides.find((rg) => rg.slug.includes(p.id)) ??
    relatedGuides.find((rg) => rg.relatedProjectIds.length === 1 && rg.relatedProjectIds[0] === p.id);
  const primaryGuide = projectGuide ?? relatedGuides[0];
  const orderedGuides = primaryGuide
    ? [primaryGuide, ...relatedGuides.filter((rg) => rg.slug !== primaryGuide.slug)]
    : relatedGuides;
  const primaryGuideLabel = projectGuide
    ? lang === 'zh'
      ? `${p.name} 实测报告`
      : `Read ${p.name} hands-on benchmark`
    : lang === 'zh'
      ? '阅读关联审计报告'
      : 'Read related audit';
  const zh = lang === 'zh';
  const pairs = p.comparePairs?.length ? p.comparePairs : p.compareHref && p.compareLabel
    ? [{ href: p.compareHref, label: p.compareLabel, tag: o.compareTag }]
    : [];
  const hasComparison = Boolean(pairs.length || comparisons?.length || alternatives.length);
  const n8nBudget = p.id === 'n8n' && projectGuide?.slug === 'self-hosting-n8n-vps-ram-benchmark'
    ? projectGuide.href + '#monthly-budget' : undefined;
  const rows = ALL_FACTS.flatMap((key) => {
    const row = { key: key as string, question: o.questions[key], fact: p.facts[key] };
    return key === 'caveats' && p.needs ? [{ key: 'needs', question: o.needs, fact: p.needs }, row] : [row];
  });
  const draftTag = <span className="ml-3 align-middle text-sm font-normal tracking-normal text-[var(--sub)]">{o.draft}</span>;

  const licenseUrl = p.facts.commercial.sources[0]?.url;
  const image = shot ? `${SITE_URL}${shot.src}` : p.logo ? `${SITE_URL}${p.logo}` : undefined;
  const pageUrl = `${SITE_URL}${p.href}`;
  const jsonLd = pageGraph([
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: o.crumb, item: `${SITE_URL}${localePath(lang, '/')}` },
          { '@type': 'ListItem', position: 2, name: p.useLabel, item: `${SITE_URL}${p.useHref}` },
          { '@type': 'ListItem', position: 3, name: p.name, item: pageUrl },
        ],
      },
      webPageNode({
        path: p.href,
        name: metaTitle ?? p.heading ?? p.name,
        description: metaDescription ?? p.what,
        lang: lang as Language,
        dateModified: modifiedAt ?? p.checkedAt,
      }),
      {
        // 第三方开源软件本体：不声明 BuilderStack 为 publisher，url 指向上游项目
        '@type': 'SoftwareApplication',
        '@id': `${pageUrl}#software`,
        name: p.name,
        description: p.what,
        url: p.homepage ?? p.repoUrl,
        mainEntityOfPage: { '@id': `${pageUrl}#webpage` },
        applicationCategory: 'BusinessApplication',
        applicationSubCategory: p.useLabel,
        operatingSystem: 'Linux, Docker, Cross-platform',
        ...(image ? { image } : {}),
        ...(licenseUrl ? { license: licenseUrl } : {}),
        sameAs: Array.from(new Set([p.repoUrl, ...(p.homepage ? [p.homepage] : [])])),
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
          description: priceAnswer ?? p.facts.cost.detail ?? p.facts.cost.label,
        },
      },
  ]);

  return (
    <div className="flex flex-1 flex-col text-[15px] leading-[1.6]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <ReadingProgressBar />

      <main id="main-content" className={styles.page}>
        <div className="bs-shell">
          <ReviewTrail parents={[{ label: p.useLabel, href: p.useHref }]} current={p.name} checked={p.checkedAt} />
          <header className={styles.lead}>
            <div className={styles.copy}>
              <div className={styles.identity}>
                <OssLogo project={p} size={64} lazy={false} />
                <h1 className={styles.title}>
                  {p.heading ?? p.name}
                </h1>
              </div>
              {(p.handsOn || !p.confirmed) && (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {p.handsOn && <Badge variant="good">{o.handsOn}</Badge>}
                  {!p.confirmed && draftTag}
                </div>
              )}
              <p className={styles.description}>{p.what}</p>
              <div className={styles.actions}>
                {hasInlineCalc && (
                  <Button asChild size="lg">
                    <a href="#calculator">
                      <Calculator size={18} aria-hidden />
                      {costFirst ? (zh ? `估算 ${p.name} 月费` : `Estimate ${p.name} costs`) : o.jumpToCalc}
                      <ArrowDown size={17} aria-hidden />
                    </a>
                  </Button>
                )}
                {n8nBudget && (
                  <Button asChild size="lg">
                    <Link href={n8nBudget}>
                      <Calculator size={18} aria-hidden />{zh ? '估算 n8n 月费' : 'Estimate n8n costs'}<ArrowRight size={17} aria-hidden />
                    </Link>
                  </Button>
                )}
                {pairs.length > 0 && (
                  <Button asChild size="lg" variant={hasInlineCalc || n8nBudget ? 'outline' : 'default'}>
                    <Link href={pairs.length > 1 ? '#comparisons' : pairs[0].href}>
                      {pairs.length > 1 ? (zh ? `查看 ${pairs.length} 组对比` : `View ${pairs.length} comparisons`) : pairs[0].label}
                      {pairs.length > 1 ? <ArrowDown size={17} aria-hidden /> : <ArrowRight size={17} aria-hidden />}
                    </Link>
                  </Button>
                )}
                {!hasInlineCalc && !pairs.length && !n8nBudget && (
                  primaryGuide ? (
                    <Button asChild size="lg">
                      <Link href={primaryGuide.href}><BookOpen size={18} aria-hidden />{primaryGuideLabel}<ArrowRight size={17} aria-hidden /></Link>
                    </Button>
                  ) : (
                    <Button asChild size="lg">
                      <a href="#facts">{zh ? '查看许可和部署要求' : 'Check license and setup'}<ArrowDown size={17} aria-hidden /></a>
                    </Button>
                  )
                )}
              </div>
              <div className={styles.resources}>
                <a href={p.repoUrl} rel="noopener noreferrer" target="_blank">
                  <GitBranch size={16} aria-hidden />{zh ? '源代码' : 'Repository'} <ArrowUpRight size={15} aria-hidden />
                </a>
                {p.homepage && (
                  <a href={p.homepage} rel="noopener noreferrer" target="_blank">
                    <Globe size={16} aria-hidden />{o.site} <ArrowUpRight size={15} aria-hidden />
                  </a>
                )}
                {primaryGuide && (hasInlineCalc || pairs.length > 0 || n8nBudget) && (
                  <Link href={primaryGuide.href}>
                    <BookOpen size={16} aria-hidden />{zh ? (projectGuide ? '实测报告' : '关联报告') : projectGuide ? 'Benchmark' : 'Related report'}
                  </Link>
                )}
              </div>
            </div>
            <aside className={styles.summary} aria-labelledby="summary-heading">
              <h2 id="summary-heading">{zh ? '项目概览' : 'At a glance'}</h2>
              <ul className={styles.checklist}>
                {ROW_FACTS.map((key) => {
                  const fact = p.facts[key];
                  const Icon = factIcons[key];
                  return (
                    <li key={key}>
                      <a href={`#fact-${key}`}>
                        <span><Icon size={19} strokeWidth={1.7} aria-hidden />{o.cols[key]}</span>
                        <strong><Dot verdict={fact.verdict} />{fact.short ?? o.short[key][fact.verdict]}</strong>
                        <ChevronRight size={16} aria-hidden />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </aside>
          </header>
        </div>

        <ReviewNav links={[
          ...(hasInlineCalc ? [{ id: 'calculator', label: zh ? '成本计算器' : 'Cost calculator', compact: 'Calculator', icon: Calculator }]
            : priceAnswer ? [{ id: 'pricing', label: o.priceAnswer, compact: 'Pricing', icon: Wallet }] : []),
          ...(fit ? [{ id: 'fit', label: zh ? '适用场景' : 'Team fit', icon: Users }] : []),
          { id: 'facts', label: zh ? '许可与部署' : 'License & setup', compact: 'License', icon: ListChecks },
          ...(hasComparison ? [{ id: 'comparisons', label: t.nav.comparisons, compact: 'Compare', icon: Columns2 }] : []),
          ...(orderedGuides.length ? [{ id: 'guides', label: t.nav.guides, icon: BookOpen }] : []),
        ]} />

        {(hasInlineCalc || priceAnswer) && (
          <div className={styles.band}>
            <div className={`bs-shell ${styles.calculator}`}>
              {p.id === 'livekit' && <LiveKitCalculator />}
              {p.id === 'supabase' && <SupabaseBudget zh={zh} />}
              {p.id === 'cal-com' && <CalPricing zh={zh} />}
              {p.id === 'directus' && <DirectusPricing zh={zh} />}
              {p.id === 'windmill' && <WindmillPricing zh={zh} />}
              {!zh && p.id === 'chatwoot' && <ChatwootCalculator />}
              {!zh && p.id === 'jupyterhub' && <JupyterHubCalculator />}
              {priceAnswer && (
                <section id="pricing" className={styles.pricing}>
                  <h2 className={H2}>{hasInlineCalc ? (zh ? '价格说明' : 'Pricing notes') : o.priceAnswer}</h2>
                  <p>{priceAnswer}</p>
                </section>
              )}
            </div>
          </div>
        )}

        <div className={`bs-shell ${styles.article}`}>
          {fit && (
            <FadeUp as="section" id="fit">
              <h2 className={H2}>
                {o.fitTitle}
                {!fit.confirmed && draftTag}
              </h2>
              <dl className="mt-3 border-y border-[var(--line)]">
                {[
                  { label: o.considerIf, text: fit.considerIf },
                  { label: o.lookElsewhereIf, text: fit.lookElsewhereIf },
                ].map(({ label, text }, i) => (
                  <div key={label} className={cn('grid grid-cols-1 gap-x-8 gap-y-1 py-3.5 sm:grid-cols-[minmax(0,0.38fr)_minmax(0,1fr)]', i > 0 && 'border-t border-[var(--line)]')}>
                    <dt className="text-[15px] font-medium sm:pt-0.5">{label}</dt>
                    <dd className="min-w-0 text-base leading-relaxed text-[var(--sub)]">{text}</dd>
                  </div>
                ))}
              </dl>
            </FadeUp>
          )}

          {p.scenarios.length > 0 && (
            <FadeUp as="section">
              <h2 className={H2}>{o.inIndustries}</h2>
              <dl className="mt-3 border-y border-[var(--line)]">
                {p.scenarios.map((s, i) => (
                  <div key={s.id} className={cn('grid grid-cols-1 gap-x-8 gap-y-1 py-3.5 sm:grid-cols-[minmax(0,0.38fr)_minmax(0,1fr)]', i > 0 && 'border-t border-[var(--line)]')}>
                    <dt className="text-[15px] font-medium sm:pt-0.5">
                      <Link href={localePath(lang, `/for/${s.id}/`)} className="hover:text-[var(--ink)]">
                        {s.label}
                      </Link>
                    </dt>
                    <dd className="min-w-0 text-base leading-relaxed text-[var(--sub)]">{s.text}</dd>
                  </div>
                ))}
              </dl>
            </FadeUp>
          )}

          {shot && (
            <FadeUp>
              <figure className="mt-8">
                <img
                  src={shot.src}
                  alt={shot.alt}
                  width={shot.width}
                  height={shot.height}
                  loading="lazy"
                  decoding="async"
                  className="block h-auto w-full rounded-[14px] border border-[var(--line)]"
                />
                <figcaption className="mt-2.5 flex flex-wrap justify-between gap-x-4 gap-y-1 text-[13px] text-[var(--sub)]">
                  <span>
                    {shot.caption}
                    {!shot.confirmed && draftTag}
                  </span>
                  <a href={shot.sourceUrl} target="_blank" rel="noopener noreferrer" className={SOURCE_LINK}>
                    {shot.sourceLabel}
                  </a>
                </figcaption>
              </figure>
            </FadeUp>
          )}

          <section id="facts" className={styles.facts}>
            <h2 className={H2}>{zh ? '许可、部署和成本' : 'Licensing, setup and costs'}</h2>
            <div className="mt-5">
              <dl>
                {rows.map(({ key, question, fact }, i) => (
                  <div
                    key={key} id={`fact-${key}`}
                    className={cn(
                      'grid grid-cols-1 gap-x-10 gap-y-2 py-6 md:grid-cols-[minmax(0,0.38fr)_minmax(0,1fr)]',
                      i > 0 && 'border-t border-[var(--line)]'
                    )}
                  >
                    <dt className="text-base font-medium">{question}</dt>
                    <dd className="min-w-0">
                      <span className="flex items-center gap-2 text-[17px] font-semibold">
                        <Dot verdict={fact.verdict} />
                        {fact.label}
                      </span>
                      {fact.detail && <p className="mt-1.5 leading-[1.75] text-[var(--sub)]">{fact.detail}</p>}
                      {fact.sources.length > 0 && (
                        <p className="mt-2.5 flex flex-wrap gap-1.5 text-[12px]">
                          {fact.sources.map((s) => (
                            <a
                              key={s.url}
                              href={s.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={styles.source}
                            >
                              <span>{s.label}</span>
                              <ExternalLink aria-hidden="true" className="h-2.5 w-2.5 opacity-70" />
                            </a>
                          ))}
                        </p>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          <p className="mt-4 text-[13px] text-[var(--sub)]">
            {p.handsOn && `${o.basisHandsOn}${lang === 'zh' ? '' : ' '}`}
            {o.checked}
            {lang === 'zh' ? '：' : ': '}
            <time dateTime={p.checkedAt}>{p.checkedAt}</time>
            {lang === 'zh' ? '。' : '.'}
            {' · '}
            <Link href={localePath(lang, '/about/')} className={SOURCE_LINK}>
              {o.howWeVerifyLink}
            </Link>
          </p>

          {hasComparison && (
            <section id="comparisons" className={styles.related}>
              <h2 className={H2}>{zh ? `对比 ${p.name} 和其他方案` : `Compare ${p.name} with alternatives`}</h2>
              {pairs.map((pair) => (
                <Link key={pair.href} href={pair.href} className={styles.pairLink}>
                  <span>{pair.label}</span>
                  <span>{zh ? '查看完整对比' : 'Full comparison'} <ArrowRight size={18} aria-hidden /></span>
                </Link>
              ))}

              {comparisons &&
                comparisons.map((c) => (
                  <section key={c.otherId} className="mt-8">
                    <h3 className="text-[22px] font-semibold tracking-tight">
                      {c.heading}
                      {!c.confirmed && draftTag}
                    </h3>
                    <dl className="mt-3 border-y border-[var(--line)]">
                      <div className="grid grid-cols-1 gap-x-8 gap-y-1 py-3.5 sm:grid-cols-[minmax(0,0.38fr)_minmax(0,1fr)]">
                        <dt className="text-[15px] font-medium sm:pt-0.5">{o.pickProject(p.name)}</dt>
                        <dd className="min-w-0 text-base leading-relaxed text-[var(--sub)]">{c.pickThis}</dd>
                      </div>
                      <div className="grid grid-cols-1 gap-x-8 gap-y-1 border-t border-[var(--line)] py-3.5 sm:grid-cols-[minmax(0,0.38fr)_minmax(0,1fr)]">
                        <dt className="text-[13px] sm:pt-0.5">
                          <Link href={c.otherHref} className={SOURCE_LINK}>
                            {o.pickProject(c.otherName)}
                          </Link>
                        </dt>
                        <dd className="min-w-0 text-base leading-relaxed text-[var(--sub)]">{c.pickOther}</dd>
                      </div>
                    </dl>
                  </section>
                ))}

              {alternatives.length > 0 && (
                <section className="mt-8">
                  <h3 className="text-[22px] font-semibold tracking-tight">{o.altTitle}</h3>
                  <div className="mt-3 border-y border-[var(--line)]">
                    {alternatives.map((a, i) => (
                      <Link
                        key={a.id}
                        href={a.href}
                        className={cn(
                          'group grid grid-cols-[minmax(0,1fr)_18px] items-center gap-x-6 gap-y-3 py-3.5 sm:grid-cols-[minmax(0,1fr)_auto_18px]',
                          i > 0 && 'border-t border-[var(--line)]'
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-3">
                          <OssLogo project={a} />
                          <span className="min-w-0">
                            <span className="block text-[15.5px] font-semibold leading-[1.3]">
                              <span className="underline-offset-[3px] group-hover:underline">{a.name}</span>
                              {!a.confirmed && <span className="ml-2 text-xs font-normal text-[var(--sub)]">{o.draft}</span>}
                            </span>
                            <span className="block text-[13px] text-[var(--sub)]">{a.what}</span>
                          </span>
                        </span>
                        <span className="col-span-full row-start-2 flex gap-5 sm:col-span-1 sm:row-start-auto">
                          {ALT_FACTS.map((key) => (
                            <span key={key} className="min-w-24">
                              <span className="block text-xs text-[var(--sub)]">{o.cols[key]}</span>
                              <span className="inline-flex items-center gap-[7px] whitespace-nowrap text-sm font-medium">
                                <Dot verdict={a.facts[key].verdict} />
                                {a.facts[key].short ?? o.short[key][a.facts[key].verdict]}
                              </span>
                            </span>
                          ))}
                        </span>
                        <ChevronRight aria-hidden="true" className="h-[18px] w-[18px] text-[var(--sub)]" />
                      </Link>
                    ))}
                  </div>
                </section>
              )}
            </section>
          )}

          {orderedGuides.length > 0 && (
            <section id="guides">
              <h2 className={H2}>{t.nav.guides}</h2>
              <div className="mt-5 space-y-3">
                {orderedGuides.map((guide) => (
                  <Link
                    key={guide.slug}
                    href={guide.href}
                    className="group flex flex-wrap items-center justify-between gap-4 rounded-[10px] border border-[var(--line)] bg-[var(--wash)] px-5 py-4 transition-colors hover:border-[var(--ink)]/35"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--muted)]">
                        <span>{g.relatedGuideKicker}</span>
                        <span>·</span>
                        <span>{guide.docId}</span>
                      </div>
                      <div className="mt-1 text-[15.5px] font-semibold text-[var(--ink)] group-hover:underline group-hover:underline-offset-4">
                        {guide.title}
                      </div>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1.5 text-[13.5px] font-medium text-[var(--ink)]">
                      <span>{g.readReport}</span>
                      <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <LicenseWatchSubscribe className="mt-12" />
          <OssCta />
        </div>
      </main>

      <SiteFooter />
    </div>
  );
};
