'use client';

import React, { useId } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { ExternalLink, Quote, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export const FadeUp: React.FC<{
  children: React.ReactNode;
  delay?: number;
  className?: string;
  as?: 'div' | 'section' | 'article';
  id?: string;
}> = ({ children, delay = 0, className, as = 'div', id }) => {
  const Comp = as === 'section' ? 'section' : as === 'article' ? 'article' : 'div';
  const style = delay > 0 ? { animationDelay: `${Math.round(delay * 1000)}ms` } : undefined;
  return (
    <Comp id={id} style={style} className={cn('rise', className)}>
      {children}
    </Comp>
  );
};

export const ReadingProgressBar: React.FC<{ className?: string }> = ({ className }) => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 320, damping: 32, restDelta: 0.001 });

  return (
    <div
      aria-hidden="true"
      className={cn('pointer-events-none fixed left-0 right-0 top-0 z-50 h-[2px] bg-transparent', className)}
    >
      <motion.div
        style={{ scaleX, transformOrigin: '0% 50%' }}
        className="h-full w-full bg-[var(--ink)]"
      />
    </div>
  );
};

export const AnimatedBar: React.FC<{
  percent: number;
  tone?: 'ink' | 'muted' | 'good' | 'warn';
  className?: string;
}> = ({ percent, tone = 'ink', className }) => {
  const clamped = Math.max(4, Math.min(100, percent));
  return (
    <div className={cn('bar-track h-2 w-full overflow-hidden rounded-full bg-[#F4F4F1]', className)}>
      <motion.div
        initial={{ scaleX: 0 }}
        animate={{ scaleX: clamped / 100 }}
        style={{ transformOrigin: '0% 50%' }}
        transition={{ type: 'spring', stiffness: 280, damping: 30 }}
        className={cn(
          'bar-fill h-full w-full rounded-full',
          tone === 'ink' && 'bg-[var(--ink)]',
          tone === 'muted' && 'bg-[#737370]',
          tone === 'good' && 'bg-[var(--good)]',
          tone === 'warn' && 'bg-[var(--warn)]'
        )}
      />
    </div>
  );
};

export interface SourceCitationData {
  label: string;
  url: string;
  date: string;
  quote: string;
  sponsored?: boolean;
}

export const SourceCitationPill: React.FC<{
  citation: SourceCitationData;
  lang?: 'en' | 'zh';
}> = ({ citation, lang = 'en' }) => {
  const rawId = useId();
  const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const popoverId = `src-pop-${safeId}`;
  const anchorName = `--src-anchor-${safeId}`;
  const rel = citation.sponsored ? 'sponsored noopener noreferrer' : 'noopener noreferrer';
  const heading = lang === 'zh' ? '一手原文摘录' : 'PRIMARY SOURCE';
  const checkedLabel = lang === 'zh' ? `核对 ${citation.date}` : `Checked ${citation.date}`;
  const verifyLabel = lang === 'zh' ? '核对原文' : 'Verify URL';
  const closeLabel = lang === 'zh' ? '关闭出处摘录' : 'Close source citation';
  const triggerAria =
    lang === 'zh'
      ? `${citation.label} — 查看一手出处摘录`
      : `${citation.label} — inspect primary source quote`;

  return (
    <span className="inline-flex items-center">
      <button
        type="button"
        popoverTarget={popoverId}
        aria-label={triggerAria}
        style={{ anchorName } as React.CSSProperties}
        className="inline-flex min-h-[26px] items-center gap-1 rounded-md border border-[var(--control-border)] bg-[var(--wash)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--sub)] transition-colors hover:border-[var(--ink)] hover:text-[var(--ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ink)]"
      >
        <Quote aria-hidden="true" className="h-2.5 w-2.5 opacity-75" />
        <span>{citation.label}</span>
      </button>

      <div
        id={popoverId}
        popover="auto"
        style={{ positionAnchor: anchorName } as React.CSSProperties}
        className="source-citation-popover w-[min(320px,calc(100vw-2rem))] rounded-xl border border-[var(--control-border)] bg-white p-3.5 text-left text-[12.5px] leading-[1.55] text-[var(--ink)] shadow-[0_12px_32px_rgba(20,20,20,0.16)]"
      >
        <div className="flex items-center justify-between gap-2 font-mono text-[10.5px] font-medium text-[var(--sub)]">
          <span>{heading}</span>
          <div className="flex items-center gap-2">
            <span>{checkedLabel}</span>
            <button
              type="button"
              popoverTarget={popoverId}
              popoverTargetAction="hide"
              aria-label={closeLabel}
              className="inline-flex h-6 w-6 items-center justify-center rounded-md text-[var(--sub)] transition-colors hover:bg-[var(--wash)] hover:text-[var(--ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--ink)]"
            >
              <X aria-hidden="true" className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
        <p className="mt-1.5 text-[12.5px] leading-[1.5] text-[var(--ink)]">{citation.quote}</p>
        <a
          href={citation.url}
          target="_blank"
          rel={rel}
          className="mt-2.5 inline-flex min-h-[28px] items-center gap-1 font-mono text-[11.5px] font-medium text-[var(--ink)] underline decoration-[var(--control-border)] underline-offset-2 hover:decoration-[var(--ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
        >
          <span>{verifyLabel}</span>
          <ExternalLink aria-hidden="true" className="h-3 w-3" />
        </a>
      </div>
    </span>
  );
};
