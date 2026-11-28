#!/usr/bin/env node
/**
 * AZAZELEOUS / NEXUS local bridge
 * Shared by GAIA's Window (Windows Node.js) and Samsung Termux (Node.js).
 * Loopback-only by default. No external packages, telemetry uploads, or shell execution.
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
const EVENTS = path.join(DATA, 'events.jsonl');
const REGISTRY = path.join(ROOT, 'ecosystem', 'PROJECT_REGISTRY.json');
const WORKFLOWS = path.join(ROOT, 'ecosystem', 'WORKFLOW_REGISTRY.json');

fs.mkdirSync(DATA, { recursive: true, mode: 0o700 });
const readJson = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const now = () => new Date().toISOString();
const send = (res, status, body) => {
  const raw = JSON.stringify(body);
  res.writeHead(status, {'content-type':'application/json; charset=utf-8','content-length':Buffer.byteLength(raw),'cache-control':'no-store','x-content-type-options':'nosniff'});
  res.end(raw);
};
const appendEvent = event => fs.appendFileSync(EVENTS, JSON.stringify(event)+'\n', {mode:0o600});
async function body(req) {
  let data=''; for await (const chunk of req) { data += chunk; if (Buffer.byteLength(data)>MAX_BODY) throw new Error('body_too_large'); }
  return data ? JSON.parse(data) : {};
}
function event(type, payload={}) {
  const serialized=JSON.stringify(payload);
  const item={id:crypto.randomUUID(),at:now(),device:os.hostname(),platform:process.platform,type,payload,sha256:crypto.createHash('sha256').update(serialized).digest('hex')};
  appendEvent(item); return item;
}
const server=http.createServer(async (req,res)=>{
  try {
    const url=new URL(req.url,'http://localhost');
    if(req.method==='GET' && url.pathname==='/health') return send(res,200,{ok:true,service:'azazeleous-nexus-bridge',version:'1.0.0',host:HOST,port:PORT,platform:process.platform,hostname:os.hostname(),time:now(),data_dir:DATA});
    if(req.method==='GET' && url.pathname==='/api/projects') return send(res,200,readJson(REGISTRY));
    if(req.method==='GET' && url.pathname==='/api/workflows') return send(res,200,readJson(WORKFLOWS));
    if(req.method==='GET' && url.pathname==='/api/events') {
      const limit=Math.min(500,Math.max(1,Number(url.searchParams.get('limit')||100)));
      const lines=fs.existsSync(EVENTS)?fs.readFileSync(EVENTS,'utf8').trim().split('\n').filter(Boolean):[];
      return send(res,200,{events:lines.slice(-limit).map(x=>JSON.parse(x))});
    }
    if(req.method==='POST' && url.pathname==='/api/events') {
      const input=await body(req);
      if(typeof input.type!=='string' || !/^[a-z0-9._-]{1,64}$/i.test(input.type)) return send(res,400,{error:'invalid_event_type'});
      const saved=event(input.type,input.payload && typeof input.payload==='object'?input.payload:{});
      return send(res,201,{accepted:true,event:saved});
    }
    if(req.method==='GET' && url.pathname==='/') return send(res,200,{service:'AZAZELEOUS NEXUS',links:['/health','/api/projects','/api/workflows','/api/events']});
    return send(res,404,{error:'not_found'});
  } catch(err) { return send(res,400,{error:err.message==='body_too_large'?'body_too_large':'invalid_request',detail:err.message}); }
});
server.listen(PORT,HOST,()=>console.log('[NEXUS] listening at http://'+HOST+':'+PORT+' | data='+DATA));
server.on('error',err=>{console.error('[NEXUS] startup error:',err.message); process.exitCode=1;});
