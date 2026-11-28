#!/usr/bin/env node
// [SS][TDOC-META-WRAPPER-V15-§-NEXUS-CLI] Device-neutral, Node built-ins only.
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {diagnoseTermuxApi} from './termux-api-check.mjs';
const ROOT=process.env.NEXUS_REPO||path.resolve(path.dirname(new URL(import.meta.url).pathname),'..');
const BASE=process.env.NEXUS_URL||'http://127.0.0.1:6080';
const a=process.argv.slice(2), cmd=a[0]||'help';
const out=x=>console.log(typeof x==='string'?x:JSON.stringify(x,null,2));
async function get(p){const r=await fetch(BASE+p,{signal:AbortSignal.timeout(4000)});if(!r.ok)throw Error('HTTP '+r.status);return r.json();}
async function post(p,d){const r=await fetch(BASE+p,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d),signal:AbortSignal.timeout(4000)});if(!r.ok)throw Error('HTTP '+r.status);return r.json();}
function probe(name,bin,args=[]){const p=spawnSync(bin,args,{encoding:'utf8',timeout:8000});return {name,ok:!p.error&&p.status===0,available:!p.error&&p.status===0,status:p.status,errorCode:p.error?.code||null,output:(p.stdout||p.stderr||p.error?.message||'').trim().slice(0,1200)};}
try{
 if(cmd==='health')out(await get('/health'));
 else if(cmd==='projects')out(await get('/api/projects'));
 else if(cmd==='workflows')out(await get('/api/workflows'));
 else if(cmd==='events')out(await get('/api/events?limit='+Math.min(100,Number(a[1]||25))));
 else if(cmd==='heartbeat')out(await post('/api/events',{type:'node.heartbeat',payload:{node:os.hostname(),platform:process.platform,arch:process.arch,at:new Date().toISOString()}}));
 else if(cmd==='termux-api')out(diagnoseTermuxApi());
 else if(cmd==='doctor'){const checks=[{name:'node',ok:true,version:process.version},probe('git','git',['--version']),probe('adb','adb',['devices']),diagnoseTermuxApi(),await get('/health').then(x=>({name:'bridge',ok:x.ok,version:x.version})).catch(e=>({name:'bridge',ok:false,error:e.message}))];out({ok:checks.every(x=>x.ok),root:ROOT,checks});}
 else if(cmd==='adb')out(probe('adb','adb',['devices','-l']));
 else if(cmd==='sync'){const p=spawnSync('git',['-C',ROOT,'pull','--ff-only'],{encoding:'utf8',timeout:120000});out({ok:p.status===0,stdout:p.stdout,stderr:p.stderr,status:p.status});if(p.status!==0)process.exitCode=1;}
 else if(cmd==='help')out('NEXUS CLI: nx doctor|health|projects|workflows|events [limit]|heartbeat|termux-api|adb|sync. No arbitrary shell endpoint.');
 else{out({error:'unknown_command',command:cmd});process.exitCode=2;}
}catch(e){out({ok:false,error:e.message});process.exitCode=1;}
