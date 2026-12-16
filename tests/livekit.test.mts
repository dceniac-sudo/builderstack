import assert from 'node:assert/strict';
import test from 'node:test';
import * as kit from '../src/lib/livekit.ts';

const classroom = kit.PRESETS.find(p => p.id === 'class')!.inputs;

test('A manual recording survives intermediate keystrokes, while full sessions follow duration', async () => {
  const { toDraft, updateDraft, readDraft, restoreQuote, quoteHash } = await import('../src/lib/livekit-quote.ts');
  const full = toDraft(classroom);
  const partial = updateDraft(full, { recordedHours: '10' });
  const restored = toDraft(restoreQuote(quoteHash(readDraft(partial).inputs!))!);
  for (const start of [full, partial, restored]) {
    let draft = start;
    for (const hours of ['', '1', '10', '100']) draft = updateDraft(draft, { hours });
    assert.equal(draft.recordedHours, start === full ? '100' : '10');
    assert.equal(kit.estimate(readDraft(draft).inputs!).best?.total, start === full ? 290 : 182);
    assert.deepEqual(draft, updateDraft(start, { hours: '100' }));
  }
  const three = updateDraft(toDraft({ ...classroom, rooms: 3, hours: 0.1 }), { rec: '3' });
  assert.equal(three.recordedHours, '0.3');
});

test('Seconds accumulate across participants and exports before comparing allowances', () => {
  const audio = { ...classroom, q: 'audio' as const, n: 99, hours: 0.84, rec: 0 };
  const result = kit.estimate(audio);
  assert.equal(result.mins, 4989.6);
  assert.equal(result.best?.tier.name, 'Build');
  for (const zh of [true, false]) assert.match(kit.quoteText(audio, result, '', zh), /4,989\.6/);
  assert.equal(kit.estimate({ ...audio, hours: 0.85 }).best?.tier.name, 'Ship');
  assert.equal(kit.estimate({ ...classroom, recordedHours: 10.01 }).tc, 600.6);
  assert.equal(kit.estimate({ ...classroom, recordedHours: 10.01 }).best?.total, 117.21);
});

test('The displayed monthly amounts and savings use the same rounded cents', () => {
  const result = kit.estimate({ ...classroom, n: 59, hours: 89, hosting: { fixed: 548.43, includedGb: 0, perGb: 0 } });
  assert.equal(result.best?.total, 548.44);
  assert.equal(result.selfHost?.saving, 0.01);
});

test('A 60-hour classroom can record just 10 hours without changing its live traffic', () => {
  const full = kit.estimate(classroom);
  const partial = kit.estimate({ ...classroom, recordedHours: 10 });
  assert.equal(partial.tc, 600);
  assert.equal(partial.gb, 810);
  assert.equal(partial.mins, 75600);
  assert.equal(partial.best?.total, 117.2);
  assert.equal(full.best?.total, 177.2);
});

test('One exported track uses track minutes, while a composite uses the media-specific rate', () => {
  const track = kit.estimate({ ...classroom, recording: 'track' });
  assert.equal(track.tc, 0);
  assert.equal(track.trackMinutes, 3600);
  assert.equal(track.best?.total, 120.2);
  const limit = { mode: 'webinar', q: 'audio', n: 2, rooms: 3, hours: 1, recordedHours: 1 } as const;
  assert.equal(kit.estimate({ ...limit, rec: 1 }).best?.tier.name, 'Build');
  assert.equal(kit.estimate({ ...limit, rec: 3 }).best?.tier.name, 'Ship');
  assert.equal(kit.estimate({ ...limit, rec: 1, recordedHours: 1.1 }).best?.tier.name, 'Ship');
  assert.equal(kit.estimate({ ...classroom, q: 'audio' }).best?.total, 65);
  assert.equal(kit.estimate({ ...classroom, rec: 0, recordedHours: 60 }).tc, 0);
});

test('The self-host comparison needs a user budget and charges only for transfer beyond the bundle', () => {
  const base = { ...classroom, recordedHours: 10 };
  assert.equal(kit.estimate(base).selfHost, null);
  const hosting = { fixed: 80, includedGb: 500, perGb: 0.05 };
  const result = kit.estimate({ ...base, hosting });
  assert.equal(result.selfHost?.total, 95.5);
  assert.equal(result.selfHost?.saving, 21.7);
  assert.equal(kit.estimate({ ...base, hosting: { ...hosting, includedGb: 1000 } }).selfHost?.total, 80);
  const custom = kit.estimate({ ...base, n: 501, rooms: 10, hosting });
  assert.equal(custom.best, null);
  assert.equal(custom.selfHost?.saving, null);
});

test('Shared links restore the exact costing inputs on either page and never take private fields along', async () => {
  const q = await import('../src/lib/livekit-quote.ts');
  const custom = { ...classroom, recording: 'track' as const, recordedHours: 10.5,
    hosting: { fixed: 80, includedGb: 500, perGb: 0.0095 } };
  const hash = q.quoteHash({ ...custom, email: 'secret@example.org', notes: 'private' });
  assert.ok(hash.startsWith('#calculator?'));
  assert.doesNotMatch(hash, /secret|private|email|notes/);
  assert.deepEqual(q.restoreQuote(hash), custom);
  for (const { inputs } of kit.PRESETS) {
    assert.deepEqual(kit.estimate(q.restoreQuote(q.quoteHash(inputs))!), kit.estimate(inputs));
  }
});

test('Incomplete or conflicting usage never produces a shareable estimate', async () => {
  const { toDraft, readDraft, quoteHash, restoreQuote } = await import('../src/lib/livekit-quote.ts');
  const hash = quoteHash(classroom);
  for (const bad of ['#calculator', hash + '&n=3', hash + '&fixed=50',
      hash.replace('hours=60', 'hours=2'), hash.replace('rec=1', 'rec=2'),
      hash.replace('n=21', 'n=1e100'), hash.replace('n=21', 'n=-7'),
      hash.replace('q=720', 'q=4k'), hash.replace('v=1', 'v=2')]) {
    assert.equal(restoreQuote(bad), null, bad);
  }
  const form = toDraft(classroom);
  assert.equal(readDraft({ ...form, n: '' }).inputs, null);
  assert.equal(readDraft({ ...form, hours: '1.5', recordedHours: '1.6' }).inputs, null);
  assert.equal(readDraft({ ...form, compare: true, fixed: '' }).inputs, null);
  assert.equal(readDraft({ ...form, hours: '1.5', recordedHours: '0.5' }).inputs?.hours, 1.5);
});

test('A review draft includes the current estimate and keeps questions and reply details inside the body', async () => {
  const { reviewDraft, quoteHash } = await import('../src/lib/livekit-quote.ts');
  const s = { ...classroom, recordedHours: 10 };
  const url = 'https://dceniac.com/oss/livekit/' + quoteHash(s);
  const summary = kit.quoteText(s, kit.estimate(s), url, false);
  assert.ok(summary.includes('$117.20') && summary.includes('10 h') && summary.includes(url));
  const notes = 'One room & an export? #1 + 直播\nBcc: sample@example.org';
  const draft = reviewDraft('sponsor@dceniac.com', summary, notes, 'me+test@example.org');
  const link = new URL(draft.mailto!);
  assert.equal(link.pathname, 'sponsor@dceniac.com');
  assert.deepEqual([...link.searchParams.keys()], ['subject', 'body']);
  assert.equal(link.searchParams.get('body'), draft.body);
  assert.ok(draft.body.includes(notes) && draft.body.includes(summary) && draft.body.includes('me+test@example.org'));
  assert.equal(reviewDraft('sponsor@dceniac.com', summary, '细节'.repeat(250), '').mailto, null);
});

test('A partial self-host budget does not hide or change the cloud estimate, but cannot be shared', async () => {
  const { toDraft, readDraft } = await import('../src/lib/livekit-quote.ts');
  const draft = { ...toDraft(classroom), compare: true, fixed: '80', perGb: '' };
  const result = readDraft(draft);
  assert.equal(result.inputs, null);
  assert.equal(kit.estimate(result.cloud!).best?.total, 177.2);
  assert.equal(readDraft({ ...draft, n: '' }).cloud, null);
  assert.equal(readDraft({ ...draft, perGb: '.05' }).inputs?.hosting?.perGb, 0.05);
});
