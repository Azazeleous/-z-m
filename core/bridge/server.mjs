#!/usr/bin/env node
/**
 * AZAZELEOUS / NEXUS local bridge
 * Windows + Termux shared local integration spine.
 * Loopback-only; no external packages, telemetry uploads, or shell execution.
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const DATA = process.env.NEXUS_DATA_DIR || path.join(os.homedir(), '.azazeleous', 'nexus');
const HOST = process.env.NEXUS_HOST || '127.0.0.1';
const PORT = Number(process.env.NEXUS_PORT || 6080);
const MAX_BODY = 1024 * 1024;
const MAX_EVENT_READ = 4 * 1024 * 1024;
const EVENTS = path.join(DATA, 'events.jsonl');
const REGISTRY = path.join(ROOT, 'ecosystem', 'PROJECT_REGISTRY.json');
const WORKFLOWS = path.join(ROOT, 'ecosystem', 'WORKFLOW_REGISTRY.json');
const LOOPBACK_NAMES = new Set(['127.0.0.1', 'localhost', '::1']);

if (!LOOPBACK_NAMES.has(HOST)) {
  console.error('[NEXUS] Refusing non-loopback bind host: ' + HOST);
  process.exit(1);
}
if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
  console.error('[NEXUS] NEXUS_PORT must be an integer from 1 through 65535.');
  process.exit(1);
}

fs.mkdirSync(DATA, { recursive: true, mode: 0o700 });
const readJson = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const now = () => new Date().toISOString();
class HttpError extends Error {
  constructor(status, code) { super(code); this.status = status; this.code = code; }
}
const send = (res, status, body) => {
  const raw = JSON.stringify(body);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(raw),
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'no-referrer'
  });
  res.end(raw);
};
const appendEvent = event => fs.appendFileSync(EVENTS, JSON.stringify(event) + '\n', { mode: 0o600 });

function validLocalAuthority(authority) {
  if (typeof authority !== 'string' || authority.length > 255) return false;
  try {
    const parsed = new URL('http://' + authority);
    const hostname = parsed.hostname.replace(/^\[|\]$/g, '').toLowerCase();
    return LOOPBACK_NAMES.has(hostname) && parsed.port === String(PORT) &&
      parsed.username === '' && parsed.password === '';
  } catch { return false; }
}
function validOrigin(origin) {
  if (origin === undefined) return true;
  if (typeof origin !== 'string' || origin === 'null') return false;
  try {
    const parsed = new URL(origin);
    const hostname = parsed.hostname.replace(/^\[|\]$/g, '').toLowerCase();
    return parsed.protocol === 'http:' && LOOPBACK_NAMES.has(hostname) &&
      parsed.port === String(PORT) && parsed.username === '' && parsed.password === '';
  } catch { return false; }
}
async function readBody(req) {
  const contentType = String(req.headers['content-type'] || '').toLowerCase();
  if (!/^application\/json(?:\s*;|$)/.test(contentType)) {
    throw new HttpError(415, 'content_type_must_be_application_json');
  }
  const declaredLength = Number(req.headers['content-length']);
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY) {
    throw new HttpError(413, 'body_too_large');
  }
  const chunks = [];
  let bytes = 0;
  for await (const chunk of req) {
    bytes += chunk.length;
    if (bytes > MAX_BODY) throw new HttpError(413, 'body_too_large');
    chunks.push(chunk);
  }
  if (bytes === 0) return {};
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { throw new HttpError(400, 'invalid_json'); }
}
function readRecentEvents(limit) {
  if (!fs.existsSync(EVENTS)) return [];
  const fd = fs.openSync(EVENTS, 'r');
  try {
    const size = fs.fstatSync(fd).size;
    const length = Math.min(size, MAX_EVENT_READ);
    if (length === 0) return [];
    const buffer = Buffer.alloc(length);
    fs.readSync(fd, buffer, 0, length, size - length);
    let text = buffer.toString('utf8');
    if (size > length) {
      const firstNewline = text.indexOf('\n');
      text = firstNewline < 0 ? '' : text.slice(firstNewline + 1);
    }
    const lines = text.split(/\r?\n/).filter(Boolean).slice(-limit);
    try { return lines.map(line => JSON.parse(line)); }
    catch { throw new HttpError(503, 'event_ledger_contains_invalid_json'); }
  } finally { fs.closeSync(fd); }
}
function event(type, payload = {}) {
  const serialized = JSON.stringify(payload);
  const item = {
    id: crypto.randomUUID(), at: now(), device: os.hostname(),
    platform: process.platform, type, payload,
    sha256: crypto.createHash('sha256').update(serialized).digest('hex')
  };
  appendEvent(item);
  return item;
}
const server = http.createServer(async (req, res) => {
  try {
    if (!validLocalAuthority(req.headers.host)) throw new HttpError(403, 'invalid_host_authority');
    if (!validOrigin(req.headers.origin)) throw new HttpError(403, 'cross_origin_request_rejected');
    const url = new URL(req.url, 'http://localhost');
    if (req.method === 'GET' && url.pathname === '/health') {
      return send(res, 200, {
        ok: true, service: 'azazeleous-nexus-bridge', version: '1.1.0',
        host: HOST, port: PORT, platform: process.platform,
        hostname: os.hostname(), time: now()
      });
    }
    if (req.method === 'GET' && url.pathname === '/api/projects') return send(res, 200, readJson(REGISTRY));
    if (req.method === 'GET' && url.pathname === '/api/workflows') return send(res, 200, readJson(WORKFLOWS));
    if (req.method === 'GET' && url.pathname === '/api/events') {
      const requested = Number(url.searchParams.get('limit') || 100);
      const limit = Number.isFinite(requested) ? Math.min(500, Math.max(1, Math.floor(requested))) : 100;
      return send(res, 200, { events: readRecentEvents(limit) });
    }
    if (req.method === 'POST' && url.pathname === '/api/events') {
      const input = await readBody(req);
      if (!input || typeof input !== 'object' || Array.isArray(input)) throw new HttpError(400, 'event_body_must_be_object');
      if (typeof input.type !== 'string' || !/^[a-z0-9._-]{1,64}$/i.test(input.type)) throw new HttpError(400, 'invalid_event_type');
      const payload = input.payload === undefined ? {} : input.payload;
      if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw new HttpError(400, 'event_payload_must_be_object');
      if (Buffer.byteLength(JSON.stringify(payload)) > MAX_BODY / 2) throw new HttpError(413, 'event_payload_too_large');
      const saved = event(input.type, payload);
      return send(res, 201, { accepted: true, event: saved });
    }
    if (req.method === 'GET' && url.pathname === '/') {
      return send(res, 200, { service: 'AZAZELEOUS NEXUS', links: ['/health', '/api/projects', '/api/workflows', '/api/events'] });
    }
    return send(res, 404, { error: 'not_found' });
  } catch (err) {
    const status = err instanceof HttpError ? err.status : 500;
    if (status >= 500 && !(err instanceof HttpError)) console.error('[NEXUS] request failure:', err?.stack || err);
    return send(res, status, { error: err instanceof HttpError ? err.code : 'internal_error' });
  }
});
server.listen(PORT, HOST, () => console.log('[NEXUS] listening at http://' + HOST + ':' + PORT));
server.on('error', err => {
  console.error('[NEXUS] startup error:', err.message);
  process.exitCode = 1;
});
