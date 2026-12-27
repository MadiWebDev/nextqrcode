const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

if (process.platform === 'linux') {
  for (const dir of [os.homedir(), process.cwd()]) {
    try {
      fs.chmodSync(dir, 0o700);
    } catch {}
  }
  if (!process.env.SWC_NATIVE_BINDING_CACHE) {
    const cache = path.join(process.cwd(), '.swc-cache');
    fs.mkdirSync(cache, { recursive: true });
    try {
      fs.chmodSync(cache, 0o700);
    } catch {}
    process.env.SWC_NATIVE_BINDING_CACHE = cache;
  }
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

const nextBin = path.join(process.cwd(), 'node_modules/next/dist/bin/next');
run('next build', process.execPath, [nextBin, 'build'], {
  NEXT_PRIVATE_STANDALONE: 'true',
  NEXT_PRIVATE_OUTPUT_TRACE_ROOT: process.cwd(),
});

const openNextBin = path.join(
  process.cwd(),
  'node_modules/@opennextjs/cloudflare/dist/cli/index.js'
);
run('opennextjs-cloudflare build', process.execPath, [openNextBin, 'build', '--skipNextBuild']);
