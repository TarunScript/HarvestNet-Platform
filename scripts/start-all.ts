#!/usr/bin/env node

/**
 * HarvestNet Process Orchestrator
 * Starts all 9 microservices and the Next.js Web UI concurrently.
 */

import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const services = [
  { name: 'data-aggregator', port: 3001, cmd: 'npx', args: ['tsx', 'services/data-aggregator/src/index.ts'] },
  { name: 'rules-engine', port: 3006, cmd: 'npx', args: ['tsx', 'services/rules-engine/src/index.ts'] },
  { name: 'advisory-api', port: 3002, cmd: 'npx', args: ['tsx', 'services/advisory-api/src/index.ts'] },
  { name: 'vision-api', port: 3003, cmd: 'npx', args: ['tsx', 'services/vision-api/src/index.ts'] },
  { name: 'identity-api', port: 3004, cmd: 'npx', args: ['tsx', 'services/identity-api/src/index.ts'] },
  { name: 'land-plot-api', port: 3005, cmd: 'npx', args: ['tsx', 'services/land-plot-api/src/index.ts'] },
  { name: 'outbreak-aggregator', port: 3007, cmd: 'npx', args: ['tsx', 'services/outbreak-aggregator/src/index.ts'] },
  { name: 'soil-test-api', port: 3008, cmd: 'npx', args: ['tsx', 'services/soil-test-api/src/index.ts'] },
  { name: 'dpi-gateway', port: 3000, cmd: 'npx', args: ['tsx', 'services/dpi-gateway/src/index.ts'] },
  { name: 'web-frontend', port: 3010, cmd: 'npm', args: ['run', 'dev', '--workspace=apps/web'] },
];

console.log('🌱 Starting HarvestNet Platform (All 10 Services)...');

const processes = [];

for (const s of services) {
  console.log(`  ▶ Launching [${s.name}] on port ${s.port}...`);
  const proc = spawn(s.cmd, s.args, {
    cwd: rootDir,
    stdio: 'inherit',
    shell: true,
  });
  processes.push(proc);
}

process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down HarvestNet services...');
  for (const proc of processes) {
    proc.kill('SIGINT');
  }
  process.exit(0);
});
