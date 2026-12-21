// Cloudflare Workers Builds: @swc/core native addon rejects cache roots
// whose ancestors are writable by other users. Tighten permissions on the
// directories we own (home + repo) and put the cache inside the repo.
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

if (process.platform === 'linux') {
  for (const dir of [os.homedir(), process.cwd()]) {
    try {
      fs.chmodSync(dir, 0o700);
    } catch {
      // Not owned by us; validator will report if it still fails.
    }
  }
  if (!process.env.SWC_NATIVE_BINDING_CACHE) {
    const cache = path.join(process.cwd(), '.swc-cache');
    fs.mkdirSync(cache, { recursive: true });
    try {
      fs.chmodSync(cache, 0o700);
    } catch {}
    process.env.SWC_NATIVE_BINDING_CACHE = cache;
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
