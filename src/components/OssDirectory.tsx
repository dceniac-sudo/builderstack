'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { DirectoryIntro } from './DirectoryIntro';
import { CategoryComparison } from './CategoryComparison';
import { LibrarySearch } from './LibraryLayout';
import styles from './Library.module.css';
import review from './Review.module.css';
import { Navbar } from '@/components/Navbar';
import { SiteFooter } from '@/components/SiteFooter';
import { HomeDirectory, HomeHero } from '@/components/HomeIntro';
import { Dot, OssCategoryView, OssCta, OssLogo, OssProjectView, ROW_FACTS } from '@/components/OssParts';
import { LicenseWatchSubscribe } from '@/components/LicenseWatchSubscribe';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import type { CategoryMatrixView } from '@/data/category-matrices';
import type { GuideSummary } from '@/types/guide';
import { useI18n, type Language } from '@/lib/i18n';
import { directoryTrail, itemListNode, pageGraph, SITE_URL, webPageNode } from '@/lib/schema';
import { cn } from '@/lib/utils';

interface OssDirectoryProps {
  modifiedAt?: string;
  title: string; // 首页的大标题，“全部”且没选用途时用
  homeHref: string;
  sub: string;
  industries: OssCategoryView[]; // 第一排的行业标签（前面再加一个“全部”）
  uses: OssCategoryView[]; // 第二排的用途
  projects: OssProjectView[]; // 全部项目
  initialIndustry: string; // 打开页面时选中的行业，'all' 是全部
  initialUse: string; // 打开页面时选中的用途，'all' 是全部
  active?: 'industries'; // 行业页和用途页在顶栏里高亮“分类”
  categoryMatrix?: CategoryMatrixView; // 重点多项目用途页顶部的横向裁决矩阵
  flagshipGuides?: GuideSummary[]; // 首页旗舰一手实证报告（由服务端切片传入）
  homeCosts?: React.ReactNode;
}

// 表头和每一行共用的列。宽屏上四个结论列是固定宽度，左边都留给名字和介绍；窄一些的屏幕上按比例分。
const COLS = 'md:grid-cols-[minmax(0,2.2fr)_repeat(4,minmax(0,1fr))_36px] lg:grid-cols-[minmax(0,1fr)_repeat(4,116px)_36px]';
// 点开后的列表，一行一件事：问题、结论、依据。手机上依据另起一行。
const FACT_ROW = 'grid grid-cols-[1fr_auto] items-baseline gap-x-4 gap-y-1 py-2.5 md:grid-cols-[140px_116px_minmax(0,1fr)]';
const TEXT_LINK = 'py-1 underline decoration-[#CFCFCA] underline-offset-[3px] transition-colors hover:decoration-[var(--ink)]';

export const OssDirectory: React.FC<OssDirectoryProps> = ({
  title,
  homeHref,
  modifiedAt,
  sub,
  industries,
  uses: allUses,
  projects,
  initialIndustry,
  initialUse,
  active,
  categoryMatrix,
  flagshipGuides = [],
  homeCosts,
}) => {
  const { lang, t } = useI18n();
  const o = t.oss;
  const industry = initialIndustry;
  const [use, setUse] = useState(initialUse);
  const [onlyCommercial, setOnlyCommercial] = useState(false);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [touched, setTouched] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const zh = lang === 'zh';
  const topic = industries.find(i => i.id === industry) ?? allUses.find(u => u.id === initialUse);
  const trail = topic && directoryTrail(lang, o.crumb, t.nav.industries, topic);
  const initialPage = topic ? { title: topic.title, sub: topic.description, href: topic.href } : { title, sub, href: homeHref };
  const isHome = initialIndustry === 'all' && initialUse === 'all';

  // The selected use stays shareable on industry pages. Other pages use their existing links.
  const pick = (id: string) => {
    setQuery('');
    if (industry === 'all') return;
    change(() => setUse(id));
    const url = new URL(window.location.href);
    if (id === 'all') url.searchParams.delete('use');
    else url.searchParams.set('use', id);
    window.history.replaceState(null, '', url.pathname + url.search);
  };

  // 行业页挂载时读取 ?use=<slug>
  useEffect(() => {
    if (initialIndustry === 'all') return;
    const fromUrl = new URLSearchParams(window.location.search).get('use');
    if (!fromUrl) return;
    const valid = projects.some((p) => p.industries.includes(initialIndustry) && p.use === fromUrl);
    if (valid) setUse(fromUrl);
    // 仅挂载时执行一次
  }, []);

  const inIndustry = useMemo(() => {
    if (industry === 'all') return projects;
    const own = projects.filter((p) => p.industries.includes(industry));
    const crossing = (p: OssProjectView) => p.scenarios.some((s) => s.id === industry);
    return [...own.filter((p) => !crossing(p)), ...own.filter(crossing)];
  }, [projects, industry]);

  const uses = useMemo(() => allUses.filter((u) => inIndustry.some((p) => p.use === u.id)), [allUses, inIndustry]);

  // 搜索索引：名称、简介、用途、行业场景 + 全部事实卡（商用 / 部署 / 成本 / 注意事项 / 额外依赖）的结论与依据。
  // 视图数据已按当前语言（EN / ZH）本地化，因此 lang === 'zh' 时自动检索中文字段。
  const searchIndex = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of projects) {
      const parts: (string | undefined)[] = [p.name, p.what, p.useLabel];
      const category = allUses.find((item) => item.id === p.use);
      parts.push(category?.label, category?.title);
      for (const item of industries) if (p.industries.includes(item.id)) parts.push(item.label);
      for (const s of p.scenarios) parts.push(s.label, s.text);
      for (const key of Object.keys(p.facts) as (keyof typeof p.facts)[]) {
        const f = p.facts[key];
        parts.push(f.label, f.detail, f.short);
      }
      if (p.needs) parts.push(p.needs.label, p.needs.detail, p.needs.short);
      map.set(p.id, parts.filter(Boolean).join(' \n ').toLowerCase());
    }
    return map;
  }, [projects, allUses, industries]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const pool = q ? projects : inIndustry;
    const matches = pool.filter(
      (p) =>
        (q || use === 'all' || p.use === use) &&
        (!onlyCommercial || p.facts.commercial.verdict === 'good') &&
        (!q || (searchIndex.get(p.id) ?? '').includes(q))
    );
    if (q) {
      // Keep matches in descriptions and audit notes, but show named products first.
      const rank = (p: OssProjectView) => p.name.toLowerCase().includes(q) ? 0 : 1;
      matches.sort((a, b) => rank(a) - rank(b));
    }
    return matches;
  }, [projects, inIndustry, use, onlyCommercial, query, searchIndex]);

  const jsonLd = pageGraph(
    !trail
      ? [
          webPageNode({
            path: homeHref,
            name: title.replace('\n', lang === 'zh' ? '' : ' '),
            description: sub,
            lang: lang as Language,
            dateModified: modifiedAt,
          }),
        ]
      : [
          trail.jsonLd,
          webPageNode({
            path: initialPage.href,
            name: initialPage.title,
            description: initialPage.sub,
            lang: lang as Language,
            dateModified: modifiedAt,
          }),
          ...(shown.length > 0
            ? [
                itemListNode({
                  path: initialPage.href,
                  name: initialPage.title,
                  items: shown.map((p) => ({ name: p.name, url: `${SITE_URL}${p.href}` })),
                }),
              ]
            : []),
        ]
  );

  const tabs = [{ id: 'all', label: o.all, count: projects.length }, ...industries.filter((i) => i.count > 0)];
  const showUseChips = industry !== 'all' && uses.length > 1 && !query.trim();
  const grouped = industry === 'all' && use === 'all' && !query.trim();
  const groups = useMemo(() => {
    if (!grouped) return [{ id: '', label: '', href: '', items: shown }];
    return allUses
      .map((u) => ({ id: u.id, label: u.label, href: u.href, items: shown.filter((p) => p.use === u.id) }))
      .filter((g) => g.items.length > 0);
  }, [grouped, allUses, shown]);

  function change(fn: () => void) {
    setTouched(true);
    fn();
  }

  const directoryTable = (
        <div className={isHome ? "mt-5 rounded-xl border border-[var(--card-border)] bg-white shadow-[0_2px_6px_rgba(20,20,20,0.06)] [overflow:clip] md:mt-6" : styles.directory}>
          {isHome && (
            <div className="flex flex-wrap items-stretch gap-x-6 border-b border-[var(--line)] px-3.5 md:px-[18px]">
              {tabs.map((i) => {
                const isSelected = i.id === industry;
                const href = i.id === 'all' ? homeHref : 'href' in i ? i.href : homeHref;
                return (
                  <Link
                    key={i.id}
                    href={href}
                    aria-current={isSelected ? 'page' : undefined}
                    className={cn(
                      'relative -mb-px inline-flex min-h-12 items-center gap-[7px] whitespace-nowrap text-[15px] transition-colors md:min-h-[52px]',
                      isSelected ? 'font-semibold text-[var(--ink)]' : 'text-[var(--sub)] hover:text-[var(--ink)]'
                    )}
                  >
                    {i.label}
                    {i.count > 0 && <span className="text-[12.5px] font-normal tabular-nums text-[var(--sub)]">{i.count}</span>}
                    {isSelected && (
                      <motion.span
                        layoutId="dir-industry-underline"
                        transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                        aria-hidden="true"
                        className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--accent)]"
                      />
                    )}
                  </Link>
                );
              })}
            </div>
          )}

          <div className={isHome ? 'md:flex md:items-start md:gap-2 md:px-[18px] md:py-3' : styles.filters}>
            {showUseChips && (
              <div className={styles.chips}>
                <span className="mr-1 text-[13px] text-[var(--sub)] md:mr-1.5">{o.pick}</span>
                {[{ id: 'all', label: o.all }, ...uses].map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    aria-pressed={use === u.id}
                    onClick={() => pick(u.id)}
                  >
                    {u.label}
                    <span>
                      {u.id === 'all' ? inIndustry.length : inIndustry.filter((p) => p.use === u.id).length}
                    </span>
                  </button>
                ))}
              </div>
            )}

            <div
              className={isHome ? 'flex min-h-12 items-center justify-between gap-2.5 whitespace-nowrap px-3.5 text-sm md:ml-auto md:min-h-[34px] md:shrink-0 md:px-0' : styles.commercial}
            >
              <label htmlFor="only-commercial-switch" className="cursor-pointer">
                {o.only}
              </label>
              <Switch
                id="only-commercial-switch"
                checked={onlyCommercial}
                onCheckedChange={(checked) => change(() => setOnlyCommercial(checked))}
                aria-label={o.only}
              />
            </div>
          </div>

          <div
            className={cn(
              'sticky top-[var(--header-height)] z-[2] flex min-h-9 items-center border-y border-[var(--card-border)] bg-[var(--wash)] px-3.5 text-[12.5px] font-semibold text-[#141414] md:grid md:min-h-10 md:gap-3 md:px-[18px]',
              COLS
            )}
          >
            <span role="status" aria-live="polite">{o.projectCount(shown.length)}</span>
            {ROW_FACTS.map((key) => (
              <span key={key} className="hidden md:block">
                {o.cols[key]}
              </span>
            ))}
            <span className="hidden md:block" />
          </div>

          {groups.map((g, gi) => (
            <React.Fragment key={g.id || 'rows'}>
              {g.id && (
                <div className={cn('flex items-baseline gap-2 px-3.5 pb-2 pt-4 md:px-[18px]', gi > 0 && 'border-t border-[var(--line)]')}>
                  <Link href={g.href} className="text-[13.5px] font-semibold underline-offset-[3px] hover:underline">
                    {g.label}
                  </Link>
                  <span className="text-[12.5px] text-[var(--sub)]">{g.items.length}</span>
                </div>
              )}
              {g.items.map((p, j) => {
                const i = groups.slice(0, gi).reduce((n, x) => n + x.items.length, 0) + j;
                const isOpen = !!open[p.id];
                const toggle = () => setOpen((prev) => ({ ...prev, [p.id]: !isOpen }));
                const scenario = !query.trim() ? p.scenarios.find((s) => s.id === industry)?.text : undefined;
                const verdict = (key: (typeof ROW_FACTS)[number]) => (
                  <span className="inline-flex max-w-full items-start gap-[7px] text-sm font-medium [&>.dot-status]:mt-1.5">
                    <Dot verdict={p.facts[key].verdict} />
                    <span className="min-w-0 [overflow-wrap:anywhere]">{p.facts[key].short ?? o.short[key][p.facts[key].verdict]}</span>
                  </span>
                );
                return (
                  <div
                    key={p.id}
                    className={cn(
                      touched ? 'swap-in' : i >= 6 ? 'rise' : undefined,
                      (grouped || i > 0) && 'border-t border-[var(--line)]'
                    )}
                    style={
                      touched
                        ? { animationDelay: `${i * 15}ms` }
                        : i >= 6
                          ? { animationDelay: `${Math.min(i - 6, 10) * 24}ms` }
                          : undefined
                    }
                  >
                    <div
                      onClick={toggle}
                      className={cn(
                        'relative grid w-full cursor-pointer grid-cols-2 items-start gap-x-3.5 gap-y-2.5 p-3.5 text-left transition-colors duration-150 hover:bg-[var(--wash)]',
                        'md:min-h-[68px] md:items-center md:gap-3 md:px-[18px] md:py-3',
                        COLS,
                        isOpen && 'bg-[var(--wash)]'
                      )}
                    >
                      <span className={cn('col-span-2 flex min-w-0 items-center gap-3 pr-8 md:pr-0', isOpen ? 'md:col-span-5' : 'md:col-span-1')}>
                        <OssLogo project={p} />
                        <span className="min-w-0">
                          <span className="flex flex-wrap items-center gap-1.5 text-[15.5px] font-semibold leading-[1.3]">
                            <Link href={p.href} onClick={(e) => e.stopPropagation()} className="underline-offset-[3px] hover:underline">
                              {p.name}
                            </Link>
                            {p.handsOn && (
                              <Badge variant="good" className="px-1.5 py-px text-[11px]">
                                {o.handsOn}
                              </Badge>
                            )}
                            {(() => {
                              const pairs =
                                p.comparePairs && p.comparePairs.length > 0
                                  ? p.comparePairs
                                  : p.compareHref && p.compareLabel
                                    ? [{ href: p.compareHref, label: p.compareLabel, tag: o.compareTag }]
                                    : [];
                              return pairs.map((pair) => (
                                <Link
                                  key={pair.href}
                                  href={pair.href}
                                  onClick={(e) => e.stopPropagation()}
                                  className="inline-flex min-h-[24px] items-center gap-0.5 rounded-md border border-[var(--control-border)] bg-[var(--wash)] px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-[var(--sub)] transition-colors hover:border-[var(--ink)] hover:text-[var(--ink)]"
                                >
                                  <span>{pairs.length > 1 ? pair.tag : o.compareTag}</span>
                                  <span className="sr-only"> — {pairs.length > 1 ? pair.label : p.name}</span>
                                  <ArrowRight aria-hidden="true" className="h-2.5 w-2.5" />
                                </Link>
                              ));
                            })()}
                            {!p.confirmed && <span className="text-xs font-normal text-[var(--sub)]">{o.draft}</span>}
                          </span>
                          <span className={cn('block text-[13px] text-[var(--sub)]', !isOpen && (isHome ? 'truncate' : styles.excerpt))}>{scenario ?? p.what}</span>
                          {scenario && isOpen && <span className="mt-0.5 block text-[13px] text-[var(--sub)]">{p.what}</span>}
                        </span>
                      </span>
                      {!isOpen &&
                        ROW_FACTS.map((key) => (
                          <span key={key} className="min-w-0">
                            <span className="block text-xs text-[var(--sub)] md:hidden">{o.cols[key]}</span>
                            {verdict(key)}
                          </span>
                        ))}
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={isOpen ? `project-panel-${p.id}` : undefined}
                        aria-label={lang === 'zh' ? `展开 / 收起 ${p.name} 审计摘要` : `Toggle ${p.name} audit summary`}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggle();
                        }}
                        className="absolute right-1 top-[9px] grid min-h-[36px] min-w-[36px] place-items-center rounded-md text-[var(--sub)] transition-colors hover:text-[var(--ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--ink)] md:static"
                      >
                        <ChevronDown
                          aria-hidden="true"
                          className={cn('h-[18px] w-[18px] transition-transform duration-[250ms]', isOpen && 'rotate-180')}
                        />
                      </button>
                    </div>

                    {isOpen && (
                      <div id={`project-panel-${p.id}`} className="bg-[var(--wash)] px-3.5 pb-[18px] pt-1 md:pl-16 md:pr-[18px]">
                        <dl>
                          {ROW_FACTS.map((key, n) => (
                            <div key={key} className={cn(FACT_ROW, n > 0 && 'border-t border-[var(--line)]')}>
                              <dt className="text-[13px] text-[var(--sub)]">{o.cols[key]}</dt>
                              <dd>{verdict(key)}</dd>
                              <dd className="col-span-full text-[14.5px] md:col-span-1">{p.facts[key].detail ?? p.facts[key].label}</dd>
                            </div>
                          ))}
                          {p.needs && (
                            <div className={cn(FACT_ROW, 'border-t border-[var(--line)]')}>
                              <dt className="col-span-full text-[13px] text-[var(--sub)] md:col-span-1">{o.needs}</dt>
                              <dd className="col-span-full text-[14.5px] md:col-[2/-1]">{p.needs.detail ?? p.needs.label}</dd>
                            </div>
                          )}
                          {p.facts.caveats.verdict !== 'pending' && (
                            <div className={cn(FACT_ROW, 'border-t border-[var(--line)]')}>
                              <dt className="col-span-full text-[13px] font-semibold text-[var(--warn-text)] md:col-span-1">
                                {o.questions.caveats}
                              </dt>
                              <dd className="col-span-full text-[14.5px] md:col-[2/-1]">{p.facts.caveats.detail ?? p.facts.caveats.label}</dd>
                            </div>
                          )}
                        </dl>
                        <div className="flex flex-wrap gap-x-[18px] gap-y-1 border-t border-[var(--line)] pt-2 text-[13.5px]">
                          <Link href={p.href} className={TEXT_LINK}>
                            {o.seeSources}
                            <span className="sr-only"> — {p.name}</span>
                          </Link>
                          {(p.comparePairs && p.comparePairs.length > 0
                            ? p.comparePairs
                            : p.compareHref && p.compareLabel
                              ? [{ href: p.compareHref, label: p.compareLabel, tag: o.compareTag }]
                              : []
                          ).map((pair) => (
                            <Link key={pair.href} href={pair.href} className={TEXT_LINK}>
                              {pair.label}
                            </Link>
                          ))}
                          {p.homepage && (
                            <a
                              href={p.homepage}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={TEXT_LINK}
                            >
                              {o.site}
                              <span className="sr-only"> — {p.name}</span>
                            </a>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </React.Fragment>
          ))}

          {shown.length === 0 && (
            <div className={styles.empty}>
              {inIndustry.length === 0 && !query.trim() ? o.emptyCategory : o.empty}
              {(onlyCommercial || query) && (
                <button type="button" className="bs-link" onClick={() => {
                  setOnlyCommercial(false);
                  setQuery('');
                  searchRef.current?.focus();
                }}>{zh ? '重置搜索与商用筛选' : 'Clear search and commercial filter'}</button>
              )}
            </div>
          )}
        </div>
  );

  return (
    <div className="flex flex-1 flex-col text-[15px] leading-[1.6]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <Navbar active={active} />

      <main id="main-content" className={isHome ? 'flex-1' : styles.page}>
        {isHome ? (
          <>
            <HomeHero title={title} sub={sub} projects={projects} categoryCount={uses.length}
              searchRef={searchRef} query={query} onSearch={(value) => change(() => setQuery(value))} />
            {query.trim() && (
              <section id="projects" tabIndex={-1} className="bs-shell pb-10" aria-label={lang === 'zh' ? '搜索结果' : 'Search results'}>
                <div className="flex items-center justify-between gap-4">
                  <h2 role="status" className="text-xl font-semibold">{o.projectCount(shown.length)}</h2>
                  <button type="button" className="bs-link" onClick={() => {
                    setQuery('');
                    searchRef.current?.focus();
                  }}>{lang === 'zh' ? '清空搜索' : 'Clear search'}</button>
                </div>
                {directoryTable}
              </section>
            )}
            {homeCosts}
            {!query.trim() && <HomeDirectory projects={projects}>{directoryTable}</HomeDirectory>}
          </>
        ) : (
          topic && trail && <>
            <DirectoryIntro topic={topic} parent={trail.parent} industry={industry !== 'all'} uses={uses}
              projects={industry === 'all' ? projects.filter(p => p.use === initialUse) : inIndustry}
              hasMatrix={!!categoryMatrix} onPick={id => { setOnlyCommercial(false); pick(id); }} />
            <div className={styles.band}>
              <div className="bs-shell">
                {categoryMatrix && <CategoryComparison matrix={categoryMatrix} />}
                <section id="project-list" className={styles.section} tabIndex={-1} aria-labelledby="listing-heading">
                  <div className={styles.tools}>
                    <h2 id="listing-heading" className={review.heading}>
                      {query.trim() ? (zh ? '全站搜索结果' : 'Sitewide results') : (zh ? '项目列表' : 'Project directory')}
                    </h2>
                    <LibrarySearch id="oss-directory-search" inputRef={searchRef} shortcut value={query}
                      placeholder={zh ? `搜索全站 ${projects.length} 个项目` : `Search all ${projects.length} projects`}
                      onChange={value => change(() => setQuery(value))} />
                  </div>
                  {directoryTable}
                </section>
                <nav className={styles.industries} aria-label={zh ? '按行业浏览' : 'Browse by industry'}>
                  <Link className="bs-link" href={homeHref}>{zh ? '所有项目' : 'All projects'}</Link>
                  {industries.filter(i => i.count).map(i => (
                    <Link key={i.id} href={i.href} aria-current={i.id === industry ? 'page' : undefined}>
                      {i.label}<ArrowRight size={15} aria-hidden />
                    </Link>
                  ))}
                </nav>
              </div>
            </div>
          </>
        )}

        <div className="bs-shell">
        {industry === 'all' && use === 'all' && !query.trim() && flagshipGuides.length > 0 && (
          <section aria-labelledby="flagship-audits-heading" className="mt-12">
            <h2 id="flagship-audits-heading" className="bs-title">
              {lang === 'zh' ? '实测与指南' : 'Research and guides'}
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              {flagshipGuides.map((fg) => (
                <Link
                  key={fg.slug}
                  href={fg.href}
                  className="group flex flex-col justify-between gap-4 rounded-[var(--radius-card)] border border-[var(--card-border)] p-5 transition-colors hover:bg-[var(--wash)]"
                >
                  <div className="min-w-0">
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px] font-medium tabular-nums text-[var(--muted)]">
                      <span>{fg.docId}</span>
                      <time dateTime={fg.updatedAt}>{fg.updatedAt}</time>
                    </div>
                    <div className="mt-1 text-[15px] font-semibold leading-[1.35] text-[var(--ink)] group-hover:underline group-hover:underline-offset-4">
                      {fg.title}
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[var(--ink)]">
                    <span>{t.guides.readReport}</span>
                    <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" />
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
