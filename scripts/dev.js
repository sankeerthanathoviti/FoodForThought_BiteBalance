import { spawn } from 'node:child_process';
import path from 'node:path';

const isWin = process.platform === 'win32';

const serverProc = spawn(process.execPath, [path.resolve('server/index.js')], {
  stdio: 'inherit',
  env: { ...process.env },
});

const viteBin = path.resolve('node_modules', '.bin', isWin ? 'vite.cmd' : 'vite');
const viteProc = spawn(viteBin, [], {
  stdio: 'inherit',
  shell: isWin,
  env: { ...process.env },
});

function shutdown(code = 0) {
  if (!serverProc.killed) serverProc.kill();
  if (!viteProc.killed) viteProc.kill();
  process.exit(code);
}

serverProc.on('exit', (code) => {
  if (code && code !== 0) shutdown(code);
});

viteProc.on('exit', (code) => {
  shutdown(code || 0);
});

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
