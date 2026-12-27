'use client';

import { AdSenseSlot } from './AdSenseSlot';
import { adsenseSlots } from '@/lib/adsense';

export interface AdSidebarProps {
  eligible?: boolean;
}

export function AdSidebar({ eligible = true }: AdSidebarProps) {
  const slot = adsenseSlots.sidebar;
  if (!slot) return null;
  return (
    <div className="hidden md:block sticky top-6 self-start">
      <AdSenseSlot
        slot={slot}
        format="auto"
        responsive
        minHeight={250}
        eligible={eligible}
        label="Advertisement"
      />
    </div>
  );
}
