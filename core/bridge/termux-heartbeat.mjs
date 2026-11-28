#!/usr/bin/env node
// [SS][TDOC-META-WRAPPER-V14-§-TERMUX-HEARTBEAT] Minimal liveness only.
import os from 'node:os';
const base=process.env.NEXUS_URL||'http://127.0.0.1:6080';
const ms=Math.max(5000,Number(process.env.NEXUS_HEARTBEAT_MS||30000));
const node=process.env.NEXUS_NODE_ID||os.hostname();
async function tick(){const payload={node,platform:process.platform,arch:process.arch,uptime:os.uptime(),at:new Date().toISOString()};try{const r=await fetch(base+'/api/events',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({type:'node.heartbeat',payload}),signal:AbortSignal.timeout(4000)});if(!r.ok)throw Error('HTTP '+r.status);console.log('[NEXUS-HB] acknowledged',payload.at);}catch(e){console.error('[NEXUS-HB] offline:',e.message);}}
await tick();setInterval(tick,ms);
