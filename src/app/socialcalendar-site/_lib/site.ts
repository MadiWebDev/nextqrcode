export const SOCIAL_BASE_PATH = '/social-media-calendar';
export const SOCIAL_ORIGIN = `https://freeqrcode.tools${SOCIAL_BASE_PATH}`;
export const APEX_ORIGIN = 'https://freeqrcode.tools';
export const LEGACY_ORIGIN = 'https://socialcalendar.freeqrcode.tools';

export function socialPath(subpath = '/'): string {
  if (subpath === '/' || subpath === '') return SOCIAL_BASE_PATH;
  return `${SOCIAL_BASE_PATH}${subpath.startsWith('/') ? subpath : `/${subpath}`}`;
}
