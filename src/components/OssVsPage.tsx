'use client';

import React, { useEffect, useState } from 'react';
import Link from './SiteLink';
import {
  AlertTriangle, ArrowDown, ArrowRight, ArrowUpRight, Calculator, Check, ChevronDown, CircleHelp,
  Columns2, Copy, ListChecks, ShieldAlert,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { SiteFooter } from '@/components/SiteFooter';
import { Dot, OssCta } from '@/components/OssParts';
import { LicenseWatchSubscribe } from '@/components/LicenseWatchSubscribe';
import { ReviewNav, ReviewTrail } from './ReviewLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import styles from './Review.module.css';
import { Separator } from '@/components/ui/separator';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableRowHead } from '@/components/ui/table';
import { ReadingProgressBar, SourceCitationPill } from '@/components/motion/MotionPrimitives';
import { evaluateVsCalculator, retoolBuilders, type RetoolOptions } from '@/lib/vs-calculator';
import { takeComparisonInputs } from '@/lib/comparison-inputs';
import { RetoolControls, RetoolEligibility } from '@/components/RetoolControls';
import { ComparisonPrices, CrawlOutput } from '@/components/ComparisonPrices';
import type {
  AuditGroup,
  VsComparisonSummary,
  VsComparisonView,
  VsSideView,
} from '@/data/oss-vs';
import { localePath, useI18n, type Language } from '@/lib/i18n';
import { pageGraph, SITE_URL, webPageNode } from '@/lib/schema';
function ProductMark({ side }: { side: VsSideView }) {
  return side.logo
    ? <img className={styles.mark} src={side.logo} alt="" width={42} height={42} />
    : <span aria-hidden className={styles.mark}>{side.monogram}</span>;
}

interface OssVsPageProps {
  data: VsComparisonView;
  peers: VsComparisonSummary[];
}

export const OssVsPage: React.FC<OssVsPageProps> = ({ data, peers }) => {
  const { lang, t } = useI18n();
  const o = t.oss;

  const initialToggles: Record<string, boolean> = {};
  data.calc.toggles.forEach((tg) => {
    initialToggles[tg.key] = tg.defaultValue;
  });

  const [sliderValue, setSliderValue] = useState<number>(data.calc.defaultSlider);
  const isRetool = data.slug === 'appsmith-vs-retool';
  const isCal = data.slug === 'cal-vs-calendly';
  const isFirecrawl = data.slug === 'firecrawl-vs-crawl4ai';
  const hasExamples = isCal || isFirecrawl;
  const [retool, setRetool] = useState<RetoolOptions>({});
  const [toggles, setToggles] = useState<Record<string, boolean>>(initialToggles);
  const [matrixTab, setMatrixTab] = useState<AuditGroup>('all');
  const [copied, setCopied] = useState(false);
  const [manualCopy, setManualCopy] = useState(false);

  useEffect(() => {
    const inputs = takeComparisonInputs(data.slug, data.calc);
    if (!inputs) return;
    setSliderValue(inputs.value);
    setToggles(inputs.toggles);
  }, [data.slug, data.calc]);

  const calcResult = evaluateVsCalculator(data.slug, sliderValue, toggles, lang, retool);
  const visibleToggles = data.calc.toggles.filter(({ key }) => {
    if (isCal && (key === 'singleEvent' || key === 'vps')) return sliderValue === 1 && !toggles.sso;
    if (isFirecrawl && toggles.selfhost) return key === 'selfhost';
    return true;
  });

  const applyPreset = (presetId: string) => {
    const p = data.calc.presets.find((x) => x.id === presetId);
    if (!p) return;
    setSliderValue(p.sliderValue);
    setRetool({});
    setToggles({ ...initialToggles, ...p.toggles });
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(calcResult.copyText);
      setManualCopy(false);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopied(false);
      setManualCopy(true);
    }
  };

  const filteredRows = data.matrix.filter((r) => matrixTab === 'all' || r.group === matrixTab);

  const pageUrl = `${SITE_URL}${data.href}`;
  const jsonLd = pageGraph([
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: o.crumb, item: `${SITE_URL}${localePath(lang, '/')}` },
        {
          '@type': 'ListItem',
          position: 2,
          name: data.categoryLabel,
          item: `${SITE_URL}${localePath(lang, `/oss/${data.categoryId}/`)}`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: t.nav.comparisons,
          item: `${SITE_URL}${localePath(lang, '/oss/vs/')}`,
        },
        { '@type': 'ListItem', position: 4, name: data.title, item: pageUrl },
      ],
    },
    webPageNode({
      path: data.href,
      name: data.title,
      description: data.subtitle,
      lang: lang as Language,
      dateModified: data.checkedAt,
    }),
  ]);

  // Reciprocal internal links back to the GEO 2.0 flagship guide cluster.
  const zh = lang === 'zh';
  const flagshipGuides: { href: string; kicker: string; title: string }[] = [
    {
      href: localePath(lang, '/guides/open-core-paywall-matrix-2026/'),
      kicker: 'BS-GUIDE-01',
      title: zh ? '2026 Open-Core 付费墙横向矩阵（12 款工具）' : '2026 Open-Core Paywall Matrix (12 tools)',
    },
    ...(data.slug === 'n8n-vs-activepieces' || data.slug === 'windmill-vs-n8n' || data.slug === 'n8n-vs-zapier'
      ? [
          {
            href: localePath(lang, '/guides/self-hosting-n8n-vps-ram-benchmark/'),
            kicker: 'BS-GUIDE-02',
            title: zh ? 'n8n 2.35.0 自建实测：VPS 内存与 Queue Mode' : 'Self-Hosting n8n: Hands-On VPS RAM Benchmark',
          },
        ]
      : []),
  ];

  const sides = [data.left, data.right];
  const annualPreview = isCal && toggles.annual;
  const mixedBilling = isCal && !toggles.annual && toggles.sso;
  const displayCost = (text: string) => zh ? text.replaceAll('/mo', '/月') : text;
  const presetId = data.calc.presets.find((p) =>
    sliderValue === p.sliderValue &&
    (!isFirecrawl || toggles.selfhost || (!toggles.hard && !toggles.plain)) &&
    (!isRetool || ((!retool.deployment || retool.deployment === 'cloud') && !retool.external &&
      retoolBuilders(sliderValue, retool.builders) === retoolBuilders(sliderValue))) &&
    visibleToggles.every(({ key }) => Boolean(toggles[key]) === Boolean(p.toggles[key] ?? initialToggles[key]))
  )?.id ?? '';

  // Compare only like-for-like prices. Keep quote-only plans and optional self-hosting out of the scale.
  const [left, right] = calcResult.bars;
  const renderBar = (index: number) => {
    if (index > 1 || mixedBilling || calcResult.billingNote || left.monthlyUsd == null || right.monthlyUsd == null) return null;
    const max = Math.max(left.monthlyUsd, right.monthlyUsd);
    if (!max) return null;
    const cost = index === 0 ? left.monthlyUsd : right.monthlyUsd;
    return (
      <div aria-hidden className={styles.track}>
        <span data-lower={cost < max} style={{ transform: `scaleX(${cost / max})` }} />
      </div>
    );
  };

  const renderActionLink = (label: string, url: string, variant: 'default' | 'outline', sponsored?: boolean) => {
    const local = url.startsWith('/');
    return (
      <Button asChild variant={variant}>
        {local ? (
          <Link href={localePath(lang, url)}>{label}<ArrowRight size={16} aria-hidden /></Link>
        ) : url.startsWith('#') ? (
          <a href={url}>{label}<ArrowDown size={16} aria-hidden /></a>
        ) : (
          <a href={url} target="_blank" rel={sponsored ? 'sponsored noopener noreferrer' : 'noopener noreferrer'}>
            {label}<ArrowUpRight size={16} aria-hidden />
          </a>
        )}
      </Button>
    );
  };

  return (
    <div className="flex flex-1 flex-col text-[15px] leading-[1.6]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <ReadingProgressBar />
      <Navbar active="comparisons" />

      <main id="main-content" className={styles.page}>
        <div className="bs-shell">
          <ReviewTrail
            parents={[
              { label: data.categoryLabel, href: localePath(lang, `/oss/${data.categoryId}/`) },
              { label: t.nav.comparisons, href: localePath(lang, '/oss/vs/') },
            ]}
            current={data.title}
            checked={data.checkedAt}
          />
          <header className={`${styles.lead} ${styles.comparisonLead}`}>
            <div className={styles.copy}>
              <h1 className={styles.title}>{data.title}</h1>
              <p className={styles.description}>{data.subtitle}</p>
              <div className={styles.actions}>
                <Button asChild size="lg">
                  <a href="#tco-section">
                    <Calculator size={18} aria-hidden />{zh ? '试算成本' : 'Calculate costs'} <ArrowDown size={17} aria-hidden />
                  </a>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <a href="#spec-matrix">{zh ? '对比功能' : 'Compare features'} <ArrowDown size={17} aria-hidden /></a>
                </Button>
              </div>
            </div>
            <aside className={styles.summary} aria-labelledby="cost-preview">
              <div className={styles.previewHead}>
                <h2 id="cost-preview">{annualPreview ? (zh ? '年度成本' : 'Annual cost') : (zh ? '每月成本估算' : 'Monthly estimate')}</h2>
                <label>
                  <select aria-label={zh ? '选择试算场景' : 'Cost scenario'} value={presetId} onChange={e => applyPreset(e.target.value)}>
                    {!presetId && <option value="" disabled>{zh ? '自定义条件' : 'Custom inputs'}</option>}
                    {data.calc.presets.map((preset) => <option value={preset.id} key={preset.id}>{preset.label}</option>)}
                  </select>
                  <ChevronDown size={16} aria-hidden />
                </label>
              </div>
              <div aria-live="polite" aria-atomic="true">
                {sides.map((side, i) => {
                  const bar = calcResult.bars[i];
                  const price = mixedBilling && i === 1 ? (zh ? '仅限年付' : 'Annual only')
                    : annualPreview ? bar.yearlyLabel : displayCost(bar.costLabel);
                  return (
                    <div key={side.id} className={styles.previewRow}>
                      <div>
                        <span><ProductMark side={side} />{side.name}</span>
                        <strong data-long={(price?.length ?? 0) > 13}>{price}</strong>
                      </div>
                      {renderBar(i)}
                    </div>
                  );
                })}
              </div>
              {calcResult.billingNote && <p className="mt-3 text-sm text-[var(--sub)]">{calcResult.billingNote}</p>}
              <div className={styles.previewFoot}>
                <span>{calcResult.sliderFormatted}</span>
                <a className="bs-link" href="#tco-section">{zh ? '自定义条件' : 'Adjust inputs'} <ArrowDown size={15} aria-hidden /></a>
              </div>
            </aside>
          </header>
        </div>

        <ReviewNav links={[
          { id: 'overview', label: zh ? '选型建议' : 'Overview', icon: Columns2 },
          { id: 'tco-section', label: zh ? '成本计算器' : 'Cost calculator', compact: 'Calculator', icon: Calculator },
          { id: 'spec-matrix', label: zh ? '功能与许可' : 'Features & licensing', compact: 'Features', icon: ListChecks },
          { id: 'faq-section', label: zh ? '常见问题' : 'FAQ', icon: CircleHelp },
        ]}>
          {data.stickyCtaUrl.startsWith('/') ? (
            <Link href={localePath(lang, data.stickyCtaUrl)}>{data.stickyCtaLabel}<ArrowRight size={16} aria-hidden /></Link>
          ) : (
            <a href={data.stickyCtaUrl} target="_blank"
              rel={data.stickyCtaSponsored ? 'sponsored noopener noreferrer' : 'noopener noreferrer'}>
              {data.stickyCtaLabel}<ArrowUpRight size={16} aria-hidden />
            </a>
          )}
        </ReviewNav>

        <div id="overview" className={styles.band}>
          <div className={`bs-shell ${styles.overview}`}>
            {hasExamples && <ComparisonPrices data={data} lang={lang} choose={applyPreset} />}
            {isRetool && (
              <RetoolEligibility zh={zh} select={deployment => {
                setRetool(prev => ({ ...prev, deployment }));
                setToggles(prev => ({ ...prev, selfhost: true }));
              }} />
            )}
            <div className={styles.sides}>
              {sides.map((side) => (
                <section className={styles.option} key={side.id}>
                  <div className={styles.brand}>
                    <ProductMark side={side} />
                    <div>
                      <h2>{side.name}</h2>
                      <p>{side.winnerBadge}</p>
                    </div>
                  </div>
                  <p>{side.tagline}</p>
                  <ul className={styles.planLabels}>
                    {side.pricePills.map((pill) => <li key={pill}>{pill}</li>)}
                  </ul>
                  <h3>{o.chooseIfPrefix(side.name)}</h3>
                  <ul className={styles.pros}>
                    {side.chooseIf.map(point => <li key={point}><Check size={17} aria-hidden />{point}</li>)}
                  </ul>
                  <h3>{o.watchOutPrefix}</h3>
                  <ul className={styles.cons}>
                    {side.watchOut.map(point => <li key={point}><AlertTriangle size={16} aria-hidden />{point}</li>)}
                  </ul>
                  <footer>
                    <div>
                      {renderActionLink(side.ctaLabel, side.ctaUrl, 'default', side.ctaSponsored)}
                      {renderActionLink(side.secondaryLabel, side.secondaryUrl, 'outline')}
                    </div>
                    <p>{side.disclosure}</p>
                  </footer>
                </section>
              ))}
            </div>
            <aside className={styles.warning}>
              <ShieldAlert size={22} aria-hidden />
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h2>{data.trap.title}</h2>
                  <SourceCitationPill citation={data.trap.citation} lang={lang} />
                </div>
                <p>{data.trap.body}</p>
              </div>
            </aside>
          </div>
        </div>

        <div className={`bs-shell ${styles.comparisonArticle}`}>
            <section id="tco-section">
              <h2 className={styles.heading}>{data.calc.title}</h2>
              <p className={styles.supporting}>{data.calc.subtitle}</p>
              <div role="group" aria-label={zh ? '试算示例' : 'Scenarios'} className={styles.presets}>
                {data.calc.presets.map((p) => (
                  <button key={p.id} type="button" onClick={() => applyPreset(p.id)} aria-pressed={presetId === p.id}>
                    {p.label}
                  </button>
                ))}
              </div>
              <div className={styles.workbench}>
                <div className={styles.controls}>
                  <div>
                    <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-2">
                      <label
                        id={`tco-slider-label-${data.slug}`}
                        htmlFor={`tco-slider-${data.slug}`}
                        className="text-base font-semibold text-[var(--ink)]"
                      >
                        {data.calc.sliderLabel}
                      </label>
                      <Badge variant="mono" className="px-2.5 py-0.5 text-[12.5px] font-semibold tabular-nums">
                        {calcResult.sliderFormatted}
                      </Badge>
                    </div>
                    <Slider
                      id={`tco-slider-${data.slug}`}
                      aria-labelledby={`tco-slider-label-${data.slug}`}
                      value={[sliderValue]}
                      min={data.calc.min}
                      max={data.calc.max}
                      step={data.calc.step}
                      valueText={calcResult.sliderFormatted}
                      onValueChange={(vals) => {
                        const next = vals[0] ?? data.calc.defaultSlider;
                        setSliderValue(next);
                        if (isRetool && retool.builders !== undefined) {
                          setRetool({ ...retool, builders: Math.min(retool.builders, next) });
                        }
                      }}
                    />
                    <div className="mt-1 flex justify-between font-mono text-[11px] text-[var(--muted)]">
                      {data.calc.scaleTicks.map((tick) => (
                        <span key={tick}>{tick}</span>
                      ))}
                    </div>
                  </div>

                  {isRetool && <RetoolControls zh={zh} staff={sliderValue} choice={retool} change={(staff, choice) => {
                    setSliderValue(staff);
                    setRetool(choice);
                  }} />}
                  <div className="space-y-4">
                    {visibleToggles.map((tg, idx) => {
                      if (isFirecrawl && tg.key === 'jsonExtract') {
                        return (
                          <React.Fragment key={tg.key}>
                            {idx > 0 && <Separator />}
                            <CrawlOutput zh={zh} toggles={toggles}
                              choose={value => setToggles(prev => ({ ...prev, ...value }))} />
                          </React.Fragment>
                        );
                      }
                      const toggleId = `tco-toggle-${data.slug}-${tg.key}`;
                      const hintId = `${toggleId}-hint`;
                      return (
                        <React.Fragment key={tg.key}>
                          {idx > 0 && <Separator />}
                          <div className="flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <label
                                htmlFor={toggleId}
                                className="block cursor-pointer text-[15px] font-semibold text-[var(--ink)]"
                              >
                                {tg.label}
                              </label>
                              <div id={hintId} className="mt-1 text-sm text-[var(--sub)]">
                                {tg.hint}
                              </div>
                            </div>
                            <Switch
                              id={toggleId}
                              aria-describedby={hintId}
                              checked={!!toggles[tg.key]}
                              onCheckedChange={(checked) => setToggles((prev) => {
                                const next = { ...prev, [tg.key]: checked };
                                if (checked && data.slug === 'pipecat-vs-livekit') {
                                  if (tg.key === 'outbound') next.telephony = false;
                                  if (tg.key === 'telephony') next.outbound = false;
                                }
                                return next;
                              })}
                            />
                          </div>
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>
                <div className={styles.estimate}>
                  <div>
                    {calcResult.bars.map((bar, i) => (
                      <div key={bar.id} className={styles.bill} data-muted={bar.mutedCard}>
                        <div className={styles.billLine}>
                          <h3>{i < 2 ? <ProductMark side={sides[i]} /> : <Dot verdict={bar.dot} />}{bar.name}</h3>
                          <strong>
                            {displayCost(bar.costLabel)}
                            {bar.yearlyLabel && <small>{bar.yearlyLabel}{zh ? ' / 12 个月' : ' / 12 mo'}</small>}
                          </strong>
                        </div>
                        {renderBar(i)}
                        <div className="flex flex-wrap items-center gap-2 font-medium">
                          <Dot verdict={bar.dot} />
                          <span>{bar.planBadge}</span>
                          {bar.statusBadge && <Badge variant={bar.statusBadge.variant}>{bar.statusBadge.text}</Badge>}
                        </div>
                        <p>{bar.note}</p>
                      </div>
                    ))}
                    {calcResult.upgradeNote && (
                      <div className="pb-4 text-sm leading-relaxed">
                        <h3 className="font-semibold">{zh ? 'Firecrawl 何时升到 Standard 更省？' : 'When is Firecrawl Standard cheaper?'}</h3>
                        <p className="mt-1 text-[var(--sub)]">{calcResult.upgradeNote}</p>
                      </div>
                    )}
                  </div>

                  <div className={styles.conclusion}>
                    <p>{calcResult.billingNote ?? calcResult.deltaText}</p>
                    <Button type="button" onClick={handleCopy}>
                      {copied ? <Check size={17} aria-hidden /> : <Copy size={17} aria-hidden />}
                      <span>{copied ? o.copiedEstimate : o.copyEstimate}</span>
                    </Button>
                    {manualCopy && (
                      <label className="w-full text-sm text-[var(--sub)]">
                        {zh ? '浏览器无法自动复制，请手动复制以下报价。' : 'Clipboard unavailable. Select and copy the estimate below.'}
                        <textarea readOnly rows={5} value={calcResult.copyText}
                          onFocus={event => event.currentTarget.select()}
                          className="mt-2 block w-full rounded-lg border border-[var(--control-border)] bg-white p-2 text-base text-[var(--ink)]" />
                      </label>
                    )}
                  </div>
                </div>
              </div>
            </section>

            <section id="spec-matrix" className={styles.matrix}>
              <h2 id="spec-matrix-heading" className={styles.heading}>{zh ? '功能与许可对比' : 'Features and licensing'}</h2>
              <p>{zh ? '点开来源可核对原文和对应链接。' : 'Select a source to read the original wording and check the details.'}</p>
              <div className={styles.filters} role="group" aria-label={zh ? '按评估维度筛选对比表' : 'Filter audit matrix by dimension'}>
                {([
                  { id: 'all', label: zh ? '全部' : 'All' },
                  { id: 'license', label: o.tabLicenseSelfHost },
                  { id: 'pricing', label: o.tabPricingEnterprise },
                ] as const).map((item) => (
                  <button type="button" key={item.id} aria-pressed={matrixTab === item.id} onClick={() => setMatrixTab(item.id)}>
                    {item.label}
                  </button>
                ))}
              </div>
              <Table regionLabelledBy="spec-matrix-heading" caption={o.matrixTitle}>
                <TableHeader>
                  <TableRow>
                    <TableHead>{o.matrixColDimension}</TableHead>
                    {sides.map((side) => <TableHead key={side.id}>{side.name}</TableHead>)}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRows.map((row) => (
                    <TableRow key={row.dimension}>
                      <TableRowHead>
                        <span>{row.dimension}</span>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {row.citations.map((cit) => (
                            <SourceCitationPill key={cit.label + cit.url} citation={cit} lang={lang} />
                          ))}
                        </div>
                      </TableRowHead>
                      {sides.map((side, i) => (
                        <TableCell key={side.id}>
                          <span className={styles.mobileLabel} aria-hidden>{side.name}</span>
                          <div className="flex items-center gap-2 font-semibold">
                            <Dot verdict={i === 0 ? row.leftVerdict : row.rightVerdict} />
                            <span>{i === 0 ? row.leftHeadline : row.rightHeadline}</span>
                          </div>
                          <p>{i === 0 ? row.leftDetail : row.rightDetail}</p>
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </section>

            <section id="faq-section" className={styles.faq}>
              <h2 className={styles.heading}>{o.faqTitle}</h2>
              {data.faqs.map((item, idx) => (
                <details key={item.q} open={idx === 0}>
                  <summary>{item.q}<ChevronDown size={18} aria-hidden /></summary>
                  <p>{item.a}</p>
                </details>
              ))}
              <div className={styles.meta}>
                <span>{data.starsBadge}</span>
                <Link className="bs-link" href={localePath(lang, '/about/')}>{o.howWeVerifyLink}<ArrowUpRight size={16} aria-hidden /></Link>
              </div>
            </section>

          {/* Reciprocal flagship guide links (GEO 2.0 cluster) */}
          <section aria-labelledby={`guide-links-${data.slug}`} className="rounded-xl border border-[var(--line)] bg-[var(--wash)] px-4 py-3.5">
            <h2 id={`guide-links-${data.slug}`} className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--muted)]">
              {zh ? '延伸阅读 · 一手核验报告' : 'Related benchmark reports'}
            </h2>
            <ul className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {flagshipGuides.map((guide) => (
                <li key={guide.href}>
                  <Link
                    href={guide.href}
                    className="group flex min-h-[36px] items-center justify-between gap-3 rounded-md border border-[var(--line)] bg-white px-3 py-2 text-[13.5px] font-medium text-[var(--ink)] transition-colors hover:border-[var(--ink)]/35"
                  >
                    <span className="min-w-0">
                      <span className="mr-2 font-mono text-[11px] text-[var(--muted)]">{guide.kicker}</span>
                      {guide.title}
                    </span>
                    <ArrowRight
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0 text-[var(--sub)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--ink)]"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* Peer comparisons */}
          {peers.length > 0 && (
            <section className="pt-2">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-[23px] font-semibold tracking-tight">
                  {o.moreComparisonsTitle}
                </h2>
                <Link
                  href={localePath(lang, '/oss/vs/')}
                  className="inline-flex items-center gap-1 text-[13.5px] font-medium text-[var(--sub)] hover:text-[var(--ink)]"
                >
                  <span>{o.allComparisonsLink}</span>
                  <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {peers.map((peer) => (
                  <Link
                    key={peer.slug}
                    href={peer.href}
                    className="group flex flex-col justify-between rounded-xl border border-[var(--line)] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-all hover:border-[var(--ink)]/35 hover:bg-[var(--wash)]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant="mono">{peer.categoryLabel}</Badge>
                        <ArrowRight
                          aria-hidden="true"
                          className="h-3.5 w-3.5 text-[var(--sub)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--ink)]"
                        />
                      </div>
                      <div className="mt-2 font-semibold text-[var(--ink)]">{peer.title}</div>
                      <p className="mt-1 text-sm text-[var(--sub)]">{peer.pricingHighlight}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <LicenseWatchSubscribe className="mt-10" />
          <OssCta />
        </div>
      </main>

      <SiteFooter />
    </div>
  );
};
