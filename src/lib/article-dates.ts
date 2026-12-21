/**
 * Future-Published-date suppression (owner decision 2026-12-12).
 *
 * 1,369 of 1,591 blog articles carry a stored publishedAt in the future
 * (seed scheduling dates that were never real publication dates). The owner
 * chose suppression over correction: stored values are left untouched, but a
 * future Published date is never shown in the UI, OpenGraph
 * article:published_time, or JSON-LD datePublished. dateModified /
 * "Updated" (from updatedAt, always in the past) remains visible.
 * Past-dated articles keep showing Published normally.
 *
 * Pages are static, so the comparison runs at build time; `today` is
 * injectable for deterministic tests.
 */

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function toIsoDate(today: Date): string {
  return today.toISOString().slice(0, 10);
}

/** True when `date` is a valid ISO date strictly after today (UTC). */
export function isFutureDate(date: string | undefined | null, today: Date = new Date()): boolean {
  if (!date || !ISO_DATE.test(date)) return false;
  // ISO dates compare correctly as strings.
  return date > toIsoDate(today);
}

/**
 * The Published date that may be shown/emitted, or undefined when the stored
 * publishedAt is in the future (or missing/invalid) and must be suppressed.
 */
export function visiblePublishedAt(
  publishedAt: string | undefined | null,
  today: Date = new Date()
): string | undefined {
  if (!publishedAt || !ISO_DATE.test(publishedAt)) return undefined;
  return isFutureDate(publishedAt, today) ? undefined : publishedAt;
}
