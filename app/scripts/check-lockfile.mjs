#!/usr/bin/env node
// Fails if any non-bundled package-lock.json packages entry lacks both
// "resolved" and "integrity". Skips the root "" entry and entries with
// "inBundle": true (npm omits registry fields for those by design).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export function checkLockfile(lock) {
  const pkgs = lock?.packages || {};
  const missing = [];
  let checked = 0;
  let skipped = 0;
  for (const [key, entry] of Object.entries(pkgs)) {
    if (key === '') {
      skipped += 1;
      continue;
    }
    if (entry && typeof entry === 'object' && entry.inBundle === true) {
      skipped += 1;
      continue;
    }
    checked += 1;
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
  return { checked, skipped, missing };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const APP = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
  const lockPath = process.argv[2]
    ? path.resolve(process.argv[2])
    : path.join(APP, 'package-lock.json');
  const lock = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
  const { checked, skipped, missing } = checkLockfile(lock);
  if (missing.length) {
    console.error(`FAIL: ${missing.length}/${checked} package-lock entries lack resolved/integrity:`);
    for (const line of missing) console.error('  ' + line);
    process.exit(1);
  }
  console.log(`PASS: all ${checked} checked package-lock entries have resolved and integrity (${skipped} skipped: root/inBundle)`);
}
