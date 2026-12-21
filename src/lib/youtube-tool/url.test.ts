import { describe, expect, it } from 'vitest';
import { isValidVideoId, parseYouTubeUrl } from './url';

const ID = 'dQw4w9WgXcQ';

describe('parseYouTubeUrl', () => {
  it('parses watch URLs on every allowed host', () => {
    for (const host of ['youtube.com', 'www.youtube.com', 'm.youtube.com']) {
      expect(parseYouTubeUrl(`https://${host}/watch?v=${ID}`)).toMatchObject({
        videoId: ID,
        kind: 'watch',
      });
    }
    expect(parseYouTubeUrl(`https://www.youtube-nocookie.com/watch?v=${ID}`)?.videoId).toBe(ID);
  });

  it('parses shorts, embed, live, youtu.be and music links', () => {
    expect(parseYouTubeUrl(`https://www.youtube.com/shorts/${ID}`)).toMatchObject({
      videoId: ID,
      kind: 'shorts',
    });
    expect(parseYouTubeUrl(`https://www.youtube.com/embed/${ID}`)).toMatchObject({
      videoId: ID,
      kind: 'embed',
    });
    expect(parseYouTubeUrl(`https://www.youtube.com/live/${ID}`)).toMatchObject({
      videoId: ID,
      kind: 'live',
    });
    expect(parseYouTubeUrl(`https://youtu.be/${ID}?t=42`)).toMatchObject({
      videoId: ID,
      kind: 'youtu.be',
    });
    expect(parseYouTubeUrl(`https://music.youtube.com/watch?v=${ID}`)).toMatchObject({
      videoId: ID,
      kind: 'music',
    });
  });

  it('builds the canonical URL from the validated ID', () => {
    expect(parseYouTubeUrl(`https://youtu.be/${ID}`)?.canonicalUrl).toBe(
      `https://www.youtube.com/watch?v=${ID}`
    );
  });

  it('accepts a bare host paste and surrounding whitespace', () => {
    expect(parseYouTubeUrl(`  youtube.com/watch?v=${ID}  `)?.videoId).toBe(ID);
  });

  it('rejects lookalike and unrelated hosts', () => {
    for (const bad of [
      `https://youtube.com.evil.example/watch?v=${ID}`,
      `https://notyoutube.com/watch?v=${ID}`,
      `https://vimeo.com/${ID}`,
      `https://www.youtube.com@evil.example/watch?v=${ID}`,
    ]) {
      expect(parseYouTubeUrl(bad)).toBeNull();
    }
  });

  it('rejects bad IDs and wrong shapes', () => {
    for (const bad of [
      'https://www.youtube.com/watch?v=short',
      `https://www.youtube.com/watch?v=${ID}extra`,
      'https://www.youtube.com/watch',
      'https://www.youtube.com/feed/subscriptions',
      `https://youtu.be/${ID}/extra`,
      `https://www.youtube.com/shorts/${ID}/extra`,
      'not a url at all',
      '',
      `javascript:alert(1)//youtube.com/watch?v=${ID}`,
    ]) {
      expect(parseYouTubeUrl(bad)).toBeNull();
    }
  });

  it('validates raw IDs', () => {
    expect(isValidVideoId(ID)).toBe(true);
    expect(isValidVideoId('too-short')).toBe(false);
    expect(isValidVideoId('has space!!')).toBe(false);
  });
});
