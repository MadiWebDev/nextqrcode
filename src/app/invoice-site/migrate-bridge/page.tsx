import type { Metadata } from 'next';
import { BridgeClient } from './BridgeClient';

export const metadata: Metadata = {
  title: 'Move your saved invoices — Invoice Generator',
  description: 'Move saved invoices from the old invoice generator address to freeqrcode.tools.',
  robots: { index: false, follow: false },
  alternates: { canonical: 'https://freeqrcode.tools/invoice-generator/app' },
};

export default function MigrateBridgePage() {
  return <BridgeClient />;
}
