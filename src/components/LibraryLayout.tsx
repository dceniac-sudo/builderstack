'use client';

import type { ReactNode, RefObject } from 'react';
import { CalendarDays, Search, X } from 'lucide-react';
import { ReviewTrail } from './ReviewLayout';
import { useI18n } from '@/lib/i18n';
import review from './Review.module.css';
import styles from './Library.module.css';

interface IntroProps {
  parents?: { label: string; href: string }[];
  current: string;
  title: string;
  description: string;
  updated?: string;
  children: ReactNode;
  aside: ReactNode;
}

export function LibraryIntro({ parents = [], current, title, description, updated, children, aside }: IntroProps) {
  const { lang } = useI18n();
  return (
    <div className="bs-shell">
      <ReviewTrail parents={parents} current={current}>
        {updated && (
          <span className={styles.updated}>
            <CalendarDays size={16} aria-hidden />
            {lang === 'zh' ? '更新于' : 'Updated'} <time dateTime={updated}>{updated}</time>
          </span>
        )}
      </ReviewTrail>
      <header className={`${review.lead} ${styles.intro}`}>
        <div className={review.copy}>
          <h1 className={`${review.title} ${styles.title}`} data-long={title.length > (lang === 'zh' ? 26 : 65)}>
            {lang === 'zh' && title.includes('能拿来用的')
              ? title.split(/(能拿来用的|开源项目)/).map((part, i) => part && <span className="inline-block max-w-full" key={i}>{part}</span>)
              : title}
          </h1>
          <p className={review.description}>{description}</p>
          {children}
        </div>
        <div className={`${review.summary} ${styles.panel}`}>{aside}</div>
      </header>
    </div>
  );
}

interface SearchProps {
  id: string;
  placeholder: string;
  value: string;
  onChange: (text: string) => void;
  inputRef: RefObject<HTMLInputElement | null>;
  shortcut?: boolean;
}

export function LibrarySearch({ id, placeholder, value, onChange, inputRef, shortcut }: SearchProps) {
  const { lang } = useI18n();
  return (
    <search className={styles.search}>
      <Search size={19} aria-hidden />
      <input id={id} name="q" type="search" ref={inputRef} value={value} onChange={e => onChange(e.target.value)}
        placeholder={placeholder} aria-label={placeholder} aria-keyshortcuts={shortcut ? 'Control+K Meta+K' : undefined} />
      {value ? (
        <button type="button" aria-label={lang === 'zh' ? '清空搜索' : 'Clear search'}
          onClick={() => { onChange(''); inputRef.current?.focus(); }}>
          <X size={18} aria-hidden />
        </button>
      ) : shortcut && <kbd aria-hidden>⌘ K</kbd>}
    </search>
  );
}
