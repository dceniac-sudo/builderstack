'use client';
import React, { useEffect, useRef, useState } from 'react';
import Link from './SiteLink';
import { useTabIndicator } from './motion/useTabIndicator';
import { ArrowUpRight, BadgeCheck, ChevronRight, type LucideIcon } from 'lucide-react';
import { localePath, useI18n } from '@/lib/i18n';
import styles from './Review.module.css';

type Crumb = { label: string; href: string };

export function ReviewTrail({ parents, current, checked, children }: { parents: Crumb[]; current: string; checked?: string; children?: React.ReactNode }) {
  const { lang, t } = useI18n();
  return (
    <div className={styles.trail}>
      <nav aria-label={lang === 'zh' ? '面包屑导航' : 'Breadcrumb'}>
        {[{ label: t.oss.crumb, href: localePath(lang, '/') }, ...parents].map((part) => (
          <React.Fragment key={part.href}>
            <Link href={part.href}>{part.label}</Link>
            <ChevronRight size={14} aria-hidden />
          </React.Fragment>
        ))}
        <span aria-current="page">{current}</span>
      </nav>
      {children || (
        <Link className={styles.checked} href={localePath(lang, '/about/')} title={t.oss.howWeVerifyLink}>
          <BadgeCheck size={17} aria-hidden />
          {checked ? <>{t.oss.checkedPrefix} <time dateTime={checked}>{checked}</time></> : t.nav.methodology}
          <ArrowUpRight size={15} aria-hidden />
        </Link>
      )}
    </div>
  );
}

type Jump = { id: string; label: string; compact?: string; icon: LucideIcon };

export function ReviewNav({ links, children }: { links: Jump[]; children?: React.ReactNode }) {
  const { lang } = useI18n();
  const nav = useRef<HTMLElement>(null);
  const [selected, setSelected] = useState('');
  const tabList = useTabIndicator(selected);
  const ids = links.map((link) => link.id).join(' ');

  useEffect(() => {
    const bar = nav.current;
    if (!bar || !ids) return;
    const idList = ids.split(' ');
    let frame = 0;
    const readPosition = () => {
      frame = 0;
      const line = bar.getBoundingClientRect().bottom + 84;
      const active = idList
        .map((id) => document.getElementById(id))
        .filter((section): section is HTMLElement => Boolean(section && section.getBoundingClientRect().top <= line))
        .pop();
      setSelected(active?.id ?? '');
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(readPosition); };
    const changes = new ResizeObserver(queue);
    changes.observe(document.body);
    readPosition();
    window.addEventListener('scroll', queue, { passive: true });
    return () => {
      window.removeEventListener('scroll', queue);
      changes.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [ids]);

  useEffect(() => {
    const list = tabList.current;
    const target = list?.querySelector<HTMLElement>('[aria-current]');
    if (!list || !target) return;
    const offset = target.getBoundingClientRect().left - list.getBoundingClientRect().left;
    if (offset < 0 || offset + target.offsetWidth > list.clientWidth) {
      list.scrollLeft += offset - (list.clientWidth - target.offsetWidth) / 2;
    }
  }, [selected, tabList]);

  if (!links.length) return null;
  return (
    <nav ref={nav} className={styles.nav} aria-label={lang === 'zh' ? '本页内容' : 'On this page'}>
      <div className={`bs-shell ${styles.navInner}`}>
        <div className={`bs-tabs ${styles.tabs}`} role="list" ref={tabList}>
          {links.map(({ id, label, compact, icon: Icon }) => (
            <div role="listitem" key={id}>
              <a href={'#' + id} aria-current={(selected || links[0].id) === id ? 'location' : undefined}>
                <Icon size={18} strokeWidth={1.8} aria-hidden />
                {compact && lang === 'en' ? (
                  <>
                    <span className={styles.fullLabel}>{label}</span>
                    <span className={styles.shortLabel}>{compact}</span>
                  </>
                ) : label}
              </a>
            </div>
          ))}
        </div>
        {children}
      </div>
    </nav>
  );
}
