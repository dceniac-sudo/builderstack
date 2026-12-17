'use client';

import { useLayoutEffect, useRef } from 'react';

/** The selected border works without JS. Enhance it with a single moving underline. */
export function useTabIndicator(active: string | number) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const list = ref.current;
    const tab = list?.querySelector<HTMLElement>('[aria-pressed="true"], [aria-selected="true"], [aria-current]');
    if (!list || !tab || !window.ResizeObserver) return;

    // Local offsets also work for horizontally scrolled and two-row tab lists.
    const align = () => {
      if (!tab.offsetWidth) return;
      const x = tab.offsetLeft;
      const y = tab.offsetTop + tab.offsetHeight;
      const width = tab.offsetWidth;
      list.style.setProperty('--tab-transform', `translate(${x}px, ${y}px) scaleX(${width})`);
      list.dataset.indicator = 'ready';
    };
    align();
    const observer = new ResizeObserver(align);
    observer.observe(list);
    for (const item of list.children) observer.observe(item);
    return () => observer.disconnect();
  }, [active]);

  return ref;
}
