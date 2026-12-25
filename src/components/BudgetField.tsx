'use client';

import { useState } from 'react';

interface Props {
  label: string;
  value: number;
  max: number;
  min?: number;
  step?: number;
  onChange: (value: number) => void;
}

// Preserve a partially typed decimal or empty field until blur. Only complete,
// bounded values go into the estimate, even when pasting a very large number.
export function BudgetField({ label, value, max, min = 0, step = 1, onChange }: Props) {
  const [draft, setDraft] = useState<string | null>(null);
  const [hasBadInput, setHasBadInput] = useState(false);
  const normalized = (n: number) => Math.min(max, Math.max(min, Number((Math.round(n / step) * step).toFixed(2))));

  return (
    <label className="flex min-w-0 flex-col justify-end gap-1.5 text-[12.5px] font-medium leading-snug text-[var(--sub)]">
      {label}
      <input
        className="h-10 w-full min-w-0 rounded-md border border-[var(--control-border)] bg-white px-2.5 font-mono text-base tabular-nums text-[var(--ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)] sm:text-sm"
        type="number"
        inputMode={step < 1 ? 'decimal' : 'numeric'}
        min={min}
        max={max}
        step={step}
        value={draft ?? value}
        onChange={({ currentTarget }) => {
          if (currentTarget.validity.badInput) {
            setHasBadInput(true);
            return;
          }
          setHasBadInput(false);
          if (currentTarget.value === '') {
            setDraft('');
            return;
          }
          const raw = currentTarget.valueAsNumber;
          if (!Number.isFinite(raw)) return;
          const next = normalized(raw);
          setDraft(raw > max ? String(next) : currentTarget.value);
          onChange(next);
        }}
        onBlur={() => {
          if (!hasBadInput && draft === '') onChange(min);
          setHasBadInput(false);
          setDraft(null);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur();
        }}
      />
    </label>
  );
}
