'use client';

import Link, { useLinkStatus } from 'next/link';
import { useState, type ComponentProps } from 'react';
import { createPortal } from 'react-dom';

// Next clears pending on completion or cancellation, including a second click.
function PendingRoute() {
  const { pending } = useLinkStatus();
  return pending ? createPortal(<div aria-hidden className="route-pending" />, document.body) : null;
}

type Props = ComponentProps<typeof Link>;

export default function SiteLink({ children, ...props }: Props) {
  return <Link {...props}>{children}<PendingRoute /></Link>;
}

// Lists can contain dozens of large static exports. Warm only the intended destination.
export function DirectoryLink({ onMouseEnter, onFocus, ...props }: Props) {
  const [intent, setIntent] = useState(false);
  return (
    <SiteLink
      {...props}
      prefetch={intent ? null : false}
      onMouseEnter={event => { setIntent(true); onMouseEnter?.(event); }}
      onFocus={event => { setIntent(true); onFocus?.(event); }}
    />
  );
}
