#!/usr/bin/env node
// [SS][NEXUS-CLI-PENGUIN-V1] Node built-ins only; no arbitrary shell endpoint.
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {spawn,spawnSync} from 'node:child_process';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(process.env.NEXUS_REPO || path.join(HERE, '..'));
const AE = process.env.AE || path.join(os.homedir(), 'Æ');
const BASE = process.env.NEXUS_URL || 'http://127.0.0.1:6080';
const argv = process.argv.slice(2);
const command = argv[0] || 'help';

function git(...args) {
  return spawnSync('git', ['-C', ROOT, ...args], {encoding:'utf8', timeout:30000});
}
function output(value) {
  console.log(typeof value === 'string' ? value : JSON.stringify(value, null, 2));
}
function normalizedOrigin(value) {
  return String(value || '').trim()
    .replace(/\.git$/i, '')
    .replace(/^git@github\.com:/i, 'https://github.com/')
    .replace(/^ssh:\/\/git@github\.com\//i, 'https://github.com/')
    .replace(/\/$/, '')
    .toLowerCase();
}
function isExecutable(file) {
  try { fs.accessSync(file, fs.constants.X_OK); return true; }
  catch { return false; }
}
async function getJson(route) {
  const response = await fetch(BASE + route, {signal:AbortSignal.timeout(2500)});
  if (!response.ok) throw new Error('HTTP ' + response.status);
  return response.json();
}
async function postJson(route, body) {
  const response = await fetch(BASE + route, {
    method:'POST',
    headers:{'content-type':'application/json'},
    body:JSON.stringify(body),
    signal:AbortSignal.timeout(4000)
  });
  if (!response.ok) throw new Error('HTTP ' + response.status);
  return response.json();
}
function help() {
  output('NEXUS CLI\n' +
    '  nx doctor|status\n' +
    '  nx configure\n' +
    '  nx backup [--include-history]\n' +
    '  nx start             # explicitly start the loopback bridge\n' +
    '  nx sync              # clean-tree, fast-forward-only pull + local profile reconciliation\n' +
    '  nx health|projects|workflows|events [limit]|heartbeat\n' +
    '  nx help\n\n' +
    'A plain git pull also invokes the installed local post-merge hook.');
}

async function doctor() {
  const checks = [];
  const nodeMajor = Number(process.versions.node.split('.')[0]);
  checks.push({name:'node20',ok:nodeMajor >= 20,version:process.version});
  const gitVersion = spawnSync('git',['--version'],{encoding:'utf8'});
  checks.push({name:'git',ok:gitVersion.status === 0,version:(gitVersion.stdout || '').trim()});
  checks.push({
    name:'repository',
    ok:fs.existsSync(path.join(ROOT,'.git')) && fs.existsSync(path.join(ROOT,'core/bridge/server.mjs')),
    root:ROOT
  });
  const remote = git('remote','get-url','origin');
  const remoteUrl = remote.status === 0 ? remote.stdout.trim() : '';
  checks.push({
    name:'canonical_origin',
    ok:normalizedOrigin(remoteUrl) === 'https://github.com/azazeleous/-z-m',
    remote:remoteUrl || 'missing'
  });
  const profile = path.join(os.homedir(),'.config','azazel','profile.bash');
  checks.push({name:'azazel_profile',ok:fs.existsSync(profile),path:profile});
  const hooks = git('config','--local','--get','core.hooksPath');
  const hookPath = hooks.status === 0 ? hooks.stdout.trim() : '';
  const mergeHook = hookPath ? path.join(hookPath,'post-merge') : '';
  checks.push({
    name:'post_merge_hook',
    ok:!!mergeHook && fs.existsSync(mergeHook) && isExecutable(mergeHook),
    hook_path:hookPath || 'not configured'
  });
  try {
    const health = await getJson('/health');
    checks.push({name:'bridge',ok:health.ok === true && health.service === 'azazeleous-nexus-bridge',details:health});
  } catch (error) {
    checks.push({name:'bridge',ok:false,details:error.message});
  }
  const result = {
    ok:checks.every(item=>item.ok),
    root:ROOT,
    ae:AE,
    branch:(git('branch','--show-current').stdout || '').trim(),
    checks
  };
  output(result);
  if (!result.ok) process.exitCode = 1;
}

async function configure() {
  const script = path.join(ROOT,'bootstrap','penguin','post-pull.sh');
  const result = spawnSync('bash',[script,'--manual'],{
    cwd:ROOT,
    stdio:'inherit',
    env:{...process.env,AE,NEXUS_REPO:ROOT}
  });
  if (result.status !== 0) process.exitCode = result.status || 1;
}

async function backup() {
  const script = path.join(ROOT,'bootstrap','penguin','azazel-backup.sh');
  const result = spawnSync('bash',[script,...argv.slice(1)],{
    cwd:ROOT,
    stdio:'inherit',
    env:{...process.env,AE,NEXUS_REPO:ROOT}
  });
  if (result.status !== 0) process.exitCode = result.status || 1;
}

async function sync() {
  const status = git('status','--porcelain');
  if (status.status !== 0) throw new Error('Unable to inspect Git worktree.');
  if (status.stdout.trim()) {
    throw new Error('Worktree is not clean. Commit or move local changes before syncing; nothing was changed.');
  }
  const remote = git('remote','get-url','origin');
  if (remote.status !== 0 || normalizedOrigin(remote.stdout) !== 'https://github.com/azazeleous/-z-m') {
    throw new Error('Origin is not the canonical Azazeleous/-z-m repository; pull refused.');
  }
  const pull = spawnSync('git',['-C',ROOT,'pull','--ff-only'],{
    stdio:'inherit',
    env:{...process.env,NEXUS_SKIP_POST_MERGE:'1'}
  });
  if (pull.status !== 0) {
    throw new Error('Fast-forward-only pull failed. No reset, stash, merge, or force operation was attempted.');
  }
  await configure();
}

async function startBridge() {
  const nodeMajor = Number(process.versions.node.split('.')[0]);
  if (nodeMajor < 20) throw new Error('Node.js 20+ is required to start the NEXUS bridge.');
  try {
    const current = await getJson('/health');
    if (current.ok === true && current.service === 'azazeleous-nexus-bridge') {
      output({ok:true,started:false,already_running:true,health:current});
      return;
    }
  } catch {}
  const server = path.join(ROOT,'core','bridge','server.mjs');
  if (!fs.existsSync(server)) throw new Error('NEXUS bridge server file is missing: ' + server);
  const logDir = path.join(AE,'logs');
  fs.mkdirSync(logDir,{recursive:true});
  const logFd = fs.openSync(path.join(logDir,'nexus-bridge.log'),'a',0o600);
  const child = spawn(process.execPath,[server],{
    cwd:ROOT,
    detached:true,
    stdio:['ignore',logFd,logFd],
    env:{...process.env,NEXUS_HOST:'127.0.0.1',NEXUS_PORT:process.env.NEXUS_PORT || '6080',
      NEXUS_DATA_DIR:process.env.NEXUS_DATA_DIR || path.join(AE,'data','nexus')}
  });
  fs.closeSync(logFd);
  child.on('error',()=>{});
  child.unref();
  for (let attempt=0; attempt<15; attempt++) {
    await new Promise(resolve=>setTimeout(resolve,1000));
    try {
      const health = await getJson('/health');
      if (health.ok === true && health.service === 'azazeleous-nexus-bridge') {
        output({ok:true,started:true,pid:child.pid,bind:'127.0.0.1:6080',health});
        return;
      }
    } catch {}
  }
  throw new Error('NEXUS bridge did not pass its loopback health check. Inspect ' + path.join(logDir,'nexus-bridge.log'));
}

try {
  if (command === 'help' || command === '--help' || command === '-h') help();
  else if (command === 'doctor' || command === 'status') await doctor();
  else if (command === 'configure') await configure();
  else if (command === 'backup') await backup();
  else if (command === 'start') await startBridge();
  else if (command === 'sync') await sync();
  else if (command === 'health') output(await getJson('/health'));
  else if (command === 'projects') output(await getJson('/api/projects'));
  else if (command === 'workflows') output(await getJson('/api/workflows'));
  else if (command === 'events') {
    const limit = Math.max(1,Math.min(100,Number(argv[1] || 25)));
    output(await getJson('/api/events?limit=' + limit));
  }
  else if (command === 'heartbeat') {
    output(await postJson('/api/events',{
      type:'node.heartbeat',
      payload:{node:os.hostname(),platform:process.platform,arch:process.arch,at:new Date().toISOString()}
    }));
  }
  else {
    output({ok:false,error:'unknown_command',command});
    process.exitCode = 2;
  }
} catch (error) {
  output({ok:false,error:error.message});
  process.exitCode = 1;
}
