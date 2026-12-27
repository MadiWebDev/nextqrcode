import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Job Application QR Generator — Free, PNG & SVG',
  description: 'Make a job application QR code that opens your application form from a poster or shop window. Add the role details, download PNG or SVG, and print.',
  alternates: { canonical: 'https://freeqrcode.tools/job-application-qr-generator' },
  openGraph: {
    title: 'Job Application QR Generator — Free, PNG & SVG',
    description: 'Make a job application QR code that opens your application form from a poster or shop window. Add the role details, download PNG or SVG, and print.',
    url: 'https://freeqrcode.tools/job-application-qr-generator',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Job Application QR Generator — Free, PNG & SVG',
    description: 'Make a job application QR code that opens your application form from a poster or shop window. Add the role details, download PNG or SVG, and print.',
  },
  robots: { index: true, follow: true },
};

export default function ToolLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
