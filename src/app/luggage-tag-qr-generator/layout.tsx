import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Luggage Tag QR Generator — Free, PNG & SVG',
  description: 'Make a luggage tag QR code with your name and contact details as plain text, so a finder can reach you without an app. Download PNG or SVG to print.',
  alternates: { canonical: 'https://freeqrcode.tools/luggage-tag-qr-generator' },
  openGraph: {
    title: 'Luggage Tag QR Generator — Free, PNG & SVG',
    description: 'Make a luggage tag QR code with your name and contact details as plain text, so a finder can reach you without an app. Download PNG or SVG to print.',
    url: 'https://freeqrcode.tools/luggage-tag-qr-generator',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Luggage Tag QR Generator — Free, PNG & SVG',
    description: 'Make a luggage tag QR code with your name and contact details as plain text, so a finder can reach you without an app. Download PNG or SVG to print.',
  },
  robots: { index: true, follow: true },
};

export default function ToolLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
