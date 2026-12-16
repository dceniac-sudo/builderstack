'use client';

import React, { useEffect, useState } from 'react';
import { ArrowDown, ChevronDown, GraduationCap, Radio, Server, Video } from 'lucide-react';
import { Dot } from '@/components/OssParts';
import { LiveKitQuoteActions } from '@/components/LiveKitQuoteActions';
import { Card } from '@/components/ui/card';
import { useI18n } from '@/lib/i18n';
import { bandwidth, estimate, fmt, fmtUsage, PRESETS, RATE, usd, type Estimate, type Inputs } from '@/lib/livekit';
import { QUOTE_PREFIX, quoteHash, readDraft, restoreQuote, toDraft, updateDraft, type Draft, type Field } from '@/lib/livekit-quote';
import { cn } from '@/lib/utils';

const presetOptions = [
  { Icon: Video, en: 'Team call', zh: '团队会议' },
  { Icon: GraduationCap, en: 'Online class', zh: '线上课堂' },
  { Icon: Radio, en: 'Livestream', zh: '直播带货' },
];
const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]';
const caption = 'text-[13px] leading-5 text-[var(--sub)]';
const source = 'underline underline-offset-[3px] decoration-[var(--control-border)] hover:text-[var(--ink)]';
const fieldNames = {
  n: ['People per room', '每间人数'],
  rooms: ['Rooms at once', '同时在线房间数'],
  hours: ['Hours per room / month', '每间每月时长（小时）'],
  rec: ['Rooms recorded at once', '同时录制房间数'],
  recordedHours: ['Total recorded hours / month', '每月录制总时长（小时）'],
  fixed: ['Servers and operations / month ($)', '每月服务器和运维费（美元）'],
  includedGb: ['Included GB', '包含流量（GB）'],
  perGb: ['Extra $ / GB', '超额单价（美元/GB）'],
};

function Choices<T extends string>({ label, value, options, select }: {
  label: string; value: T; options: [T, string][]; select: (value: T) => void;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1.5 text-sm font-medium">{label}</legend>
      <div className="flex gap-1 rounded-[10px] bg-[var(--wash)] p-1">
        {options.map(([key, name]) => (
          <button key={key} type="button" aria-pressed={key === value} onClick={() => select(key)}
            className={cn('min-h-11 min-w-0 flex-1 rounded-lg px-1 py-1.5 text-[13px] font-medium leading-4 transition-colors',
              key === value ? 'bg-[var(--ink)] text-white' : 'text-[var(--sub)] hover:bg-white hover:text-[var(--ink)]', focus)}>
            {name}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function LiveKitCalculator() {
  const zh = useI18n().lang === 'zh';
  const [draft, setDraft] = useState(() => toDraft(PRESETS[0].inputs));
  const [linkState, setLinkState] = useState<'shared' | 'invalid' | null>(null);
  const { inputs, cloud, issues } = readDraft(draft);
  const usage = inputs ?? cloud;
  const bill = usage ? { inputs: usage, result: estimate(usage) } : null;
  const currentHash = inputs ? quoteHash(inputs) : '';

  useEffect(() => {
    function load() {
      const hash = window.location.hash;
      if (!hash.startsWith(QUOTE_PREFIX)) return;
      const restored = restoreQuote(hash);
      setDraft(toDraft(restored ?? PRESETS[0].inputs));
      setLinkState(restored ? 'shared' : 'invalid');
      // A fragment with inputs is not a native anchor. Keep plain #calculator links native.
      document.getElementById('calculator')?.scrollIntoView({ block: 'start' });
    }
    load();
    window.addEventListener('hashchange', load);
    return () => window.removeEventListener('hashchange', load);
  }, []);

  function update(change: Partial<Draft>) {
    setLinkState(null);
    setDraft(old => updateDraft(old, change));
  }

  function field(key: Field) {
    const issue = issues[key];
    const id = 'lk-' + key;
    const integer = key === 'n' || key === 'rooms' || key === 'rec';
    const range = issue && (issue.min === issue.max ? String(issue.min) : `${issue.min}–${issue.max}`);
    return (
      <div className="min-w-0">
        <label htmlFor={id} className="block text-[13px] font-medium leading-5">{fieldNames[key][zh ? 1 : 0]}</label>
        <input id={id} type="text" inputMode={integer ? 'numeric' : 'decimal'} maxLength={14}
          autoComplete="off" value={draft[key]} aria-invalid={!!issue} aria-describedby={issue ? id + '-issue' : undefined}
          onChange={e => update({ [key]: e.target.value })}
          className={cn('mt-1.5 h-11 w-full rounded-lg border bg-white px-3 text-base tabular-nums',
            issue && draft[key] ? 'border-red-700' : 'border-[var(--control-border)]', focus)} />
        {issue && (
          <span id={id + '-issue'} className={cn('mt-1 block text-[13px] leading-5', draft[key] ? 'text-red-800' : 'text-[var(--sub)]')}>
            {!draft[key] ? (zh ? '请填写数值' : 'Enter a value')
              : zh ? `范围 ${range}，${issue.decimals ? '最多 ' + issue.decimals + ' 位小数' : '仅限整数'}`
              : `Use ${range}, ${issue.decimals ? 'up to ' + issue.decimals + ' decimals' : 'whole numbers only'}.`}
          </span>
        )}
      </div>
    );
  }

  return (
    <section id="calculator" aria-labelledby="livekit-title" className="mt-12 scroll-mt-2">
      <h2 id="livekit-title" className="text-[22px] font-semibold tracking-[-0.025em]">
        {zh ? 'LiveKit 成本计算器' : 'LiveKit cost calculator'}
      </h2>
      <p className="mt-1 text-[15px] leading-6 text-[var(--sub)]">
        {zh ? '按实际用量估算云端月费，与自建成本对比后把结果分享给团队。'
          : 'Estimate your monthly bill, compare it with self-hosting and share the numbers with your team.'}
      </p>
      {linkState && (
        <p role="status" className={cn('mt-3 rounded-lg px-3 py-2 text-sm', linkState === 'invalid' ? 'bg-amber-50 text-amber-900' : 'bg-emerald-50 text-emerald-900')}>
          {linkState === 'invalid'
            ? (zh ? '分享参数无效，当前显示默认示例。请向对方索取新链接。' : 'This link is incomplete or invalid. Showing the default example. Ask for a new link.')
            : (zh ? '已加载分享的参数，并按当前费率重新计算。' : 'Shared inputs loaded. The estimate uses the current rates below.')}
        </p>
      )}
      <Card className="mt-5 rounded-2xl">
        {bill && (
          <div className="flex flex-wrap items-center justify-between gap-x-3 rounded-t-2xl border-b border-[var(--line)] bg-[var(--wash)] px-4 py-3 md:hidden">
            <div>
              <p className={caption}>{zh ? 'LiveKit 云端月费' : 'LiveKit Cloud / month'}</p>
              <p className="text-2xl font-semibold tracking-tight tabular-nums">{bill.result.best ? usd(bill.result.best.total) : 'Enterprise'}</p>
              {bill.result.selfHost && (
                <p className="text-sm tabular-nums">{zh ? '自建 ' : 'Self-hosted '}{usd(bill.result.selfHost.total)}</p>
              )}
            </div>
            <button type="button" aria-controls="lk-bill" className={cn('inline-flex min-h-11 items-center gap-1 rounded text-[13px] font-medium', focus)}
              onClick={() => {
                const section = document.getElementById('lk-bill');
                section?.focus({ preventScroll: true });
                section?.scrollIntoView({ block: 'start' });
              }}>
              {zh ? '查看明细' : 'View breakdown'}<ArrowDown size={15} aria-hidden="true" />
            </button>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-3 border-b border-[var(--line)] px-4 py-3 sm:px-5">
          <span className="hidden text-sm font-medium sm:block">{zh ? '试用示例' : 'Try a preset'}</span>
          <div className="grid w-full grid-cols-3 gap-2 sm:flex sm:w-auto">
            {PRESETS.map((p, i) => {
              const { Icon, en, zh: name } = presetOptions[i];
              const active = currentHash === quoteHash(p.inputs);
              return (
                <button type="button" key={p.id} aria-pressed={active} title={zh ? name : p.label}
                  className={cn('flex min-h-11 flex-col items-center justify-center gap-1.5 rounded-lg border px-1 py-2 text-[13px] font-medium leading-4 transition-colors sm:flex-row sm:px-3',
                    active ? 'border-[var(--ink)] bg-[var(--wash)]' : 'border-[var(--card-border)] hover:border-[var(--control-border)]', focus)}
                  onClick={() => { setDraft(toDraft(p.inputs)); setLinkState(null); }}>
                  <Icon size={16} aria-hidden="true" />{zh ? name : en}
                </button>
              );
            })}
          </div>
        </div>
        <div className="grid md:grid-cols-[1.1fr_1fr]">
          <div className="min-w-0 space-y-4 p-4 sm:p-5">
            <Choices label={zh ? '房间类型' : 'Room type'} value={draft.mode}
              options={[['meeting', zh ? '多人会议' : 'Group call'], ['webinar', zh ? '单人主讲' : 'One host']]}
              select={mode => update({ mode })} />
            <Choices label={zh ? '音视频质量' : 'Media quality'} value={draft.q}
              options={[['1080', '1080p'], ['720', '720p'], ['audio', zh ? '纯音频' : 'Audio only']]}
              select={q => update({ q })} />
            <div className="grid grid-cols-2 items-end gap-3">
              {field('n')}{field('rooms')}
            </div>
            {draft.mode === 'webinar' && <p className={cn(caption, '!mt-1.5')}>{zh ? '人数包含一名主讲人。' : 'Count the host in each room.'}</p>}
            {field('hours')}
            <Choices label={zh ? '录制方式' : 'Recording'} value={draft.recording}
              options={[['off', zh ? '不录制' : 'Off'], ['composite', zh ? '整间合成' : 'Full room'], ['track', zh ? '单轨导出' : 'Single track']]}
              select={recording => update({ recording })} />
            {draft.recording !== 'off' && (
              <>
                <div className="grid grid-cols-2 items-end gap-3">
                  {field('rec')}{field('recordedHours')}
                </div>
                <p className={cn(caption, '!mt-1.5')}>
                  {draft.recording === 'track' && (zh ? '每间仅导出一路视频或音频。' : 'One video or audio track per room. ')}
                  {zh ? '录制时长按所有房间合计，可以只录部分场次。' : 'Add recorded hours across all rooms, including partial sessions.'}
                </p>
              </>
            )}
            <div className="border-t border-[var(--line)] pt-2">
              <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm font-medium">
                <input type="checkbox" className="h-[18px] w-[18px]" checked={draft.compare}
                  onChange={e => update({ compare: e.target.checked })} />
                {zh ? '对比我的自建成本' : 'Compare my self-hosting costs'}
              </label>
              {draft.compare && (
                <div className="mt-2 space-y-3">
                  {field('fixed')}
                  <div className="grid grid-cols-2 items-end gap-3">{field('includedGb')}{field('perGb')}</div>
                  <p className={caption}>{zh ? '固定费用请计入录制节点、存储与维护。若不限流量，超额单价填 0。'
                    : 'Include recording servers, storage and upkeep. Enter 0 for extra GB if transfer is unlimited.'}</p>
                </div>
              )}
            </div>
          </div>
          <div id="lk-bill" tabIndex={-1} className="min-w-0 scroll-mt-2 border-t border-[var(--line)] bg-[var(--wash)] p-4 sm:p-5 md:border-l md:border-t-0">
            {bill ? <Bill {...bill} zh={zh} /> : (
              <p role="status" className="text-sm leading-6 text-[var(--sub)]">
                {zh ? '请先补全并检查标注的数字，之后即可查看和分享估算。' : 'Complete the marked fields to calculate and share your estimate.'}
              </p>
            )}
          </div>
        </div>
        <LiveKitQuoteActions quote={inputs ? bill : null} />
      </Card>
      <Method zh={zh} />
    </section>
  );
}

function Bill({ inputs: s, result: r, zh }: { inputs: Inputs; result: Estimate; zh: boolean }) {
  const { best, selfHost } = r;
  const units: Record<string, string> = zh
    ? { minutes: '参会人分钟', gb: 'GB', track: '单轨分钟', transcode: '转码分钟' }
    : { minutes: 'participant min', gb: 'GB', track: 'track min', transcode: 'transcode min' };
  const savings = selfHost?.saving;
  return (
    <div className="space-y-4 md:sticky md:top-20">
      <div aria-live="polite" aria-atomic="true">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-medium">{zh ? 'LiveKit 云端预估' : 'LiveKit Cloud estimate'}</h3>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--card-border)] bg-white px-2.5 py-1 text-xs font-medium">
            <Dot verdict={!best ? 'caution' : 'good'} />{best?.tier.name ?? 'Enterprise'}
          </span>
        </div>
        {best ? (
          <p className="mt-2 flex flex-wrap items-baseline gap-x-2">
            <strong className="text-[32px] font-semibold leading-tight tracking-[-0.04em] tabular-nums [overflow-wrap:anywhere]">{usd(best.total)}</strong>
            <span className={caption}>{zh ? '美元 / 月' : 'USD / month'}</span>
          </p>
        ) : (
          <p className="mt-2 text-base font-semibold">{zh ? '需向 LiveKit 询价' : 'Request pricing from LiveKit'}</p>
        )}
      </div>
      {best ? (
        <dl className="space-y-2 text-[13px] leading-5 tabular-nums">
          <div className="flex items-baseline justify-between gap-2">
            <dt>{best.tier.name} {zh ? '基础月费' : 'base price'}</dt>
            <dd className="font-medium">{usd(best.tier.base)}</dd>
          </div>
          {best.overage.map(item => (
            <div key={item.unit} className="flex items-baseline justify-between gap-2">
              <dt className="min-w-0 [overflow-wrap:anywhere]">
                {zh ? '超出 ' : ''}{fmtUsage(item.extra)} {zh ? '' : 'extra '}{units[item.unit]} × ${item.rate}
              </dt>
              <dd className="shrink-0 font-medium">{usd(item.extra * item.rate)}</dd>
            </div>
          ))}
          {!best.overage.length && (
            <div className="flex justify-between gap-2">
              <dt>{zh ? '超额用量' : 'Extra usage'}</dt><dd>$0</dd>
            </div>
          )}
        </dl>
      ) : (
        <p className={caption}>{zh ? '预计并发连接数超过 Scale 自助套餐上限，无法给出公开价格。'
          : 'Peak connections exceed the Scale limit. There is no public price for this workload.'}</p>
      )}
      <div className="border-y border-[var(--line)] py-4">
        {selfHost && s.hosting ? (
          <>
            <h4 className="flex flex-wrap items-center justify-between gap-1 text-sm font-medium">
              {zh ? '自建月费' : 'Self-hosted / month'}
              <strong className="text-xl font-semibold tabular-nums">{usd(selfHost.total)}</strong>
            </h4>
            <p className={cn(caption, 'mt-1 tabular-nums [overflow-wrap:anywhere]')}>
              {usd(s.hosting.fixed)} + {fmtUsage(selfHost.extraGb)} GB × ${s.hosting.perGb}
            </p>
            {savings != null && (
              <p className="mt-2 text-sm font-medium text-emerald-900">
                {savings === 0 ? (zh ? '两种方案费用相同。' : 'Both options cost the same.')
                  : zh ? `${savings > 0 ? '自建' : '云端'}每月可省 ${usd(Math.abs(savings))}。`
                  : `${savings > 0 ? 'Self-hosting' : 'LiveKit Cloud'} saves ${usd(Math.abs(savings))} a month.`}
              </p>
            )}
          </>
        ) : (
          <p className="text-sm leading-[1.6]">
            {!best ? (zh ? '填入服务器报价，可单独估算自建月费。' : 'Enter your server costs for a self-hosted estimate.')
              : best.total === 0 ? (zh ? '预计用量在 Build 免费额度内。' : 'This usage fits the free Build plan.')
              : zh ? <>自建总成本低于 <b>{usd(best.total)} / 月</b> 才更省钱。</>
              : <>Self-hosting costs less if your total stays below <b>{usd(best.total)} a month</b>.</>}
          </p>
        )}
      </div>
      <dl className="space-y-2 text-[13px] leading-5 tabular-nums">
        {[
          [zh ? '每月参会人分钟' : 'Participant minutes', fmtUsage(r.mins)],
          [zh ? '同时在线人数' : 'Peak connections', fmt(r.conc)],
          [zh ? '每月下行流量' : 'Downstream transfer', fmtUsage(r.gb) + ' GB'],
          [zh ? '出口带宽峰值' : 'Peak outbound', bandwidth(r.peak)],
          ...(s.rec ? [[r.trackMinutes ? (zh ? '单轨分钟' : 'Track minutes') : (zh ? '转码分钟' : 'Transcode minutes'), fmtUsage(r.tc + r.trackMinutes)]] : []),
        ].map(([name, value]) => (
          <div key={name} className="flex flex-wrap items-center justify-between gap-x-2">
            <dt className="text-[var(--sub)]">{name}</dt><dd className="font-medium">{value}</dd>
          </div>
        ))}
      </dl>
      {r.subscriptionLimit && (
        <p className="text-[13px] leading-5 text-amber-900">
          {zh ? '每人订阅超过默认的每种媒体 100 路上限。请先调整订阅或申请提高上限。'
            : 'This exceeds the default 100 subscriptions per media type per person. Limit subscriptions or confirm a higher limit.'}
        </p>
      )}
      <details className="group border-t border-[var(--line)] pt-1" open={s.rec > 0}>
        <summary className={cn('flex min-h-11 cursor-pointer list-none items-center gap-2 text-[13px] font-medium [&::-webkit-details-marker]:hidden', focus)}>
          <Server size={15} aria-hidden="true" />{zh ? '自建配置与带宽' : 'Server and bandwidth check'}
          <ChevronDown size={16} aria-hidden="true" className="ml-auto group-open:rotate-180" />
        </summary>
        <ul className="space-y-1 text-[13px]">
          {[10, 100, 1000].map(pipe => {
            const load = r.peak / pipe;
            const streams = pipe / s.rooms / RATE[s.q];
            const people = Math.floor(s.mode === 'meeting' ? (1 + Math.sqrt(1 + 4 * streams)) / 2 : 1 + streams);
            const ok = load < 0.7;
            const tight = !ok && load < 1;
            return (
              <li key={pipe}>
                <div className="flex flex-wrap items-center gap-x-2">
                  <Dot verdict={ok ? 'good' : tight ? 'caution' : 'bad'} />
                  {pipe === 1000 ? '1 Gbps' : pipe + ' Mbps'} · {ok ? (zh ? '充足' : 'Enough') : tight
                    ? (zh ? '接近上限' : 'Tight') : (zh ? '无余量' : 'No headroom')}
                  <span className="ml-auto tabular-nums">{load < 0.01 ? '<1' : fmt(load * 100)}%</span>
                </div>
                {load > 1 && (
                  <p className={caption}>{people < 2
                    ? (zh ? '每间两人也会超过带宽。' : 'Even two people per room exceed this limit.')
                    : zh ? `理论上每间最多 ${people} 人。` : `Up to ${people} people per room before overhead.`}</p>
                )}
              </li>
            );
          })}
        </ul>
        <p className={cn(caption, 'mt-3')}>
          {zh ? '多节点部署或使用 Egress 时，LiveKit Server 需要 Redis。' : 'Add Redis for multi-node deployments or Egress. '}
          {!s.rec ? (zh ? '不录制无需 Egress。' : 'No Egress needed for this scenario.')
            : <>
              {s.recording === 'track'
                ? (zh ? '一个录制实例可处理多路单轨导出，需按负载测试。' : 'One Egress worker can handle multiple tracks. Test at peak load. ')
                : (zh ? `按每间一路合成录制，预留 ${s.rec} 个 Egress 实例，实际配置需压测。`
                  : `Allow for ${s.rec} Egress worker${s.rec === 1 ? '' : 's'}, assuming one per simultaneous full-room recording. Load test before buying. `)}
              {zh ? 'LiveKit 建议每个实例至少配置 4 核 CPU 和 4 GB 内存。' : 'LiveKit recommends at least 4 CPUs and 4 GB RAM per worker.'}
            </>}
        </p>
      </details>
    </div>
  );
}

function Method({ zh }: { zh: boolean }) {
  return (
    <details className="group mt-2 text-[13px] leading-[1.7] text-[var(--sub)]">
      <summary className={cn('inline-flex min-h-11 cursor-pointer list-none items-center gap-2 font-medium hover:text-[var(--ink)] [&::-webkit-details-marker]:hidden', focus)}>
        {zh ? '计算依据及官方来源' : 'How we estimate costs and where rates come from'}
        <ChevronDown size={16} aria-hidden="true" className="group-open:rotate-180" />
      </summary>
      <p>
        {zh ? '多人会议按每个人接收所有其他人的媒体流计算。单人主讲按所有观众接收主讲人一路流计算。假设关闭多码率分层，每路带宽为 '
          : 'In a group call, everyone receives every other stream. With one host, each viewer receives just the host. Assumed bitrates per stream with simulcast off are '}
        1080p {RATE['1080']} Mbps · 720p {RATE['720']} Mbps · {zh ? '音频' : 'audio'} {RATE.audio} Mbps.
      </p>
      <p className="mt-2">
        {zh ? '假定各房间使用时长和人数相同，每次连接至少 10 秒。连接和录制按秒累计，再折算成分钟。按峰值筛选套餐，按月度总量估算流量和录制费。整间合成按转码分钟计费，单轨按导出分钟计费。假定无其他项目占用共享额度。流量按总量向上取整至 0.01 GB，实际账单会逐笔取整。未含独立存储、电话或 AI 服务费用。'
          : 'We assume equal room sizes and hours, with each connection lasting at least 10 seconds. We total connection and recording seconds before converting to minutes. We filter plans by peak load and bill full-room recordings by transcode minutes or single tracks by export minutes. We assume unused monthly allowances. Transfer rounds up to 0.01 GB in aggregate. LiveKit rounds each use separately. External storage, calls to phone numbers and AI services are excluded.'}
      </p>
      <p className="mt-2">
        <a href="https://livekit.com/pricing" target="_blank" rel="noopener noreferrer" className={source}>{zh ? '官方价格' : 'LiveKit pricing'}</a>
        {zh ? '（2026-12-16 核对）' : ' (checked Dec 16, 2026)'} ·{' '}
        <a href="https://docs.livekit.io/transport/self-hosting/egress/" target="_blank" rel="noopener noreferrer" className={source}>{zh ? '录制服务' : 'Self-hosting Egress'}</a> ·{' '}
        <a href="https://docs.livekit.io/deploy/admin/billing/" target="_blank" rel="noopener noreferrer" className={source}>{zh ? '计费' : 'Metering'}</a> ·{' '}
        <a href="https://docs.livekit.io/deploy/admin/quotas-and-limits/" target="_blank" rel="noopener noreferrer" className={source}>{zh ? '套餐限制' : 'Plan limits'}</a> ·{' '}
        <a href="https://docs.livekit.io/transport/self-hosting/benchmark/" target="_blank" rel="noopener noreferrer" className={source}>{zh ? '基准测试' : 'Benchmarks'}</a>.
      </p>
    </details>
  );
}
