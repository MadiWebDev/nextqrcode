import { describe, expect, it } from 'vitest';
import { isFutureDate, visiblePublishedAt } from '../article-dates';

// Fixed "today" so the boundary cases are deterministic.
const TODAY = new Date('2026-12-12T12:00:00Z');

describe('visiblePublishedAt (future-Published suppression)', () => {
  it('suppresses a future Published date (pharmacies / textile mills cases)', () => {
    expect(visiblePublishedAt('2026-12-19', TODAY)).toBeUndefined();
    expect(visiblePublishedAt('2027-02-10', TODAY)).toBeUndefined();
    expect(visiblePublishedAt('2027-11-30', TODAY)).toBeUndefined();
  });

  it('shows a past Published date normally (pilot case)', () => {
    expect(visiblePublishedAt('2026-03-15', TODAY)).toBe('2026-03-15');
    expect(visiblePublishedAt('2026-12-11', TODAY)).toBe('2026-12-11');
  });

  it('shows Published when it is exactly today (boundary)', () => {
    expect(visiblePublishedAt('2026-12-12', TODAY)).toBe('2026-12-12');
    expect(isFutureDate('2026-12-12', TODAY)).toBe(false);
    expect(isFutureDate('2026-12-13', TODAY)).toBe(true);
  });

  it('suppresses missing or malformed dates instead of emitting them', () => {
    expect(visiblePublishedAt(undefined, TODAY)).toBeUndefined();
    expect(visiblePublishedAt(null, TODAY)).toBeUndefined();
    expect(visiblePublishedAt('', TODAY)).toBeUndefined();
    expect(visiblePublishedAt('19 Dec 2026', TODAY)).toBeUndefined();
  });

  it('produces schema/meta shapes with no future datePublished or published_time', () => {
    const published = visiblePublishedAt('2027-02-10', TODAY);
    const jsonLd = {
      ...(published ? { datePublished: published } : {}),
      dateModified: '2026-12-11',
    };
    const openGraph = {
      type: 'article',
      ...(published ? { publishedTime: published } : {}),
      modifiedTime: '2026-12-11',
    };
    expect(jsonLd).not.toHaveProperty('datePublished');
    expect(jsonLd.dateModified).toBe('2026-12-11');
    expect(openGraph).not.toHaveProperty('publishedTime');

    const pastPublished = visiblePublishedAt('2026-03-15', TODAY);
    expect(pastPublished ? { datePublished: pastPublished } : {}).toEqual({
      datePublished: '2026-03-15',
    });
  });
});
