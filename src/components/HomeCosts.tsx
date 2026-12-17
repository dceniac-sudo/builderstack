import { ossVsComparison } from '@/data/oss-vs';
import type { Language } from '@/lib/i18n-path';
import { HomeCostCalculator } from './HomeCostCalculator';

// Keep the full audit data on the server. Only the four interactive examples need controls here.
const examples = [
  { kind: 'scheduling', slug: 'cal-vs-calendly', logos: ['cal-com', 'calendly'], mode: 'annual', option: 'sso' },
  { kind: 'automation', slug: 'n8n-vs-activepieces', logos: ['n8n', 'activepieces'], mode: 'selfhost', option: 'sharing' },
  { kind: 'database', slug: 'nocodb-vs-baserow', logos: ['nocodb', 'baserow'], mode: 'selfhost', option: 'kanbanViews' },
  { kind: 'voice', slug: 'pipecat-vs-livekit', logos: ['pipecat', 'livekit'], mode: 'video', option: 'telephony' },
] as const;

function costExamples(lang: Language) {
  return examples.map((example) => {
    const data = ossVsComparison(example.slug, lang);
    if (!data) throw new Error('Missing comparison ' + example.slug);
    const { min, max, step, defaultSlider, toggles } = data.calc;
    const flags = Object.fromEntries(toggles.map((flag) => [flag.key, flag.defaultValue]));
    if (example.kind === 'scheduling') flags.sso = true;
    if (example.kind === 'automation') flags.selfhost = false;
    return {
      ...example,
      names: [data.left.name, data.right.name],
      title: data.title,
      href: data.href + '#tco-section',
      min, max, step, flags,
      value: example.kind === 'scheduling' ? 20 : defaultSlider,
    };
  });
}

export type CostExample = ReturnType<typeof costExamples>[number];

export function HomeCosts({ lang }: { lang: Language }) {
  return <HomeCostCalculator examples={costExamples(lang)} />;
}
