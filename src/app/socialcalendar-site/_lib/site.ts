/**
 * Canonical location of the Social Media Calendar after the
 * subdomain -> path migration. The internal route tree stays
 * /socialcalendar-site; src/proxy.ts rewrites the public path into it
 * and 301s the legacy host here (except /migrate-bridge, which must
 * keep serving on the legacy origin so existing local data can be
 * handed over with the user's consent — see _lib/migration.ts).
 */
export const SOCIAL_BASE_PATH = '/social-media-calendar';
export const SOCIAL_ORIGIN = `https://freeqrcode.tools${SOCIAL_BASE_PATH}`;
export const APEX_ORIGIN = 'https://freeqrcode.tools';
export const LEGACY_ORIGIN = 'https://socialcalendar.freeqrcode.tools';

/** Public path for a social-calendar subpath ('/app' -> '/social-media-calendar/app'). */
export function socialPath(subpath = '/'): string {
  if (subpath === '/' || subpath === '') return SOCIAL_BASE_PATH;
  return `${SOCIAL_BASE_PATH}${subpath.startsWith('/') ? subpath : `/${subpath}`}`;
}
