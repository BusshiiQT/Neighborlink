'use client';

import { useEffect, useState } from 'react';

// Server components run in UTC. Render in the marketplace's own time zone
// first, then switch to the visitor's time zone once in the browser.
const MARKETPLACE_TIME_ZONE = 'America/Chicago';

function format(iso: string, dateOnly: boolean, timeZone?: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-US', {
    dateStyle: 'medium',
    ...(dateOnly ? {} : { timeStyle: 'short' as const }),
    timeZone,
  });
}

export default function LocalTime({ iso, dateOnly = false }: { iso: string; dateOnly?: boolean }) {
  const [text, setText] = useState(() => format(iso, dateOnly, MARKETPLACE_TIME_ZONE));

  useEffect(() => {
    setText(format(iso, dateOnly));
  }, [iso, dateOnly]);

  return <time dateTime={iso} suppressHydrationWarning>{text}</time>;
}
