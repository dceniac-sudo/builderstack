// LiveKit Cloud transport prices and allowances, checked 2026-12-16.
// https://livekit.com/pricing and https://docs.livekit.io/deploy/admin/billing/
export type Mode = 'meeting' | 'webinar';
export type Quality = '1080' | '720' | 'audio';
export interface Inputs {
  mode: Mode;
  q: Quality;
  n: number;
  rooms: number;
  hours: number;
  rec: number; // Peak simultaneous room recordings, independent of monthly usage.
  recording?: 'composite' | 'track';
  recordedHours?: number; // Total across all rooms. Older presets record for the entire session.
  hosting?: { fixed: number; includedGb: number; perGb: number };
}

export const RATE: Record<Quality, number> = { '1080': 3, '720': 1.5, audio: 0.06 }; // 每路 Mbps

interface Tier {
  name: string;
  base: number;
  min: number;
  gb: number;
  tc: number; // Both export types currently have the same included minutes. We model one at a time.
  conc: number;
  maxRec: number;            // 同时导出 / 录制上限（Concurrent exports）
  minRate?: number;
  gbRate?: number;
  tcVideoRate?: number;      // 视频转码超额单价
  tcAudioRate?: number;      // 纯音频转码超额单价
  free?: boolean;
}
const TIERS: Tier[] = [
  { name: 'Build', base: 0, min: 5000, gb: 50, tc: 60, conc: 100, maxRec: 2, free: true },
  { name: 'Ship', base: 50, min: 150000, minRate: 0.0005, gb: 250, gbRate: 0.12, tc: 600, tcVideoRate: 0.02, tcAudioRate: 0.005, conc: 1000, maxRec: 100 },
  { name: 'Scale', base: 500, min: 1500000, minRate: 0.0004, gb: 3000, gbRate: 0.1, tc: 8000, tcVideoRate: 0.015, tcAudioRate: 0.004, conc: 5000, maxRec: 500 },
];

export const PRESETS: { id: string; label: string; inputs: Inputs }[] = [
  { id: 'call', label: '3-person 1080p call on a 10 Mbps VM', inputs: { mode: 'meeting', q: '1080', n: 3, rooms: 1, hours: 40, rec: 0 } },
  { id: 'class', label: '20-student class, one host, recorded', inputs: { mode: 'webinar', q: '720', n: 21, rooms: 1, hours: 60, rec: 1 } },
  { id: 'sale', label: '100 viewers on a live sale', inputs: { mode: 'webinar', q: '1080', n: 101, rooms: 1, hours: 30, rec: 0 } },
];

export const fmt = (x: number, d = 0) => x.toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: d });
export const fmtUsage = (x: number) => x.toLocaleString('en-US', { maximumFractionDigits: 2 });
// Transfer uses hundredths of a GB and rates have up to six decimals.
// Remove binary floating-point noise before rounding a half cent.
const cents = (x: number) => Math.round(Number((x * 100).toFixed(6)));
export const usd = (x: number) => '$' + fmt(cents(x) / 100, cents(x) % 100 ? 2 : 0);

export function estimate(s: Inputs) {
  const b = RATE[s.q];
  const perRoom = s.mode === 'meeting' ? s.n * (s.n - 1) * b : (s.n - 1) * b;
  const peak = perRoom * s.rooms;
  // Estimate the monthly total at 0.01 GB precision. A kbps-hour is 0.045 hundredths of a GB.
  // Keep integer kbps through the conversion so 50.00 GB stays on the free boundary.
  const gb = Math.ceil(Math.round(peak * 1000) * Math.round(s.hours * 100) * 45 / 100000) / 100;
  // A hundredth of an hour is 36 seconds. Sum seconds before converting to plan minutes.
  const seconds = (hours: number) => Math.round(hours * 100) * 36;
  const mins = s.rooms * s.n * seconds(s.hours) / 60;
  const recordedHours = s.rec ? s.recordedHours ?? Math.round(s.rec * s.hours * 100) / 100 : 0;
  const exportMinutes = seconds(recordedHours) / 60;
  const trackMinutes = s.recording === 'track' ? exportMinutes : 0;
  const tc = exportMinutes - trackMinutes;
  const conc = s.rooms * s.n;
  const bills = TIERS.flatMap((t) => {
    if (conc > t.conc || s.rec > t.maxRec) return [];
    if (t.free && (mins > t.min || gb > t.gb || exportMinutes > t.tc)) return [];
    const exportRate = s.recording === 'track' ? 0.001 : s.q === 'audio' ? t.tcAudioRate : t.tcVideoRate;
    const overage = [
      { unit: 'minutes', extra: mins - t.min, rate: t.minRate ?? 0 },
      { unit: 'gb', extra: Math.round((gb - t.gb) * 100) / 100, rate: t.gbRate ?? 0 },
      { unit: trackMinutes ? 'track' : 'transcode', extra: exportMinutes - t.tc, rate: exportRate ?? 0 },
    ].filter(item => item.extra > 0);
    const total = overage.reduce((sum, item) => sum + item.extra * item.rate, t.base);
    return [{ tier: t, total: cents(total) / 100, overage }];
  });
  const best = bills.length ? bills.reduce((a, c) => (c.total < a.total ? c : a)) : null;
  const subscriptionLimit = s.mode === 'meeting' && s.n - 1 > 100;
  const h = s.hosting;
  const extraGb = h ? Math.max(0, Math.round((gb - h.includedGb) * 100) / 100) : 0;
  const hostCents = h ? cents(h.fixed) + cents(extraGb * h.perGb) : 0;
  const selfHost = h ? {
    extraGb,
    total: hostCents / 100,
    saving: best ? (cents(best.total) - hostCents) / 100 : null,
  } : null;
  return { peak, gb, mins, recordedHours, tc, trackMinutes, conc, best, subscriptionLimit, selfHost };
}

export type Estimate = ReturnType<typeof estimate>;

export const bandwidth = (x: number) =>
  x >= 1000 ? `${fmt(x / 1000, 2)} Gbps` : `${fmt(x, x < 10 ? 2 : 1)} Mbps`;

export function quoteText(s: Inputs, r: Estimate, url: string, zh: boolean) {
  const layout = s.mode === 'meeting' ? (zh ? '多人会议' : 'Meeting') : (zh ? '单人主讲' : 'One host');
  const quality = s.q === 'audio' ? (zh ? '纯音频' : 'Audio') : s.q + 'p';
  const recording = s.recording === 'track' ? (zh ? '单轨' : 'Single track') : (zh ? '整间合成' : 'Full room');
  const cloud = r.best ? `${r.best.tier.name} · ${usd(r.best.total)}` : (zh ? '需企业询价' : 'Enterprise quote required');
  const h = s.hosting;
  return [
    zh ? 'LiveKit 月费估算（美元）' : 'LiveKit monthly estimate (USD)',
    `LiveKit Cloud · ${cloud}`,
    zh ? `${layout} · ${quality} · 每间 ${s.n} 人 × ${s.rooms} 间 · 每间每月 ${s.hours} 小时`
      : `${layout} · ${quality} · ${s.n} people per room × ${s.rooms} room(s) · ${s.hours} h/room`,
    s.rec ? (zh ? `${recording} · 同时最多录制 ${s.rec} 间 · 每月共 ${r.recordedHours} 小时`
      : `${recording} · ${s.rec} concurrent recording(s) · ${r.recordedHours} h total`) : (zh ? '不录制' : 'No recording'),
    zh ? `${fmtUsage(r.mins)} 参会人分钟 · 下行 ${fmtUsage(r.gb)} GB · 峰值 ${bandwidth(r.peak)}`
      : `${fmtUsage(r.mins)} participant minutes · ${fmtUsage(r.gb)} GB · ${bandwidth(r.peak)} peak`,
    h && r.selfHost && (zh
      ? `自建 ${usd(r.selfHost.total)}（固定 ${usd(h.fixed)}，含 ${h.includedGb} GB，超额 $${h.perGb}/GB）`
      : `Self-hosted ${usd(r.selfHost.total)} (${usd(h.fixed)} fixed, ${h.includedGb} GB included, then $${h.perGb}/GB)`),
    r.subscriptionLimit && (zh ? '请先核对每人订阅上限。' : 'Check the per-person subscription limit.'),
    zh ? '按 2026-12-16 公开费率估算，打开链接可重新试算。' : 'Estimated at rates checked Dec 16, 2026. Recalculate here.',
    url,
  ].filter(Boolean).join('\n');
}
