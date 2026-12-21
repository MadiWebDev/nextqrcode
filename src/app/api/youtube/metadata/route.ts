import { NextResponse } from 'next/server';
import { parseYouTubeUrl } from '@/lib/youtube-tool/url';

// Per-instance limiter. Use a shared store if you run several instances.
const hits = new Map<string, { count: number; reset: number }>();
function limited(key: string): boolean {
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const entry = hits.get(key);
  if (!entry || entry.reset < now) {
    hits.set(key, { count: 1, reset: now + 60_000 });
    return false;
  }
  return ++entry.count > 20;
}

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });
const get = (url: string) =>
  fetch(url, { redirect: 'error', signal: AbortSignal.timeout(8000), cache: 'no-store' });

export async function POST(request: Request) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
  if (limited(ip)) return fail('Too many lookups. Wait a minute and try again.', 429);

  const body = (await request.json().catch(() => null)) as { url?: unknown } | null;
  const parsed = typeof body?.url === 'string' ? parseYouTubeUrl(body.url) : null;
  if (!parsed) return fail('Enter a valid YouTube video URL.', 400);

  try {
    // Only fixed Google hosts are fetched, with the validated ID: no SSRF.
    const res = await get(
      `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(parsed.canonicalUrl)}`
    );
    if (res.status === 429) return fail('YouTube is busy. Try again shortly.', 503);
    if (!res.ok)
      return fail('No public details: the video may be private, removed or restricted.', 404);
    const data = await res.json();

    // Optional extras. A missing key or exhausted quota must not break the lookup.
    let extra = {};
    const key = process.env.YOUTUBE_API_KEY;
    if (key) {
      try {
        const api = await get(
          `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails&id=${parsed.videoId}&key=${key}`
        );
        const item = api.ok ? (await api.json()).items?.[0] : null;
        if (item) {
          extra = {
            description: String(item.snippet.description ?? '').slice(0, 300),
            publishedAt: item.snippet.publishedAt,
            duration: String(item.contentDetails.duration ?? '')
              .replace(/^P(T)?/, '')
              .replace('T', ' ')
              .toLowerCase(),
          };
        }
      } catch {
        // Keep the basic details.
      }
    }

    return NextResponse.json({
      ...parsed,
      title: data.title,
      authorName: data.author_name ?? null,
      thumbnailUrl: data.thumbnail_url ?? null,
      providerName: 'YouTube',
      ...extra,
    });
  } catch {
    return fail('Could not reach YouTube. Please try again.', 502);
  }
}
