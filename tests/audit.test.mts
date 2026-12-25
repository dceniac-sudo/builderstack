import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SRC_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src');

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('@/')) {
      const base = path.join(SRC_DIR, specifier.slice(2));
      for (const ext of ['.ts', '.tsx', '/index.ts', '/index.tsx']) {
        if (existsSync(base + ext)) {
          return nextResolve(pathToFileURL(base + ext).href, context);
        }
      }
    }
    return nextResolve(specifier, context);
  },
});

const { evaluateVsCalculator, ossVsComparison, ossVsPairForProject, ossVsPairsForProject, ossVsSlugs } = await import('@/data/oss-vs');
const { OSS_PROJECTS, OSS_USES, OSS_INDUSTRIES, ossProject } = await import('@/data/oss');
const { ossExtras, ossPageHeading, ossPriceAnswerEn, ossSearchSummaryEn, ossSearchSummaryZh, ossSearchTitleEn, ossSearchTitleZh } = await import('@/data/oss-extras');
const { guideArticle, guideSummaries } = await import('@/data/guides');
const { buildLlmsFullTxt, buildLlmsTxt } = await import('@/lib/llms');
const { buildRssXml } = await import('@/lib/rss');
const { pageMetadata } = await import('@/lib/site-meta');
const { OFFICIAL_CHANNELS, ORGANIZATION_NODE, ORG_ID, WEBSITE_ID, articleNode, pageGraph, webPageNode } = await import('@/lib/schema');
const { default: sitemap } = await import('@/app/sitemap');
const { estimate, PRESETS } = await import('@/lib/livekit');
const { calQuote } = await import('@/lib/cal-pricing');
const { DIRECTUS_PRESETS, directusQuote } = await import('@/lib/directus-pricing');
const { WINDMILL_PRESETS, windmillQuote } = await import('@/lib/windmill-pricing');
const { translatedLocation } = await import('@/lib/i18n-path');
const { directoryTrail } = await import('@/lib/schema');

test('Legacy redirects keep exact matches before Cloudflare wildcard rules and lead to canonical pages', () => {
  const paths = new Set(sitemap().map(({ url }) => new URL(url).pathname));
  const rules = readFileSync(path.join(SRC_DIR, '../public/_redirects'), 'utf8')
    .split(/\r?\n/).map(line => line.trim()).filter(line => line && !line.startsWith('#'));
  const seen = new Set<string>();
  let dynamic = 0;
  for (const line of rules) {
    const [source, target, code] = line.split(/\s+/);
    if (/[*:]/.test(source)) dynamic++;
    else assert.equal(dynamic, 0, 'Move exact redirect before wildcard rules: ' + source);
    assert.equal(code, '301');
    assert.ok(!seen.has(source) && !paths.has(source), source);
    assert.ok(paths.has(target), target);
    seen.add(source);
  }
  assert.ok(dynamic <= 100 && rules.length - dynamic <= 2000);
  assert.ok(seen.has('/zh/oss/ai/livekit/') && seen.has('/zh/oss/ai/*'));
});

test('Category and industry breadcrumbs follow the visible localized path', () => {
  for (const lang of ['en', 'zh'] as const) {
    const zh = lang === 'zh';
    const root = zh ? '/zh/' : '/';
    const label = zh ? '分类' : 'Categories';
    const home = zh ? '开源项目' : 'Open source';
    for (const [prefix, topics] of [['oss', OSS_USES], ['for', OSS_INDUSTRIES]] as const) {
      for (const item of topics) {
        const topic = { label: zh ? item.label : item.labelEn, href: root + prefix + '/' + item.id + '/' };
        const trail = directoryTrail(lang, home, label, topic);
        assert.deepEqual(trail.parent, { label, href: root + 'oss/' });
        assert.deepEqual(trail.jsonLd.itemListElement.map(i => [i.position, i.name, i.item]), [
          [1, home, 'https://dceniac.com' + root],
          [2, label, 'https://dceniac.com' + trail.parent.href],
          [3, topic.label, 'https://dceniac.com' + topic.href],
        ]);
      }
    }
  }
});

test('Language links are reciprocal for every route and preserve usable deep links', () => {
  const paths = new Set(sitemap().map(({ url }) => new URL(url).pathname));
  for (const path of paths) {
    const zh = path.startsWith('/zh/');
    const alternate = translatedLocation(zh ? 'en' : 'zh', path.slice(0, -1));
    assert.ok(paths.has(alternate) && alternate !== path, path);
    assert.equal(translatedLocation(zh ? 'zh' : 'en', alternate), path);
  }
  assert.equal(translatedLocation('zh', '/oss/n8n/', '', '#pricing'), '/zh/oss/n8n/#fact-cost');
  for (const slug of ['chatwoot', 'jupyterhub']) {
    assert.equal(translatedLocation('zh', '/oss/' + slug + '/', '', '#calculator'), '/zh/oss/' + slug + '/#fact-cost');
  }
  assert.equal(translatedLocation('zh', '/oss/livekit/', '', '#calculator?n=3'), '/zh/oss/livekit/#calculator?n=3');
  assert.equal(translatedLocation('en', '/zh/for/education/', '?use=lms', '#project-list'), '/for/education/?use=lms#project-list');
});

test('Automation displays billing terms in place of savings for mixed cycles', () => {
  for (const lang of ['en', 'zh'] as const) {
    const note = (selfhost: boolean, sharing: boolean, users = 8) =>
      evaluateVsCalculator('n8n-vs-activepieces', users, { selfhost, sharing }, lang).billingNote;
    for (const description of [note(false, false), note(true, true)]) {
      assert.match(description ?? '', lang === 'en' ? /n8n.*annually.*Activepieces.*monthly/ : /n8n.*年付.*Activepieces.*月付/);
    }
    assert.equal(note(true, false), undefined);
    assert.equal(note(false, true), undefined);
    assert.equal(note(false, false, 26), undefined);
  }
});

test('LiveKit uses unrounded traffic for free eligibility and includes the host in webinar presets', () => {
  const audio = { mode: 'meeting', q: 'audio', rooms: 1, n: 31, hours: 2, rec: 0 } as const;
  const over = estimate(audio);
  assert.equal(over.gb, 50.22);
  assert.equal(over.mins, 3720);
  assert.equal(over.best?.tier.name, 'Ship');
  assert.equal(over.best?.total, 50);
  assert.equal(estimate({ ...audio, n: 30 }).best?.tier.name, 'Build');
  assert.equal(estimate({ ...audio, n: 101 }).subscriptionLimit, false);
  assert.equal(estimate({ ...audio, n: 102 }).subscriptionLimit, true);
  assert.equal(estimate({ ...audio, mode: 'webinar', n: 102 }).subscriptionLimit, false);
  assert.deepEqual(PRESETS.map(p => p.inputs.n), [3, 21, 101]);
  assert.deepEqual(PRESETS.map(p => estimate(p.inputs).best?.total.toFixed(2)), ['58.88', '177.20', '521.90']);
});

test('corrected inbound scope and translation dates reach machine-readable output', () => {
  const full = buildLlmsFullTxt();
  assert.match(full, /US local inbound 50\/100\/1,000 min/);
  assert.doesNotMatch(full, /\$1,048|\$412\/mo/);
  const lms = sitemap().find(entry => entry.url.endsWith('/zh/oss/lms/'));
  assert.equal(lms?.lastModified, '2026-12-14');
});

const FLAGSHIP_GUIDES = ['open-core-paywall-matrix-2026', 'self-hosting-n8n-vps-ram-benchmark'] as const;

const CJK_RE = /[\u4e00-\u9fff]/;

function assertNoCjk(value: unknown, label: string): void {
  const text = typeof value === 'string' ? value : JSON.stringify(value);
  assert.equal(CJK_RE.test(text), false, `${label} unexpectedly contained CJK characters: ${text}`);
}

test('Retool deployment changes the estimate independently of where Appsmith runs', () => {
  for (const lang of ['en', 'zh'] as const) {
    const estimate = (deployment: 'cloud' | 'new' | 'existing') =>
      evaluateVsCalculator('appsmith-vs-retool', 25, { selfhost: true }, lang, { deployment });
    assert.match(estimate('cloud').bars[1].costLabel, /\$150/);
    for (const mode of ['new', 'existing'] as const) {
      const result = estimate(mode);
      assert.match(result.bars[0].costLabel, /\$40/);
      assert.match(result.bars[1].costLabel, mode === 'new' ? /Enterprise/ : /contract|合同/i);
      assert.equal(result.bars[1].percent, 0);
      assert.doesNotMatch(result.deltaText + result.copyText, /\$150|costs .* less|少花/);
    }
  }
});

test('Retool counts builders separately and bills external users progressively on annual Cloud Business', () => {
  // 3 builders and 22 internal users. Retool's published 510-user example adds $3,140.
  for (const lang of ['en', 'zh'] as const) {
    const price = (external: number) => evaluateVsCalculator('appsmith-vs-retool', 25, {}, lang, { builders: 3, external });
    assert.match(price(0).bars[1].costLabel, /\$140/);
    for (const [count, amount] of [[1, '$480'], [50, '$480'], [51, '$488'], [250, '$2,080'], [251, '$2,086'], [510, '$3,620']] as const) {
      const result = price(count);
      assert.ok(result.bars[1].costLabel.includes(amount));
      assert.ok(result.copyText.includes(amount));
      if (count === 510) assert.match(result.copyText, /\$50×3 \+ \$15×22 \+ \$3,140/);
      assert.doesNotMatch(result.copyText, /\.\.|。。/);
      assert.doesNotMatch(result.deltaText, /less per month|少花/);
    }
    const quoted = evaluateVsCalculator('appsmith-vs-retool', 25, {}, lang, { deployment: 'new', external: 510 });
    assert.match(quoted.bars[1].costLabel, /Enterprise/);
    assert.doesNotMatch(quoted.copyText, /3,140|3,620/);
  }
});

test('BS-01: Appsmith vs Retool separates Audit Logs (Business) from Granular Custom Roles (Enterprise)', () => {
  for (const lang of ['en', 'zh'] as const) {
    const view = ossVsComparison('appsmith-vs-retool', lang);
    assert.ok(view, 'appsmith-vs-retool comparison must exist');
    assert.equal(view.checkedAt, '2026-12-16');

    const toggleKeys = view.calc.toggles.map((t) => t.key);
    assert.deepEqual(toggleKeys, ['auditLogs', 'customRoles', 'sso', 'selfhost']);
    assert.equal(view.calc.presets.find((p) => p.id === 'audit40')?.toggles.auditLogs, true);
    assert.equal(view.calc.presets.find((p) => p.id === 'audit40')?.toggles.customRoles, false);

    // 1) Audit Logs ON, Custom Roles OFF, SSO OFF -> Retool Business annual rate ($550/mo at 25 staff)
    const auditOnly = evaluateVsCalculator('appsmith-vs-retool', 25, { auditLogs: true, customRoles: false, sso: false, selfhost: true }, lang);
    const rtAudit = auditOnly.bars.find((b) => b.id === 'rt')!;
    assert.ok(rtAudit.costLabel.includes('$550'), `${lang} auditOnly costLabel should compute $550: ${rtAudit.costLabel}`);
    assert.ok(/annual|年付|按年/i.test(rtAudit.costLabel), `${lang} auditOnly must state annual basis`);

    // 2) Custom Roles ON, SSO OFF -> Appsmith Business vs Retool Enterprise custom quote
    const customOnly = evaluateVsCalculator('appsmith-vs-retool', 25, { auditLogs: false, customRoles: true, sso: false, selfhost: true }, lang);
    const asCustom = customOnly.bars.find((b) => b.id === 'as')!;
    const rtCustom = customOnly.bars.find((b) => b.id === 'rt')!;
    const expectedQuote = lang === 'zh' ? 'Enterprise 另行报价' : 'Enterprise (Custom quote)';
    assert.ok(asCustom.costLabel.includes('$415'), `Appsmith should stay on $415 Business: ${asCustom.costLabel}`);
    assert.equal(rtCustom.costLabel, expectedQuote);
    assert.ok(customOnly.deltaText.includes(expectedQuote), `deltaText missing ${expectedQuote}: ${customOnly.deltaText}`);
    assert.ok(customOnly.copyText.includes(expectedQuote), `copyText missing ${expectedQuote}: ${customOnly.copyText}`);

    // 3) SSO ON -> Retool Enterprise custom quote (no fabricated ~$2,500 floor)
    const ssoRes = evaluateVsCalculator('appsmith-vs-retool', 80, { auditLogs: true, customRoles: true, sso: true, selfhost: true }, lang);
    const rtSso = ssoRes.bars.find((b) => b.id === 'rt')!;
    assert.equal(rtSso.costLabel, expectedQuote);
    assert.ok(ssoRes.deltaText.includes(expectedQuote));
    assert.ok(ssoRes.copyText.includes(expectedQuote));
    assert.equal(/\$(2,000|2000)\/mo\+/.test(rtSso.costLabel), false);

    if (lang === 'en') {
      assertNoCjk(view, 'appsmith-vs-retool EN view');
      assertNoCjk(auditOnly, 'appsmith-vs-retool auditOnly EN calc');
      assertNoCjk(customOnly, 'appsmith-vs-retool customOnly EN calc');
      assertNoCjk(ssoRes, 'appsmith-vs-retool ssoRes EN calc');
    }
  }
});

test('BS-01: Appsmith paid seat limits apply to cloud and self-hosted custom roles', () => {
  for (const lang of ['en', 'zh'] as const) {
    const comparison = ossVsComparison('appsmith-vs-retool', lang)!;
    assert.equal(comparison.calc.step, 1, 'The slider must let users select the 99-seat Business limit');
    for (const selfhost of [false, true]) {
      const at99 = evaluateVsCalculator('appsmith-vs-retool', 99, { customRoles: true, selfhost }, lang);
      const at100 = evaluateVsCalculator('appsmith-vs-retool', 100, { customRoles: true, selfhost }, lang);
      const price99 = selfhost ? '$1,525' : '$1,485';
      assert.ok(at99.bars[0].costLabel.includes(price99));
      assert.ok(at100.bars[0].costLabel.includes(selfhost ? '$2,540' : '$2,500'));
      for (const output of [at100.bars[0].planBadge, at100.deltaText, at100.copyText]) {
        assert.match(output, /Enterprise.*\$2,500/);
        assert.doesNotMatch(output, /\$1,5(?:00|40)/);
      }
    }
    const cloud = evaluateVsCalculator('appsmith-vs-retool', 100, { selfhost: false }, lang);
    assert.match(cloud.bars[0].planBadge, /Enterprise/);
    const community = evaluateVsCalculator('appsmith-vs-retool', 100, { selfhost: true }, lang);
    assert.match(community.bars[0].planBadge, /CE/);
    assert.match(community.bars[0].costLabel, /\$40/);
  }
});

test('BS-01: Appsmith and Retool conclusions match the monthly estimates and quote each Enterprise price once', () => {
  for (const lang of ['en', 'zh'] as const) {
    const free = evaluateVsCalculator('appsmith-vs-retool', 5, { selfhost: false }, lang);
    assert.match(free.deltaText, /up to 5 staff|最多 5 人/);
    assert.match(free.deltaText, /\$0/);

    for (const [staff, appsmith, retool, savings] of [
      [6, '$90', '$40', '$50'], [25, '$375', '$150', '$225'],
      [99, '$1,485', '$595', '$890'], [100, '$2,500', '$600', '$1,900'],
    ] as const) {
      const cloud = evaluateVsCalculator('appsmith-vs-retool', staff, { selfhost: false }, lang);
      assert.ok(cloud.bars[0].costLabel.includes(appsmith));
      assert.ok(cloud.bars[1].costLabel.includes(retool));
      assert.ok(cloud.deltaText.includes(appsmith) && cloud.deltaText.includes(retool), cloud.deltaText);
      assert.ok(cloud.deltaText.includes(lang === 'zh' ? `Retool 每月少花 ${savings}` : `Retool costs ${savings} less per month`));
      assert.doesNotMatch(cloud.deltaText, /free|免费/i);
    }

    const tie = evaluateVsCalculator('appsmith-vs-retool', 6, { selfhost: true }, lang);
    assert.match(tie.deltaText, /same monthly estimate|月均估算相同/);
    assert.match(tie.deltaText, /\$40/);
    assert.doesNotMatch(tie.deltaText, /free|免费/i);

    const cheaperAppsmith = evaluateVsCalculator('appsmith-vs-retool', 25, { selfhost: true }, lang);
    assert.ok(cheaperAppsmith.deltaText.includes(lang === 'zh' ? 'Appsmith 每月少花 $110' : 'Appsmith costs $110 less per month'));

    for (const permission of [{ sso: true }, { customRoles: true }]) {
      const quoted = evaluateVsCalculator('appsmith-vs-retool', 25, { selfhost: false, ...permission }, lang);
      const quote = lang === 'zh' ? 'Enterprise 另行报价' : 'Enterprise (Custom quote)';
      assert.equal(quoted.bars[1].costLabel, quote);
      assert.equal(quoted.bars[1].percent, 0);
      assert.equal(quoted.deltaText.split(quote).length - 1, 1);
      assert.equal(quoted.copyText.split(quote).length - 1, 1);
      assert.doesNotMatch(quoted.deltaText, /less per month|每月少花/);
    }
  }
});

test('BS-02: n8n places External Secrets, log streaming and multi-main HA on Enterprise (not Business)', () => {
  const enView = ossVsComparison('n8n-vs-activepieces', 'en')!;
  const zhView = ossVsComparison('n8n-vs-activepieces', 'zh')!;
  assert.equal(enView.checkedAt, '2026-11-17');
  assert.equal(zhView.checkedAt, '2026-11-17');

  const enSecretRow = enView.matrix.find((r) => /External Secrets/i.test(r.dimension))!;
  const zhSecretRow = zhView.matrix.find((r) => /外部密钥/.test(r.dimension))!;
  assert.ok(enSecretRow, 'EN External Secrets row must exist');
  assert.ok(zhSecretRow, 'ZH 外部密钥 row must exist');
  assert.ok(/External secrets.*Enterprise/i.test(enSecretRow.leftHeadline));
  assert.ok(/Enterprise \(contact sales\)/i.test(enSecretRow.leftDetail));
  assert.ok(/外部密钥.*Enterprise/.test(zhSecretRow.leftDetail));
  assertNoCjk(enView, 'n8n-vs-activepieces EN view');

  const n8n = ossProject('n8n')!;
  assert.equal(n8n.checkedAt, '2026-11-19');
  assert.equal(n8n.handsOn, true);
  assert.equal(ossExtras('n8n').shot?.src, '/oss/shots/n8n.jpg');
  assert.ok(/SSO.*Business/i.test(n8n.facts.caveats.detailEn));
  assert.ok(/external secrets.*Enterprise-only/i.test(n8n.facts.caveats.detailEn));
  assert.ok(/外部密钥库.*Enterprise 企业版/.test(n8n.facts.caveats.detail));
  assertNoCjk({ ...n8n.facts.caveats, detail: '', label: '', sources: n8n.facts.caveats.sources.map((s) => s.labelEn) }, 'n8n EN caveats');
});

test('BS-03: n8n vs Activepieces calculator keeps chart, verdict and copyText 100% consistent across all modes', () => {
  for (const lang of ['en', 'zh'] as const) {
    const view = ossVsComparison('n8n-vs-activepieces', lang)!;
    assert.deepEqual(view.calc.toggles.map((t) => t.key), ['sharing', 'selfhost', 'highExec']);

    // Case A: 5 users on Cloud, standard volume -> n8n Starter €20 (~$22) vs Activepieces Plus $20
    const cloud5 = evaluateVsCalculator('n8n-vs-activepieces', 5, { sharing: false, selfhost: false, highExec: false }, lang);
    const n8nCloud5 = cloud5.bars.find((b) => b.id === 'n8n')!;
    const apCloud5 = cloud5.bars.find((b) => b.id === 'ap')!;
    assert.ok(n8nCloud5.planBadge.includes('Starter') && n8nCloud5.planBadge.includes('€20'));
    assert.ok(apCloud5.planBadge.includes('Plus') && apCloud5.planBadge.includes('$20'));
    assert.ok(cloud5.deltaText.includes('Starter') && cloud5.deltaText.includes('Plus'));
    assert.ok(cloud5.copyText.includes('Starter') && cloud5.copyText.includes('Plus'));

    // Case B: High execution toggle bumps Cloud to Pro (€50)
    const cloud5High = evaluateVsCalculator('n8n-vs-activepieces', 5, { sharing: false, selfhost: false, highExec: true }, lang);
    const n8nHigh = cloud5High.bars.find((b) => b.id === 'n8n')!;
    assert.ok(n8nHigh.planBadge.includes('Pro') && n8nHigh.planBadge.includes('€50'));
    assert.ok(cloud5High.deltaText.includes('Pro'));
    assert.ok(cloud5High.copyText.includes('Pro'));

    // Case C: 26 users (>25 cap) -> Custom ($200+/mo) across bar, deltaText, and copyText (never exact $200/mo)
    const over25 = evaluateVsCalculator('n8n-vs-activepieces', 26, { sharing: true, selfhost: false, highExec: true }, lang);
    const ap26 = over25.bars.find((b) => b.id === 'ap')!;
    const customToken = lang === 'zh' ? 'Custom ($200+/月)' : 'Custom ($200+/mo)';
    assert.equal(ap26.costLabel, customToken);
    assert.ok(over25.deltaText.includes(customToken), `${lang} deltaText missing ${customToken}: ${over25.deltaText}`);
    assert.ok(over25.copyText.includes('Custom ($200+/'), `${lang} copyText missing Custom ($200+/: ${over25.copyText}`);
    assert.equal(/Activepieces \$200\/mo/.test(over25.copyText), false, `copyText must not say exact Activepieces $200/mo: ${over25.copyText}`);

    if (lang === 'en') {
      assertNoCjk(cloud5, 'n8n-vs-ap cloud5 EN');
      assertNoCjk(cloud5High, 'n8n-vs-ap cloud5High EN');
      assertNoCjk(over25, 'n8n-vs-ap over25 EN');
    }
  }
});

test('BS-03: cloud SSO uses an Enterprise quote and preserves Starter and Pro project allowances', () => {
  for (const lang of ['en', 'zh'] as const) {
    const preset = ossVsComparison('n8n-vs-activepieces', lang)!.calc.presets.find((entry) => entry.id === 'scale25')!;
    const cloudSso = evaluateVsCalculator('n8n-vs-activepieces', preset.sliderValue, preset.toggles, lang);
    const [n8n, activepieces] = cloudSso.bars;
    const quote = lang === 'zh' ? 'Cloud Enterprise（询价）' : 'Cloud Enterprise (custom quote)';
    assert.equal(n8n.planBadge, quote);
    assert.equal(n8n.costLabel, quote);
    assert.equal(n8n.percent, 0);
    assert.match(activepieces.planBadge, /^Team/);
    for (const output of [cloudSso.deltaText, cloudSso.copyText]) {
      assert.ok(output.includes(quote));
      assert.doesNotMatch(output, /€667|\$720|\$744|saves|节省/);
    }

    const business = evaluateVsCalculator('n8n-vs-activepieces', 25, { sharing: true, selfhost: true }, lang);
    assert.match(business.bars[0].planBadge, /Business/);
    assert.match(business.bars[0].costLabel, /\$744/);
    assert.match(business.bars[1].costLabel, /\$224/);
    assert.match(business.deltaText, /\$520/);
    assert.match(business.copyText, /\$224/);
    const starter = evaluateVsCalculator('n8n-vs-activepieces', 5, { selfhost: false }, lang);
    const pro = evaluateVsCalculator('n8n-vs-activepieces', 5, { selfhost: false, highExec: true }, lang);
    assert.match(starter.bars[0].note, /1 shared project|1 个共享项目/);
    assert.match(pro.bars[0].note, /3 shared projects|3 个共享项目/);
  }
});

test('BS-04: Canvas LMS distinguishes default master branch (2026-04-30) from repo push activity (2026-11-10)', () => {
  const canvas = ossProject('canvas-lms')!;
  assert.equal(canvas.checkedAt, '2026-11-17');
  assert.equal(canvas.facts.alive.verdict, 'caution');
  assert.equal(canvas.facts.alive.short, '主分支放缓');
  assert.equal(canvas.facts.alive.shortEn, 'Master slowed');

  for (const field of [canvas.facts.alive.detail, canvas.facts.alive.detailEn, canvas.facts.caveats.detail, canvas.facts.caveats.detailEn]) {
    assert.ok(field.includes('2026-04-30'), `Missing 2026-04-30 master date in: ${field}`);
    assert.ok(field.includes('2026-11-10'), `Missing 2026-11-10 pushed_at date in: ${field}`);
  }
  assert.ok(canvas.facts.alive.sources.some((s) => s.url.includes('/commits/master')));
  assert.ok(canvas.facts.alive.sources.some((s) => s.url.includes('api.github.com/repos/instructure/canvas-lms')));

  const moodleExtras = ossExtras('moodle');
  const vsCanvas = moodleExtras.comparisons?.find((c) => c.otherId === 'canvas-lms')!;
  const canvasExtras = ossExtras('canvas-lms');
  assert.ok(vsCanvas.pickOther.includes('2026-04-30') && vsCanvas.pickOther.includes('2026-11-10'));
  assert.ok(vsCanvas.pickOtherEn.includes('2026-04-30') && vsCanvas.pickOtherEn.includes('2026-11-10'));
  assert.ok(canvasExtras.fit!.lookElsewhereIf.includes('2026-04-30') && canvasExtras.fit!.lookElsewhereIf.includes('2026-11-10'));
  assert.ok(canvasExtras.fit!.lookElsewhereIfEn.includes('2026-04-30') && canvasExtras.fit!.lookElsewhereIfEn.includes('2026-11-10'));

  const combined = JSON.stringify({ canvas, moodleExtras, canvasExtras });
  for (const banned of ['no pushes since late April 2026', '2026 年 4 月底之后没有新的推送', '公开仓库自 2026 年 4 月底起没有新推送', '仓库从 2026 年 4 月底起没有新的推送']) {
    assert.equal(combined.includes(banned), false, `Found stale un-scoped wording: ${banned}`);
  }

  assertNoCjk(
    {
      aliveEn: canvas.facts.alive.detailEn,
      caveatsEn: canvas.facts.caveats.detailEn,
      pickOtherEn: vsCanvas.pickOtherEn,
      lookElsewhereIfEn: canvasExtras.fit!.lookElsewhereIfEn,
    },
    'Canvas LMS EN fields',
  );
});

test('GEO-01: FadeUp does not bake inline opacity:0 into static SSR markup', async () => {
  const { readFileSync } = await import('node:fs');
  const source = readFileSync(path.join(SRC_DIR, 'components/motion/MotionPrimitives.tsx'), 'utf8');
  assert.doesNotMatch(source, /initial=\{\{\s*opacity:\s*0/, 'FadeUp must not set Framer initial opacity:0 on SSR markup');
});

test('GEO-02: Generated llms.txt and llms-full.txt stay 100% synced with primary-source data', () => {
  const brief = buildLlmsTxt();
  const full = buildLlmsFullTxt();

  assertNoCjk(brief, 'llms.txt');
  assertNoCjk(full, 'llms-full.txt');

  for (const project of OSS_PROJECTS) {
    const expectedUrl = `https://dceniac.com/oss/${project.id}/`;
    assert.ok(brief.includes(expectedUrl), `llms.txt missing ${expectedUrl}`);
    assert.ok(full.includes(expectedUrl), `llms-full.txt missing ${expectedUrl}`);
  }

  // Twenty CRM must state AGPL-3.0 (never stale GPLv3 wording)
  const twentyBriefLine = brief.split('\n').find((l) => l.includes('/oss/twenty/')) ?? '';
  assert.match(twentyBriefLine, /AGPL-3\.0/);
  assert.doesNotMatch(twentyBriefLine, /GPLv3/);

  const twentyFullSection = full.split('### Twenty')[1]?.split('### ')[0] ?? '';
  assert.match(twentyFullSection, /AGPL-3\.0/);
});

test('GEO-06: Organization sameAs points to approved SaaSHub dceniac-alternatives profile', () => {
  assert.ok(
    OFFICIAL_CHANNELS.some((c) => c.url === 'https://www.saashub.com/dceniac-alternatives'),
    'OFFICIAL_CHANNELS must include https://www.saashub.com/dceniac-alternatives',
  );
  assert.ok(
    ORGANIZATION_NODE.sameAs.includes('https://www.saashub.com/dceniac-alternatives'),
    'ORGANIZATION_NODE.sameAs must include https://www.saashub.com/dceniac-alternatives',
  );
  assert.equal(
    ORGANIZATION_NODE.sameAs.some((u) => u.includes('builderstack-alternatives')),
    false,
    'ORGANIZATION_NODE.sameAs must not contain stale builderstack-alternatives URL',
  );
});

test('GEO-03: Static RSS 2.0 feed is valid XML with absolute HTTPS URLs and zero CJK', () => {
  const xml = buildRssXml();
  assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  assert.match(xml, /<rss version="2\.0" xmlns:atom="http:\/\/www\.w3\.org\/2005\/Atom">/);
  assert.ok(xml.includes('https://dceniac.com/rss.xml'));
  assert.ok(xml.includes('https://dceniac.com/guides/open-core-paywall-matrix-2026/'));
  assert.ok(xml.includes('https://dceniac.com/guides/self-hosting-n8n-vps-ram-benchmark/'));
  assert.ok(xml.includes('https://dceniac.com/oss/vs/n8n-vs-activepieces/'));
  assertNoCjk(xml, 'rss.xml');
});

test('GEO-04: EN and ZH pages both allow indexing, emit reciprocal hreflang, and EN advertises RSS', () => {
  const path = '/guides/open-core-paywall-matrix-2026/';
  const enMeta = pageMetadata('en', path, {
    title: 'Test Guide',
    description: 'Test description for EN page metadata verification.',
  });
  const zhMeta = pageMetadata('zh', path, {
    title: '测试指南',
    description: '中文测试描述。',
  });

  assert.equal(enMeta.robots, undefined);
  assert.equal(zhMeta.robots, undefined);
  assert.deepEqual(enMeta.alternates?.languages, {
    en: path,
    'zh-CN': `/zh${path}`,
    'x-default': path,
  });
  assert.deepEqual(zhMeta.alternates?.languages, {
    en: path,
    'zh-CN': `/zh${path}`,
    'x-default': path,
  });
  assert.equal(enMeta.alternates?.types?.['application/rss+xml'], 'https://dceniac.com/rss.xml');
});

test('GEO-05: Automation cluster (activepieces, windmill) and flagship guides are verified, indexed in llms.txt, and CJK-free in EN', () => {
  for (const id of ['activepieces', 'windmill']) {
    const project = ossProject(id);
    assert.ok(project, `${id} must exist in OSS_PROJECTS`);
    assert.equal(project.use, 'automation', `${id} must belong to automation use`);
    assert.ok((project.facts.commercial.sources?.length ?? 0) > 0, `${id} commercial must cite primary source`);
    assert.ok((project.facts.cost.sources?.length ?? 0) > 0, `${id} cost must cite primary source`);
    assertNoCjk(
      {
        whatEn: project.whatEn,
        commercialEn: project.facts.commercial.detailEn,
        deployEn: project.facts.deploy.detailEn,
        costEn: project.facts.cost.detailEn,
        caveatsEn: project.facts.caveats.detailEn,
      },
      `${id} EN project fields`,
    );
  }

  const summaries = guideSummaries('en');
  assert.ok(summaries.length >= 2, 'At least two flagship guides must be live');
  const brief = buildLlmsTxt();
  const full = buildLlmsFullTxt();

  for (const slug of ['open-core-paywall-matrix-2026', 'self-hosting-n8n-vps-ram-benchmark']) {
    const guide = guideArticle(slug, 'en');
    assert.ok(guide, `Guide ${slug} must exist`);
    assertNoCjk(guide, `Guide ${slug} EN`);
    assert.ok(brief.includes(`https://dceniac.com/guides/${slug}/`), `llms.txt missing guide ${slug}`);
    assert.ok(full.includes(`https://dceniac.com/guides/${slug}/`), `llms-full.txt missing guide ${slug}`);
  }
  assert.equal(guideArticle('open-core-paywall-matrix-2026', 'en')?.matrixSection?.rows.length, 12);
  assert.equal(guideArticle('self-hosting-n8n-vps-ram-benchmark', 'en')?.auditBasis, 'hands-on');
});

// ---------------------------------------------------------------------------
// Stage-2 adversarial audit regression shield (2026-11-19)
// ---------------------------------------------------------------------------

function collectStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => collectStrings(v, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => collectStrings(v, out));
  return out;
}

test('S2-01: every guide index link (EN + ZH) resolves to a rendered section, and ZH n8n guide ships matrix + TCO', () => {
  for (const slug of FLAGSHIP_GUIDES) {
    for (const lang of ['en', 'zh'] as const) {
      const guide = guideArticle(slug, lang);
      assert.ok(guide, `${slug} (${lang}) must exist`);
      const sectionIds = new Set<string>([
        'verdicts',
        ...(guide.matrixSection ? [guide.matrixSection.id] : []),
        ...(guide.tcoSection ? ['tco-model'] : []),
        ...guide.proseSections.map((s) => s.id),
        ...(guide.faqs.length > 0 ? ['faq'] : []),
      ]);
      for (const link of guide.indexLinks) {
        assert.ok(sectionIds.has(link.id), `${slug} (${lang}) index link #${link.id} has no matching section`);
      }
    }
  }
  const zhN8n = guideArticle('self-hosting-n8n-vps-ram-benchmark', 'zh')!;
  assert.ok(zhN8n.matrixSection && zhN8n.matrixSection.rows.length > 0, 'ZH n8n guide must include matrixSection');
  assert.ok(zhN8n.tcoSection && zhN8n.tcoSection.tableRows.length > 0, 'ZH n8n guide must include tcoSection');
});

test('S2-02: guide fact guardrails (no "2 of 12" free SSO claim, no S3 for free CE Queue Mode, honest bar percentages)', () => {
  for (const slug of FLAGSHIP_GUIDES) {
    for (const lang of ['en', 'zh'] as const) {
      const guide = guideArticle(slug, lang)!;
      const text = collectStrings(guide).join('\n');

      // 1) Retired claim: "2 of 12" tools include free self-hosted SSO.
      assert.doesNotMatch(text, /\b2 of 12\b/, `${slug} (${lang}) still contains the retired "2 of 12" SSO claim`);
      for (const card of guide.verdictCards) {
        assert.equal(
          card.metricPrimary.trim() === '2' && /12/.test(card.metricSub ?? '') && /SSO/i.test(card.title),
          false,
          `${slug} (${lang}) verdict card still claims 2 of 12 free SSO: ${card.title}`,
        );
      }

      // 2) Stacked bars: every segment > 0, <= 100, segments sum <= 100, and any "(xx%)" label matches its width.
      for (const bar of guide.tcoSection?.bars ?? []) {
        const total = bar.segments.reduce((sum, s) => sum + s.percent, 0);
        assert.ok(total <= 100.5, `${slug} (${lang}) bar ${bar.id} segments sum to ${total}%`);
        for (const seg of bar.segments) {
          assert.ok(seg.percent > 0 && seg.percent <= 100, `${slug} (${lang}) bar ${bar.id} segment "${seg.label}" percent ${seg.percent}`);
          const stated = seg.label.match(/(\d+(?:\.\d+)?)\s*%/);
          if (stated) {
            assert.ok(
              Math.abs(Number(stated[1]) - seg.percent) <= 0.5,
              `${slug} (${lang}) bar ${bar.id} label says ${stated[1]}% but renders ${seg.percent}%`,
            );
          }
        }
      }
    }
  }

  // 3) Inflated single-segment widths on the $24 VPS / €50 (~$54) Cloud Pro bars must stay retired.
  for (const lang of ['en', 'zh'] as const) {
    const n8nGuide = guideArticle('self-hosting-n8n-vps-ram-benchmark', lang)!;
    for (const bar of n8nGuide.tcoSection?.bars ?? []) {
      if (/\$24|\$54|€50/.test(bar.totalLabel)) {
        for (const seg of bar.segments) {
          assert.ok(![18, 26].includes(seg.percent), `n8n (${lang}) ${bar.id} reintroduced inflated ${seg.percent}% width`);
          assert.ok(seg.percent < 15, `n8n (${lang}) ${bar.id} width ${seg.percent}% is not proportional to the $744 Business bar`);
        }
      }
    }

    // 4) S3 external binary storage is a paid n8n feature: any S3 mention must carry a paid/never-on-CE caveat.
    for (const s of collectStrings(n8nGuide)) {
      if (/\bS3\b|=s3\b|\bs3\b/.test(s)) {
        assert.match(
          s,
          /paid|licen[cs]e|Enterprise|Never|not on CE|付费|授权|企业|切勿/i,
          `n8n guide (${lang}) recommends S3 binary storage without a paid-license caveat: ${s}`,
        );
      }
    }
  }
});

test('S2-03: every sponsored CTA/citation in oss-vs points to a tracked affiliate URL (never a bare pricing page)', () => {
  const TRACKING_PARAM = /[?&](ref|via|aff|aff_id|affiliate|partner|partner_id|fpr|ref_id|referral|utm_source|utm_medium|utm_campaign|campaign|coupon)=/i;
  const isTracked = (url: string) => TRACKING_PARAM.test(url);

  for (const slug of ossVsSlugs()) {
    for (const lang of ['en', 'zh'] as const) {
      const view = ossVsComparison(slug, lang)!;
      if (view.stickyCtaSponsored) {
        assert.ok(isTracked(view.stickyCtaUrl), `${slug} (${lang}) stickyCtaSponsored=true but URL is untracked: ${view.stickyCtaUrl}`);
      }
      for (const side of [view.left, view.right]) {
        if (side.ctaSponsored) {
          assert.ok(isTracked(side.ctaUrl), `${slug} (${lang}) ${side.name} ctaSponsored=true but URL is untracked: ${side.ctaUrl}`);
        }
      }
      const citations = [view.trap.citation, ...view.matrix.flatMap((r) => r.citations)];
      for (const c of citations) {
        if (c.sponsored) {
          assert.ok(isTracked(c.url), `${slug} (${lang}) citation "${c.label}" sponsored=true but URL is untracked: ${c.url}`);
        }
      }
    }
  }
});

test('S2-04: schema integrity — pageGraph defines #organization/#website, articleNode has image, sameAs skips noindex Substack', () => {
  const graph = pageGraph([webPageNode({ path: '/oss/vs/', name: 'Test', description: 'Test', lang: 'en' })]);
  assert.equal(graph['@context'], 'https://schema.org');
  const ids = graph['@graph'].map((n) => (n as Record<string, unknown>)['@id']);
  assert.ok(ids.includes(ORG_ID), 'pageGraph must define #organization');
  assert.ok(ids.includes(WEBSITE_ID), 'pageGraph must define #website');

  // Every @id reference in the graph resolves to a node defined in the same graph (or the page's own #webpage/#article).
  const defined = new Set(ids);
  const refs = JSON.stringify(graph).match(/"@id":"[^"]+"/g) ?? [];
  for (const ref of refs) {
    const id = ref.slice('"@id":"'.length, -1);
    assert.ok(defined.has(id), `unresolved @id reference: ${id}`);
  }

  const base = { path: '/guides/x/', headline: 'h', description: 'd', datePublished: '2026-11-19', dateModified: '2026-11-19', lang: 'en' as const };
  assert.equal(articleNode(base).image, 'https://dceniac.com/og.png');
  assert.equal(articleNode({ ...base, image: '/oss/shots/n8n.jpg' }).image, 'https://dceniac.com/oss/shots/n8n.jpg');
  assert.equal(articleNode({ ...base, image: 'oss/shots/n8n.jpg' }).image, 'https://dceniac.com/oss/shots/n8n.jpg');
  assert.equal(articleNode({ ...base, image: 'https://cdn.example.com/a.png' }).image, 'https://cdn.example.com/a.png');

  assert.ok(OFFICIAL_CHANNELS.some((c) => c.url.includes('builderstackoss.substack.com')), '/about/ must still list Substack');
  assert.equal(
    ORGANIZATION_NODE.sameAs.some((u) => u.includes('builderstackoss.substack.com')),
    false,
    'sameAs must exclude Substack while it serves noindex',
  );
  for (const c of OFFICIAL_CHANNELS.filter((ch) => ch.includeInSameAs !== false)) {
    assert.ok(ORGANIZATION_NODE.sameAs.includes(c.url), `sameAs missing ${c.url}`);
  }
});

test('S2-05: llms-full.txt carries the paywall matrix, n8n telemetry and calculator deep links while staying compact', () => {
  const full = buildLlmsFullTxt();
  const bytes = Buffer.byteLength(full, 'utf8');
  assert.ok(bytes >= 20_000 && bytes <= 68_000, `llms-full.txt is ${bytes} bytes (expected 20k–68k)`);

  assert.match(full, /\| Tool \| License \| Locked in ee\/ \| Min Stack \| Self-Hosted Paid Floor \| Source \|/);
  for (const tool of ['| n8n |', '| Zammad |', '| Windmill |']) {
    assert.ok(full.includes(tool), `llms-full.txt missing paywall matrix row ${tool}`);
  }
  const matrixRows = full.split('\n').filter((l) => /^\| (n8n|Activepieces|Windmill|Cal\.com|Appsmith|Papermark|Chatwoot|Twenty CRM|Zammad|Medusa|Odoo|Invoice Ninja) \|/.test(l));
  assert.equal(matrixRows.length, 12, 'paywall matrix must render all 12 tools');

  assert.match(full, /395(\.1)? MB/, 'n8n idle working-set telemetry missing');
  assert.match(full, /491 MB/, 'n8n peak working-set telemetry missing');
  assert.match(full, /505 MB/, 'n8n private-commit telemetry missing');
  assert.match(full, /### Firecrawl[\s\S]*?- \*\*Price\*\*:[^\n]*\$16\/mo/, 'llms-full.txt must retain Firecrawl Cloud pricing');
  assert.match(full, /### Crawl4AI[\s\S]*?- \*\*Price\*\*:[^\n]*\$10\/mo/, 'llms-full.txt must retain Crawl4AI Cloud pricing');
  assert.match(full, /### OpenClaw[\s\S]*?- \*\*Price\*\*:[^\n]*\$5-\$29\/mo/, 'llms-full.txt must retain OpenClaw VPS estimate');
  assert.match(full, /### Pipecat[\s\S]*?- \*\*Price\*\*:[^\n]*\$0\.01\/min/, 'llms-full.txt must retain Pipecat Cloud rate');
  assert.match(full, /### LiveKit[\s\S]*?- \*\*Price\*\*:[^\n]*Scale \$500/, 'llms-full.txt must retain LiveKit Agents tiers');
  assert.ok(full.includes('https://dceniac.com/oss/vs/n8n-vs-activepieces/#tco-section'));
  for (const slug of ossVsSlugs()) {
    assert.ok(full.includes(`https://dceniac.com/oss/vs/${slug}/#tco-section`), `missing TCO deep link for ${slug}`);
  }
  for (const calc of ['chatwoot', 'jupyterhub', 'livekit', 'cal-com', 'supabase']) {
    assert.ok(full.includes(`https://dceniac.com/oss/${calc}/#calculator`), `missing calculator deep link for ${calc}`);
  }
  assert.ok(full.includes('https://dceniac.com/rss.xml'));
});

test('BS-05: Batch-3 calculators (uptime-kuma-vs-better-stack, windmill-vs-n8n) stay consistent and zero-CJK in EN', () => {
  for (const lang of ['en', 'zh'] as const) {
    // 1) Uptime Kuma vs Better Stack
    const ukView = ossVsComparison('uptime-kuma-vs-better-stack', lang)!;
    assert.ok(ukView, 'uptime-kuma-vs-better-stack must exist');
    assert.equal(ukView.checkedAt, '2026-11-29');
    assert.deepEqual(ukView.calc.toggles.map((t) => t.key), ['whiteLabel', 'visitorSso', 'haPair']);

    const ukTeam4 = evaluateVsCalculator('uptime-kuma-vs-better-stack', 4, { whiteLabel: true, visitorSso: false, haPair: true }, lang);
    assert.equal(ukTeam4.bars[0].costLabel, lang === 'zh' ? '$15/月' : '$15/mo');
    assert.equal(ukTeam4.bars[1].costLabel, lang === 'zh' ? '$324/月' : '$324/mo');
    assert.ok(ukTeam4.deltaText.includes('$309'), ukTeam4.deltaText);
    assert.ok(ukTeam4.copyText.includes(lang === 'zh' ? '$15/月' : '$15/mo') && ukTeam4.copyText.includes(lang === 'zh' ? '$324/月' : '$324/mo'), ukTeam4.copyText);
    if (lang === 'zh') {
      assert.equal(/Annual|\u5e74\u4ed8\uff0c\u5e74\u4ed8/.test(ukTeam4.copyText), false, `ZH copyText must not leak English Annual or duplicate 年付: ${ukTeam4.copyText}`);
    } else {
      const ukSolo = evaluateVsCalculator('uptime-kuma-vs-better-stack', 1, { whiteLabel: false, visitorSso: false, haPair: false }, 'en');
      assert.match(ukSolo.copyText, /\b1 responder\b/);
    }

    const ukCorp10 = evaluateVsCalculator('uptime-kuma-vs-better-stack', 10, { whiteLabel: true, visitorSso: true, haPair: true }, lang);
    assert.equal(ukCorp10.bars[1].costLabel, lang === 'zh' ? '$706/月' : '$706/mo');
    assert.ok(ukCorp10.deltaText.includes('$691'), ukCorp10.deltaText);
    assert.ok(/Cloudflare Access|反代/.test(ukCorp10.deltaText), 'visitorSso toggle must surface external proxy caveat');

    // 2) Windmill vs n8n
    const wmView = ossVsComparison('windmill-vs-n8n', lang)!;
    assert.ok(wmView, 'windmill-vs-n8n must exist');
    assert.equal(wmView.checkedAt, '2026-11-29');
    assert.deepEqual(wmView.calc.toggles.map((t) => t.key), ['sharing', 'saml', 'externalSecrets', 'startup']);

    const wmTeam8 = evaluateVsCalculator('windmill-vs-n8n', 8, { sharing: true, saml: false, externalSecrets: false, startup: false }, lang);
    assert.match(wmTeam8.bars[0].costLabel, /\$24/);
    assert.match(wmTeam8.bars[1].costLabel, /\$744/);
    assert.match(wmTeam8.deltaText, /\$720/);

    // Parity edge case at 13 builders + n8n Startup ($384 == $384): must NEVER print $24/mo solo VPS copy
    const wmTie13 = evaluateVsCalculator('windmill-vs-n8n', 13, { sharing: true, saml: false, externalSecrets: false, startup: true }, lang);
    assert.match(wmTie13.bars[0].costLabel, /\$384/);
    assert.match(wmTie13.bars[1].costLabel, /\$384/);
    assert.match(wmTie13.deltaText, /break even|持平/);
    assert.doesNotMatch(wmTie13.deltaText, /Without team sharing|无需共享/);

    const wmStartup15 = evaluateVsCalculator('windmill-vs-n8n', 15, { sharing: true, saml: false, externalSecrets: false, startup: true }, lang);
    assert.match(wmStartup15.bars[0].costLabel, /\$424/);
    assert.match(wmStartup15.bars[1].costLabel, /\$384/);
    assert.match(wmStartup15.deltaText, /\$40/);
    assert.equal(wmStartup15.bars[1].tone, 'ink');

    const wmSecrets = evaluateVsCalculator('windmill-vs-n8n', 20, { sharing: true, saml: true, externalSecrets: true, startup: true }, lang);
    const expectedQuote = lang === 'zh' ? 'Enterprise（联系销售报价）' : 'Enterprise (Custom quote)';
    assert.match(wmSecrets.bars[0].costLabel, /\$524/);
    assert.equal(wmSecrets.bars[1].costLabel, expectedQuote);
    assert.equal(wmSecrets.bars[1].percent, 0);
    assert.ok(wmSecrets.deltaText.includes(expectedQuote));
    assert.ok(wmSecrets.copyText.includes(expectedQuote));

    if (lang === 'en') {
      const wmSolo = evaluateVsCalculator('windmill-vs-n8n', 1, { sharing: true, saml: true, externalSecrets: false, startup: false }, 'en');
      assert.match(wmSolo.copyText, /\b1 builder\b/);
      assertNoCjk(ukView, 'uptime-kuma-vs-better-stack EN view');
      assertNoCjk(ukTeam4, 'uptime-kuma-vs-better-stack ukTeam4 EN');
      assertNoCjk(ukCorp10, 'uptime-kuma-vs-better-stack ukCorp10 EN');
      assertNoCjk(wmView, 'windmill-vs-n8n EN view');
      assertNoCjk(wmTeam8, 'windmill-vs-n8n wmTeam8 EN');
      assertNoCjk(wmTie13, 'windmill-vs-n8n wmTie13 EN');
      assertNoCjk(wmStartup15, 'windmill-vs-n8n wmStartup15 EN');
      assertNoCjk(wmSecrets, 'windmill-vs-n8n wmSecrets EN');
    }
  }

  // Primary comparison resolution order must preserve n8n-vs-activepieces on n8n while assigning windmill-vs-n8n to windmill.
  assert.equal(ossVsPairForProject('n8n', 'en')?.slug, 'n8n-vs-activepieces');
  assert.equal(ossVsPairForProject('windmill', 'en')?.slug, 'windmill-vs-n8n');
  assert.equal(ossVsPairForProject('uptime-kuma', 'en')?.slug, 'uptime-kuma-vs-better-stack');
});

test('GEO-07: Batch-3 projects (flagsmith, uptime-kuma, directus) enforce primary-source guardrails & clean metadata', () => {
  const PUBLIC_DIR = path.resolve(SRC_DIR, '../public');
  assert.ok(OSS_USES.some((u) => u.id === 'feature-flags'));
  assert.ok(OSS_USES.some((u) => u.id === 'monitoring'));

  for (const id of ['flagsmith', 'uptime-kuma', 'directus']) {
    const project = ossProject(id)!;
    assert.ok(project, `${id} must exist in OSS_PROJECTS`);
    assert.equal(project.confirmed, true);
    assert.equal(project.checkedAt, '2026-11-29');
    assert.ok(project.logo && existsSync(path.join(PUBLIC_DIR, project.logo.replace(/^\//, ''))), `missing logo on disk for ${id}`);

    const summary = ossSearchSummaryEn(id)!;
    const priceAnswer = ossPriceAnswerEn(id)!;
    assert.ok(summary && summary.length <= 158, `${id} SEARCH_SUMMARY_EN missing or >158 chars (${summary?.length})`);
    assert.ok(priceAnswer && priceAnswer.length >= 60, `${id} PRICE_ANSWER_EN missing`);
    assertNoCjk(summary, `${id} SEARCH_SUMMARY_EN`);
    assertNoCjk(priceAnswer, `${id} PRICE_ANSWER_EN`);
    assertNoCjk(
      {
        whatEn: project.whatEn,
        commercialEn: project.facts.commercial.detailEn,
        deployEn: project.facts.deploy.detailEn,
        costEn: project.facts.cost.detailEn,
        caveatsEn: project.facts.caveats.detailEn,
      },
      `${id} EN facts`,
    );
  }

  const flagsmith = ossProject('flagsmith')!;
  assert.equal(flagsmith.use, 'feature-flags');
  assert.match(flagsmith.facts.cost.detailEn!, /Contact Sales/i);
  assert.match(flagsmith.facts.cost.detailEn!, /no \$250\/month self-hosted/i);

  const uptimeKuma = ossProject('uptime-kuma')!;
  assert.equal(uptimeKuma.use, 'monitoring');
  assert.match(uptimeKuma.facts.deploy.detailEn!, /NFS.*NOT supported/i);
  assert.match(uptimeKuma.facts.caveats.detailEn!, /single-instance/i);

  const directus = ossProject('directus')!;
  assert.equal(directus.use, 'internal-tools');
  assert.match(directus.facts.commercial.detailEn!, /MSCL-1\.0-GPL/);
  assert.match(directus.facts.cost.detailEn!, /3 Studio user seats.*25 Collections/);
  assert.match(directus.facts.cost.detailEn!, /\$499\/mo/);
  assert.doesNotMatch(directus.facts.cost.detailEn!, /custom SAML/i);
  assert.match(directus.facts.caveats.detailEn!, /mandatory telemetry/i);
  assert.equal(ossExtras('directus').comparisons?.[0]?.otherId, 'appsmith');
});

test('BS-06: Batch-3 B-Pack calculators (nocodb-vs-baserow, n8n-vs-zapier) enforce exact 2026 crossovers, zero affiliate links & zero CJK in EN', () => {
  for (const lang of ['en', 'zh'] as const) {
    // 1) NocoDB vs Baserow
    const nbView = ossVsComparison('nocodb-vs-baserow', lang)!;
    assert.ok(nbView, 'nocodb-vs-baserow must exist');
    assert.equal(nbView.checkedAt, '2026-12-02');
    assert.equal(nbView.stickyCtaSponsored, false);
    assert.equal(nbView.left.ctaSponsored, false);
    assert.equal(nbView.right.ctaSponsored, false);
    assert.deepEqual(nbView.calc.toggles.map((t) => t.key), ['selfhost', 'kanbanViews', 'ssoFieldAcl', 'rlsAudit']);

    // Case A: 15 Self-Host + Kanban/Comments -> NocoDB $24 VPS vs Baserow $174 ($10×15 + $24) => NocoDB saves $150/mo
    const shKanban15 = evaluateVsCalculator('nocodb-vs-baserow', 15, { selfhost: true, kanbanViews: true, ssoFieldAcl: false, rlsAudit: false }, lang);
    assert.match(shKanban15.bars[0].costLabel, /\$24/);
    assert.match(shKanban15.bars[1].costLabel, /\$174/);
    assert.match(shKanban15.deltaText, /\$150/);

    // Case B: 15 Self-Host + SSO & Audit -> NocoDB Scale $699 ($45×15 + $24) vs Baserow Advanced $294 ($18×15 + $24) => Baserow saves $405/mo
    const shAudit15 = evaluateVsCalculator('nocodb-vs-baserow', 15, { selfhost: true, kanbanViews: true, ssoFieldAcl: true, rlsAudit: true }, lang);
    assert.match(shAudit15.bars[0].costLabel, /\$699/);
    assert.match(shAudit15.bars[1].costLabel, /\$294/);
    assert.match(shAudit15.deltaText, /\$405/);

    // Case C: 20 Cloud + SAML SSO (no RLS/Audit) -> NocoDB Cloud Business $216 (9-seat cap) vs Baserow Cloud Advanced $360 ($18×20) => NocoDB saves $144/mo
    const cloudSso20 = evaluateVsCalculator('nocodb-vs-baserow', 20, { selfhost: false, kanbanViews: true, ssoFieldAcl: true, rlsAudit: false }, lang);
    assert.match(cloudSso20.bars[0].costLabel, /\$216/);
    assert.match(cloudSso20.bars[1].costLabel, /\$360/);
    assert.match(cloudSso20.deltaText, /\$144/);

    // Case D: 12 Cloud + SAML SSO break-even ($216 == $216)
    const cloudTie12 = evaluateVsCalculator('nocodb-vs-baserow', 12, { selfhost: false, kanbanViews: true, ssoFieldAcl: true, rlsAudit: false }, lang);
    assert.match(cloudTie12.bars[0].costLabel, /\$216/);
    assert.match(cloudTie12.bars[1].costLabel, /\$216/);
    assert.match(cloudTie12.deltaText, /break even|持平/);

    // 2) n8n vs Zapier
    const nzView = ossVsComparison('n8n-vs-zapier', lang)!;
    assert.ok(nzView, 'n8n-vs-zapier must exist');
    assert.equal(nzView.checkedAt, '2026-12-02');
    assert.equal(nzView.stickyCtaSponsored, false);
    assert.equal(nzView.left.ctaSponsored, false);
    assert.equal(nzView.right.ctaSponsored, false);
    assert.deepEqual(nzView.calc.toggles.map((t) => t.key), ['multiStep', 'selfhost', 'teamSso', 'startup']);

    // Case A: 10k runs × 5 steps = 50k Zapier tasks ($289 Pro annual) vs $24 VPS n8n CE => saves $265/mo
    const sh10k = evaluateVsCalculator('n8n-vs-zapier', 10, { multiStep: true, selfhost: true, teamSso: false, startup: false }, lang);
    assert.match(sh10k.bars[0].costLabel, /\$24/);
    assert.match(sh10k.bars[1].costLabel, /\$289/);
    assert.match(sh10k.deltaText, /\$265/);

    // Case B: 2k runs × 2 steps = 4k Zapier tasks + SAML SSO -> Zapier Team 5K ($119/mo) beats n8n Business (~$744/mo) by $625/mo
    const lowSso2k = evaluateVsCalculator('n8n-vs-zapier', 2, { multiStep: false, selfhost: true, teamSso: true, startup: false }, lang);
    assert.match(lowSso2k.bars[0].costLabel, /\$744/);
    assert.match(lowSso2k.bars[1].costLabel, /\$119/);
    assert.match(lowSso2k.deltaText, /\$625/);

    // Case C: Cloud + SAML SSO -> n8n Cloud Enterprise quote (percent = 0)
    const cloudSso = evaluateVsCalculator('n8n-vs-zapier', 5, { multiStep: true, selfhost: false, teamSso: true, startup: false }, lang);
    assert.equal(cloudSso.bars[0].percent, 0);
    assert.match(cloudSso.bars[0].costLabel, /Cloud Enterprise/);

    if (lang === 'en') {
      const nbSolo = evaluateVsCalculator('nocodb-vs-baserow', 1, { selfhost: true, kanbanViews: true, ssoFieldAcl: true, rlsAudit: true }, 'en');
      assert.match(nbSolo.copyText, /\b1 editor\b/);
      assert.match(nbSolo.bars[0].costLabel, /\$159/); // 3-seat Scale minimum ($45×3 + $24)
      assertNoCjk(nbView, 'nocodb-vs-baserow EN view');
      assertNoCjk(shKanban15, 'nocodb-vs-baserow shKanban15 EN');
      assertNoCjk(shAudit15, 'nocodb-vs-baserow shAudit15 EN');
      assertNoCjk(cloudSso20, 'nocodb-vs-baserow cloudSso20 EN');
      assertNoCjk(nzView, 'n8n-vs-zapier EN view');
      assertNoCjk(sh10k, 'n8n-vs-zapier sh10k EN');
      assertNoCjk(lowSso2k, 'n8n-vs-zapier lowSso2k EN');
      assertNoCjk(cloudSso, 'n8n-vs-zapier cloudSso EN');
    }
  }

  // Primary comparison resolution order must preserve n8n-vs-activepieces on n8n while assigning nocodb-vs-baserow to nocodb & baserow.
  assert.equal(ossVsPairForProject('n8n', 'en')?.slug, 'n8n-vs-activepieces');
  assert.equal(ossVsPairForProject('nocodb', 'en')?.slug, 'nocodb-vs-baserow');
  assert.equal(ossVsPairForProject('baserow', 'en')?.slug, 'nocodb-vs-baserow');
});

test('GEO-08: Batch-3 B-Pack projects (nocodb, baserow, supabase) enforce primary-source guardrails & clean metadata', () => {
  const PUBLIC_DIR = path.resolve(SRC_DIR, '../public');
  assert.ok(OSS_USES.some((u) => u.id === 'database-tables'));
  assert.ok(OSS_USES.some((u) => u.id === 'baas'));

  for (const id of ['nocodb', 'baserow', 'supabase']) {
    const project = ossProject(id)!;
    assert.ok(project, `${id} must exist in OSS_PROJECTS`);
    assert.equal(project.confirmed, true);
    assert.equal(project.checkedAt, '2026-12-02');
    assert.ok(project.logo && existsSync(path.join(PUBLIC_DIR, project.logo.replace(/^\//, ''))), `missing logo on disk for ${id}`);

    const summary = ossSearchSummaryEn(id)!;
    const priceAnswer = ossPriceAnswerEn(id)!;
    assert.ok(summary && summary.length <= 158, `${id} SEARCH_SUMMARY_EN missing or >158 chars (${summary?.length})`);
    assert.ok(priceAnswer && priceAnswer.length >= 60, `${id} PRICE_ANSWER_EN missing`);
    assertNoCjk(summary, `${id} SEARCH_SUMMARY_EN`);
    assertNoCjk(priceAnswer, `${id} PRICE_ANSWER_EN`);
    assertNoCjk(
      {
        whatEn: project.whatEn,
        commercialEn: project.facts.commercial.detailEn,
        deployEn: project.facts.deploy.detailEn,
        costEn: project.facts.cost.detailEn,
        caveatsEn: project.facts.caveats.detailEn,
      },
      `${id} EN facts`,
    );
  }

  const nocodb = ossProject('nocodb')!;
  assert.equal(nocodb.use, 'database-tables');
  assert.match(nocodb.facts.commercial.detailEn!, /Sustainable Use License Version 1\.0/);
  assert.match(nocodb.facts.deploy.detailEn!, /SQLite and MySQL.*cannot activate/i);
  assert.match(nocodb.facts.cost.detailEn!, /NO 9-seat cap/);

  const baserow = ossProject('baserow')!;
  assert.equal(baserow.use, 'database-tables');
  assert.match(baserow.facts.commercial.detailEn!, /MIT Expat/);
  assert.match(baserow.facts.cost.detailEn!, /\$18\/user\/mo/);
  assert.match(baserow.facts.cost.detailEn!, /free read\/comment users/i);

  const supabase = ossProject('supabase')!;
  assert.equal(supabase.use, 'baas');
  assert.match(supabase.facts.commercial.detailEn!, /Apache-2\.0/);
  assert.match(supabase.facts.commercial.detailEn!, /zero telemetry|does not phone home/i);
  assert.match(supabase.facts.deploy.detailEn!, /11 microservice containers/);
  assert.match(supabase.facts.caveats.detailEn!, /single project/i);
});

test('S2-06: all 164 sitemap entries (82 EN + 82 ZH) emit lastModified derived from data', () => {
  const entries = sitemap();
  assert.equal(entries.length, 164, `expected 164 sitemap URLs (82 EN + 82 ZH), got ${entries.length}`);
  const urls = new Set(entries.map((e) => e.url));
  assert.equal(urls.size, entries.length, 'sitemap URLs must be unique');
  for (const e of entries) {
    assert.ok(e.lastModified, `${e.url} is missing lastModified`);
    assert.match(String(e.lastModified), /^\d{4}-\d{2}-\d{2}$/, `${e.url} lastModified is not YYYY-MM-DD`);
    if (!e.url.includes('/zh/')) {
      const zhUrl = e.url.replace('https://dceniac.com', 'https://dceniac.com/zh');
      assert.ok(urls.has(zhUrl), `sitemap missing matching ZH URL ${zhUrl}`);
    }
  }
  for (const project of OSS_PROJECTS) {
    for (const prefix of ['', '/zh']) {
      const entry = entries.find((e) => e.url === `https://dceniac.com${prefix}/oss/${project.id}/`);
      assert.ok(entry, `sitemap missing ${prefix}/oss/${project.id}/`);
      assert.ok(String(entry.lastModified) >= project.checkedAt, `${project.id} lastModified older than checkedAt`);
    }
  }
});

test('SEO-LOOP-01: Top-3 Batch 1 targets (chatwoot, windmill, twenty) satisfy SEO title/summary length & CJK-free EN bounds', () => {
  for (const id of ['chatwoot', 'windmill', 'twenty'] as const) {
    const project = ossProject(id)!;
    const title = ossSearchTitleEn(id, project.name);
    const fullTitle = `${title} — BuilderStack`;
    const summary = ossSearchSummaryEn(id)!;
    const priceAnswer = ossPriceAnswerEn(id)!;
    assert.notEqual(title, `Is ${project.name} free? Pricing, license and caveats`, `${id} must have custom search title`);
    assert.ok(fullTitle.length >= 20 && fullTitle.length <= 74, `${id} full title out of 20-74 range (${fullTitle.length}): ${fullTitle}`);
    assert.ok(summary.length >= 55 && summary.length <= 158, `${id} summary out of 55-158 range (${summary.length}): ${summary}`);
    assert.ok(priceAnswer.length >= 100, `${id} priceAnswer too short`);
    assertNoCjk({ title, summary, priceAnswer }, `${id} SEO-LOOP-01`);
  }
});

test('BS-07: Batch-4 calculators (firecrawl-vs-crawl4ai, pipecat-vs-livekit) enforce exact 2026 crossovers, presets, boundaries, copyText & zero CJK in EN', () => {
  const comboFlags = (keys: string[]) => {
    const out: Record<string, boolean>[] = [];
    for (let mask = 0; mask < (1 << keys.length); mask++) {
      const obj: Record<string, boolean> = {};
      keys.forEach((k, i) => {
        obj[k] = Boolean((mask >> i) & 1);
      });
      out.push(obj);
    }
    return out;
  };

  for (const lang of ['en', 'zh'] as const) {
    const suffix = lang === 'zh' ? '/月' : '/mo';
    const expectedUrlPrefix = lang === 'zh' ? 'https://dceniac.com/zh/oss/vs/' : 'https://dceniac.com/oss/vs/';

    // 1) Firecrawl vs Crawl4AI
    const fcView = ossVsComparison('firecrawl-vs-crawl4ai', lang)!;
    assert.ok(fcView, 'firecrawl-vs-crawl4ai must exist');
    assert.equal(fcView.checkedAt, '2026-12-16');
    assert.equal(fcView.stickyCtaSponsored, false);
    assert.equal(fcView.left.ctaSponsored, false);
    assert.equal(fcView.right.ctaSponsored, false);
    assert.deepEqual(fcView.calc.toggles.map((t) => t.key), ['selfhost', 'jsonExtract', 'annual', 'enterpriseSso']);

    // 12k standard Cloud annual: Firecrawl Hobby+PAYG $51 vs Crawl4AI Starter $8.33 => Crawl4AI saves $42.67/mo
    const cloud12 = evaluateVsCalculator('firecrawl-vs-crawl4ai', 12, { selfhost: false, jsonExtract: false, annual: true, enterpriseSso: false }, lang);
    assert.equal(cloud12.bars[0].costLabel, `$51${suffix}`);
    assert.equal(cloud12.bars[1].costLabel, `$8.33${suffix}`);
    assert.ok(cloud12.deltaText.includes('Crawl4AI') && cloud12.deltaText.includes('$42.67'), cloud12.deltaText);
    assert.ok(cloud12.copyText.includes(`${expectedUrlPrefix}firecrawl-vs-crawl4ai/`) && cloud12.copyText.includes('$51') && cloud12.copyText.includes('$8.33'), cloud12.copyText);

    // 100k standard Cloud annual: Firecrawl Standard $83 vs Crawl4AI Starter+PAYG $78.33 => Crawl4AI saves $4.67/mo
    const cloud100Ann = evaluateVsCalculator('firecrawl-vs-crawl4ai', 100, { selfhost: false, jsonExtract: false, annual: true, enterpriseSso: false }, lang);
    assert.equal(cloud100Ann.bars[0].costLabel, `$83${suffix}`);
    assert.equal(cloud100Ann.bars[1].costLabel, `$78.33${suffix}`);
    assert.ok(cloud100Ann.deltaText.includes('Crawl4AI') && cloud100Ann.deltaText.includes('$4.67'), cloud100Ann.deltaText);

    // 120k standard Cloud annual: Firecrawl Standard+PAYG $133 vs Crawl4AI Builder $82.50 => Crawl4AI saves $50.50/mo
    const cloud120Ann = evaluateVsCalculator('firecrawl-vs-crawl4ai', 120, { selfhost: false, jsonExtract: false, annual: true, enterpriseSso: false }, lang);
    assert.equal(cloud120Ann.bars[0].costLabel, `$133${suffix}`);
    assert.equal(cloud120Ann.bars[1].costLabel, `$82.50${suffix}`);
    assert.ok(cloud120Ann.deltaText.includes('Crawl4AI') && cloud120Ann.deltaText.includes('$50.50'), cloud120Ann.deltaText);

    // 100k standard Cloud monthly: Firecrawl $99 vs Crawl4AI Starter+PAYG $80 => Crawl4AI saves $19/mo
    const cloud100Mo = evaluateVsCalculator('firecrawl-vs-crawl4ai', 100, { selfhost: false, jsonExtract: false, annual: false, enterpriseSso: false }, lang);
    assert.equal(cloud100Mo.bars[0].costLabel, `$99${suffix}`);
    assert.equal(cloud100Mo.bars[1].costLabel, `$80${suffix}`);
    assert.ok(cloud100Mo.deltaText.includes('Crawl4AI') && cloud100Mo.deltaText.includes('$19'), cloud100Mo.deltaText);

    // 100k JSON / hard sites annual: Firecrawl Growth $333 vs Crawl4AI Builder+PAYG $220.75 => Crawl4AI saves $112.25/mo
    const cloud100Json = evaluateVsCalculator('firecrawl-vs-crawl4ai', 100, { selfhost: false, jsonExtract: true, annual: true, enterpriseSso: false }, lang);
    assert.equal(cloud100Json.bars[0].costLabel, `$333${suffix}`);
    assert.equal(cloud100Json.bars[1].costLabel, `$220.75${suffix}`);
    assert.ok(cloud100Json.deltaText.includes('Crawl4AI') && cloud100Json.deltaText.includes('$112.25'), cloud100Json.deltaText);

    // 500k max JSON annual overage: Firecrawl 2.5M cr ($599 + 300*$5 = $2,099) vs Crawl4AI 1.5M cr ($415.83 + 750*$0.67 = $918.33)
    const cloud500Json = evaluateVsCalculator('firecrawl-vs-crawl4ai', 500, { selfhost: false, jsonExtract: true, annual: true, enterpriseSso: false }, lang);
    assert.equal(cloud500Json.bars[0].costLabel, `$2,099${suffix}`);
    assert.equal(cloud500Json.bars[1].costLabel, `$918.33${suffix}`);

    // Cloud Enterprise SSO => custom quote (percent = 0)
    const fcSso = evaluateVsCalculator('firecrawl-vs-crawl4ai', 100, { selfhost: false, jsonExtract: false, annual: true, enterpriseSso: true }, lang);
    assert.equal(fcSso.bars[0].percent, 0);
    assert.equal(fcSso.bars[1].percent, 0);
    assert.match(fcSso.bars[0].costLabel, /Enterprise/);

    // Self-hosted: Firecrawl $48 vs Crawl4AI $24 at 100k; $96 vs $48 at 250k
    const fcSelf = evaluateVsCalculator('firecrawl-vs-crawl4ai', 100, { selfhost: true, jsonExtract: false, annual: true, enterpriseSso: false }, lang);
    assert.equal(fcSelf.bars[0].costLabel, lang === 'zh' ? '~$48/月 (VPS)' : '~$48/mo (VPS)');
    assert.equal(fcSelf.bars[1].costLabel, lang === 'zh' ? '~$24/月 (VPS)' : '~$24/mo (VPS)');
    assert.ok(fcSelf.deltaText.includes('$24'), fcSelf.deltaText);

    const fcSelf250 = evaluateVsCalculator('firecrawl-vs-crawl4ai', 250, { selfhost: true, jsonExtract: false, annual: true, enterpriseSso: false }, lang);
    assert.equal(fcSelf250.bars[0].costLabel, lang === 'zh' ? '~$96/月 (VPS)' : '~$96/mo (VPS)');
    assert.equal(fcSelf250.bars[1].costLabel, lang === 'zh' ? '~$48/月 (VPS)' : '~$48/mo (VPS)');

    // 2) Pipecat vs LiveKit
    const pcView = ossVsComparison('pipecat-vs-livekit', lang)!;
    assert.ok(pcView, 'pipecat-vs-livekit must exist');
    assert.equal(pcView.checkedAt, '2026-12-14');
    assert.equal(pcView.stickyCtaSponsored, false);
    assert.equal(pcView.left.ctaSponsored, false);
    assert.equal(pcView.right.ctaSponsored, false);
    assert.deepEqual(pcView.calc.toggles.map((t) => t.key), ['selfhost', 'video', 'telephony', 'outbound', 'hipaaRbac']);

    // 1k voice only: Pipecat $10 vs LiveKit Build $0 => LiveKit saves $10
    const pc1k = evaluateVsCalculator('pipecat-vs-livekit', 1, { selfhost: false, video: false, telephony: false, hipaaRbac: false }, lang);
    assert.equal(pc1k.bars[0].costLabel, `$10${suffix}`);
    assert.equal(pc1k.bars[1].costLabel, `$0${suffix}`);
    assert.ok(pc1k.deltaText.includes('LiveKit') && pc1k.deltaText.includes('$10'), pc1k.deltaText);

    // 3k voice only: Pipecat $30 vs LiveKit Ship $52.40 ($50 + 2k*0.0012 BVC) => Pipecat saves $22.40
    const pc3k = evaluateVsCalculator('pipecat-vs-livekit', 3, { selfhost: false, video: false, telephony: false, hipaaRbac: false }, lang);
    assert.equal(pc3k.bars[0].costLabel, `$30${suffix}`);
    assert.equal(pc3k.bars[1].costLabel, `$52.40${suffix}`);
    assert.ok(pc3k.deltaText.includes('Pipecat') && pc3k.deltaText.includes('$22.40'), pc3k.deltaText);

    // 10k voice only: Pipecat $100 vs LiveKit Ship $110.80 ($50 + 5k*0.01 + 9k*0.0012 BVC) => Pipecat saves $10.80
    const pc10k = evaluateVsCalculator('pipecat-vs-livekit', 10, { selfhost: false, video: false, telephony: false, hipaaRbac: false }, lang);
    assert.equal(pc10k.bars[0].costLabel, `$100${suffix}`);
    assert.equal(pc10k.bars[1].costLabel, `$110.80${suffix}`);
    assert.ok(pc10k.deltaText.includes('Pipecat') && pc10k.deltaText.includes('$10.80'), pc10k.deltaText);

    // 10k video: Pipecat $240 vs LiveKit Ship $110.80
    const pc10kVideo = evaluateVsCalculator('pipecat-vs-livekit', 10, { selfhost: false, video: true, telephony: false, hipaaRbac: false }, lang);
    assert.equal(pc10kVideo.bars[0].costLabel, `$240${suffix}`);
    assert.equal(pc10kVideo.bars[1].costLabel, `$110.80${suffix}`);

    // US local inbound includes 1,000 minutes on Scale.
    const inbound = evaluateVsCalculator('pipecat-vs-livekit', 1, { telephony: true }, lang);
    assert.equal(inbound.bars[0].costLabel, `$28${suffix}`);
    assert.equal(inbound.bars[1].costLabel, `$59${suffix}`);
    assert.match(inbound.bars[1].planBadge, /Ship/);
    assert.ok(inbound.deltaText.includes('Pipecat') && inbound.deltaText.includes('$31'));
    assert.match(inbound.copyText, lang === 'zh' ? /美国本地来电/ : /US local inbound/);
    for (const [minutes, tier] of [[0.05, 'Build'], [0.051, 'Ship'], [0.1, 'Ship']] as const) {
      const small = evaluateVsCalculator('pipecat-vs-livekit', minutes, { telephony: true }, lang);
      assert.ok(small.bars[1].planBadge.includes(tier));
    }
    const outbound = evaluateVsCalculator('pipecat-vs-livekit', 50, { outbound: true }, lang);
    assert.match(outbound.bars[1].costLabel, /SIP/);
    assert.doesNotMatch(outbound.deltaText + outbound.copyText, /saves|便宜|省约|\$1,038/);
    const scaleInbound = evaluateVsCalculator('pipecat-vs-livekit', 1, { telephony: true, hipaaRbac: true }, lang);
    assert.equal(scaleInbound.bars[1].costLabel, `$500${suffix}`);
    const pc50kTel = evaluateVsCalculator('pipecat-vs-livekit', 50, { selfhost: false, video: false, telephony: true, hipaaRbac: false }, lang);
    assert.equal(pc50kTel.bars[0].costLabel, `$1,460${suffix}`);
    assert.equal(pc50kTel.bars[1].costLabel, `$1,038${suffix}`);
    assert.ok(pc50kTel.deltaText.includes('LiveKit') && pc50kTel.deltaText.includes('$422'), pc50kTel.deltaText);
    assert.ok(pc50kTel.copyText.includes(`${expectedUrlPrefix}pipecat-vs-livekit/`) && pc50kTel.copyText.includes('$1,460') && pc50kTel.copyText.includes('$1,038'), pc50kTel.copyText);

    // 50k HIPAA & RBAC: Pipecat Enterprise quote vs LiveKit Scale $548 ($500 + $48 BVC)
    const pcHipaa = evaluateVsCalculator('pipecat-vs-livekit', 50, { selfhost: false, video: false, telephony: false, hipaaRbac: true }, lang);
    assert.equal(pcHipaa.bars[0].percent, 0);
    assert.match(pcHipaa.bars[0].costLabel, /Enterprise/);
    assert.equal(pcHipaa.bars[1].costLabel, `$548${suffix}`);

    // Self-hosted + cloud toggles: never prints unpriced toggles as included in copyText
    const pcSelfCombo = evaluateVsCalculator('pipecat-vs-livekit', 10, { selfhost: true, video: true, telephony: true, hipaaRbac: true }, lang);
    assert.equal(pcSelfCombo.bars[0].costLabel, lang === 'zh' ? '~$30/月 (算力)' : '~$30/mo (compute)');
    assert.equal(pcSelfCombo.bars[1].costLabel, lang === 'zh' ? '~$40/月 (主机)' : '~$40/mo (infra)');
    assert.match(pcSelfCombo.copyText, lang === 'zh' ? /纯基础算力/ : /compute only/);

    // Sweep every preset and every toggle combination at min & max
    for (const [view, expectedSlug] of [
      [fcView, 'firecrawl-vs-crawl4ai'],
      [pcView, 'pipecat-vs-livekit'],
    ] as const) {
      const keys = view.calc.toggles.map((t) => t.key);
      for (const preset of view.calc.presets) {
        const res = evaluateVsCalculator(expectedSlug, preset.sliderValue, preset.toggles, lang);
        assert.ok(res.copyText.includes(`${expectedUrlPrefix}${expectedSlug}/`), res.copyText);
        if (lang === 'en') assertNoCjk(res, `${expectedSlug} preset ${preset.id}`);
      }
      for (const val of [view.calc.min, view.calc.max]) {
        for (const toggles of comboFlags(keys)) {
          const res = evaluateVsCalculator(expectedSlug, val, toggles, lang);
          for (const bar of res.bars) {
            assert.ok(Number.isFinite(bar.percent) && (bar.percent === 0 || (bar.percent >= 6 && bar.percent <= 100)));
            assert.ok(!/NaN|Infinity|undefined/.test(`${bar.costLabel} ${bar.note}`));
          }
          assert.ok(!/NaN|Infinity|undefined/.test(`${res.deltaText} ${res.copyText}`));
          if (lang === 'zh') {
            assert.ok(!/\d+k\b/i.test(`${res.sliderFormatted} ${res.copyText}`), `ZH leaked English k unit: ${res.copyText}`);
          } else {
            assertNoCjk(res, `${expectedSlug} sweep val=${val}`);
          }
        }
      }
    }

    if (lang === 'en') {
      assertNoCjk(fcView, 'firecrawl-vs-crawl4ai EN view');
      assertNoCjk(pcView, 'pipecat-vs-livekit EN view');
    }
  }

  assert.equal(ossVsPairForProject('firecrawl', 'en')?.slug, 'firecrawl-vs-crawl4ai');
  assert.equal(ossVsPairForProject('crawl4ai', 'en')?.slug, 'firecrawl-vs-crawl4ai');
  assert.equal(ossVsPairForProject('pipecat', 'en')?.slug, 'pipecat-vs-livekit');
  assert.equal(ossVsPairForProject('livekit', 'en')?.slug, 'pipecat-vs-livekit');
});

test('GEO-09: Batch-4 projects (firecrawl, crawl4ai, openclaw, pipecat) + synced livekit enforce guardrails & clean metadata', () => {
  const PUBLIC_DIR = path.resolve(SRC_DIR, '../public');
  assert.ok(OSS_USES.some((u) => u.id === 'ai-crawling'));
  assert.ok(OSS_USES.some((u) => u.id === 'ai-agents'));

  for (const id of ['firecrawl', 'crawl4ai', 'openclaw', 'pipecat', 'livekit'] as const) {
    const project = ossProject(id)!;
    assert.ok(project, `${id} must exist in OSS_PROJECTS`);
    assert.equal(project.confirmed, true);
    assert.equal(project.checkedAt, id === 'livekit' ? '2026-12-14' : '2026-12-05');
    if (id === 'livekit') {
      assert.match(project.facts.cost.detailEn!, /at least 4 CPUs and 4 GB per Egress instance/);
      assert.match(project.facts.cost.detailEn!, /Single-track exports need no transcoding/);
      assert.match(project.facts.cost.detailEn!, /150,000 minutes and 250 GB/);
    }
    assert.ok(project.logo && existsSync(path.join(PUBLIC_DIR, project.logo.replace(/^\//, ''))), `missing logo on disk for ${id}`);

    const title = ossSearchTitleEn(id, project.name);
    const fullTitle = `${title} — BuilderStack`;
    const summary = ossSearchSummaryEn(id)!;
    const priceAnswer = ossPriceAnswerEn(id)!;
    assert.ok(fullTitle.length >= 20 && fullTitle.length <= 74, `${id} fullTitle out of 20-74 range (${fullTitle.length}): ${fullTitle}`);
    assert.ok(summary && summary.length <= 158, `${id} SEARCH_SUMMARY_EN missing or >158 chars (${summary?.length})`);
    assert.ok(priceAnswer && priceAnswer.length >= 100, `${id} PRICE_ANSWER_EN missing or <100 chars`);
    assertNoCjk({ title, summary, priceAnswer }, `${id} EN search metadata`);
    assertNoCjk(
      {
        whatEn: project.whatEn,
        commercialEn: project.facts.commercial.detailEn,
        deployEn: project.facts.deploy.detailEn,
        costEn: project.facts.cost.detailEn,
        caveatsEn: project.facts.caveats.detailEn,
      },
      `${id} EN facts`,
    );
  }

  const firecrawl = ossProject('firecrawl')!;
  assert.equal(firecrawl.use, 'ai-crawling');
  assert.match(firecrawl.facts.commercial.detailEn!, /AGPL-3\.0/);
  assert.match(firecrawl.facts.deploy.detailEn!, /NUQ_BACKEND=fdb/);
  assert.match(firecrawl.facts.cost.detailEn!, /\$83\/mo/);

  const crawl4ai = ossProject('crawl4ai')!;
  assert.equal(crawl4ai.use, 'ai-crawling');
  assert.match(crawl4ai.facts.commercial.detailEn!, /Apache-2\.0/);
  assert.match(crawl4ai.facts.deploy.detailEn!, /CRAWL4AI_API_TOKEN/);
  assert.match(crawl4ai.facts.cost.detailEn!, /\$8\.33\/mo/);
  assert.equal(ossExtras('crawl4ai').comparisons?.[0]?.otherId, 'firecrawl');

  const openclaw = ossProject('openclaw')!;
  assert.equal(openclaw.use, 'ai-agents');
  assert.match(openclaw.facts.commercial.detailEn!, /MIT License/);
  assert.match(openclaw.facts.deploy.detailEn!, /OFF by default/i);

  const pipecat = ossProject('pipecat')!;
  assert.equal(pipecat.use, 'ai-agents');
  assert.match(pipecat.facts.commercial.detailEn!, /BSD-2-Clause/);
  assert.match(pipecat.facts.cost.detailEn!, /\$0\.01\/active min/);
  assert.equal(ossExtras('pipecat').comparisons?.[0]?.otherId, 'livekit');
});

test('GEO-10: Navbar dynamic counts & VS Hub VS_HUB_VISUALS stay 100% synced with ossVsSlugs()', async () => {
  const { readFileSync } = await import('node:fs');

  const rootShellSource = readFileSync(path.join(SRC_DIR, 'components/RootShell.tsx'), 'utf8');
  assert.match(rootShellSource, /ossVsSlugs\(\)\.length/, 'RootShell.tsx must derive comparisons count from ossVsSlugs()');
  assert.match(rootShellSource, /guideSummaries\('en'\)\.length/, 'RootShell.tsx must derive guides count from guideSummaries()');

  const navbarSource = readFileSync(path.join(SRC_DIR, 'components/Navbar.tsx'), 'utf8');
  assert.match(navbarSource, /navCounts\.comparisons/, 'Navbar.tsx must consume dynamic navCounts.comparisons');
  assert.match(navbarSource, /navCounts\.guides/, 'Navbar.tsx must consume dynamic navCounts.guides');

  const hubSource = readFileSync(path.join(SRC_DIR, 'components/OssVsHubPage.tsx'), 'utf8');
  const visualBlock = hubSource.split('const VS_HUB_VISUALS')[1]?.split('interface SpotlightItem')[0] ?? '';
  for (const slug of ossVsSlugs()) {
    assert.ok(visualBlock.includes(`'${slug}':`), `VS_HUB_VISUALS in OssVsHubPage.tsx is missing entry for ${slug}`);
  }
  for (const m of visualBlock.matchAll(/(primaryPct|baselinePct):\s*(\d+)/g)) {
    const val = Number(m[2]);
    assert.ok(val >= 1 && val <= 100, `VS_HUB_VISUALS ${m[1]} out of 1..100 range: ${val}`);
  }
});

test('SEO-LOOP-02: Plural VS resolution links all n8n pairs, rising titles pass bounds, and starved pages receive contextual peer comparisons', () => {
  const n8nVsSlugs = ossVsPairsForProject('n8n', 'en').map((v) => v.slug);
  assert.deepEqual(n8nVsSlugs, ['n8n-vs-activepieces', 'windmill-vs-n8n', 'n8n-vs-zapier']);
  assert.deepEqual(
    ossVsPairsForProject('n8n', 'zh').map((v) => v.slug),
    ['n8n-vs-activepieces', 'windmill-vs-n8n', 'n8n-vs-zapier'],
  );
  assert.equal(ossVsPairForProject('n8n', 'en')?.slug, 'n8n-vs-activepieces');

  for (const id of ['directus', 'livekit', 'zammad', 'flagsmith'] as const) {
    const project = ossProject(id)!;
    const title = ossSearchTitleEn(id, project.name);
    const fullTitle = `${title} — BuilderStack`;
    const summary = ossSearchSummaryEn(id)!;
    assert.notEqual(title, `Is ${project.name} free? Pricing, license and caveats`, `${id} must have custom search title`);
    assert.ok(fullTitle.length >= 20 && fullTitle.length <= 74, `${id} full title out of 20-74 range (${fullTitle.length}): ${fullTitle}`);
    assert.ok(summary.length >= 55 && summary.length <= 158, `${id} summary out of 55-158 range (${summary.length}): ${summary}`);
    assertNoCjk({ title, summary }, `${id} SEO-LOOP-02`);
  }

  const n8nGuide = guideArticle('self-hosting-n8n-vps-ram-benchmark', 'en')!;
  for (const slug of ['n8n-vs-activepieces', 'windmill-vs-n8n', 'n8n-vs-zapier']) {
    assert.ok(n8nGuide.relatedVsSlugs.includes(slug), `n8n guide missing relatedVsSlugs ${slug}`);
  }
  assert.ok(n8nGuide.tcoSection?.quickLinks.some((q) => q.href === '/oss/vs/n8n-vs-zapier/'));
  assert.ok(n8nGuide.tcoSection?.quickLinks.some((q) => q.href === '/oss/vs/windmill-vs-n8n/'));

  const targetCounts = new Map<string, number>();
  for (const p of OSS_PROJECTS) {
    for (const c of ossExtras(p.id).comparisons ?? []) {
      targetCounts.set(c.otherId, (targetCounts.get(c.otherId) ?? 0) + 1);
      assertNoCjk(
        {
          headingEn: c.headingEn,
          pickThisEn: c.pickThisEn,
          pickOtherEn: c.pickOtherEn,
        },
        `${p.id}->${c.otherId} comparison EN`,
      );
    }
  }
  for (const id of ['flagsmith', 'supabase', 'twenty', 'jupyterhub', 'uptime-kuma', 'zammad', 'chatwoot'] as const) {
    assert.ok((targetCounts.get(id) ?? 0) >= 3, `${id} expected >=3 contextual peer comparison inlinks, got ${targetCounts.get(id) ?? 0}`);
  }
});

test('Cal.com quotes cap Individuals at one host and agree with the comparison for paid seats', () => {
  assert.equal(calQuote('Individuals', 5, false).seats, 1);
  assert.equal(calQuote('Individuals', 5, true).yearly, 0);
  assert.equal(calQuote('Teams', 5, true).annualDiscount, 240);
  assert.equal(calQuote('Organizations', 20, false).yearly, 8880);
  for (const annual of [true, false]) {
    for (const sso of [true, false]) {
      const plan = sso ? 'Organizations' : 'Teams';
      const quote = calQuote(plan, 20, annual);
      const cal = evaluateVsCalculator('cal-vs-calendly', 20, { annual, sso }, 'en').bars[0];
      assert.equal(cal.yearlyLabel, '$' + quote.yearly.toLocaleString('en-US'));
      assert.equal(cal.costLabel, '$' + quote.monthly + '/mo');
    }
  }
});

test('Every comparison preset supplies two chart prices or explicitly skips an unpriced or unmatched plan', () => {
  for (const lang of ['en', 'zh'] as const) {
    for (const slug of ossVsSlugs()) {
      const { calc } = ossVsComparison(slug, lang)!;
      const defaults = Object.fromEntries(calc.toggles.map(({ key, defaultValue }) => [key, defaultValue]));
      for (const preset of calc.presets) {
        const { bars } = evaluateVsCalculator(slug, preset.sliderValue, { ...defaults, ...preset.toggles }, lang);
        assert.ok(bars.length >= 2);
        for (const { monthlyUsd } of bars) {
          assert.ok(monthlyUsd === null || (Number.isFinite(monthlyUsd) && monthlyUsd >= 0), slug + '/' + preset.id);
        }
      }
    }
    const sip = evaluateVsCalculator('pipecat-vs-livekit', 50, { outbound: true }, lang);
    assert.deepEqual(sip.bars.map(bar => bar.monthlyUsd), [null, null]);
    const quote = evaluateVsCalculator('appsmith-vs-retool', 25, {}, lang, { deployment: 'new' });
    assert.equal(quote.bars[1].monthlyUsd, null);
  }
});

test('Homepage comparisons keep numeric estimates separate from custom quotes in both languages', () => {
  for (const lang of ['en', 'zh'] as const) {
    const prices = (slug: string, value: number, flags: Record<string, boolean>) =>
      evaluateVsCalculator(slug, value, flags, lang).bars.slice(0, 2).map((bar) => bar.monthlyUsd);
    assert.deepEqual(prices('cal-vs-calendly', 20, { annual: true, sso: true }), [560, 380]);
    assert.deepEqual(prices('cal-vs-calendly', 20, { annual: false, sso: false }), [320, 400]);
    assert.deepEqual(prices('n8n-vs-activepieces', 26, { selfhost: false, sharing: true }), [null, null]);
    assert.deepEqual(prices('nocodb-vs-baserow', 5, { selfhost: false, kanbanViews: true }), [60, 50]);
    assert.deepEqual(prices('pipecat-vs-livekit', 1, { video: false }), [10, 0]);
  }
});

test('Cal.com and Calendly examples match their 12-month totals and copied estimates', () => {
  for (const lang of ['en', 'zh'] as const) {
    const comparison = ossVsComparison('cal-vs-calendly', lang)!;
    assert.equal(comparison.checkedAt, '2026-12-16');
    for (const [id, yearly, other] of [
      ['single', '$0', '$0'], ['solo', '$0', '$120'],
      ['team5', '$720', '$960'], ['sso20', '$6,720', '$4,560'],
    ]) {
      const preset = comparison.calc.presets.find(p => p.id === id)!;
      const result = evaluateVsCalculator(comparison.slug, preset.sliderValue, preset.toggles, lang);
      assert.deepEqual(result.bars.slice(0, 2).map(bar => bar.yearlyLabel), [yearly, other]);
      assert.ok(result.copyText.includes(yearly) && result.copyText.includes(other));
      if (id === 'single') assert.doesNotMatch(result.copyText, /Standard|saves|省/);
    }
  }
});

test('Firecrawl and Crawl4AI price the same 10,000-page workloads and apply top-up minimums', () => {
  for (const lang of ['en', 'zh'] as const) {
    const suffix = lang === 'zh' ? '/月' : '/mo';
    const calc = (toggles: Record<string, boolean>, k = 10) =>
      evaluateVsCalculator('firecrawl-vs-crawl4ai', k, toggles, lang);
    const examples = ossVsComparison('firecrawl-vs-crawl4ai', lang)!.calc.presets;
    for (const [id, fc, c4, credits, other] of [
      ['browser10', '$41', '$8.33', '10,000', '8,000'],
      ['json10', '$83', '$28.33', '50,000', '30,000'],
    ]) {
      const preset = examples.find(p => p.id === id)!;
      assert.equal(preset.sliderValue, 10);
      const result = calc(preset.toggles);
      assert.deepEqual(result.bars.map(b => b.costLabel), [fc + suffix, c4 + suffix]);
      assert.ok(result.bars[0].creditLabel?.startsWith(credits));
      assert.ok(result.bars[1].creditLabel?.startsWith(other));
      assert.ok(result.copyText.includes(credits) && result.copyText.includes(other));
    }
    assert.deepEqual(calc({ plain: true }).bars.map(b => b.costLabel), ['$41' + suffix, '$0' + suffix]);
    assert.deepEqual(calc({ hard: true }).bars.map(b => b.costLabel), ['$41' + suffix, '$28.33' + suffix]);
    assert.deepEqual(calc({ jsonExtract: true, annual: false }).bars.map(b => b.costLabel), ['$99' + suffix, '$30' + suffix]);
    assert.equal(calc({}, 13).bars[1].costLabel, '$18.33' + suffix);
    assert.match(calc({}, 10).copyText, /5 .*× \$5/);
    assert.match(calc({}).upgradeNote!, /18,001.*\$86.*\$83/);
    assert.match(calc({ jsonExtract: true }).upgradeNote!, /3,601.*\$86.*\$83/);
    assert.match(calc({ annual: false }).upgradeNote!, /21,001.*\$104.*\$99/);
    assert.equal(calc({}, 18).bars[0].costLabel, '$81' + suffix);
    assert.equal(calc({}, 19).bars[0].costLabel, '$83' + suffix);
    assert.equal(calc({ selfhost: true }).upgradeNote, undefined);
    assert.equal(calc({ enterpriseSso: true }).upgradeNote, undefined);
    assert.doesNotMatch(calc({ selfhost: true, jsonExtract: true, enterpriseSso: true }).copyText, /SSO|JSON/);
  }
});

test('Cal.com and Calendly use graduated annual Teams rates and the annual SSO add-on', () => {
  for (const lang of ['en', 'zh'] as const) {
    const price = (seats: number, annual = true, sso = false) =>
      evaluateVsCalculator('cal-vs-calendly', seats, { annual, sso }, lang);
    const costs = (result: ReturnType<typeof price>) => result.bars.slice(0, 2).map(b => b.costLabel);
    assert.deepEqual(costs(price(20)), ['$240/mo', '$320/mo']);
    assert.deepEqual(costs(price(20, false)), ['$320/mo', '$400/mo']);
    assert.deepEqual(costs(price(20, true, true)), ['$560/mo', '$380/mo']);
    assert.match(price(20, true, true).deltaText, /Calendly.*180/);
    assert.match(price(20, true, true).copyText, /Calendly.*380/);
    const mixed = price(20, false, true);
    assert.deepEqual(costs(mixed), ['$740/mo', '$380/mo']);
    assert.match(mixed.deltaText, /annual|年付/);
    assert.doesNotMatch(mixed.deltaText, /saves|省/);
    for (const [count, expected] of [[30, 480], [31, 494.5], [50, 770], [51, 784], [60, 910]]) {
      const amount = (sso: boolean) => Number(price(count, true, sso).bars[1].costLabel.slice(1, -3).replaceAll(',', ''));
      assert.equal(amount(false), expected);
      assert.equal(amount(true), expected + count * 3);
    }
  }
});

test('Chinese project and category metadata stays within the site audit ranges', () => {
  for (const { id, name, what } of OSS_PROJECTS) {
    const title = String(pageMetadata('zh', '/oss/' + id + '/', {
      title: ossSearchTitleZh(id, name), description: what,
    }).title);
    assert.ok(title.length >= 10 && title.length <= 42, title);
    const description = ossSearchSummaryZh(id) ?? what;
    assert.ok(description.length >= 22 && description.length <= 115, id);
  }
  for (const { id, description } of [...OSS_USES, ...OSS_INDUSTRIES]) {
    assert.ok(description.length >= 22 && description.length <= 115, id);
  }
});

test('SEO-LOOP-03: Directus/Windmill cliff calculators, anti-spoiler metadata, intent H1s and llms links stay exact', () => {
  // 1) Directus 12 cliff math (including monthly yearlySelf, Grant unlimited tables/<50 staff, NaN clamping)
  assert.deepEqual(DIRECTUS_PRESETS.map((p) => directusQuote(p.inputs).tier), ['Core', 'Grant', 'Team']);

  const dCoreAnnual = directusQuote({ seats: 3, collections: 25, sso: false, grantEligible: false, telemetryOk: true, annual: true });
  assert.equal(dCoreAnnual.tier, 'Core');
  assert.equal(dCoreAnnual.selfHostedMonthly, 0);
  assert.equal(dCoreAnnual.cloudMonthly, 89);

  const dCoreMonthly = directusQuote({ seats: 3, collections: 25, sso: false, grantEligible: false, telemetryOk: true, annual: false });
  assert.equal(dCoreMonthly.cloudMonthly, 99);

  // Grant org (<$5M & <50 staff) with >20 seats and >100 collections stays $0 Grant (not forced into Team caps)
  const dGrantLarge = directusQuote({ seats: 25, collections: 120, sso: true, grantEligible: true, telemetryOk: true, annual: false });
  assert.equal(dGrantLarge.tier, 'Grant');
  assert.equal(dGrantLarge.selfHostedMonthly, 0);
  assert.equal(dGrantLarge.cloudMonthly, 99);
  assert.equal(dGrantLarge.mandatoryTelemetry, true);

  // Grant with >=50 Studio seats exceeds the <50 staff rule
  const dGrantOver50 = directusQuote({ seats: 50, collections: 40, sso: true, grantEligible: true, telemetryOk: true, annual: true });
  assert.equal(dGrantOver50.tier, 'Enterprise');
  assert.ok(dGrantOver50.enterpriseReasons.includes('grant_staff_cap'));

  const dTeamSeatCliff = directusQuote({ seats: 4, collections: 20, sso: false, grantEligible: false, telemetryOk: true, annual: true });
  assert.equal(dTeamSeatCliff.tier, 'Team');
  assert.equal(dTeamSeatCliff.selfHostedMonthly, 499);
  assert.equal(dTeamSeatCliff.cloudMonthly, 588);
  assert.equal(dTeamSeatCliff.yearlySelf, 5988);
  assert.deepEqual(dTeamSeatCliff.cliffTriggers, ['seats_over_3']);

  const dTeamMonthly = directusQuote({ seats: 12, collections: 76, sso: true, grantEligible: false, telemetryOk: true, annual: false });
  assert.equal(dTeamMonthly.tier, 'Team');
  // Base $599 + 2 extra seats ($100) + 2 packs of 25 tables ($200) = $899/mo -> $10,788/yr
  assert.equal(dTeamMonthly.selfHostedMonthly, 899);
  assert.equal(dTeamMonthly.cloudMonthly, 998);
  assert.equal(dTeamMonthly.yearlySelf, 899 * 12);
  assert.equal(dTeamMonthly.extraSeats, 2);
  assert.equal(dTeamMonthly.extraPacks, 2);

  for (const bad of [
    { seats: 3, collections: 10, sso: false, grantEligible: true, telemetryOk: false, annual: true },
    { seats: 21, collections: 30, sso: true, grantEligible: false, telemetryOk: true, annual: true },
    { seats: 5, collections: 101, sso: false, grantEligible: false, telemetryOk: true, annual: true },
  ]) {
    const ent = directusQuote(bad);
    assert.equal(ent.tier, 'Enterprise');
    assert.equal(ent.selfHostedMonthly, null);
    assert.equal(ent.cloudMonthly, null);
  }

  // NaN input clamping safety
  const dNan = directusQuote({ seats: Number.NaN, collections: Number.NaN, sso: false, grantEligible: false, telemetryOk: true, annual: true });
  assert.equal(dNan.seats, 1);
  assert.equal(dNan.collections, 1);
  assert.equal(dNan.tier, 'Core');

  // 2) Windmill CE limits & EE math ($20/builder + $10/operator + $50/worker with 2-worker EE floor)
  assert.deepEqual(WINDMILL_PRESETS.map((p) => windmillQuote(p.inputs).tier), ['CE', 'EE', 'CE']);
  assert.equal(windmillQuote(WINDMILL_PRESETS[1].inputs).licenseMonthly, 370); // 12*$20 + 3*$10 + 2*$50

  const wCe1 = windmillQuote({ builders: 8, totalUsers: 10, workspaces: 3, workers: 1, authMode: 'oauth', eeExtras: false, pureAgpl: false });
  assert.equal(wCe1.tier, 'CE');
  assert.equal(wCe1.licenseMonthly, 0);
  assert.equal(wCe1.recommendedRamGb, 4);
  assert.equal(wCe1.sourceBuildRequired, false);

  // Password auth with 50 users stays CE; 51 users triggers EE
  assert.equal(windmillQuote({ builders: 5, totalUsers: 50, workspaces: 3, workers: 1, authMode: 'password', eeExtras: false, pureAgpl: false }).tier, 'CE');
  const w51 = windmillQuote({ builders: 5, totalUsers: 51, workspaces: 3, workers: 1, authMode: 'password', eeExtras: false, pureAgpl: false });
  assert.equal(w51.tier, 'EE');
  assert.equal(w51.billedWorkers, 2); // EE 2-worker floor
  assert.equal(w51.operators, 46);
  assert.equal(w51.licenseMonthly, 5 * 20 + 46 * 10 + 2 * 50); // $660

  const wPureAgpl = windmillQuote({ builders: 5, totalUsers: 5, workspaces: 1, workers: 1, authMode: 'oauth', eeExtras: false, pureAgpl: true });
  assert.equal(wPureAgpl.tier, 'CE');
  assert.equal(wPureAgpl.sourceBuildRequired, true);

  const wEeSaml8 = windmillQuote({ builders: 8, totalUsers: 8, workspaces: 2, workers: 2, authMode: 'saml', eeExtras: false, pureAgpl: false });
  assert.equal(wEeSaml8.tier, 'EE');
  assert.equal(wEeSaml8.licenseMonthly, 260);
  assert.equal(wEeSaml8.proPlanNoteEligible, true);
  const vs8 = evaluateVsCalculator('windmill-vs-n8n', 8, { sharing: true, saml: true, externalSecrets: false, startup: false }, 'en');
  // vs-calculator adds $24 VPS -> $260 + $24 = $284
  assert.equal(vs8.bars[0].monthlyUsd, wEeSaml8.licenseMonthly + 24);

  // Non-sharing SAML deltaText does not falsely cite 10-user OAuth cap
  const vsSaml14 = evaluateVsCalculator('windmill-vs-n8n', 14, { sharing: false, saml: true, externalSecrets: false, startup: true }, 'en');
  assert.doesNotMatch(vsSaml14.deltaText, /10-user OAuth cap/);

  const wEeOauth11 = windmillQuote({ builders: 6, totalUsers: 11, workspaces: 2, workers: 3, authMode: 'oauth', eeExtras: false, pureAgpl: true });
  assert.equal(wEeOauth11.tier, 'EE');
  assert.equal(wEeOauth11.operators, 5);
  assert.equal(wEeOauth11.licenseMonthly, 6 * 20 + 5 * 10 + 3 * 50); // $320
  assert.equal(wEeOauth11.recommendedRamGb, 8);
  assert.equal(wEeOauth11.pureAgplConflict, true);

  // 3) Cross-language calculator hash preservation for bilingual calculators
  for (const slug of ['directus', 'windmill', 'cal-com', 'supabase']) {
    assert.equal(translatedLocation('zh', `/oss/${slug}/`, '', '#calculator'), `/zh/oss/${slug}/#calculator`);
    assert.equal(translatedLocation('en', `/zh/oss/${slug}/`, '', '#calculator'), `/oss/${slug}/#calculator`);
  }

  // 4) Anti-truncation EN titles (<=60 chars), anti-spoiler summaries, intent H1s, and fact-dense llms-full.txt
  for (const id of ['chatwoot', 'windmill', 'directus', 'zammad', 'medusa'] as const) {
    const project = ossProject(id)!;
    const title = ossSearchTitleEn(id, project.name);
    const fullTitle = `${title} — BuilderStack`;
    const summary = ossSearchSummaryEn(id)!;
    const enH1 = ossPageHeading(id, project.name, 'en');
    const zhH1 = ossPageHeading(id, project.name, 'zh');
    assert.ok(fullTitle.length <= 60, `${id} fullTitle > 60 chars (${fullTitle.length}): ${fullTitle}`);
    assert.ok(summary.length >= 55 && summary.length <= 158, `${id} summary out of 55-158 (${summary.length})`);
    assert.notEqual(enH1, project.name, `${id} EN H1 should carry buyer intent`);
    assert.notEqual(zhH1, project.name, `${id} ZH H1 should carry buyer intent`);
    assertNoCjk({ title, summary, enH1 }, `${id} SEO-LOOP-03 EN`);
  }

  assert.equal(ossExtras('windmill').comparisons?.[0]?.otherId, 'appsmith');
  const full = buildLlmsFullTxt();
  assert.ok(full.includes('https://dceniac.com/oss/directus/#calculator'), 'llms-full.txt missing directus calculator');
  assert.ok(full.includes('https://dceniac.com/oss/windmill/#calculator'), 'llms-full.txt missing windmill calculator');
  assert.match(full, /### Directus[\s\S]*?- \*\*Price\*\*:[^\n]*\$499\/mo/, 'llms-full.txt must retain Directus dollar figures');
  assert.match(full, /### Chatwoot[\s\S]*?- \*\*Price\*\*:[^\n]*\$19\/agent/, 'llms-full.txt must retain Chatwoot dollar figures');
  assert.match(full, /### Windmill[\s\S]*?- \*\*Price\*\*:[^\n]*\$120\/month/, 'llms-full.txt must retain Windmill dollar figures');
});
