'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, Link2, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { localePath, SPONSOR_EMAIL, useI18n } from '@/lib/i18n';
import { quoteText, type Estimate, type Inputs } from '@/lib/livekit';
import { quoteHash, reviewDraft } from '@/lib/livekit-quote';

type Action = 'link' | 'summary' | 'request';
type Props = { inputs: Inputs; result: Estimate } | null;

const control = 'mt-1.5 w-full rounded-lg border border-[var(--control-border)] bg-white px-3 py-2.5 text-base font-normal text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)] sm:text-sm';

export function LiveKitQuoteActions({ quote }: { quote: Props }) {
  const { lang } = useI18n();
  const zh = lang === 'zh';
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState('');
  const [reply, setReply] = useState('');
  const [copied, setCopied] = useState<Action | null>(null);
  const [manual, setManual] = useState<Action | null>(null);
  const [origin, setOrigin] = useState('');
  const notesRef = useRef<HTMLTextAreaElement>(null);
  const fallbackRef = useRef<HTMLTextAreaElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => { setOrigin(window.location.origin); }, []);
  const url = quote ? origin + localePath(lang, '/oss/livekit/') + quoteHash(quote.inputs) : '';
  const summary = quote ? quoteText(quote.inputs, quote.result, url, zh) : '';
  const request = reviewDraft(SPONSOR_EMAIL, summary, notes, reply, zh);
  const text = { link: url, summary, request: request.body };

  useEffect(() => {
    setManual(null);
    setCopied(null);
  }, [url, notes, reply, open]);

  useEffect(() => {
    if (!copied) return;
    const timeout = window.setTimeout(() => setCopied(null), 2400);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  useEffect(() => {
    if (open) notesRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (manual) {
      fallbackRef.current?.focus();
      fallbackRef.current?.select();
    }
  }, [manual]);

  const copy = async (what: Action) => {
    setCopied(null);
    setManual(null);
    try {
      await navigator.clipboard.writeText(text[what]);
      setCopied(what);
    } catch {
      setManual(what);
    }
  };

  const labels = zh
    ? { link: '复制报价链接', summary: '复制明细', request: '复制需求全文' }
    : { link: 'Copy estimate link', summary: 'Copy summary', request: 'Copy request' };
  function copyButton(what: Action) {
    const Icon = copied === what ? Check : what === 'link' ? Link2 : Copy;
    return (
      <Button type="button" variant="outline" className="min-h-11 px-3" disabled={!quote || !origin}
        onClick={() => {
          if (what === 'request' && !formRef.current?.reportValidity()) return;
          void copy(what);
        }}>
        <Icon size={16} aria-hidden="true" />
        {copied === what ? (zh ? '已复制' : 'Copied') : labels[what]}
      </Button>
    );
  }

  return (
    <div className="border-t border-[var(--line)] p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" className="min-h-11 w-full sm:w-auto" disabled={!open && !quote}
          aria-expanded={open} aria-controls="livekit-request" onClick={() => setOpen(!open)}>
          <Mail size={16} aria-hidden="true" />
          {open ? (zh ? '收起需求' : 'Close request') : (zh ? '提交成本复核需求' : 'Request a cost review')}
        </Button>
        <div className="grid w-full gap-2 min-[380px]:grid-cols-[auto_auto] sm:ml-auto sm:flex sm:w-auto">
          {copyButton('link')}
          {copyButton('summary')}
        </div>
      </div>
      <p className="mt-2.5 text-[13px] leading-5 text-[var(--sub)]">
        {zh
          ? '分享链接包含用量和已填写的自建成本。备注和邮箱只用于邮件。'
          : 'Links include usage and any self-hosting costs you enter. Your email and notes stay out of the link.'}
      </p>
      <form id="livekit-request" ref={formRef} hidden={!open} className="mt-5 border-t border-[var(--line)] pt-5"
        onSubmit={(event) => {
          event.preventDefault();
          if (quote && request.mailto) window.location.assign(request.mailto);
        }}>
        <h3 className="text-base font-semibold">{zh ? '请 BuilderStack 复核预算' : 'Ask BuilderStack to review this estimate'}</h3>
        <p className="mt-1 text-sm leading-6 text-[var(--sub)]">
          {zh ? '邮件草稿会附上最新估算和链接。请在邮箱中确认并发送给 ' : 'The draft includes your current estimate and link. Review it in your email app and send it to '}
          <strong className="break-all font-medium text-[var(--ink)]">{SPONSOR_EMAIL}</strong>{zh ? '。' : '.'}
        </p>
        <label className="mt-4 block text-sm font-medium">
          {zh ? '希望我们帮你核对什么？' : 'What should we check?'}
          <textarea ref={notesRef} rows={3} required maxLength={500} className={control}
            placeholder={zh ? '例如，每月上课 60 小时，只录 10 小时，现有服务器够用吗？' : 'We teach 60 hours a month and record 10. Can we use our existing servers?'}
            value={notes} onChange={(e) => {
              const value = e.target.value;
              e.target.setCustomValidity(value && !value.trim() ? (zh ? '请填写具体需求' : 'Describe your request.') : '');
              setNotes(value);
            }} />
        </label>
        <label className="mt-3 block text-sm font-medium">
          {zh ? '回复邮箱（选填）' : 'Reply email (optional)'}
          <input type="email" autoComplete="email" maxLength={160} className={control}
            value={reply} onChange={e => setReply(e.target.value)} />
        </label>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button type="submit" className="min-h-11" disabled={!quote || !origin || !request.mailto}>
            {zh ? '打开邮件草稿' : 'Open email draft'}
            <ArrowUpRight size={16} aria-hidden="true" />
          </Button>
          {copyButton('request')}
        </div>
        <p className="mt-2 text-[13px] leading-5 text-[var(--sub)]" role="status">
          {!quote ? (zh ? '请先完成上方的估算。' : 'Complete the estimate above first.')
            : !request.mailto ? (zh ? '内容太长，请复制需求全文，粘贴到邮箱后发送。' : 'Too long for an email link. Copy the request and paste it into your email app.')
            : (zh ? '如果无法打开邮件应用，请复制需求全文并手动发送。' : 'No email app? Copy the request and send it from webmail.')}
        </p>
      </form>
      <div role="status" className="sr-only">{copied && (zh ? '复制成功' : 'Copied to clipboard')}</div>
      {manual && quote && (
        <label className="mt-4 block text-sm font-medium">
          {zh ? '浏览器无法自动复制，请手动复制以下内容。' : 'Clipboard unavailable. Select and copy the text below.'}
          <textarea readOnly ref={fallbackRef} className={control} rows={manual === 'link' ? 3 : 7}
            value={text[manual]} onFocus={event => event.target.select()} />
        </label>
      )}
    </div>
  );
}
