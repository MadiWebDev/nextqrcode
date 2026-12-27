export type YouTubeUrlKind = 'watch' | 'shorts' | 'embed' | 'youtu.be' | 'live' | 'music';

export interface ParsedYouTubeUrl {
  videoId: string;
  kind: YouTubeUrlKind;
  canonicalUrl: string;
}

const VIDEO_ID_RE = /^[A-Za-z0-9_-]{11}$/;

const YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'music.youtube.com',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
]);

const SHORT_HOST = 'youtu.be';

function result(videoId: string, kind: YouTubeUrlKind): ParsedYouTubeUrl | null {
  if (!VIDEO_ID_RE.test(videoId)) return null;
  return {
    videoId,
    kind,
    canonicalUrl: `https://www.youtube.com/watch?v=${videoId}`,
  };
}

export function parseYouTubeUrl(input: string): ParsedYouTubeUrl | null {
  if (typeof input !== 'string') return null;
  const trimmed = input.trim();
  if (!trimmed || trimmed.length > 2048) return null;

  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`;

  let url: URL;
  try {
    url = new URL(withScheme);
  } catch {
    return null;
  }

  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
  if (url.username || url.password) return null;
  if (url.port) return null;

  const host = url.hostname.toLowerCase();
  const segments = url.pathname.split('/').filter(Boolean);

  if (host === SHORT_HOST) {
    if (segments.length !== 1) return null;
    return result(segments[0], 'youtu.be');
  }

  if (!YOUTUBE_HOSTS.has(host)) return null;

  const isMusic = host === 'music.youtube.com';

  if (segments.length === 1 && segments[0] === 'watch') {
    const v = url.searchParams.get('v');
    if (!v) return null;
    return result(v, isMusic ? 'music' : 'watch');
  }

  if (segments.length === 2) {
    const [head, id] = segments;
    if (head === 'shorts') return result(id, 'shorts');
    if (head === 'embed') return result(id, 'embed');
    if (head === 'live') return result(id, 'live');
    if (head === 'v') return result(id, 'embed');
  }

  return null;
}

export function isValidVideoId(value: string): boolean {
  return VIDEO_ID_RE.test(value);
}
