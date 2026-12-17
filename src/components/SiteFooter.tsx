'use client';

import React from 'react';
import Link from './SiteLink';
import { usePathname } from 'next/navigation';
import { translatedLocation } from '@/lib/i18n-path';
import { Logo } from '@/components/Logo';
import { useI18n, localePath, SPONSOR_EMAIL, SUBSTACK_URL, X_HANDLE } from '@/lib/i18n';

// 全站共用的页脚。联系入口为 sponsor@dceniac.com 与 X，另挂 /about/ 方法论、/guides/ 与 /rss.xml。
export const SiteFooter: React.FC = () => {
  const { lang, t, setLang } = useI18n();
  const otherLanguage = lang === 'en' ? 'zh' : 'en';
  const languageTag = otherLanguage === 'zh' ? 'zh-CN' : 'en';
  const translatedPage = translatedLocation(otherLanguage, usePathname());

  return (
    <footer className="mt-16 border-t border-[var(--line)] bg-[var(--wash)] sm:mt-20">
      <div className="bs-shell flex flex-wrap items-start justify-between gap-x-8 gap-y-4 py-9 text-[13px] text-[var(--muted)]">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 font-medium text-[var(--ink)]">
            <Logo size={20} decorative />
            <span>{t.footer.copyright}</span>
          </div>
          <p className="max-w-[460px] text-[12px] leading-[1.5] text-[var(--muted)]">{t.footer.disclaimer}</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-0.5">
          <a href={translatedPage} hrefLang={languageTag} lang={languageTag} className="inline-flex min-h-[26px] items-center hover:text-[var(--ink)]"
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              setLang(otherLanguage);
            }}>
            {otherLanguage === 'zh' ? '简体中文' : 'English'}
          </a>
          <Link href={localePath(lang, '/about/')} className="inline-flex min-h-[26px] items-center hover:text-[var(--ink)]">
            {t.footer.about}
          </Link>
          <Link href={localePath(lang, '/guides/')} className="inline-flex min-h-[26px] items-center hover:text-[var(--ink)]">
            {t.footer.guides}
          </Link>
          <a href={SUBSTACK_URL} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[26px] items-center hover:text-[var(--ink)]">
            {t.nav.watch}
          </a>
          <a href="/rss.xml" className="inline-flex min-h-[26px] items-center hover:text-[var(--ink)]">
            {t.footer.rss}
          </a>
          <a href={`mailto:${SPONSOR_EMAIL}`} className="inline-flex min-h-[26px] items-center hover:text-[var(--ink)]">
            {SPONSOR_EMAIL}
          </a>
          <a
            href={`https://x.com/${X_HANDLE}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[26px] items-center hover:text-[var(--ink)]"
          >
            X @{X_HANDLE}
          </a>
        </div>
      </div>
    </footer>
  );
};
