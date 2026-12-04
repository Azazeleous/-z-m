import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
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

test('post-pull reconciler configures a disposable home idempotently', () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(),'azazel-post-pull-'));
  const home = path.join(temp,'home');
  const ae = path.join(home,'Æ');
  fs.mkdirSync(home,{recursive:true});
  const oldHooks = spawnSync('git',['-C',root,'config','--local','--get','core.hooksPath'],{encoding:'utf8'});
  spawnSync('git',['-C',root,'config','--local','--unset','core.hooksPath'],{encoding:'utf8'});
  try {
    const env = {...process.env,HOME:home,AE:ae,NEXUS_REPO:root};
    for (let run=0; run<2; run++) {
      const result = spawnSync('bash',[path.join(root,'bootstrap/penguin/post-pull.sh')],{
        cwd:root,env,encoding:'utf8'
      });
      assert.equal(result.status,0,(result.stdout || '') + (result.stderr || ''));
    }
    const bashrc = fs.readFileSync(path.join(home,'.bashrc'),'utf8');
    assert.equal((bashrc.match(/# >>> AZAZEL NEXUS PROFILE >>>/g) || []).length,1);
    const profileLink = path.join(home,'.config','azazel','profile.bash');
    const legacyProfile = path.join(ae,'profiles','azazel','bash.rc');
    assert.equal(fs.realpathSync(profileLink),path.join(root,'profiles','azazel','azazel.bash'));
    assert.equal(fs.realpathSync(legacyProfile),path.join(root,'profiles','azazel','azazel.bash'));
    assert.ok(fs.existsSync(path.join(ae,'config','env.sh')));
    assert.ok(fs.existsSync(path.join(ae,'bin','nx')));
    assert.ok(fs.existsSync(path.join(ae,'bin','gemini')));
    const hooks = spawnSync('git',['-C',root,'config','--local','--get','core.hooksPath'],{encoding:'utf8'});
    assert.equal(hooks.stdout.trim(),path.join(ae,'system','git-hooks'));
    assert.match(fs.readFileSync(path.join(ae,'ledger.appendonly'),'utf8'),/penguin\.profile\.reconciled/);
  } finally {
    if (oldHooks.status === 0) {
      spawnSync('git',['-C',root,'config','--local','core.hooksPath',oldHooks.stdout.trim()]);
    } else {
      spawnSync('git',['-C',root,'config','--local','--unset','core.hooksPath']);
    }
    fs.rmSync(temp,{recursive:true,force:true});
  }
});

test('Azazel backup defaults to redacted profile capture and keeps history opt-in', () => {
  const script = fs.readFileSync(path.join(root,'bootstrap/penguin/azazel-backup.sh'),'utf8');
  assert.match(script,/INCLUDE_HISTORY=0/);
  assert.match(script,/--include-history/);
  assert.match(script,/MANIFEST\.sha256/);
  assert.match(script,/<REDACTED>/);
  assert.match(script,/EXCLUDED_BY_DEFAULT/);
});

test('Azazel backup creates a redacted persistent snapshot and verified archive', () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(),'azazel-backup-test-'));
  const home = path.join(temp,'home');
  const ae = path.join(home,'Æ');
  const repo = path.join(temp,'repo');
  fs.mkdirSync(home,{recursive:true});
  fs.mkdirSync(repo,{recursive:true});
  fs.writeFileSync(path.join(home,'.bashrc'),'export GEMINI_API_KEY="SECRET_VALUE_123"\n');
  fs.writeFileSync(path.join(home,'.eternal_history'),'echo token=HISTORY_SECRET\n');
  try {
    const result = spawnSync('bash',[path.join(root,'bootstrap/penguin/azazel-backup.sh')],{
      cwd:repo,encoding:'utf8',env:{...process.env,HOME:home,AE:ae,NEXUS_REPO:repo}
    });
    assert.equal(result.status,0,(result.stdout || '') + (result.stderr || ''));
    const artifacts = path.join(ae,'artifacts');
    const snapshotName = fs.readdirSync(artifacts).find(name=>name.startsWith('dotfiles_'));
    assert.ok(snapshotName,'persistent dotfiles snapshot directory should exist');
    const snapshot = path.join(artifacts,snapshotName);
    const safeBashrc = fs.readFileSync(path.join(snapshot,'home','.bashrc'),'utf8');
    assert.match(safeBashrc,/<REDACTED>/);
    assert.doesNotMatch(safeBashrc,/SECRET_VALUE_123/);
    const manifest = fs.readFileSync(path.join(snapshot,'MANIFEST.txt'),'utf8');
    assert.match(manifest,/EXCLUDED_BY_DEFAULT/);
    assert.ok(fs.existsSync(path.join(snapshot,'AE_FILE_INVENTORY.sha256')));
    assert.ok(fs.existsSync(path.join(snapshot,'MANIFEST.sha256')));
    const backupDir = path.join(artifacts,'azazel-backups');
    const archiveName = fs.readdirSync(backupDir).find(name=>name.endsWith('.tar.gz'));
    assert.ok(archiveName,'compressed backup archive should exist');
    const archive = path.join(backupDir,archiveName);
    const expectedHash = fs.readFileSync(archive+'.sha256','utf8').trim().split(/\s+/)[0];
    const actualHash = spawnSync('sha256sum',[archive],{encoding:'utf8'}).stdout.trim().split(/\s+/)[0];
    assert.equal(actualHash,expectedHash);
    const ledger = fs.readFileSync(path.join(ae,'ledger.appendonly'),'utf8').trim().split('\n').map(line=>JSON.parse(line));
    assert.equal(ledger.at(-1).event,'azazel.profile.backup');
    assert.equal(ledger.at(-1).history_included,false);
  } finally {
    fs.rmSync(temp,{recursive:true,force:true});
  }
});

test('nx help is deterministic and does not require a running bridge', () => {
  const result = spawnSync(process.execPath,[path.join(root,'tools/nx.mjs'),'help'],{encoding:'utf8'});
  assert.equal(result.status,0,result.stderr);
  assert.match(result.stdout,/nx sync/);
  assert.match(result.stdout,/nx start/);
  assert.match(result.stdout,/fast-forward-only pull/);
});
