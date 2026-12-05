'use client';

import React from 'react';
import { MotionConfig } from 'framer-motion';
import { I18nProvider, Language, type NavCounts } from '@/lib/i18n';

// 每个页面的语言在构建时就定了：英文页面传 en，/zh 下的页面传 zh
export const Providers: React.FC<{
  lang: Language;
  navCounts?: NavCounts;
  children: React.ReactNode;
}> = ({ lang, navCounts, children }) => (
  <MotionConfig reducedMotion="user">
    <I18nProvider lang={lang} navCounts={navCounts}>
      {children}
    </I18nProvider>
  </MotionConfig>
);
