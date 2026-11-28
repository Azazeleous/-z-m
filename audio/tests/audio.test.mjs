import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {spawnSync,spawn} from "node:child_process";
import {fileURLToPath} from "node:url";
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..","..");
const cli=path.join(ROOT,"audio","bin","nx-audio.mjs");
test("audio registry and personas are valid JSON",()=>{
  const registry=JSON.parse(fs.readFileSync(path.join(ROOT,"audio","registry.json"),"utf8"));
  const personas=JSON.parse(fs.readFileSync(path.join(ROOT,"audio","personas.json"),"utf8"));
  assert.equal(registry.version,"15.0.0");
  assert.ok(registry.capabilities.some(x=>x.id==="audio.spectrum"));
  assert.ok(personas.profiles.azazel && personas.profiles.lilith);
});
test("CLI help is available without platform audio tools",()=>{
  const r=spawnSync(process.execPath,[cli,"--help"],{encoding:"utf8"});
  assert.equal(r.status,0,r.stderr);
  assert.match(r.stdout,/OMNIAUDIO v15/);
});
test("voice prompt generation selects only known personas",()=>{
  const good=spawnSync(process.execPath,[cli,"prompt","lilith","hello"],{encoding:"utf8"});
  assert.equal(good.status,0,good.stderr);
  assert.match(good.stdout,/Creative conversational counterpart/);
  const bad=spawnSync(process.execPath,[cli,"prompt","unknown"],{encoding:"utf8"});
  assert.equal(bad.status,1);
});
test("audio UI server exposes loopback health and refuses unknown paths",async()=>{
  const port=6087;
  const child=spawn(process.execPath,[path.join(ROOT,"audio","server.mjs")],{env:{...process.env,NEXUS_AUDIO_PORT:String(port)},stdio:"ignore"});
  try{
    let response;
    for(let i=0;i<30;i++){try{response=await fetch(`http://127.0.0.1:${port}/health`);break}catch{await new Promise(r=>setTimeout(r,100))}}
    assert.ok(response,"server did not start");
    const body=await response.json();
    assert.equal(body.ok,true);
    const manifest=await fetch(`http://127.0.0.1:${port}/registry`);\n    assert.equal(manifest.status,200);\n    const missing=await fetch(`http://127.0.0.1:${port}/missing`);
    assert.equal(missing.status,404);
  } finally {child.kill("SIGTERM")}
});
