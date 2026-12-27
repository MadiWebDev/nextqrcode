'use client';

import { AdSlot as CanonicalAdSlot } from './ads/AdSlot';
import type { AdSlotFormat } from './ads/AdSlot';

export type LegacyAdSlotFormat =
  'horizontal-banner' | 'medium-rectangle' | 'in-article' | 'sidebar';

export interface LegacyAdSlotProps {
  id: string;
  slotId?: string;
  format?: LegacyAdSlotFormat;
  className?: string;
  isTestMode?: boolean;
}

const FORMAT_MAP: Record<LegacyAdSlotFormat, AdSlotFormat> = {
  'horizontal-banner': 'leaderboard',
  'medium-rectangle': 'rectangle',
  'in-article': 'in-article',
  sidebar: 'sidebar',
};

export function AdSlot({
  id,
  slotId,
  format = 'horizontal-banner',
  isTestMode = false,
}: LegacyAdSlotProps) {
  if (isTestMode) return null;
  return <CanonicalAdSlot slot={slotId || id} format={FORMAT_MAP[format]} />;
}
