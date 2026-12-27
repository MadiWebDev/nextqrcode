import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { InvoiceFooter } from './_components/InvoiceFooter';
import { InvoiceHeader } from './_components/InvoiceHeader';

export const metadata: Metadata = {
  title: 'Free Invoice Generator — Create Professional Invoices Online',
  description:
    'Create professional invoices for free — no sign-up, no watermark. Customize templates, calculate taxes, track payments, add a payment QR and download PDF invoices.',
  alternates: { canonical: 'https://freeqrcode.tools/invoice-generator/app' },
  openGraph: {
    title: 'Free Invoice Generator — Create Professional Invoices Online',
    description:
      'Create professional invoices for free — no sign-up, no watermark. Customize templates, calculate taxes, track payments, add a payment QR and download PDF invoices.',
    url: 'https://freeqrcode.tools/invoice-generator/app',
    type: 'website',
    siteName: 'Invoice Generator by QR Studio',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Free Invoice Generator — Create Professional Invoices Online',
    description:
      'Create professional invoices for free — no sign-up, no watermark. Customize templates, calculate taxes, track payments, add a payment QR and download PDF invoices.',
  },
  robots: { index: true, follow: true },
  icons: {
    icon: [{ url: '/invoice-logo.svg', type: 'image/svg+xml' }],
    shortcut: '/invoice-logo.svg',
  },
};

export default function ToolLayout({ children }: { children: ReactNode }) {
  return (
    <div className="invoice-site-root">
      <InvoiceHeader />
      {children}
      <InvoiceFooter />
    </div>
  );
}
