'use client';

import { ChevronDown, Globe } from 'lucide-react';
import { useI18n, type Language } from '@/lib/i18n';

export function LanguageToggle() {
  const { lang, setLang } = useI18n();
  return (
    <label className="relative inline-flex min-h-11 items-center gap-1.5 rounded-md focus-within:outline focus-within:outline-2 focus-within:outline-offset-2">
      <Globe size={19} strokeWidth={1.8} aria-hidden />
      <span aria-hidden>{lang === 'zh' ? '中文' : 'EN'}</span>
      <ChevronDown size={16} aria-hidden />
      <select
        aria-label={lang === 'zh' ? '切换语言' : 'Switch language'}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        value={lang}
        onChange={(event) => setLang(event.target.value as Language)}
      >
        <option value="en" lang="en">English</option>
        <option value="zh" lang="zh-CN">简体中文</option>
      </select>
    </label>
  );
}
