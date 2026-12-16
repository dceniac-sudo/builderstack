import type { Inputs, Mode, Quality } from './livekit';

export const QUOTE_PREFIX = '#calculator?';
export type Recording = 'off' | 'composite' | 'track';
export type Field = 'n' | 'rooms' | 'hours' | 'rec' | 'recordedHours' | 'fixed' | 'includedGb' | 'perGb';
export type Draft = Record<Field, string> & { mode: Mode; q: Quality; recording: Recording; compare: boolean };
type EditableDraft = Draft & { followDuration: boolean };

const fullHours = (rooms: number, hours: number) => Math.round(rooms * hours * 100) / 100;

export function toDraft(s: Inputs): EditableDraft {
  const full = fullHours(s.rec || 1, s.hours);
  return {
    mode: s.mode, q: s.q, n: String(s.n), rooms: String(s.rooms), hours: String(s.hours),
    recording: s.rec ? s.recording ?? 'composite' : 'off',
    rec: String(s.rec || 1), recordedHours: String(s.recordedHours ?? full),
    followDuration: s.recordedHours === undefined || s.recordedHours === full,
    compare: Boolean(s.hosting), fixed: String(s.hosting?.fixed ?? ''),
    includedGb: String(s.hosting?.includedGb ?? 0), perGb: String(s.hosting?.perGb ?? ''),
  };
}

export function updateDraft(old: EditableDraft, change: Partial<Draft>): EditableDraft {
  const next = { ...old, ...change };
  // Only infer full coverage at load time. An intermediate keystroke may coincide with a manual total.
  if (change.recordedHours !== undefined) next.followDuration = false;
  if (next.followDuration && (change.hours !== undefined || change.rec !== undefined)) {
    const full = fullHours(Number(next.rec), Number(next.hours));
    if (Number.isFinite(full) && full > 0) next.recordedHours = String(full);
  }
  return next;
}

// Editing and opening a shared estimate must accept exactly the same ranges.
export function readDraft(d: Draft) {
  const issues: Partial<Record<Field, { min: number; max: number; decimals: number }>> = {};
  function number(key: Field, min: number, max: number, decimals = 0) {
    const raw = d[key].trim();
    const value = Number(raw);
    if (!/^(?:\d+|\d*\.\d+)$/.test(raw) || value < min || value > max || (raw.split('.')[1]?.length ?? 0) > decimals) {
      issues[key] = { min, max, decimals };
      return min;
    }
    return value;
  }
  const rooms = number('rooms', 1, 500);
  const hours = number('hours', 0.01, 744, 2);
  const s: Inputs = { mode: d.mode, q: d.q, n: number('n', 2, 1000), rooms, hours, rec: 0 };
  if (d.recording !== 'off') {
    s.recording = d.recording;
    s.rec = number('rec', 1, rooms);
    const cap = Math.min(s.rec * 744, Math.round(rooms * hours * 100) / 100);
    s.recordedHours = number('recordedHours', 0.01, cap, 2);
  }
  const cloud = Object.keys(issues).length ? null : { ...s };
  if (d.compare) {
    s.hosting = {
      fixed: number('fixed', 0, 100000000, 2),
      includedGb: number('includedGb', 0, 1000000000, 2),
      perGb: number('perGb', 0, 100, 6),
    };
  }
  return { issues, cloud, inputs: Object.keys(issues).length ? null : s };
}

// Only calculator inputs belong in the fragment. Never serialize a request or a computed price.
export function quoteHash(s: Inputs) {
  const params = new URLSearchParams({
    v: '1', mode: s.mode, q: s.q, n: String(s.n), rooms: String(s.rooms), hours: String(s.hours),
    recording: s.rec ? s.recording ?? 'composite' : 'off',
  });
  if (s.rec) {
    params.set('rec', String(s.rec));
    params.set('recordedHours', String(s.recordedHours ?? fullHours(s.rec, s.hours)));
  }
  if (s.hosting) {
    params.set('fixed', String(s.hosting.fixed));
    params.set('includedGb', String(s.hosting.includedGb));
    params.set('perGb', String(s.hosting.perGb));
  }
  return QUOTE_PREFIX + params.toString();
}

export function restoreQuote(hash: string): Inputs | null {
  if (!hash.startsWith(QUOTE_PREFIX) || hash.length > 512) return null;
  const p = new URLSearchParams(hash.slice(QUOTE_PREFIX.length));
  const recording = p.get('recording');
  const mode = p.get('mode');
  const q = p.get('q');
  if (p.get('v') !== '1' || (mode !== 'meeting' && mode !== 'webinar') ||
      (q !== 'audio' && q !== '720' && q !== '1080') ||
      (recording !== 'off' && recording !== 'composite' && recording !== 'track')) return null;
  const get = (key: Field) => p.get(key) ?? '';
  const { inputs } = readDraft({
    mode, q, recording, n: get('n'), rooms: get('rooms'), hours: get('hours'),
    rec: get('rec'), recordedHours: get('recordedHours'), compare: p.has('fixed'),
    fixed: get('fixed'), includedGb: get('includedGb'), perGb: get('perGb'),
  });
  // Reject additional, duplicated and missing parameters, including partial cost overrides.
  return inputs && quoteHash(inputs) === hash ? inputs : null;
}

export function reviewDraft(to: string, summary: string, notes: string, reply: string, zh = false) {
  const subject = zh ? 'BuilderStack · LiveKit 成本复核需求' : 'BuilderStack · LiveKit cost review request';
  const body = [notes.trim(), reply.trim() && (zh ? '回复邮箱 ' : 'Reply to ') + reply.trim(), summary]
    .filter(Boolean).join('\n\n');
  const query = new URLSearchParams({ subject, body }).toString().replace(/\+/g, '%20');
  const mailto = `mailto:${to}?${query}`;
  // Some email handlers silently truncate long links. Offer the entire message as text instead.
  return { body, mailto: mailto.length <= 1900 ? mailto : null };
}
