// Cloudflare Workers Builds runs on Linux where @swc/core's native-binding
// cache validation rejects the default cache roots (/opt/buildhome/.cache,
// /tmp) because their parents are writable by other users. Point the cache
// inside the repo workspace, which the build user owns, before OpenNext
// (and therefore Next.js / next-intl / @swc/core) loads.
const { spawnSync } = require('node:child_process');
const path = require('node:path');

if (!process.env.SWC_NATIVE_BINDING_CACHE) {
  process.env.SWC_NATIVE_BINDING_CACHE = path.join(process.cwd(), '.swc-cache');
}

const bin = path.join(
  process.cwd(),
  'node_modules',
  '@opennextjs',
  'cloudflare',
  'dist',
  'cli',
  'index.js',
);
const result = spawnSync(process.execPath, [bin, 'build'], {
  stdio: 'inherit',
  env: process.env,
});
process.exit(result.status ?? 1);
