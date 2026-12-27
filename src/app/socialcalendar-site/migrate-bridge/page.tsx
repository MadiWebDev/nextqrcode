import type { Metadata } from 'next';
import MigrateBridge from '../_components/MigrateBridge';

export const metadata: Metadata = {
  title: 'Your calendar has moved — Social Media Calendar',
  robots: { index: false, follow: false },
  alternates: { canonical: 'https://socialcalendar.freeqrcode.tools/migrate-bridge' },
};

export default function MigrateBridgePage() {
  return <MigrateBridge />;
}
