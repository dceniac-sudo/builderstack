'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import Link from './SiteLink';
import { useTabIndicator } from './motion/useTabIndicator';
import { ArrowUpRight, Menu, Rss, X } from 'lucide-react';
import { LanguageToggle } from '@/components/LanguageToggle';
import { Logo } from '@/components/Logo';
import { useI18n, localePath, SUBSTACK_URL } from '@/lib/i18n';
import { cn } from '@/lib/utils';

function sectionFor(path: string, atCalculator: boolean) {
  if (path === '/' && atCalculator) return 'costs';
  if (path.startsWith('/oss/vs/')) return 'comparisons';
  if (path.startsWith('/guides/')) return 'guides';
  if (path === '/about/') return 'about';
  return 'industries';
}

export function Navbar() {
  const { lang, t, navCounts } = useI18n();
  const path = usePathname().replace(/^\/zh(?=\/|$)/, '').replace(/\/?$/, '/');
  const [open, setOpen] = React.useState(false);
  const [atCalculator, setAtCalculator] = React.useState(false);
  const menuButton = React.useRef<HTMLButtonElement>(null);
  const zh = lang === 'zh';
  const active = sectionFor(path, atCalculator);
  const [current, highlight] = React.useOptimistic<string>(active);
  const bar = useTabIndicator(current);
  const items = [
    { id: 'industries', href: '/oss/', label: zh ? '项目目录' : 'Directory' },
    { id: 'comparisons', href: '/oss/vs/', label: t.nav.comparisons, count: navCounts.comparisons },
    { id: 'costs', href: '/#calculators', label: zh ? '成本计算器' : 'Cost calculators' },
    { id: 'guides', href: '/guides/', label: t.nav.guides, count: navCounts.guides },
    { id: 'about', href: '/about/', label: t.nav.methodology },
  ];

  React.useLayoutEffect(() => {
    setOpen(false);
    if (path !== '/') {
      setAtCalculator(false);
      return;
    }
    const section = document.getElementById('calculators');
    if (!section) return;
    // Keep the activation line just below the sticky header, even on wide screens.
    const header = bar.current!;
    let observer: IntersectionObserver;
    const observe = () => {
      const line = header.offsetHeight + 40;
      observer?.disconnect();
      observer = new IntersectionObserver(([entry]) => setAtCalculator(entry.isIntersecting), {
        rootMargin: `-${line}px 0px -${Math.max(0, window.innerHeight - line - 1)}px 0px`,
      });
      observer.observe(section);
    };
    setAtCalculator(location.hash === '#calculators');
    observe();
    window.addEventListener('resize', observe);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', observe);
    };
  }, [bar, path]);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    const desktop = window.matchMedia('(min-width: 900px)');
    const close = () => setOpen(false);
    const header = menuButton.current?.closest('header');
    const closeOutside = (event: Event) => {
      if (event.target instanceof Node && !header?.contains(event.target)) close();
    };
    desktop.addEventListener('change', close);
    window.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    return () => {
      desktop.removeEventListener('change', close);
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
    };
  }, [open]);

  const link = (item: typeof items[number], mobile = false) => {
    const selected = item.id === current;
    const about = item.id === 'about';
    const props = {
      href: localePath(lang, item.href),
      onNavigate: () => {
        setOpen(false);
        // Prime the home section before the route commits so that the underline
        // never targets Directory between the click and the first scroll reading.
        if (item.id === 'costs') setAtCalculator(true);
        // Respond during the route transition, then defer to the committed URL.
        React.startTransition(() => highlight(item.id));
      },
      'aria-current': selected ? 'location' as const : undefined,
      className: cn(
        'flex items-center whitespace-nowrap transition-colors hover:text-[var(--ink)]',
        selected ? 'text-[var(--ink)]' : 'text-[var(--sub)]',
        mobile ? selected && 'font-semibold' : 'font-[520]',
        mobile ? 'min-h-12 justify-between' : 'h-full gap-1 border-b-4 pt-1',
        !mobile && 'border-transparent'
      ),
    };
    const content = <>
      {item.label}
      {item.count !== undefined && <span className={mobile ? 'text-sm text-[var(--muted)]' : 'sr-only'}> ({item.count})</span>}
      {about && <ArrowUpRight size={17} aria-hidden />}
    </>;
    return <Link key={item.id} {...props}>{content}</Link>;
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[var(--card-border)] bg-white text-[15px] leading-[1.6]">
      <div ref={bar} className="bs-shell bs-tabs bs-primary flex h-[var(--header-height)] items-center justify-between gap-2 tracking-[-0.018em] min-[970px]:text-base">
        <Link href={localePath(lang, '/')} className="flex items-center gap-2.5"
          onNavigate={() => { setOpen(false); setAtCalculator(false); }}>
          <Logo size={29} decorative className="shrink-0" />
          <span className="text-lg font-[670] tracking-[-0.032em] sm:text-xl">BuilderStack</span>
        </Link>
        <nav aria-label={zh ? '主导航' : 'Primary'} className="hidden h-full items-center gap-[clamp(20px,3.25vw,40px)] min-[900px]:flex">
          {items.slice(0, -1).map((item) => link(item))}
        </nav>
        <div className="flex h-full items-center gap-1 min-[900px]:gap-[clamp(16px,2.4vw,30px)]">
          <LanguageToggle onOpen={() => setOpen(false)} />
          <div className="hidden h-7 border-l border-[var(--card-border)] min-[900px]:block" />
          <div className="hidden h-full min-[900px]:flex">{link(items[items.length - 1])}</div>
          <button
            type="button" ref={menuButton} aria-expanded={open} aria-controls="mobile-nav-panel"
            aria-label={zh ? (open ? '关闭菜单' : '打开菜单') : open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
            className="-mr-2 flex size-11 items-center justify-center rounded-lg hover:bg-[var(--wash)] min-[900px]:hidden"
          >
            {open ? <X aria-hidden size={22} /> : <Menu aria-hidden size={22} />}
          </button>
        </div>
      </div>
      <nav id="mobile-nav-panel" hidden={!open} aria-label={zh ? '移动端导航' : 'Mobile'}
        className="bs-shell swap-in absolute inset-x-0 top-full max-h-[calc(100dvh-var(--header-height))] divide-y divide-[var(--line)] overflow-y-auto border-y border-[var(--line)] bg-white shadow-lg min-[900px]:hidden">
        {items.map((item) => link(item, true))}
        <div className="flex gap-6 py-3 text-sm">
          <a href="/rss.xml" className="inline-flex items-center gap-2"><Rss size={16} aria-hidden /> RSS</a>
          <a href={SUBSTACK_URL} target="_blank" rel="noopener noreferrer">{t.nav.watch}</a>
        </div>
      </nav>
    </header>
  );
}
