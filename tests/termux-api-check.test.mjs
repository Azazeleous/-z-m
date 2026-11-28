// [SS][TDOC-META-WRAPPER-V15-§-NODE-TESTS]
import test from 'node:test';
import assert from 'node:assert/strict';
import {classifyTermuxApi} from '../tools/termux-api-check.mjs';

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
 assert.equal(r.state,'timeout'); assert.match(r.action,/open it once/i);
});
test('reports healthy API response',()=>{
 const r=classifyTermuxApi({cliFound:true,companionInstalled:true,batteryResult:{status:0,stdout:'{"level":87}'}});
 assert.equal(r.state,'ready'); assert.equal(r.ok,true);
});
test('reports nonzero API failure',()=>{
 const r=classifyTermuxApi({cliFound:true,companionInstalled:true,batteryResult:{status:1,stderr:'permission denied'}});
 assert.equal(r.state,'command_failed'); assert.equal(r.ok,false);
});
