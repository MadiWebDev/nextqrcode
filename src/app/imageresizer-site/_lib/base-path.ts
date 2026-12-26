/**
 * Public home of the Image Resizer after the subdomain → apex-path
 * migration. The internal route tree stays /imageresizer-site; the proxy
 * rewrites BASE_PATH/* into it and 301s the legacy subdomain 1:1.
 * Canonicals, schema and the sitemap all derive from SITE_URL so the
 * public URL is defined exactly once.
 */
export const BASE_PATH = '/image-resizer';
export const APEX_ORIGIN = 'https://freeqrcode.tools';
export const SITE_URL = `${APEX_ORIGIN}${BASE_PATH}`;
/** Legacy origin, kept routed only for 301s + the preset-bridge page. */
export const LEGACY_ORIGIN = 'https://imageresizer.freeqrcode.tools';
export const BRIDGE_PATH = '/preset-bridge';
