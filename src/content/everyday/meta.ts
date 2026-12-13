import type { Metadata } from 'next';
import type { ToolContent } from './types';

const SITE = 'https://freeqrcode.tools';

export function buildToolMetadata(c: ToolContent): Metadata {
  const title = `${c.title} — QR Studio`;
  const url = `${SITE}${c.path}`;
  return {
    title,
    description: c.description,
    alternates: { canonical: url },
    openGraph: { title, description: c.description, url, type: 'website' },
    twitter: { card: 'summary_large_image', title, description: c.description },
    robots: { index: true, follow: true },
  };
}
