'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export interface SliderProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'defaultValue' | 'onChange'> {
  value: number[];
  min?: number;
  max?: number;
  step?: number;
  onValueChange?: (value: number[]) => void;
  valueText?: string;
}

export const Slider = React.forwardRef<HTMLInputElement, SliderProps>(
  ({ className, value, min = 0, max = 100, step = 1, onValueChange, valueText, style, ...props }, ref) => {
    const current = value[0] ?? min;
    const cssVars = {
      ...style,
      '--attr-min': min,
      '--attr-max': max,
      '--control-value': current,
    } as React.CSSProperties;

    return (
      <input
        ref={ref}
        type="range"
        min={min}
        max={max}
        step={step}
        value={current}
        aria-valuetext={valueText}
        onChange={(e) => onValueChange?.([Number(e.target.value)])}
        style={cssVars}
        className={cn('bs-range-slider', className)}
        {...props}
      />
    );
  }
);
Slider.displayName = 'Slider';
