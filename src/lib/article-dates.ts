const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function toIsoDate(today: Date): string {
  return today.toISOString().slice(0, 10);
}

export function isFutureDate(date: string | undefined | null, today: Date = new Date()): boolean {
  if (!date || !ISO_DATE.test(date)) return false;
  return date > toIsoDate(today);
}

export function visiblePublishedAt(
  publishedAt: string | undefined | null,
  today: Date = new Date()
): string | undefined {
  if (!publishedAt || !ISO_DATE.test(publishedAt)) return undefined;
  return isFutureDate(publishedAt, today) ? undefined : publishedAt;
}
