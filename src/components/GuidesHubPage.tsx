'use client';

import React from 'react';
import Link from './SiteLink';
import { Activity, ArrowDown, ArrowRight, ArrowUpRight, BookOpen, Calculator, Columns2 } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { SiteFooter } from '@/components/SiteFooter';
import { LicenseWatchSubscribe } from '@/components/LicenseWatchSubscribe';
import { Button } from './ui/button';
import { LibraryIntro } from './LibraryLayout';
import styles from './Library.module.css';
import review from './Review.module.css';
import reading from './Reading.module.css';
import type { GuideSummary } from '@/types/guide';
import { localePath, useI18n, type Language } from '@/lib/i18n';
import { pageGraph, SITE_URL, webPageNode } from '@/lib/schema';

interface GuidesHubPageProps {
  guides: GuideSummary[];
}

export const GuidesHubPage: React.FC<GuidesHubPageProps> = ({ guides }) => {
  const { lang, t } = useI18n();
  const o = t.oss;
  const zh = lang === 'zh';
  const g = t.guides;
  const pagePath = localePath(lang, '/guides/');
  const latestDate = guides.map((x) => x.updatedAt).sort().pop() ?? '2026-11-19';

  const jsonLd = pageGraph([
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: o.crumb, item: `${SITE_URL}${localePath(lang, '/')}` },
        { '@type': 'ListItem', position: 2, name: t.nav.guides, item: `${SITE_URL}${pagePath}` },
      ],
    },
    webPageNode({
      path: pagePath,
      name: g.hubTitle,
      description: g.hubSub,
      lang: lang as Language,
      dateModified: latestDate,
    }),
  ]);

  return (
    <div className="flex flex-1 flex-col text-[15px] leading-[1.65]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <Navbar active="guides" />

      <main id="main-content" className={styles.page}>
        <LibraryIntro current={t.nav.guides} title={g.hubTitle} updated={latestDate}
          description={zh ? '查清哪些功能需要付费，估算自建成本，并查看真实的内存测试记录。'
            : 'Check which features require a paid plan, estimate hosting costs and review memory measurements from a real deployment.'}
          aside={<>
            <h2>{zh ? '指南中的工具' : 'Tools in these guides'}</h2>
            <ul className={styles.rows}>
              {guides.map(item => {
                const isN8n = item.slug === 'self-hosting-n8n-vps-ram-benchmark';
                if (!isN8n && item.slug !== 'open-core-paywall-matrix-2026') return null;
                const Icon = isN8n ? Calculator : Columns2;
                return (
                  <li key={item.slug}>
                    <Link href={item.href + (isN8n ? '#monthly-budget' : '#matrix')} className={reading.shortcut}>
                      <Icon size={21} aria-hidden />
                      <span>
                        {isN8n ? (zh ? '估算 n8n 自建月费' : 'Estimate n8n hosting costs') : (zh ? '对比免费和付费功能' : 'Compare free and paid features')}
                        <small>{item.sampleLabel}</small>
                      </span>
                      <ArrowRight size={17} aria-hidden />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </>}>
          <div className={review.actions}>
            <Button asChild size="lg"><a href="#reports">
              {zh ? '浏览指南' : 'Browse guides'} <ArrowDown size={17} aria-hidden />
            </a></Button>
            <Link className="bs-link" href={localePath(lang, '/about/')}>
              {zh ? '了解核验方法' : 'How we verify'} <ArrowUpRight size={16} aria-hidden />
            </Link>
          </div>
        </LibraryIntro>
        <section className={styles.band}>
          <div className="bs-shell">
            <h2 id="reports" className={review.heading}>{g.allGuidesLink}</h2>
            <div className={reading.reports}>
              {guides.map(item => {
                const handsOn = item.auditBasis === 'hands-on';
                const Icon = handsOn ? Activity : BookOpen;
                return (
                  <Link key={item.slug} href={item.href} className={reading.report}>
                    <div className={reading.reportMeta}>
                      <Icon size={18} aria-hidden />
                      {handsOn ? g.basisHandsOn : g.basisPrimary}
                      <time dateTime={item.updatedAt}>{item.updatedAt}</time>
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.subtitle}</p>
                    <div className={reading.reportFoot}>
                      <small>{item.docId}</small>
                      <span>{g.readReport} <ArrowRight size={17} aria-hidden /></span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
        <div className="bs-shell"><LicenseWatchSubscribe className="mt-12" /></div>
      </main>

      <SiteFooter />
    </div>
  );
};
