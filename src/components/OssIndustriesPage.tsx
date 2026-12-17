'use client';

import React, { useRef, useState } from 'react';
import Link, { DirectoryLink } from './SiteLink';
import { ArrowDown, ArrowRight, ChevronRight, Factory, GraduationCap, Layers, ShoppingBag, Utensils, type LucideIcon } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { SiteFooter } from '@/components/SiteFooter';
import { type OssCategoryView, OssCta, OssLogo } from '@/components/OssParts';
import { Button } from '@/components/ui/button';
import { LibraryIntro, LibrarySearch } from './LibraryLayout';
import review from './Review.module.css';
import styles from './Library.module.css';
import { useI18n, localePath, type Language } from '@/lib/i18n';
import { pageGraph, SITE_URL, webPageNode } from '@/lib/schema';

interface CategoriesProps {
  industries: OssCategoryView[];
  categories: (OssCategoryView & { projects: { name: string; logo?: string }[] })[];
}

const industryIcons: Record<string, LucideIcon> = {
  education: GraduationCap, ecommerce: ShoppingBag, restaurant: Utensils, manufacturing: Factory,
};

export const OssIndustriesPage: React.FC<CategoriesProps> = ({ industries, categories }) => {
  const { lang, t } = useI18n();
  const o = t.oss;
  const zh = lang === 'zh';
  const [query, setQuery] = useState('');
  const search = useRef<HTMLInputElement>(null);
  const term = query.trim().toLowerCase();
  const total = categories.reduce((sum, item) => sum + item.count, 0);
  const results = categories.filter(item => [item.label, item.title, ...item.projects.map(project => project.name)]
    .some(text => text.toLowerCase().includes(term)));
  const pagePath = localePath(lang, '/oss/');
  const jsonLd = pageGraph([
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: o.crumb, item: `${SITE_URL}${localePath(lang, '/')}` },
        { '@type': 'ListItem', position: 2, name: t.nav.industries, item: `${SITE_URL}${pagePath}` },
      ],
    },
    webPageNode({
      path: pagePath,
      name: o.industriesTitle,
      description: o.industriesSub,
      lang: lang as Language,
    }),
  ]);

  return (
    <div className="flex flex-1 flex-col text-[15px] leading-[1.6]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <Navbar active="industries" />

      <main id="main-content" className={styles.page}>
        <LibraryIntro current={t.nav.industries} title={o.industriesTitle}
          description={zh ? `按用途查看 ${categories.length} 个分类中的 ${total} 个项目，或从你的行业开始选型。`
            : `Explore ${total} software projects across ${categories.length} categories, or start with your industry.`}
          aside={<>
            <h2>{zh ? '按行业浏览' : 'Browse by industry'}</h2>
            <ul className={styles.rows}>
              {industries.map((item) => {
                const Icon = industryIcons[item.id] ?? Layers;
                return (
                  <li key={item.id}>
                    <DirectoryLink href={item.href}>
                      <Icon size={20} aria-hidden />
                      <span>{item.label}</span>
                      <small>{o.projectCount(item.count)}</small>
                      <ChevronRight size={17} aria-hidden />
                    </DirectoryLink>
                  </li>
                );
              })}
            </ul>
          </>}>
          <div className={review.actions}>
            <Button asChild size="lg"><a href="#categories">
              {zh ? '浏览全部分类' : 'Browse categories'} <ArrowDown size={17} aria-hidden />
            </a></Button>
            <Link href={localePath(lang, '/oss/vs/')} className="bs-link">
              {t.nav.comparisons}<ArrowRight size={16} aria-hidden />
            </Link>
          </div>
        </LibraryIntro>
        <section className={styles.band}>
          <div className="bs-shell">
            <div id="categories" className={styles.tools}>
              <h2 className={review.heading} aria-live="polite" aria-atomic="true">
                {term ? (zh ? `匹配 ${results.length} 个分类` : `${results.length} matching ${results.length === 1 ? 'category' : 'categories'}`)
                  : (zh ? '按用途浏览' : 'Browse by use case')}
              </h2>
              <LibrarySearch inputRef={search} id="category-search" value={query} onChange={setQuery}
                placeholder={zh ? '搜索分类或项目' : 'Search categories or projects'} />
            </div>
            {results.length ? (
              <ul className={styles.categories}>
                {results.map(({ id, label, href, projects }) => (
                  <li key={id}>
                    <DirectoryLink href={href}>
                      <span className={styles.logos}>
                        {projects.slice(0, 2).map(project => <OssLogo key={project.name} project={project} size={34} />)}
                      </span>
                      <span>{label}<small>{projects.map(project => project.name).join(', ')}</small></span>
                      <ArrowRight size={18} aria-hidden />
                    </DirectoryLink>
                  </li>
                ))}
              </ul>
            ) : (
              <div className={styles.empty}>
                {zh ? '未找到对应的分类或项目。' : 'No matching categories or projects.'}
                <button type="button" className="bs-link" onClick={() => { setQuery(''); search.current?.focus(); }}>
                  {zh ? '查看全部分类' : 'Show all categories'}
                </button>
              </div>
            )}
          </div>
        </section>
        <div className="bs-shell"><OssCta /></div>
      </main>

      <SiteFooter />
    </div>
  );
};
