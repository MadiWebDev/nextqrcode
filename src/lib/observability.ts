const CONSENT_KEY = 'qrs_cookie_consent';
const ANALYTICS_ENDPOINT = '/api/analytics';
const SENTRY_TIMEOUT_MS = 5000;

export type AnalyticsProps = Record<string, string | number | boolean>;

type SentryDsnParts = {
  scheme: string;
  host: string;
  publicKey: string;
  projectId: string;
};

function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

function isDev(): boolean {
  return process.env.NODE_ENV !== 'production';
}

function parseDsn(dsn: string): SentryDsnParts | null {
  const match = /^(https?):\/\/([^@]+)@([^/]+)\/(\d+)\/?$/.exec(dsn.trim());
  if (!match) return null;
  return { scheme: match[1], host: match[3], publicKey: match[2], projectId: match[4] };
}

function getSentryDsn(): string | null {
  const dsn = (isBrowser() ? process.env.NEXT_PUBLIC_SENTRY_DSN : process.env.SENTRY_DSN) ?? '';
  return dsn.length > 0 ? dsn : null;
}

function serializeError(err: unknown): { message: string; stack: string | undefined } {
  if (err instanceof Error) return { message: err.message, stack: err.stack };
  if (typeof err === 'string') return { message: err, stack: undefined };
  try {
    return { message: JSON.stringify(err), stack: undefined };
  } catch {
    return { message: 'Unknown error', stack: undefined };
  }
}

function sendToSentry(err: unknown, context: Record<string, unknown> | undefined): void {
  const rawDsn = getSentryDsn();
  if (!rawDsn) return;
  const parts = parseDsn(rawDsn);
  if (!parts) {
    if (isDev()) console.error('[observability] Invalid SENTRY_DSN format', rawDsn);
    return;
  }

  const { message, stack } = serializeError(err);
  const storeUrl =
    `${parts.scheme}://${parts.host}/api/${parts.projectId}/store/` +
    `?sentry_key=${encodeURIComponent(parts.publicKey)}&sentry_version=7`;
  const payload = JSON.stringify({
    platform: 'javascript',
    level: 'error',
    exception: {
      values: [
        {
          type: message.split(':')[0] || 'Error',
          value: message,
          stacktrace: stack
            ? { frames: [{ filename: 'unknown', lineno: 0, function: '?' }] }
            : undefined,
        },
      ],
    },
    extra: context ?? {},
  });

  if (isBrowser() && typeof navigator !== 'undefined' && 'sendBeacon' in navigator) {
    try {
      navigator.sendBeacon(storeUrl, new Blob([payload], { type: 'application/json' }));
      return;
    } catch {}
  }

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeout = controller ? setTimeout(() => controller.abort(), SENTRY_TIMEOUT_MS) : null;
  fetch(storeUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: payload,
    signal: controller?.signal,
    keepalive: true,
  })
    .catch(() => {})
    .finally(() => {
      if (timeout) clearTimeout(timeout);
    });
}

export function reportError(err: unknown, context?: Record<string, unknown>): void {
  if (getSentryDsn()) {
    sendToSentry(err, context);
    return;
  }
  if (isDev()) {
    console.error('[reportError]', serializeError(err).message, context ?? '');
  }
}

type QueuedEvent = { name: string; props: AnalyticsProps; at: number };

const eventQueue: QueuedEvent[] = [];
const FLUSH_INTERVAL_MS = 5000;
const MAX_QUEUE = 50;
let flushTimer: ReturnType<typeof setInterval> | null = null;
let analyticsRouteChecked = false;
let analyticsRouteExists = false;

function hasAnalyticsConsent(): boolean {
  if (!isBrowser()) return false;
  try {
    return window.localStorage.getItem(CONSENT_KEY) === 'accepted';
  } catch {
    return false;
  }
}

async function ensureAnalyticsRoute(): Promise<boolean> {
  if (analyticsRouteChecked) return analyticsRouteExists;
  analyticsRouteChecked = true;
  try {
    const res = await fetch(ANALYTICS_ENDPOINT, { method: 'HEAD' });
    analyticsRouteExists = res.ok;
  } catch {
    analyticsRouteExists = false;
  }
  return analyticsRouteExists;
}

function flushEvents(): void {
  if (!isBrowser() || eventQueue.length === 0) return;
  if (!analyticsRouteExists) return;
  if (!hasAnalyticsConsent()) {
    eventQueue.length = 0;
    return;
  }
  const batch = eventQueue.splice(0, eventQueue.length);
  try {
    navigator.sendBeacon(
      ANALYTICS_ENDPOINT,
      new Blob([JSON.stringify({ events: batch })], { type: 'application/json' })
    );
  } catch {}
}

function scheduleFlush(): void {
  if (flushTimer || !isBrowser()) return;
  flushTimer = setInterval(flushEvents, FLUSH_INTERVAL_MS);
  window.addEventListener('pagehide', flushEvents, { once: true });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushEvents();
  });
}

export function trackEvent(name: string, props: AnalyticsProps = {}): void {
  if (!isBrowser()) return;
  if (!hasAnalyticsConsent()) return;
  void ensureAnalyticsRoute().then((ok) => {
    if (!ok) return;
    if (eventQueue.length >= MAX_QUEUE) eventQueue.shift();
    eventQueue.push({ name, props, at: Date.now() });
    scheduleFlush();
  });
}
