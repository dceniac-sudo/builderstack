'use client';

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import styles from './LanguageToggle.module.css';

const languages = [
  { id: 'en', tag: 'en', name: 'English', short: 'EN' },
  { id: 'zh', tag: 'zh-CN', name: '简体中文', short: '中文' },
] as const;

export function LanguageToggle({ onOpen }: { onOpen: () => void }) {
  const { lang, setLang } = useI18n();
  const current = lang === 'zh' ? 1 : 0;
  const label = lang === 'zh' ? '切换语言' : 'Switch language';
  const [cursor, setCursor] = useState<number | null>(null);
  const open = cursor !== null;
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const items = useRef<Array<HTMLButtonElement | null>>([]);

  useLayoutEffect(() => {
    if (cursor !== null) items.current[cursor]?.focus({ preventScroll: true });
  }, [cursor]);

  useEffect(() => {
    if (!open) return;
    const dismiss = (event: Event) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setCursor(null);
    };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
    };
  }, [open]);

  function close() {
    setCursor(null);
    trigger.current?.focus({ preventScroll: true });
  }

  function handleKey(event: KeyboardEvent) {
    const { key } = event;
    if (open && (key === 'Escape' || (key === 'Tab' && event.shiftKey))) {
      event.preventDefault();
      close();
      return;
    }
    if (key !== 'ArrowUp' && key !== 'ArrowDown' && !(open && (key === 'Home' || key === 'End'))) return;
    event.preventDefault();
    if (!open) onOpen();
    const last = languages.length - 1;
    if (key === 'Home' || key === 'End') setCursor(key === 'Home' ? 0 : last);
    else if (cursor === null) setCursor(key === 'ArrowUp' ? last : 0);
    else setCursor((cursor + (key === 'ArrowUp' ? -1 : 1) + languages.length) % languages.length);
  }

  return (
    <div className={styles.root} ref={root} onKeyDown={handleKey}>
      <button
        ref={trigger} type="button" className={styles.trigger}
        aria-label={label} aria-haspopup="menu" aria-expanded={open}
        aria-controls={open ? 'language-menu' : undefined}
        onClick={() => {
          if (open) return close();
          onOpen();
          setCursor(current);
        }}
      >
        <Globe size={17} strokeWidth={1.8} aria-hidden />
        {languages[current].short}
        <ChevronDown size={15} className={styles.chevron} aria-hidden />
      </button>
      {open && (
        <div id="language-menu" role="menu" aria-label={label} className={styles.menu}>
          {languages.map(({ id, tag, name }, index) => (
            <button
              key={id} ref={item => { items.current[index] = item; }}
              type="button" role="menuitemradio" aria-checked={lang === id} lang={tag}
              tabIndex={-1} onClick={() => { close(); setLang(id); }}
            >
              {name}
              {lang === id && <Check size={17} strokeWidth={2.4} aria-hidden />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
