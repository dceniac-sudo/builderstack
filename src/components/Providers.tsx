'use client';

import React from 'react';
import { I18nProvider, Language, type NavCounts } from '@/lib/i18n';

// 每个页面的语言在构建时就定了：英文页面传 en，/zh 下的页面传 zh
export const Providers: React.FC<{
  lang: Language;
  navCounts?: NavCounts;
  children: React.ReactNode;
}> = ({ lang, navCounts, children }) => {
  React.useEffect(() => {
    // Let the browser restore a reload or deep link instantly. Capture the first
    // click (including keyboard activation) before the link's default action.
    const root = document.documentElement;
    const enable = () => { root.dataset.scrollBehavior = 'smooth'; };
    document.addEventListener('click', enable, { capture: true, once: true });
    return () => {
      document.removeEventListener('click', enable, true);
      delete root.dataset.scrollBehavior;
    };
  }, []);

  return (
    <I18nProvider lang={lang} navCounts={navCounts}>
      {children}
    </I18nProvider>
  );
};
