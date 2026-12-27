import type { Metadata } from 'next';
import { BridgeClient } from './BridgeClient';

/**
 * Migration bridge landing (see BridgeClient). Served only on the legacy
 * invoicegenerator host at /migrate-bridge; noindex here and via the
 * proxy's X-Robots-Tag header, and kept out of the sitemap.
 */
export const metadata: Metadata = {
  title: 'Move your saved invoices — Invoice Generator',
  description: 'Move saved invoices from the old invoice generator address to freeqrcode.tools.',
  robots: { index: false, follow: false },
  alternates: { canonical: 'https://freeqrcode.tools/invoice-generator/app' },
};

export default function MigrateBridgePage() {
  return <BridgeClient />;
}
