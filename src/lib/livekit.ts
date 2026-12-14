// LiveKit Cloud transport prices and allowances, checked 2026-12-14.
// https://livekit.com/pricing and https://docs.livekit.io/deploy/admin/billing/
export type Mode = 'meeting' | 'webinar';
export type Quality = '1080' | '720' | 'audio';
export interface Inputs {
  mode: Mode;
  q: Quality;
  n: number;
  rooms: number;
  hours: number;
  rec: number;
}

export const RATE: Record<Quality, number> = { '1080': 3, '720': 1.5, audio: 0.06 }; // 每路 Mbps

interface Tier {
  name: string;
  base: number;
  min: number;
  gb: number;
  tc: number;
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
export const fmtGb = (x: number) => x.toLocaleString('en-US', { maximumFractionDigits: 2 });
export const usd = (x: number) => '$' + (Math.round(x * 100) % 100 ? fmt(x, 2) : fmt(x));

export function estimate(s: Inputs) {
  const b = RATE[s.q];
  const perRoom = s.mode === 'meeting' ? s.n * (s.n - 1) * b : (s.n - 1) * b;
  const peak = perRoom * s.rooms;
  // Estimate the monthly total at 0.01 GB precision. A kbps-hour is 0.045 hundredths of a GB.
  // Keep integer kbps through the conversion so 50.00 GB stays on the free boundary.
  const gb = Math.ceil(Math.round(peak * 1000) * s.hours * 45 / 1000) / 100;
  const mins = s.rooms * s.n * s.hours * 60;
  const tc = s.rec * s.hours * 60;
  const conc = s.rooms * s.n;
  const bills = TIERS.flatMap((t) => {
    if (conc > t.conc || s.rec > t.maxRec) return [];
    if (t.free) return mins <= t.min && gb <= t.gb && tc <= t.tc ? [{ tier: t, total: 0, overage: [] as string[] }] : [];
    const overage: string[] = [];
    let total = t.base;
    if (mins > t.min && t.minRate) {
      const extra = mins - t.min;
      overage.push(`${fmt(extra)} extra participant minutes × $${t.minRate} = ${usd(extra * t.minRate)}`);
      total += extra * t.minRate;
    }
    if (gb > t.gb && t.gbRate) {
      const extra = Math.round((gb - t.gb) * 100) / 100;
      overage.push(`${fmtGb(extra)} GB extra transfer × $${t.gbRate} = ${usd(extra * t.gbRate)}`);
      total += extra * t.gbRate;
    }
    const tcRate = s.q === 'audio' ? t.tcAudioRate : t.tcVideoRate;
    if (tc > t.tc && tcRate) {
      const extra = tc - t.tc;
      overage.push(`${fmt(extra)} extra ${s.q === 'audio' ? 'audio ' : ''}transcode minutes × $${tcRate} = ${usd(extra * tcRate)}`);
      total += extra * tcRate;
    }
    return [{ tier: t, total, overage }];
  });
  const best = bills.length ? bills.reduce((a, c) => (c.total < a.total ? c : a)) : null;
  const subscriptionLimit = s.mode === 'meeting' && s.n - 1 > 100;
  return { peak, gb, mins, tc, conc, best, subscriptionLimit };
}
