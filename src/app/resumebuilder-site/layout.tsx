import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import {
  IBM_Plex_Sans,
  Lora,
  Noto_Naskh_Arabic,
  Noto_Nastaliq_Urdu,
  Playfair_Display,
  Source_Serif_4,
  Work_Sans,
} from 'next/font/google';
import { ResumeHeader } from './_components/ResumeHeader';
import { ResumePwaSetup } from './_components/ResumePwaSetup';
import { ResumeFooter } from './_components/ResumeFooter';

// Self-hosted resume fonts (spec §7): loaded once for this site only,
// referenced by the font pairs in _lib/fonts.ts. Arabic-script pairs
// are first-class: Nastaliq for Urdu, Naskh for Arabic.
const sourceSerif = Source_Serif_4({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  display: 'swap',
  preload: false,
});
const playfair = Playfair_Display({ subsets: ['latin'], weight: ['500', '700'], display: 'swap', preload: false });
const lora = Lora({ subsets: ['latin'], weight: ['400', '600', '700'], display: 'swap', preload: false });
const workSans = Work_Sans({ subsets: ['latin'], weight: ['400', '500', '600'], display: 'swap' });
const plexSans = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
});
const naskh = Noto_Naskh_Arabic({
  subsets: ['arabic'],
  weight: ['400', '600', '700'],
  display: 'swap',
  preload: false,
});
const nastaliq = Noto_Nastaliq_Urdu({
  subsets: ['arabic'],
  weight: ['400', '600', '700'],
  display: 'swap',
  preload: false,
});

const RESUME_FONT_CLASSES = [
  sourceSerif.className,
  playfair.className,
  lora.className,
  workSans.className,
  plexSans.className,
  naskh.className,
  nastaliq.className,
].join(' ');

const TITLE = 'Free Resume Builder – ATS-Friendly Resumes & CV Maker';
const DESCRIPTION =
  'Free ATS-friendly resume and CV builder: 59 templates, real PDF and editable DOCX downloads, no sign-up, no watermark. Your data stays in your browser.';

const OG_IMAGE = {
  url: 'https://freeqrcode.tools/resume-builder/opengraph-image',
  width: 1200,
  height: 630,
  alt: 'Free Resume Builder – ATS-friendly resumes and CV maker',
};

export const metadata: Metadata = {
  // Absolute: the spec title must not gain the root '| QR Studio' suffix.
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: 'https://freeqrcode.tools/resume-builder' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: 'https://freeqrcode.tools/resume-builder',
    type: 'website',
    siteName: 'Resume Builder',
    images: [OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: [OG_IMAGE.url],
  },
  robots: { index: true, follow: true },
  icons: {
    icon: [{ url: '/resumebuilder-logo.svg', type: 'image/svg+xml' }],
    shortcut: '/resumebuilder-logo.svg',
  },
  manifest: '/resumebuilder-manifest.webmanifest',
};

/**
 * The Resume Builder site's own chrome. The main site's AppHeader /
 * AppFooter are hidden on these pages by the :has() rule in
 * src/app/globals.css (external stylesheet on purpose — see the CSP
 * lesson documented there).
 */
export default function ResumeBuilderLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`resumebuilder-site-root flex min-h-screen flex-col ${RESUME_FONT_CLASSES}`}>
      <ResumeHeader />
      <div className="flex-1">{children}</div>
      <ResumeFooter />
      <ResumePwaSetup />
    </div>
  );
}
