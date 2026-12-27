import { NextResponse } from 'next/server';

/**
 * PWA manifest for the Social Media Calendar app
 * (freeqrcode.tools/social-media-calendar). Served from the app root
 * because the proxy exempts extensioned paths from rewriting.
 */
export function GET() {
  return NextResponse.json(
    {
      name: 'Social Media Calendar',
      short_name: 'SocialCal',
      description:
        'Plan social media content with a free, privacy-first calendar. Everything is stored locally in your browser.',
      id: 'https://freeqrcode.tools/social-media-calendar/app',
      start_url: 'https://freeqrcode.tools/social-media-calendar/app',
      scope: 'https://freeqrcode.tools/social-media-calendar/',
      display: 'standalone',
      background_color: '#ffffff',
      theme_color: '#0284c7',
      icons: [
        { src: '/socialcalendar-icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/socialcalendar-icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: '/socialcalendar-logo.svg', sizes: 'any', type: 'image/svg+xml' },
      ],
    },
    {
      headers: {
        'Content-Type': 'application/manifest+json',
        'Cache-Control': 'public, max-age=3600',
      },
    }
  );
}
