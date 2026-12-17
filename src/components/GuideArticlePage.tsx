'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import Link, { DirectoryLink } from './SiteLink';
import {
  Activity, AlertTriangle, ArrowDown, ArrowRight, ArrowUpRight, BookOpen, Calculator, ChevronDown,
  CircleHelp, Columns2, ExternalLink, Layers, ListChecks, Server, Wallet, type LucideIcon,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { SiteFooter } from '@/components/SiteFooter';
import { Dot } from '@/components/OssParts';
import { LicenseWatchSubscribe } from '@/components/LicenseWatchSubscribe';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { LibraryIntro } from './LibraryLayout';
import { ReviewNav } from './ReviewLayout';
import styles from './Library.module.css';
import review from './Review.module.css';
import reading from './Reading.module.css';
import { ReadingProgressBar } from '@/components/motion/MotionPrimitives';
import type { GuideArticleView, GuideSummary } from '@/types/guide';
import { localePath, useI18n, type Language } from '@/lib/i18n';
import { articleNode, pageGraph, SITE_URL, webPageNode } from '@/lib/schema';
import { cn } from '@/lib/utils';

const N8nBudget = dynamic(() => import('./N8nBudget').then(m => m.N8nBudget));

interface GuideArticlePageProps {
  guide: GuideArticleView;
  peers: GuideSummary[];
}

const TONE_TEXT = {
  ink: 'text-[var(--ink)]',
  good: 'text-[var(--good)]',
  bad: 'text-[#B91C1C]',
} as const;

export const GuideArticlePage: React.FC<GuideArticlePageProps> = ({ guide, peers }) => {
  const { lang, t } = useI18n();
  const o = t.oss;
  const g = t.guides;
  const isN8n = guide.slug === 'self-hosting-n8n-vps-ram-benchmark';
  const [activeFilter, setActiveFilter] = useState<string>('all');

  const pageUrl = `${SITE_URL}${guide.href}`;
  const { matrixSection: matrix, tcoSection: tco } = guide;
  const filteredRows = matrix?.rows.filter(r => activeFilter === 'all' || r.filterGroup === activeFilter) ?? [];
  const zh = lang === 'zh';
  const anchors: Record<string, [string, string, LucideIcon]> = {
    verdicts: ['Findings', '核心结论', ListChecks],
    matrix: isN8n ? ['Server sizes', '配置对比', Server] : ['Paywalls', '付费功能', Columns2],
    'tco-model': ['Costs', '成本明细', Wallet],
    'runtime-bench': ['RAM tests', '内存实测', Activity],
    'queue-mode': ['Queue mode', '队列模式', Layers],
    patterns: ['Common traps', '常见陷阱', AlertTriangle],
    faq: ['FAQ', '常见问题', CircleHelp],
  };
  const nav = guide.indexLinks.map(({ id, label }) => {
    const entry = anchors[id];
    return { id, label: entry ? entry[zh ? 1 : 0] : label, icon: entry?.[2] ?? BookOpen };
  });
  if (isN8n) nav.unshift({ id: 'monthly-budget', label: zh ? '月费试算' : 'Calculator', icon: Calculator });

  const aboutUrls = [
    ...guide.relatedProjectIds.map((id) => `${SITE_URL}${localePath(lang, `/oss/${id}/`)}`),
    ...guide.relatedVsSlugs.map((slug) => `${SITE_URL}${localePath(lang, `/oss/vs/${slug}/`)}`),
  ];

  const jsonLd = pageGraph([
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: o.crumb, item: `${SITE_URL}${localePath(lang, '/')}` },
          { '@type': 'ListItem', position: 2, name: t.nav.guides, item: `${SITE_URL}${localePath(lang, '/guides/')}` },
          { '@type': 'ListItem', position: 3, name: guide.crumbLabel, item: pageUrl },
        ],
      },
      webPageNode({
        path: guide.href,
        name: guide.title,
        description: guide.subtitle,
        lang: lang as Language,
        dateModified: guide.updatedAt,
      }),
      articleNode({
        path: guide.href,
        headline: guide.title,
        description: guide.subtitle,
        datePublished: guide.publishedAt,
        dateModified: guide.updatedAt,
        lang: lang as Language,
        aboutUrls,
        image: guide.slug === 'self-hosting-n8n-vps-ram-benchmark' ? '/oss/shots/n8n.jpg' : '/og.png',
      }),
  ]);

  return (
    <div className="flex flex-1 flex-col text-[15px] leading-[1.65]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <ReadingProgressBar />
      <Navbar active="guides" />

      <main id="main-content" className={`${review.page} ${reading.page}`}>
        <LibraryIntro parents={[{ label: t.nav.guides, href: localePath(lang, '/guides/') }]}
          current={guide.crumbLabel} title={guide.title} description={guide.subtitle} updated={guide.updatedAt}
          aside={<>
            <h2>{zh ? '报告概览' : 'Study details'}</h2>
            <dl className={reading.spec}>
              {guide.specCells.map(cell => (
                <div key={cell.label}>
                  <dt>{cell.label}</dt>
                  <dd>
                    {cell.dot && <Dot verdict={cell.dot} />}
                    {cell.href ? (
                      <Link href={localePath(lang, cell.href)}>{cell.value}</Link>
                    ) : /^\d{4}-\d{2}-\d{2}$/.test(cell.value)
                      ? <time dateTime={cell.value}>{cell.value}</time> : cell.value}
                  </dd>
                </div>
              ))}
            </dl>
          </>}>
          <div className={review.actions}>
            <Button asChild size="lg">
              {isN8n ? (
                <a href="#monthly-budget"><Calculator size={18} aria-hidden />
                  {zh ? '试算月费' : 'Estimate monthly cost'} <ArrowDown size={17} aria-hidden />
                </a>
              ) : (
                <a href="#matrix"><Columns2 size={18} aria-hidden />
                  {zh ? '对比付费功能' : 'Compare paid features'} <ArrowDown size={17} aria-hidden />
                </a>
              )}
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href={isN8n ? '#runtime-bench' : '#verdicts'}>
                {isN8n ? (zh ? '查看内存实测' : 'View RAM tests') : (zh ? '查看结论' : 'Key findings')}
                <ArrowDown size={17} aria-hidden />
              </a>
            </Button>
          </div>
        </LibraryIntro>
        <ReviewNav links={nav} />
        {isN8n && <div className={styles.band}><div className={`bs-shell ${reading.budget}`}><N8nBudget zh={zh} /></div></div>}
        <div className={`bs-shell ${reading.article}`}>
          <section id="verdicts">
            <h2>{guide.verdictsHeading}</h2>
            <p>{guide.verdictsSub}</p>
            <div className={reading.verdicts}>
              {guide.verdictCards.map(card => (
                <div key={card.kicker}>
                  <div className={reading.verdictHead}>
                    {card.kicker}<Badge variant={card.badgeTone}>{card.badgeText}</Badge>
                  </div>
                  <div className={reading.metric}>
                    <strong className={TONE_TEXT[card.metricTone ?? 'ink']}>{card.metricPrimary}</strong>
                    {card.metricSub && <span>{card.metricSub}</span>}
                  </div>
                  <h3>{card.title}</h3>
                  <p>{card.body}</p>
                </div>
              ))}
            </div>
          </section>

          {matrix && (
            <section id={matrix.id} aria-labelledby={matrix.id + '-heading'}>
              <h2 id={matrix.id + '-heading'}>{matrix.heading}</h2>
              <p>{matrix.sub}</p>
              {matrix.filters.length > 1 && (
                <div className={`${styles.chips} mt-5`}>
                  {matrix.filters.map(f => (
                    <button type="button" key={f.id} aria-pressed={activeFilter === f.id} onClick={() => setActiveFilter(f.id)}>
                      {f.label}
                    </button>
                  ))}
                  <span role="status" className="sr-only">{zh ? `${filteredRows.length} 项` : `${filteredRows.length} rows`}</span>
                </div>
              )}
              <div className={`${styles.tableFrame} ${reading.matrix}`}>
                <table>
                  <caption className="sr-only">{matrix.heading}</caption>
                  <thead>
                    <tr>{matrix.columns.map(col => <th key={col} scope="col">{col}</th>)}</tr>
                  </thead>
                  <tbody>
                    {filteredRows.map(row => (
                      <tr key={row.id}>
                        <th scope="row">
                          <DirectoryLink className={styles.projectName} href={localePath(lang, row.projectHref)}>
                            <Dot verdict={row.verdict} />{row.projectName}
                          </DirectoryLink>
                          {row.microBadge && <Badge variant={row.microBadge.tone}>{row.microBadge.text}</Badge>}
                          <small>{row.category}</small>
                        </th>
                        <td data-label={matrix.columns[1]}><b>{row.licenseTitle}</b><small>{row.licenseNote}</small></td>
                        <td data-label={matrix.columns[2]}>
                          {row.lockedSummary}
                          {row.lockedHighlight && <div className="mt-2">
                            <Badge variant={row.lockedHighlight.tone}>{row.lockedHighlight.text}</Badge>
                          </div>}
                        </td>
                        <td data-label={matrix.columns[3]}><b>{row.minStackTitle}</b><small>{row.minStackNote}</small></td>
                        <td data-label={matrix.columns[4]}>
                          <strong className={TONE_TEXT[row.paidFloorTone ?? 'ink']}>{row.paidFloorTitle}</strong>
                          <small>{row.paidFloorNote}</small>
                        </td>
                        <td data-label={matrix.columns[5]}>
                          <div className={reading.sources}>
                            <DirectoryLink href={localePath(lang, row.projectHref)}>{g.inspectRow}
                              <span className="sr-only"> {row.projectName}</span><ArrowRight size={15} aria-hidden />
                            </DirectoryLink>
                            <a href={row.sourceUrl} target="_blank" rel="noopener noreferrer">
                              {row.sourceLabel}<ExternalLink size={14} aria-hidden />
                            </a>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className={reading.legend}>
                <span><Dot verdict="good" />{g.legendGood}</span>
                <span><Dot verdict="caution" />{g.legendWarn}</span>
                <span><Dot verdict="bad" />{g.legendBad}</span>
                <p>{matrix.legendNote}</p>
              </div>
            </section>
          )}

          {tco && (
            <section id="tco-model" aria-labelledby="tco-model-heading">
              <h2 id="tco-model-heading">{tco.heading}</h2>
              <p>{tco.summary}</p>
              <div className={reading.model}>
                <div>
                  <div className={reading.bars}>
                    <p>
                      {tco.bars.every(bar => Math.abs(bar.segments.reduce((sum, s) => sum + s.percent, 0) - 100) <= 1.5)
                        ? (zh ? '各项支出占总成本的比例' : 'Share of total cost')
                        : (zh ? '按最高月费等比缩放' : 'Scaled to the highest monthly cost')}
                    </p>
                    {tco.bars.map(bar => (
                      <div key={bar.id}>
                        <div className={reading.barTitle}>
                          <h3>{bar.title}</h3>
                          {bar.savingsBadge && <Badge variant="good">{bar.savingsBadge}</Badge>}
                          <strong>{bar.totalLabel}</strong>
                        </div>
                        <div className={reading.track} aria-hidden>
                          {bar.segments.map(seg => (
                            <span key={seg.label} data-tone={seg.tone}
                              style={{ width: Math.max(0, Math.min(100, seg.percent)) + '%' }} />
                          ))}
                        </div>
                        <ul>
                          {bar.segments.map(seg => (
                            <li key={seg.label}>
                              <span aria-hidden data-tone={seg.tone} />
                              {seg.label}{!seg.label.includes(seg.percent + '%') && ` (${seg.percent}%)`}
                            </li>
                          ))}
                        </ul>
                        <p>{bar.caption}</p>
                      </div>
                    ))}
                  </div>
                  <div className={`${styles.tableFrame} ${reading.breakdown}`}>
                    <table>
                      <caption className="sr-only">{tco.heading}</caption>
                      <thead>
                        <tr>{tco.tableColumns.map(col => <th key={col} scope="col">{col}</th>)}</tr>
                      </thead>
                      <tbody>
                        {tco.tableRows.map(row => (
                          <tr key={row.component} data-total={row.bold}>
                            <th scope="row">{row.component}</th>
                            <td data-label={tco.tableColumns[1]}><span className={TONE_TEXT[row.col1Tone ?? 'ink']}>{row.col1}</span></td>
                            <td data-label={tco.tableColumns[2]}><span className={TONE_TEXT[row.col2Tone ?? 'ink']}>{row.col2}</span></td>
                            <td data-label={tco.tableColumns[3]}><span className={TONE_TEXT[row.col3Tone ?? 'ink']}>{row.col3}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
                <aside className={`${review.summary} ${reading.tryCost}`}>
                  <h3>{tco.ctaKicker}</h3>
                  <p>{tco.ctaDescription}</p>
                  <Button asChild size="lg"><Link href={localePath(lang, tco.ctaHref)}>
                    {tco.ctaLabel}<ArrowRight size={17} aria-hidden />
                  </Link></Button>
                  {tco.quickLinks.map(link => (
                    <Link key={link.href} href={localePath(lang, link.href)} className={reading.quickLink}>
                      {link.label}<ArrowUpRight size={16} aria-hidden />
                    </Link>
                  ))}
                </aside>
              </div>
            </section>
          )}

          {guide.proseSections.map((sec) => (
            <section key={sec.id} id={sec.id} className={reading.prose}>
              <div>
                <h2>
                  {sec.heading}
                </h2>
                {sec.intro && (
                  <p className="mt-3 min-w-0 break-words text-[15.5px] leading-[1.7] text-[var(--sub)] [overflow-wrap:anywhere]">
                    {sec.intro}
                  </p>
                )}

                {sec.bullets && sec.bullets.length > 0 && (
                  <ul className="mt-5 space-y-4">
                    {sec.bullets.map((b) => (
                      <li
                        key={b.lead}
                        className={reading.point}
                      >
                        <strong>{b.lead}</strong>
                        <span className="break-words text-[var(--sub)] [overflow-wrap:anywhere]">{b.text}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {sec.codeBlock && (
                  <div className="mt-6 overflow-hidden rounded-[8px] border border-[var(--line)] bg-[var(--wash)]">
                    <div className="border-b border-[var(--line)] px-4 py-2 font-mono text-[11.5px] text-[var(--muted)]">
                      {sec.codeBlock.label}
                    </div>
                    <pre
                      tabIndex={0}
                      className="overflow-x-auto p-4 font-mono text-[12.5px] leading-[1.6] text-[var(--ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--ink)]"
                    >
                      <code>{sec.codeBlock.code}</code>
                    </pre>
                  </div>
                )}

                {sec.figure && (
                  <figure className="mt-6">
                    <img
                      src={sec.figure.src}
                      alt={sec.figure.alt}
                      width={sec.figure.width}
                      height={sec.figure.height}
                      loading="lazy"
                      decoding="async"
                      className="block h-auto w-full rounded-[10px] border border-[var(--line)]"
                    />
                    <figcaption className="mt-2.5 text-[13px] text-[var(--sub)]">{sec.figure.caption}</figcaption>
                  </figure>
                )}

                {sec.callout && (
                  <div
                    className={cn(
                      'mt-6 min-w-0 break-words rounded-[8px] border p-5 text-[14px] leading-[1.65] [overflow-wrap:anywhere]',
                      sec.callout.tone === 'warn'
                        ? 'border-[#FDE68A] bg-[#FFFBEB] text-[var(--ink)]'
                        : 'border-[#BBF7D0] bg-[#F0FDF4] text-[var(--ink)]'
                    )}
                  >
                    <div className="font-semibold">{sec.callout.title}</div>
                    <p className="mt-1 min-w-0 break-words text-[var(--sub)] [overflow-wrap:anywhere]">{sec.callout.body}</p>
                  </div>
                )}
              </div>
            </section>
          ))}

          {guide.faqs.length > 0 && (
            <section id="faq" className={reading.faq}>
              <h2>{o.faqTitle}</h2>
              <p>{o.faqSub}</p>
              {guide.faqs.map((item, idx) => (
                <details key={item.q} open={idx === 0}>
                  <summary>{item.q}<ChevronDown size={18} aria-hidden /></summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </section>
          )}
          {peers.length > 0 && (
            <section>
              <div className={styles.tools}>
                <h2>{zh ? '继续阅读' : 'More guides'}</h2>
                <Link href={localePath(lang, '/guides/')} className="bs-link">
                  {g.allGuidesLink} <ArrowRight size={16} aria-hidden />
                </Link>
              </div>
              {peers.map(peer => (
                <Link key={peer.slug} href={peer.href} className={review.pairLink}>
                  <span>{peer.title}</span>
                  <span>{g.readReport} <ArrowRight size={17} aria-hidden /></span>
                </Link>
              ))}
            </section>
          )}
          <LicenseWatchSubscribe id="license-watch" className="mt-14" />
        </div>
      </main>

      <SiteFooter />
    </div>
  );
};
