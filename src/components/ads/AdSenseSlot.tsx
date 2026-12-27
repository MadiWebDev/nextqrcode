'use client';

import { useEffect, useRef } from 'react';
import { adsenseClient } from '@/lib/adsense';
import { siteConfig } from '@/config/site';

export interface AdSenseSlotProps {
  slot: string;
  format?: string;
  responsive?: boolean;
  minHeight?: number;
  eligible?: boolean;
  label?: string;
}

function DevPlaceholder({
  slot,
  minHeight,
  label,
}: {
  slot: string;
  minHeight: number;
  label: string;
}) {
  return (
    <aside
      aria-label={label}
      style={{ minHeight }}
      className="mx-auto my-6 flex w-full max-w-[728px] flex-col items-center justify-center rounded-lg border border-dashed border-border bg-muted/40 p-4"
    >
      <span className="mb-1 select-none text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground/60">
        {label}
      </span>
      <span className="text-xs text-muted-foreground/50">
        Ad placeholder: slot {slot} (dev only)
      </span>
    </aside>
  );
}

function AdSenseUnit({
  client,
  slot,
  format,
  responsive,
  minHeight,
  label,
}: {
  client: string;
  slot: string;
  format: string;
  responsive: boolean;
  minHeight: number;
  label: string;
}) {
  const pushed = useRef(false);

  useEffect(() => {
    pushed.current = false;
  }, [slot]);

  useEffect(() => {
    if (pushed.current) return;
    pushed.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {}
  });

  return (
    <aside
      aria-label={label}
      className="mx-auto my-6 flex w-full flex-col items-center overflow-hidden"
      style={{ minHeight }}
    >
      <span className="mb-1 select-none self-start text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground/60">
        {label}
      </span>
      <ins
        className="adsbygoogle block w-full"
        style={{ display: 'block' }}
        data-ad-client={client}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive={responsive ? 'true' : 'false'}
      />
    </aside>
  );
}

export function AdSenseSlot({
  slot,
  format = 'auto',
  responsive = true,
  minHeight = 90,
  eligible = true,
  label = 'Advertisement',
}: AdSenseSlotProps) {
  const client = adsenseClient || siteConfig.adsense.client;
  const isDev = process.env.NODE_ENV !== 'production';

  if (!siteConfig.flags.ads || !eligible || !client || !slot) return null;

  if (isDev) {
    return <DevPlaceholder slot={slot} minHeight={minHeight} label={label} />;
  }

  return (
    <AdSenseUnit
      client={client}
      slot={slot}
      format={format}
      responsive={responsive}
      minHeight={minHeight}
      label={label}
    />
  );
}
