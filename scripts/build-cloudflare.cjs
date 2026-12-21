// Cloudflare Workers Builds: @swc/core's native-binding cache validation
// rejects every cache root under /opt/buildhome (ancestors writable by other
// users), so loading via @swc/core-linux-x64-gnu fails. Copy the .node file
// into @swc/core itself so binding.js's first require path
// (./swc.linux-x64-gnu.node) succeeds without cache materialisation.
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

if (process.platform === 'linux' && process.arch === 'x64') {
  const src = path.join(
    process.cwd(),
    'node_modules/@swc/core-linux-x64-gnu/swc.linux-x64-gnu.node',
  );
  const dest = path.join(
    process.cwd(),
    'node_modules/@swc/core/swc.linux-x64-gnu.node',
  );
  if (fs.existsSync(src) && !fs.existsSync(dest)) {
    fs.copyFileSync(src, dest);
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
