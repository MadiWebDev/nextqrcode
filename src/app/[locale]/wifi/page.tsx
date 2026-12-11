/**
 * Localized WiFi tool page (Phase 8).
 *
 * Thin wrapper: pins the request locale, then renders the existing
 * `WifiQRPage` client component unchanged.
 */
import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import WifiQRPage from '@/app/wifi-qr-code-generator/page';
import { localizedRouteMetadata } from '@/i18n/metadata';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  return {
    title: 'Free WiFi QR Code Generator — Share Your Network Instantly',
    description:
      'Create a WiFi QR code that connects guests to your network in one scan — no password typing, no errors. Download PNG, SVG, or PDF for free.',
    ...localizedRouteMetadata(locale, 'wifi'),
  };
}

export default async function LocalizedWifiPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  // No wrapper slots: WifiQRPage (src/app/wifi-qr-code-generator/page.tsx)
  // already carries 4 slots, so the rendered page has 4. Adding wrapper
  // slots here would double up ads on the rendered page.
  return <WifiQRPage />;
}
