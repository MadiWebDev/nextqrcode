const dtfCache = new Map<string, Intl.DateTimeFormat>();

function dtf(timeZone: string): Intl.DateTimeFormat {
  let f = dtfCache.get(timeZone);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    dtfCache.set(timeZone, f);
  }
  return f;
}

export interface ZonedParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  weekday: number;
}

export function utcToZonedParts(timeZone: string, date: Date): ZonedParts {
  const parts = dtf(timeZone).formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  const year = get('year');
  const month = get('month');
  const day = get('day');
  return {
    year,
    month,
    day,
    hour: get('hour') % 24,
    minute: get('minute'),
    second: get('second'),
    weekday: new Date(Date.UTC(year, month - 1, day)).getUTCDay(),
  };
}

export function getTimezoneOffsetMs(timeZone: string, date: Date): number {
  const p = utcToZonedParts(timeZone, date);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return asUtc - Math.floor(date.getTime() / 1000) * 1000;
}

export function zonedTimeToUtc(
  timeZone: string,
  year: number,
  month: number,
  day: number,
  hour = 0,
  minute = 0,
  second = 0
): Date {
  const target = Date.UTC(year, month - 1, day, hour, minute, second);
  let guess = target;
  for (let i = 0; i < 4; i++) {
    const offset = getTimezoneOffsetMs(timeZone, new Date(guess));
    const next = target - offset;
    if (next === guess) break;
    guess = next;
  }
  const solved = utcToZonedParts(timeZone, new Date(guess));
  const solvedWall = Date.UTC(
    solved.year,
    solved.month - 1,
    solved.day,
    solved.hour,
    solved.minute,
    solved.second
  );
  if (solvedWall < target) {
    guess += target - solvedWall;
  }
  return new Date(guess);
}

export function toDateStrInZone(timeZone: string, date: Date): string {
  const p = utcToZonedParts(timeZone, date);
  return `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`;
}

export function todayInZone(timeZone: string): string {
  return toDateStrInZone(timeZone, new Date());
}

export function toTimeStrInZone(timeZone: string, date: Date): string {
  const p = utcToZonedParts(timeZone, date);
  return `${String(p.hour).padStart(2, '0')}:${String(p.minute).padStart(2, '0')}`;
}

export function wallTimeToUtc(timeZone: string, dateStr: string, timeStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [h, mi] = timeStr.split(':').map(Number);
  return zonedTimeToUtc(timeZone, y, m, d, h || 0, mi || 0);
}

export function isValidTimeZone(timeZone: string): boolean {
  try {
    Intl.DateTimeFormat('en-US', { timeZone });
    return true;
  } catch {
    return false;
  }
}
