import type { Metadata } from 'next';
import type { ReactNode } from 'react';

const title = 'YouTube Video Downloader – Video & Audio Utility';
const description =
  'Look up public details for a YouTube link, then convert video and audio files you own in your browser: extract WAV or MP3 audio, resize video to WebM or MP4 where supported, and capture poster frames. Free, no sign-up, files never leave your device.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: 'https://freeqrcode.tools/youtube-video-downloader' },
  openGraph: {
    title,
    description,
    url: 'https://freeqrcode.tools/youtube-video-downloader',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
  },
  robots: { index: true, follow: true },
};

export default function ToolLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
