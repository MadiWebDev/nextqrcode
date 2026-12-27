import type { Metadata } from 'next';
import MigrateBridge from '../_components/MigrateBridge';

export const metadata: Metadata = {
  title: 'Your calendar has moved — Social Media Calendar',
  robots: { index: false, follow: false },
  alternates: { canonical: 'https://socialcalendar.freeqrcode.tools/migrate-bridge' },
};

/**
 * Data-handover bridge. Publicly reachable only as
 * socialcalendar.freeqrcode.tools/migrate-bridge (proxy exemption);
 * the apex path /social-media-calendar/migrate-bridge also resolves
 * through the rewrite but is useless there and stays noindex.
 */
export default function MigrateBridgePage() {
  return <MigrateBridge />;
}
