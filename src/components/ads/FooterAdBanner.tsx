'use client';

import { usePathname } from 'next/navigation';
import { AdSenseSlot } from './AdSenseSlot';
import { adsenseSlots } from '@/lib/adsense';

const EXCLUDED_PREFIXES = ['/dashboard', '/login', '/r/', '/api/'];

export function FooterAdBanner() {
  const pathname = usePathname();

  const bare = pathname.replace(/^\/[a-z]{2}(-[A-Z]{2})?(?=\/)/, '');

  const excluded = EXCLUDED_PREFIXES.some(
    (prefix) => bare === prefix.replace(/\/$/, '') || bare.startsWith(prefix)
  );

  if (excluded) return null;

  const slot = adsenseSlots.inContent || adsenseSlots.sidebar;
  if (!slot) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-4">
      <AdSenseSlot
        slot={slot}
        format="auto"
        responsive
        minHeight={90}
        eligible={true}
        label="Advertisement"
      />
    </div>
  );
}
