'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useI18n, type Language } from '@/lib/i18n';
import { cn } from '@/lib/utils';

export const LanguageToggle: React.FC = () => {
  const { lang, setLang } = useI18n();
  const options: { id: Language; label: string; ariaLabel: string; langAttr: string }[] = [
    { id: 'en', label: 'EN', ariaLabel: 'EN (English)', langAttr: 'en' },
    {
      id: 'zh',
      label: lang === 'zh' ? '中文' : 'ZH',
      ariaLabel: lang === 'zh' ? '中文 (Chinese)' : 'ZH (Chinese)',
      langAttr: 'zh-CN',
    },
  ];

  return (
    <div
      role="group"
      aria-label={lang === 'zh' ? '切换语言' : 'Language switch'}
      className="relative flex items-center rounded-lg border border-[var(--control-border)] bg-[#F5F5F2] p-0.5 font-mono text-xs"
    >
      {options.map((opt) => {
        const active = lang === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            lang={opt.langAttr}
            onClick={() => setLang(opt.id)}
            aria-pressed={active}
            aria-label={opt.ariaLabel}
            className={cn(
              'relative z-10 inline-flex min-h-[28px] items-center justify-center rounded-md px-2 py-1 text-[11px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ink)]',
              active ? 'text-[#141414]' : 'text-[var(--muted)] hover:text-[#2E2E2B]'
            )}
          >
            {active && (
              <motion.span
                layoutId="lang-toggle-pill"
                transition={{ type: 'spring', stiffness: 480, damping: 35 }}
                aria-hidden="true"
                className="absolute inset-0 -z-10 rounded-md border border-[#D4D4D0] bg-white shadow-sm forced-colors:border-[Highlight]"
              />
            )}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
};
