#!/usr/bin/env node
// Fails if any package-lock.json packages entry (except the root "") lacks
// both "resolved" and "integrity". Keeps npm ci installs reproducible.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const lockPath = path.join(APP, 'package-lock.json');
const lock = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
const pkgs = lock.packages || {};
const missing = [];
let total = 0;
for (const [key, entry] of Object.entries(pkgs)) {
  if (key === '') continue;
  total += 1;
  if (!entry || typeof entry !== 'object') {
    missing.push(`${key}: not an object`);
    continue;
  }
  if (!entry.resolved || !entry.integrity) {
    const parts = [];
    if (!entry.resolved) parts.push('resolved');
    if (!entry.integrity) parts.push('integrity');
    missing.push(`${key}: missing ${parts.join(' and ')}`);
  }
}
if (missing.length) {
  console.error(`FAIL: ${missing.length}/${total} package-lock entries lack resolved/integrity:`);
  for (const line of missing) console.error('  ' + line);
  process.exit(1);
}
console.log(`PASS: all ${total} package-lock entries have resolved and integrity`);
