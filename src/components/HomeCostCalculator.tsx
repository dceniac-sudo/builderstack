'use client';

import { useState } from 'react';
import Link from './SiteLink';
import { ArrowRight, ArrowUpRight, Calendar, ChevronDown, Database, Minus, Plus, Video, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { useTabIndicator } from './motion/useTabIndicator';
import { localePath, useI18n } from '@/lib/i18n';
import { evaluateVsCalculator } from '@/lib/vs-calculator';
import { saveComparisonInputs } from '@/lib/comparison-inputs';
import type { CostExample } from './HomeCosts';
import styles from './Home.module.css';

const tabs = {
  scheduling: { icon: Calendar, en: 'Scheduling', zh: '预约排期' },
  automation: { icon: Zap, en: 'Automation', zh: '流程自动化' },
  database: { icon: Database, en: 'Databases', zh: '数据库' },
  voice: { icon: Video, en: 'Voice & video', zh: '音视频' },
};

function labels(kind: CostExample['kind'], value: number, zh: boolean) {
  const hosting = zh ? ['云端', '自建'] : ['Cloud', 'Self-host'];
  const seats = zh ? '席' : value === 1 ? 'seat' : 'seats';
  switch (kind) {
    case 'scheduling': return {
      amount: zh ? '团队人数' : 'Team size', unit: seats,
      mode: zh ? '付费方式' : 'Billing', choices: zh ? ['月付', '年付'] : ['Monthly', 'Annual'],
      option: zh ? 'SAML 单点登录' : 'SAML single sign-on',
      hint: zh ? `为全部 ${value} 个席位启用 SSO` : value === 1 ? 'Include SSO for one seat' : `Include SSO for all ${value} seats`,
    };
    case 'automation': return {
      amount: zh ? '团队人数' : 'Team size', unit: zh ? '人' : value === 1 ? 'user' : 'users',
      mode: zh ? '部署方式' : 'Hosting', choices: hosting,
      option: zh ? '共享项目与单点登录' : 'Shared projects and SSO',
      hint: zh ? '选择包含团队协作与单点登录的套餐' : 'Include team access and single sign-on',
    };
    case 'database': return {
      amount: zh ? '编辑人数' : 'Editors', unit: seats,
      mode: zh ? '部署方式' : 'Hosting', choices: hosting,
      option: zh ? '看板视图' : 'Kanban views',
      hint: zh ? '选择支持看板视图的套餐' : 'Include board views for all editors',
    };
    case 'voice': return {
      amount: zh ? '每月分钟数' : 'Minutes per month', unit: zh ? '千分钟' : 'k min',
      mode: zh ? '会话类型' : 'Session', choices: zh ? ['语音', '视频'] : ['Voice', 'Video'],
      option: zh ? '美国本地来电' : 'US inbound calls',
      hint: zh ? '另计电话接入费，模型与视频流量除外' : 'Add phone fees. AI models and video egress are excluded.',
    };
  }
}

function usd(amount: number) {
  return '$' + amount.toLocaleString('en-US', {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2, maximumFractionDigits: 2,
  });
}

export function HomeCostCalculator({ examples }: { examples: CostExample[] }) {
  const { lang } = useI18n();
  const zh = lang === 'zh';
  const [index, setIndex] = useState(0);
  const tabList = useTabIndicator(index);
  const [inputs, setInputs] = useState(() => examples.map(({ value, flags }) => ({ value, flags })));
  const pair = examples[index];
  const { value, flags } = inputs[index];
  const copy = labels(pair.kind, value, zh);
  const [draft, setDraft] = useState<string | null>(null);
  const update = (next: typeof inputs[number]) => setInputs((items) => items.map((item, i) => i === index ? next : item));
  const setFlag = (key: string, checked: boolean) => update({ value, flags: { ...flags, [key]: checked } });
  const scheduling = pair.kind === 'scheduling';
  const annual = scheduling && flags.annual;
  const mixed = scheduling && flags.sso && !annual;
  const result = evaluateVsCalculator(pair.slug, value, flags, lang);
  const costs = result.bars.slice(0, 2).map(({ monthlyUsd }, i) =>
    monthlyUsd == null || (mixed && i === 1) ? null : monthlyUsd * (annual ? 12 : 1));
  const [left, right] = costs;
  const max = Math.max(left ?? 0, right ?? 0);
  const difference = result.billingNote || left == null || right == null ? null : Math.round((left - right) * 100) / 100;
  const lower = difference ? (difference > 0 ? 1 : 0) : -1;
  const cheaper = pair.names[lower];

  return (
    <section id="calculators" className={styles.costs} aria-labelledby="cost-heading">
      <div className="bs-shell">
        <div className={styles.sectionHead}>
          <h2 className="bs-title" id="cost-heading">{zh ? '对比软件成本' : 'Compare software costs'}</h2>
          <Link className="bs-link" href={localePath(lang, '/oss/vs/')}>
            {zh ? '全部计算器' : 'All calculators'} <ArrowUpRight size={19} aria-hidden />
          </Link>
        </div>
        <div ref={tabList} className={`bs-tabs ${styles.tabs}`} role="group" aria-label={zh ? '软件分类' : 'Software category'}>
          {examples.map(({ kind }, i) => {
            const { icon: Icon, ...tab } = tabs[kind];
            return (
              <button type="button" key={kind} aria-pressed={i === index} onClick={() => setIndex(i)}>
                <Icon size={23} strokeWidth={1.8} aria-hidden /> {tab[lang]}
              </button>
            );
          })}
        </div>
        <div className={styles.workspace}>
          <div className={styles.controls}>
            <label className={styles.field}>
              {zh ? '对比方案' : 'Comparison'}
              <span className={styles.select}>
                <select value={index} onChange={(e) => setIndex(Number(e.target.value))}>
                  {examples.map((item, i) => <option value={i} key={item.slug}>{item.title}</option>)}
                </select>
                <ChevronDown size={20} aria-hidden />
              </span>
            </label>
            <div className={styles.settings}>
              <div className={styles.field}>
                <label htmlFor="home-amount">{copy.amount}</label>
                <div className={styles.stepper}>
                  <button type="button" aria-label={zh ? '减少' : 'Decrease'} disabled={value <= pair.min}
                    onClick={() => update({ value: value - pair.step, flags })}>
                    <Minus size={20} aria-hidden />
                  </button>
                  <label>
                    <input type="number" id="home-amount" min={pair.min} max={pair.max}
                      step={pair.step} value={draft ?? value} inputMode="numeric"
                      aria-valuetext={result.sliderFormatted} style={{ width: Math.max(2, String(draft ?? value).length) + 'ch' }}
                      onFocus={(e) => e.currentTarget.select()}
                      onChange={(e) => {
                        const n = e.currentTarget.valueAsNumber;
                        setDraft(e.currentTarget.value);
                        if (Number.isFinite(n)) {
                          const bounded = Math.min(pair.max, Math.max(pair.min, Math.round(n)));
                          update({ value: bounded, flags });
                        }
                      }}
                      onBlur={() => setDraft(null)}
                      onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} />
                    {copy.unit}
                  </label>
                  <button type="button" aria-label={zh ? '增加' : 'Increase'} disabled={value >= pair.max}
                    onClick={() => update({ value: value + pair.step, flags })}>
                    <Plus size={20} aria-hidden />
                  </button>
                </div>
              </div>
              <div className={styles.field} role="group" aria-label={copy.mode}>
                {copy.mode}
                <div className={styles.segment} data-second={flags[pair.mode]}>
                  {copy.choices.map((name, i) => (
                    <button type="button" key={name} aria-pressed={flags[pair.mode] === !!i}
                      onClick={() => setFlag(pair.mode, !!i)}>{name}</button>
                  ))}
                </div>
              </div>
            </div>
            <div className={styles.toggle}>
              <label htmlFor="home-option">
                {copy.option}
                <small id="home-option-hint">{scheduling && value === 1 && !flags.sso
                  ? (zh ? '按多种预约估算。只用一种预约和一个日历，两家都免费。'
                      : 'Assumes multiple event types. One event type and one calendar are free on both plans.')
                  : copy.hint}</small>
              </label>
              <Switch id="home-option" className={styles.switch} aria-label={copy.option} aria-describedby="home-option-hint"
                checked={flags[pair.option]} onCheckedChange={(on) => setFlag(pair.option, on)} />
            </div>
          </div>
          <div className={styles.estimate}>
            <div aria-live="polite" aria-atomic="true">
              <div className={styles.resultTitle}>
                <h3>{annual ? (zh ? '年度成本' : 'Annual cost') : (zh ? '每月成本估算' : 'Monthly estimate')}</h3>
                <span>USD</span>
              </div>
              {costs.map((cost, i) => (
                <div key={i} className={styles.line}>
                  <div>
                    <img src={`/oss/logos/${pair.logos[i]}.png`} alt="" width={40} height={40} />
                    <span>{pair.names[i]}</span>
                    <strong>{cost != null ? usd(cost) :
                      <small>{mixed ? (zh ? '仅限年付' : 'Annual only') : (zh ? '需询价' : 'Get quote')}</small>}
                    </strong>
                  </div>
                  <div className={styles.track} aria-hidden>
                    <span style={{ transform: `scaleX(${cost && max ? cost / max : 0})` }} data-lower={i === lower} />
                  </div>
                </div>
              ))}
            </div>
            <div className={styles.total}>
              <div aria-live="polite" aria-atomic="true">
                {difference == null ? (
                  <p>{result.billingNote ?? (mixed
                    ? (zh ? 'Calendly 的 SSO 仅限年付。切换到年付即可对比。' : 'Calendly SSO requires annual billing. Select Annual to compare.')
                    : (zh ? '需要定制报价，暂无法计算差额。' : 'A custom quote is needed to compare costs.'))}</p>
                ) : (
                  <>
                    <strong>{usd(Math.abs(difference))}</strong>
                    <p>{difference === 0 ? (zh ? '两种方案成本相同' : 'Same estimated cost') : zh
                      ? `选择 ${cheaper} 每${annual ? '年' : '月'}可节省`
                      : `saved per ${annual ? 'year' : 'month'} with ${cheaper}`}</p>
                  </>
                )}
              </div>
              <Button asChild size="lg" className={styles.full}>
                <Link href={pair.href} onNavigate={() => saveComparisonInputs(pair.slug, value, flags)}>
                  {zh ? '查看完整对比' : 'Full comparison'} <ArrowRight size={21} aria-hidden />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
