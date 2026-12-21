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
  // OpenNext's server bundling phase spikes above 3 GiB private memory on this repo
  // (3,589 inputs, 372 client-reference manifests, ast-grep patching minified runtimes).
  // Allow Node to use up to 6 GiB of the 8 GiB Cloudflare Workers Builds container.
  const nodeOpts = process.env.NODE_OPTIONS || '';
  if (!nodeOpts.includes('--max-old-space-size')) {
    process.env.NODE_OPTIONS = `${nodeOpts} --max-old-space-size=6144`.trim();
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
if (result.error) {
  console.error('[build-cloudflare] Spawn error:', result.error);
}
if (result.signal) {
  console.error(`[build-cloudflare] OpenNext build killed by signal: ${result.signal}`);
} else if (result.status !== 0) {
  console.error(`[build-cloudflare] OpenNext build exited with status: ${result.status}`);
}
process.exit(result.status ?? 1);
