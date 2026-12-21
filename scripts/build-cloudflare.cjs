// Cloudflare Workers Builds: @swc/core 1.16 native addon validates its
// cache root ancestors; /opt/buildhome and /tmp are rejected (parents
// writable by other users without trusted sticky protection). /dev/shm is
// sticky-bit protected, so use it for the SWC native binding cache.
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

if (process.platform === 'linux' && !process.env.SWC_NATIVE_BINDING_CACHE) {
  const cache = '/dev/shm/swc-native-cache';
  try {
    fs.mkdirSync(cache, { recursive: true });
    process.env.SWC_NATIVE_BINDING_CACHE = cache;
  } catch {
    // Fall through with default cache behaviour.
  }
}

const bin = path.join(
  process.cwd(),
  'node_modules/@opennextjs/cloudflare/dist/cli/index.js',
);
const result = spawnSync(process.execPath, [bin, 'build'], {
  stdio: 'inherit',
  env: process.env,
});
process.exit(result.status ?? 1);
