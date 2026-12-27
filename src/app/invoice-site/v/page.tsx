import type { Metadata } from 'next';
import { ViewInvoice } from './ViewInvoice';

export const metadata: Metadata = {
  title: 'View shared invoice — Invoice Generator',
  description: 'A read-only invoice shared with a private view link.',
  robots: { index: false, follow: false },
};

export default function SharedInvoicePage() {
  return <ViewInvoice />;
}
