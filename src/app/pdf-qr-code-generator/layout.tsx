import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'PDF QR Code Generator — Free, PNG & SVG',
  description: 'Turn a hosted PDF link into a QR code for menus, manuals, brochures and reports. Download PNG or SVG, print it, and readers open the PDF by scanning.',
  alternates: {
    canonical: 'https://freeqrcode.tools/pdf-qr-code-generator',
  },
  openGraph: {
    title: 'PDF QR Code Generator — Free, PNG & SVG',
    description: 'Turn a hosted PDF link into a QR code for menus, manuals, brochures and reports. Download PNG or SVG, print it, and readers open the PDF by scanning.',
    url: 'https://freeqrcode.tools/pdf-qr-code-generator',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'PDF QR Code Generator — Free, PNG & SVG',
    description: 'Turn a hosted PDF link into a QR code for menus, manuals, brochures and reports. Download PNG or SVG, print it, and readers open the PDF by scanning.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function ToolLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
