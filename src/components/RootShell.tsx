import React from 'react';
import { Providers } from '@/components/Providers';
import { Navbar } from '@/components/Navbar';
import { guideSummaries } from '@/data/guides';
import { ossVsSlugs } from '@/data/oss-vs';
import type { Language } from '@/lib/i18n';

// 只放在英文页面里，在页面绘制之前运行：访客上次自己选了中文，就直接换到同一页面的中文地址。
// 没选过的访客一律看英文，不按浏览器语言猜（作者 2026-10-11 定：默认是英文页面）。
const REDIRECT_TO_ZH = `(function(){try{if(localStorage.getItem('builderstack_lang')==='zh'){document.documentElement.style.visibility='hidden';location.replace('/zh'+location.pathname+location.search+location.hash);}}catch(e){}})();`;

// 英文和中文各有一套根布局，都用这个外壳。两套根布局之间跳转时浏览器会整页加载，
// 所以切换语言等于打开另一个语言的页面，不存在页面内容中途变化的问题。
export function RootShell({ lang, children }: { lang: Language; children: React.ReactNode }) {
  const skipLabel = lang === 'zh' ? '跳到正文' : 'Skip to main content';
  const navCounts = {
    comparisons: ossVsSlugs().length,
    guides: guideSummaries('en').length,
  };

  return (
    <html lang={lang === 'zh' ? 'zh-CN' : 'en'}>
      <head>
        <link
          rel="preload"
          href="/fonts/geist-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/geist-mono-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        {lang === 'en' && <script dangerouslySetInnerHTML={{ __html: REDIRECT_TO_ZH }} />}
      </head>
      <body className="flex min-h-dvh flex-col bg-[var(--canvas)] text-[var(--ink)] antialiased">
        <a href="#main-content" className="skip-link">
          {skipLabel}
        </a>
        <Providers lang={lang} navCounts={navCounts}>
          <Navbar />
          {children}
        </Providers>
      </body>
    </html>
  );
}
