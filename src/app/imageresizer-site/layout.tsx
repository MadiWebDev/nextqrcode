import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { ImageFooter } from './_components/ImageFooter';
import { ImageHeader } from './_components/ImageHeader';
import { PresetImportBanner } from './_components/PresetImportBanner';

const TITLE = 'Free Online Image Resizer – Resize, Compress & Convert Images';
const DESCRIPTION =
  'Resize, compress, crop and convert images online for free. Optimize JPG, PNG, WebP and more, process images in bulk, and create social media and passport photos privately in your browser.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: 'https://freeqrcode.tools/image-resizer' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: 'https://freeqrcode.tools/image-resizer',
    type: 'website',
    siteName: 'Free QR Code Tools – Image Resizer',
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
  },
  robots: { index: true, follow: true },
  icons: {
    icon: [{ url: '/imageresizer-logo.svg', type: 'image/svg+xml' }],
    shortcut: '/imageresizer-logo.svg',
  },
};

export default function ImageResizerLayout({ children }: { children: ReactNode }) {
  return (
    <div className="imageresizer-site-root">
      <ImageHeader />
      <PresetImportBanner />
      {children}
      <ImageFooter />
    </div>
  );
}
