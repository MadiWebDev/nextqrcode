import { NextRequest, NextResponse } from 'next/server';
import { parseYouTubeUrl } from '@/lib/youtube-tool/url';

/**
 * POST /api/youtube/metadata  { url: string }
 *
 * Looks up public metadata for a YouTube video through YouTube's own
 * oEmbed endpoint. This is the same public, unauthenticated endpoint
 * YouTube provides for embeds — it returns title, author and thumbnail
 * only. It cannot and does not return any downloadable media.
 *
 * SSRF safety: the request URL is never fetched. The pasted URL is
 * validated against a strict host allowlist, and the oEmbed call is
 * built from a canonical watch URL reconstructed from the validated
 * 11-character video ID, against the fixed host www.youtube.com.
 */

export const runtime = 'nodejs';

// Simple in-memory per-IP rate limit. Limitation: state lives in one
// server instance, so on a multi-instance / serverless deployment each
// instance counts separately and counters reset on cold start. That is
// acceptable for a free metadata lookup; it is not a hard quota.
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 30;
const hits = new Map<string, { count: number; windowStart: number }>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || now - entry.windowStart >= WINDOW_MS) {
    hits.set(ip, { count: 1, windowStart: now });
    // Opportunistic cleanup so the map cannot grow without bound.
    if (hits.size > 5000) {
      for (const [key, value] of hits) {
        if (now - value.windowStart >= WINDOW_MS) hits.delete(key);
      }
    }
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_PER_WINDOW;
}

interface OEmbedResponse {
  title?: unknown;
  author_name?: unknown;
  thumbnail_url?: unknown;
  provider_name?: unknown;
}

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get('cf-connecting-ip') ??
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    'unknown';
  if (rateLimited(ip)) {
    return NextResponse.json(
      { error: 'Too many lookups in a short time. Please wait a minute and try again.' },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Send a JSON body with a "url" field.' }, { status: 400 });
  }

  const url = (body as { url?: unknown } | null)?.url;
  if (typeof url !== 'string' || !url.trim()) {
    return NextResponse.json({ error: 'Paste a YouTube video URL first.' }, { status: 400 });
  }

  const parsed = parseYouTubeUrl(url);
  if (!parsed) {
    return NextResponse.json(
      {
        error:
          'That does not look like a YouTube video URL. Paste a watch, Shorts, live, embed or youtu.be link.',
      },
      { status: 400 }
    );
  }

  const oembedUrl =
    'https://www.youtube.com/oembed?url=' +
    encodeURIComponent(parsed.canonicalUrl) +
    '&format=json';

  let response: Response;
  try {
    response = await fetch(oembedUrl, {
      signal: AbortSignal.timeout(8000),
      headers: { accept: 'application/json' },
      // Public metadata; a short shared cache is fine and kind to YouTube.
      next: { revalidate: 3600 },
    });
  } catch {
    return NextResponse.json(
      { error: 'YouTube did not respond in time. Check the link and try again.' },
      { status: 502 }
    );
  }

  if (response.status === 404 || response.status === 401 || response.status === 403) {
    return NextResponse.json(
      {
        error:
          'YouTube returned no public details for that video. It may be private, removed, or embedding may be disabled by its owner.',
      },
      { status: 404 }
    );
  }
  if (!response.ok) {
    return NextResponse.json(
      { error: 'YouTube metadata lookup failed. Please try again in a moment.' },
      { status: 502 }
    );
  }

  let data: OEmbedResponse;
  try {
    data = (await response.json()) as OEmbedResponse;
  } catch {
    return NextResponse.json(
      { error: 'YouTube returned an unreadable response. Please try again.' },
      { status: 502 }
    );
  }

  const asString = (value: unknown) => (typeof value === 'string' && value ? value : null);
  const title = asString(data.title);
  if (!title) {
    return NextResponse.json(
      { error: 'YouTube returned no public details for that video.' },
      { status: 404 }
    );
  }

  // Only pass through a thumbnail that really is on a YouTube image host.
  let thumbnailUrl = asString(data.thumbnail_url);
  if (thumbnailUrl) {
    try {
      const thumbHost = new URL(thumbnailUrl).hostname.toLowerCase();
      if (!thumbHost.endsWith('.ytimg.com') && thumbHost !== 'ytimg.com') {
        thumbnailUrl = null;
      }
    } catch {
      thumbnailUrl = null;
    }
  }

  return NextResponse.json({
    videoId: parsed.videoId,
    kind: parsed.kind,
    canonicalUrl: parsed.canonicalUrl,
    title,
    authorName: asString(data.author_name),
    thumbnailUrl,
    providerName: asString(data.provider_name) ?? 'YouTube',
  });
}
