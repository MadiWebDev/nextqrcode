import type { Metadata } from 'next';
import { StoreProvider } from '../_lib/store';
import ShareViewer from '../_components/ShareViewer';

export const metadata: Metadata = {
  title: 'Shared calendar (read-only) — Social Media Calendar',
  robots: { index: false, follow: false },
  alternates: { canonical: 'https://freeqrcode.tools/social-media-calendar/view' },
};

export default function SharedCalendarPage() {
  return (
    <StoreProvider>
      <ShareViewer />
    </StoreProvider>
  );
}
