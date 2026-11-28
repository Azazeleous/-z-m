import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

test('NEXUS bridge health, registries, and append-only event endpoint', async t => {
  const data=await mkdtemp(path.join(os.tmpdir(),'nexus-bridge-'));
  const port=18000+Math.floor(Math.random()*20000);
  const child=spawn(process.execPath,['core/bridge/server.mjs'],{
    cwd:process.cwd(),
    env:{...process.env,NEXUS_HOST:'127.0.0.1',NEXUS_PORT:String(port),NEXUS_DATA_DIR:data},
    stdio:'ignore'
  });
  t.after(async()=>{child.kill('SIGTERM');await rm(data,{recursive:true,force:true});});
  const base='http://127.0.0.1:'+port;
  let ready=false;
  for(let i=0;i<40;i++){
    try{const r=await fetch(base+'/health');if(r.ok){ready=true;break;}}catch{}
    await new Promise(resolve=>setTimeout(resolve,100));
  }
  assert.equal(ready,true,'bridge should start and pass health check');
  const health=await (await fetch(base+'/health')).json();
  assert.equal(health.service,'azazeleous-nexus-bridge');
  assert.equal(health.host,'127.0.0.1');
  const projects=await (await fetch(base+'/api/projects')).json();
  assert.ok(projects.projects.some(p=>p.id==='cryptic'));
  const workflows=await (await fetch(base+'/api/workflows')).json();
  assert.ok(workflows.workflows.some(w=>w.id==='cross-device-sync'));
  const created=await fetch(base+'/api/events',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({type:'test.event',payload:{ok:true}})});
  assert.equal(created.status,201);
  const event=await created.json();
  assert.equal(event.event.type,'test.event');
  const listed=await (await fetch(base+'/api/events?limit=5')).json();
  assert.ok(listed.events.some(e=>e.id===event.event.id));
  const invalid=await fetch(base+'/api/events',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({type:'bad event'})});
  assert.equal(invalid.status,400);
});
