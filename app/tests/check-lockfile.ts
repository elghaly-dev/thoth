/**
 * Lockfile guard: inBundle / root entries may omit resolved+integrity;
 * every other packages entry must have both. Fixtures under scripts/fixtures/.
 * Run: npm run test:lockfile
 */
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const checker = path.join(APP, 'scripts', 'check-lockfile.mjs');
const fixtures = path.join(APP, 'scripts', 'fixtures');
let checks = 0;
const fails: string[] = [];
const check = (ok: boolean, msg: string) => {
  checks += 1;
  if (!ok) fails.push(msg);
};

function run(fixture: string) {
  return spawnSync(process.execPath, [checker, path.join(fixtures, fixture)], {
    encoding: 'utf8',
  });
}

const ok = run('lockfile-ok-inbundle.json');
check(ok.status === 0, 'inBundle-only missing fields: exit 0');
check(/PASS:/.test(ok.stdout), 'inBundle-only missing fields: prints PASS');

const bad = run('lockfile-bad-missing.json');
check(bad.status === 1, 'non-bundled missing fields: exit 1');
check(/FAIL:/.test(bad.stderr), 'non-bundled missing fields: prints FAIL');
check(/node_modules\/broken/.test(bad.stderr), 'non-bundled missing fields: names the broken entry');

if (fails.length) {
  console.error(`check-lockfile: FAIL ${fails.length}/${checks}`);
  for (const f of fails) console.error('  ' + f);
  process.exit(1);
}
console.log(`check-lockfile: PASS ${checks}/${checks}`);
