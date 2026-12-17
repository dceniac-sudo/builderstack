import type { VsComparisonView } from '@/data/oss-vs';

const prefix = 'builderstack:comparison:';

// Carry the example into the calculator once, leaving links and page defaults unchanged.
export function saveComparisonInputs(slug: string, value: number, flags: Record<string, boolean>) {
  try {
    sessionStorage.setItem(prefix + slug, JSON.stringify({ value, flags }));
  } catch {
    // Without storage the comparison opens with its usual defaults.
  }
}

export function takeComparisonInputs(slug: string, calc: VsComparisonView['calc']) {
  if (window.location.hash !== '#tco-section') return;
  try {
    const key = prefix + slug;
    const raw = sessionStorage.getItem(key);
    if (!raw) return;
    sessionStorage.removeItem(key);
    const { value, flags } = JSON.parse(raw);
    const { min, max, step } = calc;
    if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max || (value - min) % step !== 0) return;
    const toggles = Object.fromEntries(calc.toggles.map(({ key, defaultValue }) =>
      [key, typeof flags?.[key] === 'boolean' ? flags[key] : defaultValue]
    ));
    return { value, toggles };
  } catch {
    // Ignore blocked storage or a malformed example.
  }
}
