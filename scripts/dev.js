import { spawn } from 'node:child_process';

const server = spawn(process.execPath, ['server/index.js'], {
  stdio: 'inherit',
});

const client = spawn(process.execPath, ['node_modules/vite/bin/vite.js'], {
  stdio: 'inherit',
});

function shutdown() {
  server.kill();
  client.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
