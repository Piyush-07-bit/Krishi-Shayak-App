import { spawn } from 'node:child_process';

const isWindows = process.platform === 'win32';
const npxCmd = isWindows ? 'npx.cmd' : 'npx';

const server = spawn('node', ['server/index.js'], {
  stdio: 'inherit',
  shell: isWindows,
});

const client = spawn(npxCmd, ['vite'], {
  stdio: 'inherit',
  shell: isWindows,
});

function shutdown() {
  server.kill();
  client.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
