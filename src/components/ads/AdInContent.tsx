'use client';

import { AdSenseSlot } from './AdSenseSlot';
import { adsenseSlots } from '@/lib/adsense';

export interface AdInContentProps {
  eligible?: boolean;
}

export function AdInContent({ eligible = true }: AdInContentProps) {
  const slot = adsenseSlots.inContent;
  if (!slot) return null;
  return (
    <AdSenseSlot
      slot={slot}
      format="auto"
      responsive
      minHeight={90}
      eligible={eligible}
      label="Advertisement"
    />
  );
}
