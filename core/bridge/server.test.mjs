import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import http from 'node:http';
import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

async function startBridge(t, overrides = {}) {
  const data = await mkdtemp(path.join(os.tmpdir(), 'nexus-bridge-'));
  const port = 18000 + Math.floor(Math.random() * 20000);
  const child = spawn(process.execPath, ['core/bridge/server.mjs'], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      NEXUS_HOST: '127.0.0.1',
      NEXUS_PORT: String(port),
      NEXUS_DATA_DIR: data,
      ...overrides
    },
    stdio: 'ignore'
  });
  t.after(async () => {
    if (child.exitCode === null) child.kill('SIGTERM');
    await rm(data, { recursive: true, force: true });
  });
  const base = 'http://127.0.0.1:' + port;
  let ready = false;
  for (let i = 0; i < 50; i++) {
    try {
      const response = await fetch(base + '/health');
      if (response.ok) { ready = true; break; }
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  assert.equal(ready, true, 'bridge should start and pass health check');
  return { base, child };
}
function requestWithHost(base, host) {
  const target = new URL(base);
  return new Promise((resolve, reject) => {
    const request = http.request({
      hostname: target.hostname,
      port: Number(target.port),
      path: '/health',
      headers: { host }
    }, response => {
      response.resume();
      response.on('end', () => resolve(response.statusCode));
    });
    request.on('error', reject);
    request.end();
  });
}

test('NEXUS bridge health, registries, and append-only event endpoint', async t => {
  const { base } = await startBridge(t);
  const health = await (await fetch(base + '/health')).json();
  assert.equal(health.service, 'azazeleous-nexus-bridge');
  assert.equal(health.version, '1.1.0');
  assert.equal(health.host, '127.0.0.1');

  const projects = await (await fetch(base + '/api/projects')).json();
  assert.ok(projects.projects.some(project => project.id === 'cryptic'));
  const workflows = await (await fetch(base + '/api/workflows')).json();
  assert.ok(workflows.workflows.some(workflow => workflow.id === 'cross-device-sync'));

  const created = await fetch(base + '/api/events', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ type: 'test.event', payload: { ok: true } })
  });
  assert.equal(created.status, 201);
  const event = await created.json();
  assert.equal(event.event.type, 'test.event');

  const listed = await (await fetch(base + '/api/events?limit=5')).json();
  assert.ok(listed.events.some(item => item.id === event.event.id));
});

test('NEXUS rejects cross-origin and DNS-rebinding-style requests', async t => {
  const { base } = await startBridge(t);
  const crossOrigin = await fetch(base + '/api/events', {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: 'https://attacker.example' },
    body: JSON.stringify({ type: 'blocked.event', payload: {} })
  });
  assert.equal(crossOrigin.status, 403);
  assert.equal(await requestWithHost(base, 'attacker.example'), 403);
});

test('NEXUS validates JSON content type and event shape', async t => {
  const { base } = await startBridge(t);
  const wrongType = await fetch(base + '/api/events', {
    method: 'POST',
    headers: { 'content-type': 'text/plain' },
    body: '{"type":"wrong.content.type"}'
  });
  assert.equal(wrongType.status, 415);

  const badType = await fetch(base + '/api/events', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ type: 'bad event' })
  });
  assert.equal(badType.status, 400);

  const badPayload = await fetch(base + '/api/events', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ type: 'bad.payload', payload: [] })
  });
  assert.equal(badPayload.status, 400);
});

test('NEXUS rejects oversized event requests', async t => {
  const { base } = await startBridge(t);
  const oversized = JSON.stringify({ type: 'oversized.event', payload: { data: 'x'.repeat(1024 * 1024) } });
  const response = await fetch(base + '/api/events', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: oversized
  });
  assert.equal(response.status, 413);
});

test('NEXUS refuses non-loopback bind addresses', async () => {
  const child = spawn(process.execPath, ['core/bridge/server.mjs'], {
    cwd: process.cwd(),
    env: { ...process.env, NEXUS_HOST: '0.0.0.0', NEXUS_PORT: '6080' },
    stdio: 'ignore'
  });
  const [code] = await once(child, 'exit');
  assert.equal(code, 1);
});

test('NEXUS rejects invalid ports before listening', async () => {
  const child = spawn(process.execPath, ['core/bridge/server.mjs'], {
    cwd: process.cwd(),
    env: { ...process.env, NEXUS_HOST: '127.0.0.1', NEXUS_PORT: '70000' },
    stdio: 'ignore'
  });
  const [code] = await once(child, 'exit');
  assert.equal(code, 1);
});
