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
  // Leave headroom inside the 8 GiB Cloudflare Workers Builds container for
  // native allocations (@ast-grep/napi Rust ASTs + esbuild Go runtime).
  // Setting 6144 caused V8 to delay GC and hit SIGKILL sooner.
  const nodeOpts = process.env.NODE_OPTIONS || '';
  if (!nodeOpts.includes('--max-old-space-size')) {
    process.env.NODE_OPTIONS = `${nodeOpts} --max-old-space-size=4096`.trim();
  }
}

function run(label, cmd, args, extraEnv = {}) {
  const result = spawnSync(cmd, args, {
    stdio: 'inherit',
    env: { ...process.env, ...extraEnv },
  });
  if (result.error) {
    console.error(`[build-cloudflare] ${label} spawn error:`, result.error);
  }
  if (result.signal) {
    console.error(`[build-cloudflare] ${label} killed by signal: ${result.signal}`);
    process.exit(1);
  }
  if (result.status !== 0) {
    console.error(`[build-cloudflare] ${label} exited with status: ${result.status}`);
    process.exit(result.status ?? 1);
  }
}

// Run Next.js build in its own process first so its memory is fully released
// before OpenNext's server bundling phase starts. Mirror OpenNext's
// setStandaloneBuildMode() env vars so `.next/standalone` and `.nft.json` are emitted.
const nextBin = path.join(process.cwd(), 'node_modules/next/dist/bin/next');
run('next build', process.execPath, [nextBin, 'build'], {
  NEXT_PRIVATE_STANDALONE: 'true',
  NEXT_PRIVATE_OUTPUT_TRACE_ROOT: process.cwd(),
});

const openNextBin = path.join(
  process.cwd(),
  'node_modules/@opennextjs/cloudflare/dist/cli/index.js',
);
run('opennextjs-cloudflare build', process.execPath, [openNextBin, 'build', '--skipNextBuild']);
