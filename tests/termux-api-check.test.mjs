// [SS][TDOC-META-WRAPPER-V15-§-NODE-TESTS]
import test from 'node:test';
import assert from 'node:assert/strict';
import {classifyTermuxApi,diagnoseTermuxApi,isAndroidTermux} from '../tools/termux-api-check.mjs';

test('recognizes Termux when Node reports linux',()=>{
 assert.equal(isAndroidTermux({TERMUX_VERSION:'0.119.0-beta.3'},'linux'),true);
 assert.equal(isAndroidTermux({PREFIX:'/data/data/com.termux/files/usr'},'linux'),true);
 assert.equal(isAndroidTermux({},'linux'),false);
});
test('probes Android companion package inside Termux on Linux platform',()=>{
 const calls=[];
 const run=(bin,args)=>{calls.push([bin,args]); if(bin==='sh')return {status:0,stdout:'/data/data/com.termux/files/usr/bin/termux-battery-status'}; if(bin==='pm')return {status:0,stdout:'package:/data/app/com.termux.api/base.apk'}; return {status:0,stdout:'{}'};};
 const r=diagnoseTermuxApi(run,{TERMUX_VERSION:'0.119.0-beta.3'},'linux');
 assert.equal(r.companionInstalled,true);
 assert.ok(calls.some(([bin,args])=>bin==='pm'&&args[0]==='path'));
});
test('reports missing CLI package distinctly',()=>{
 const r=classifyTermuxApi({cliFound:false,companionInstalled:null,batteryResult:null});
 assert.equal(r.state,'cli_missing'); assert.equal(r.ok,false);
});
test('reports missing Android companion distinctly',()=>{
 const r=classifyTermuxApi({cliFound:true,companionInstalled:false,batteryResult:null});
 assert.equal(r.state,'companion_missing');
});
test('reports timeout with recovery guidance',()=>{
 const r=classifyTermuxApi({cliFound:true,companionInstalled:true,batteryResult:{error:{code:'ETIMEDOUT'}}});
 assert.equal(r.state,'timeout'); assert.match(r.action,/opened once/i);
});
test('reports healthy API response',()=>{
 const r=classifyTermuxApi({cliFound:true,companionInstalled:true,batteryResult:{status:0,stdout:'{"level":87}'}});
 assert.equal(r.state,'ready'); assert.equal(r.ok,true);
});
test('reports nonzero API failure',()=>{
 const r=classifyTermuxApi({cliFound:true,companionInstalled:true,batteryResult:{status:1,stderr:'permission denied'}});
 assert.equal(r.state,'command_failed'); assert.equal(r.ok,false);
});
