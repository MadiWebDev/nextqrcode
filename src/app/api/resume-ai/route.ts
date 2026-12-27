/**
 * Resume AI bullet rewrite — server-only route (M4).
 *
 * Off by default. It activates only when the site owner sets BOTH
 * server env vars (never NEXT_PUBLIC_*, never in the repo):
 *
 *   RESUME_AI_API_KEY   provider key (secret; server-only)
 *   RESUME_AI_MODEL     model name at that provider
 * Optional:
 *   RESUME_AI_BASE_URL          OpenAI-compatible base, default
 *                               https://api.openai.com/v1 (https only)
 *   RESUME_AI_DAILY_REQUEST_CAP site-wide requests/day, default 200,
 *                               max 10000; invalid value = feature off
 *   RESUME_AI_ENABLED=false     kill switch even when a key is set
 *
 * Spending control is layered, because code alone cannot read a
 * provider bill: per-IP limits (5/min, 20/day), a site-wide daily
 * request cap, a 600-char input cap and a 350-token output cap bound
 * the worst case per day. The owner must ALSO set a hard budget limit
 * in the provider dashboard before enabling — see .env.example.
 * Rate-limit counters use Upstash when configured (shared across
 * instances); the in-memory fallback is per-instance, so the daily
 * cap is exact only with Upstash configured.
 *
 * Privacy: the request type carries only the bullet the user picked,
 * an optional target role they typed, and their consent flag. Name,
 * contact details and sensitive fields cannot be sent — strict schema
 * rejects any extra field. Nothing from the request is logged or
 * stored here; the bullet goes to the configured provider and the
 * suggestion comes back. That is stated in the consent notice in the
 * UI before anything is sent.
 */
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { rateLimit, getClientIp } from '@/lib/security/rate-limit';
import {
  AI_LIMITS,
  buildAiMessages,
  validateSuggestion,
  type AiRewriteSuggestion,
} from '@/app/resumebuilder-site/_lib/ai-rewrite';

export const dynamic = 'force-dynamic';

const NO_STORE = { 'Cache-Control': 'no-store' };

interface AiConfig {
  apiKey: string;
  model: string;
  baseUrl: string;
  providerHost: string;
  dailyCap: number;
}

/** Read env per request (not module load) so config changes and tests apply. */
function readConfig(): AiConfig | null {
  if (process.env.RESUME_AI_ENABLED === 'false') return null;
  const apiKey = process.env.RESUME_AI_API_KEY?.trim();
  const model = process.env.RESUME_AI_MODEL?.trim();
  if (!apiKey || !model) return null;

  const rawBase = process.env.RESUME_AI_BASE_URL?.trim() || 'https://api.openai.com/v1';
  let base: URL;
  try {
    base = new URL(rawBase);
  } catch {
    return null;
  }
  // The key is sent to this host: https only, no embedded credentials.
  if (base.protocol !== 'https:' || base.username || base.password) return null;

  const rawCap = process.env.RESUME_AI_DAILY_REQUEST_CAP?.trim();
  const dailyCap = rawCap ? Number(rawCap) : AI_LIMITS.defaultDailyRequestCap;
  if (!Number.isInteger(dailyCap) || dailyCap < 1 || dailyCap > 10_000) return null;

  return {
    apiKey,
    model,
    baseUrl: rawBase.replace(/\/+$/, ''),
    providerHost: base.host,
    dailyCap,
  };
}

const requestSchema = z
  .object({
    bullet: z.string().trim().min(AI_LIMITS.bulletMinChars).max(AI_LIMITS.bulletMaxChars),
    targetRole: z.string().trim().max(AI_LIMITS.targetRoleMaxChars).optional(),
    consent: z.literal(true),
  })
  .strict();

const suggestionSchema = z.object({
  suggestion: z.string(),
  changes: z.array(z.string()).default([]),
});

/** Status for the UI consent notice. Never reveals key or model. */
export async function GET() {
  const config = readConfig();
  return NextResponse.json(
    { enabled: config !== null, providerHost: config?.providerHost ?? null },
    { headers: NO_STORE }
  );
}

export async function POST(req: NextRequest) {
  const config = readConfig();
  if (!config) {
    return NextResponse.json(
      {
        error:
          'AI rewrite is not enabled on this site. The local writing, job-match and ATS checks still work and send nothing anywhere.',
      },
      { status: 503, headers: NO_STORE }
    );
  }

  // Same-origin only when the browser sends Origin: stops other sites
  // spending this site's quota through a visitor's browser.
  const origin = req.headers.get('origin');
  if (origin) {
    try {
      if (new URL(origin).host !== req.headers.get('host')) {
        return NextResponse.json(
          { error: 'Cross-origin request refused.' },
          { status: 403, headers: NO_STORE }
        );
      }
    } catch {
      return NextResponse.json(
        { error: 'Cross-origin request refused.' },
        { status: 403, headers: NO_STORE }
      );
    }
  }

  // Raw IP in the rate-limit key, same as the reports route: the key
  // expires with its window. (hashIp returns a shared 'unknown' when
  // no salt is configured, which would merge every visitor into one
  // bucket — wrong for a per-IP limit.)
  const ip = getClientIp(req);
  const perMinute = await rateLimit(`resume-ai:ip:${ip}:min`, {
    limit: AI_LIMITS.perIpPerMinute,
    windowMs: 60_000,
  });
  if (!perMinute.ok) {
    return NextResponse.json(
      { error: 'Too many AI rewrites in a minute. Wait a moment and try again.' },
      { status: 429, headers: NO_STORE }
    );
  }
  const perDay = await rateLimit(`resume-ai:ip:${ip}:day`, {
    limit: AI_LIMITS.perIpPerDay,
    windowMs: 86_400_000,
  });
  if (!perDay.ok) {
    return NextResponse.json(
      { error: 'Daily AI rewrite limit reached for this connection. The local checks still work.' },
      { status: 429, headers: NO_STORE }
    );
  }

  const declaredLength = Number(req.headers.get('content-length') ?? '0');
  if (declaredLength > AI_LIMITS.requestBodyMaxBytes) {
    return NextResponse.json({ error: 'Request too large.' }, { status: 413, headers: NO_STORE });
  }
  const rawBody = await req.text();
  if (new TextEncoder().encode(rawBody).length > AI_LIMITS.requestBodyMaxBytes) {
    return NextResponse.json({ error: 'Request too large.' }, { status: 413, headers: NO_STORE });
  }
  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400, headers: NO_STORE });
  }
  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          'Send one bullet (10–600 characters), an optional target role, and consent=true after reading the notice. Nothing else is accepted.',
      },
      { status: 400, headers: NO_STORE }
    );
  }

  // Site-wide daily cap, counted before the provider call so failed
  // or timed-out calls still count against spending (conservative).
  const day = new Date().toISOString().slice(0, 10);
  const global = await rateLimit(`resume-ai:global:${day}`, {
    limit: config.dailyCap,
    windowMs: 86_400_000,
  });
  if (!global.ok) {
    return NextResponse.json(
      {
        error:
          'The site-wide daily AI limit has been reached. Try again tomorrow; the local checks still work.',
      },
      { status: 429, headers: NO_STORE }
    );
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), AI_LIMITS.timeoutMs);
  let providerRes: Response;
  try {
    providerRes = await fetch(`${config.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: config.model,
        messages: buildAiMessages(parsed.data),
        temperature: 0.2,
        max_tokens: AI_LIMITS.maxOutputTokens,
        response_format: { type: 'json_object' },
      }),
      signal: controller.signal,
    });
  } catch {
    return NextResponse.json(
      { error: 'The AI provider did not respond in time. Your bullet was not changed.' },
      { status: 502, headers: NO_STORE }
    );
  } finally {
    clearTimeout(timer);
  }

  if (!providerRes.ok) {
    // Do not echo the provider body: it can contain account detail.
    return NextResponse.json(
      { error: 'The AI provider refused the request. Your bullet was not changed.' },
      { status: 502, headers: NO_STORE }
    );
  }

  let candidate: AiRewriteSuggestion;
  try {
    const data = (await providerRes.json()) as {
      choices?: Array<{ message?: { content?: unknown } }>;
    };
    const content = data.choices?.[0]?.message?.content;
    if (typeof content !== 'string') throw new Error('no content');
    candidate = suggestionSchema.parse(JSON.parse(content));
  } catch {
    return NextResponse.json(
      { error: 'The AI provider returned an unreadable suggestion. Your bullet was not changed.' },
      { status: 502, headers: NO_STORE }
    );
  }

  const verdict = validateSuggestion(parsed.data.bullet, candidate);
  if (!verdict.ok) {
    return NextResponse.json({ error: verdict.reason }, { status: 502, headers: NO_STORE });
  }

  return NextResponse.json(
    { suggestion: candidate.suggestion.trim(), changes: candidate.changes },
    { headers: NO_STORE }
  );
}
