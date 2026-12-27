'use client';

import Script from 'next/script';
import { siteConfig } from '@/config/site';

export function GoogleAdSense() {
  const client = siteConfig.adsense.client;
  if (!siteConfig.flags.ads || !client) return null;

  return (
    <Script
      id="google-adsense"
      async
      strategy="afterInteractive"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`}
      crossOrigin="anonymous"
    />
  );
}
