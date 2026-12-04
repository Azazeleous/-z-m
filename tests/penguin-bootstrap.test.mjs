import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bashFiles = [
  'profiles/azazel/azazel.bash',
  'bootstrap/penguin/GAIA-PENGUIN.sh',
  'bootstrap/penguin/post-pull.sh',
  'bootstrap/penguin/azazel-backup.sh'
];

test('Penguin and Azazel shell files pass bash -n', () => {
  for (const rel of bashFiles) {
    const result = spawnSync('bash', ['-n', path.join(root, rel)], {encoding:'utf8'});
    assert.equal(result.status, 0, rel + ': ' + (result.stderr || 'syntax check failed'));
  }
});

test('recovered profile preserves prompt and command vocabulary without auto-running enforcers', () => {
  const profile = fs.readFileSync(path.join(root,'profiles/azazel/azazel.bash'),'utf8');
  assert.match(profile,/ACTIVE_PROFILE=AZAZEL/);
  assert.match(profile,/^AZAZEL_PROFILE_LOADED=1$/m);
  assert.doesNotMatch(profile,/^export AZAZEL_PROFILE_LOADED/m);
  assert.match(profile,/⚛/);
  assert.match(profile,/alias ask=/);
  assert.match(profile,/alias gemini-local=/);
  assert.doesNotMatch(profile,/^\s*(?:node\s+.*enforce_nexus|termux-wake-lock|adb connect)/m);
});

test('post-pull reconciler is local-only and does not install or pull', () => {
  const script = fs.readFileSync(path.join(root,'bootstrap/penguin/post-pull.sh'),'utf8');
  assert.match(script,/core\.hooksPath/);
  assert.match(script,/LEGACY_PROFILE/);
  assert.match(script,/AE\/config\/env\.sh/);
  assert.match(script,/AE\/bin\/gemini/);
  assert.match(script,/ledger\.appendonly/);
  assert.doesNotMatch(script,/apt-get|npm install|git pull|nohup/);
});

test('Azazel backup defaults to redacted profile capture and keeps history opt-in', () => {
  const script = fs.readFileSync(path.join(root,'bootstrap/penguin/azazel-backup.sh'),'utf8');
  assert.match(script,/INCLUDE_HISTORY=0/);
  assert.match(script,/--include-history/);
  assert.match(script,/MANIFEST\.sha256/);
  assert.match(script,/<REDACTED>/);
  assert.match(script,/EXCLUDED_BY_DEFAULT/);
});

test('nx help is deterministic and does not require a running bridge', () => {
  const result = spawnSync(process.execPath,[path.join(root,'tools/nx.mjs'),'help'],{encoding:'utf8'});
  assert.equal(result.status,0,result.stderr);
  assert.match(result.stdout,/nx sync/);
  assert.match(result.stdout,/nx start/);
  assert.match(result.stdout,/fast-forward-only pull/);
});
