#!/usr/bin/env node
/**
 * [SS][TDOC-META-WRAPPER-V15-§-OMNIAUDIO]
 * Cross-platform capability-aware audio CLI. No shell interpolation.
 */
import os from "node:os";
import fs from "node:fs";
import path from "node:path";
import { spawnSync, spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE=path.dirname(fileURLToPath(import.meta.url));
const ROOT=path.resolve(HERE,"..","..");
const AE=process.env.AE || path.join(os.homedir(),"Æ");
const LOG=path.join(AE,"logs","omniaudio.log");
const PERSONAS=path.join(ROOT,"audio","personas.json");

function log(message){
  fs.mkdirSync(path.dirname(LOG),{recursive:true});
  fs.appendFileSync(LOG,`[${new Date().toISOString()}] ${message}\n`,{mode:0o600});
}
function which(command){
  const dirs=(process.env.PATH||"").split(path.delimiter);
  const exts=process.platform==="win32"?(process.env.PATHEXT||".EXE;.CMD;.BAT").split(";"):[ "" ];
  for(const dir of dirs) for(const ext of exts){
    const candidate=path.join(dir,process.platform==="win32"&&!command.toLowerCase().endsWith(ext.toLowerCase())?command+ext:command);
    try{fs.accessSync(candidate,fs.constants.X_OK);return candidate}catch{}
  }
  return null;
}
function run(command,args){
  const r=spawnSync(command,args,{stdio:"inherit",shell:false,timeout:120000});
  if(r.error)throw r.error;
  if(r.status!==0)throw new Error(`${command} exited with ${r.status}`);
}
function platform(){
  if(process.env.PREFIX?.includes("com.termux")||process.env.TERMUX_VERSION)return "android-termux";
  return ({win32:"windows",darwin:"macos",linux:"linux"})[process.platform]||process.platform;
}
function personaPrompt(name,text){
  const data=JSON.parse(fs.readFileSync(PERSONAS,"utf8"));
  const p=data.profiles[name];
  if(!p)throw new Error("Unknown profile. Choose azazel or lilith.");
  return [
    `You are ${p.display_name}, the ${p.role}.`,
    `Conversational tone: ${p.tone.join(", ")}.`,
    p.response_contract,
    "Be transparent that you are an AI assistant. Do not claim to be human or to have heard audio that was not supplied.",
    text||"Introduce yourself briefly and ask how you can help."
  ].join("\n");
}
function doctor(){
  const p=platform();
  const tools=["ffmpeg","ffplay","sox","pacat","paplay","pactl","aplay","arecord","termux-media-player","termux-microphone-record","afplay","powershell","adb"];
  const found=Object.fromEntries(tools.map(t=>[t,which(t)]));
  const report={system:"NEXUS OMNIAUDIO",version:"15.0.0",platform:p,arch:process.arch,node:process.version,prefix:process.env.PREFIX||null,capabilities:found,notes:[]};
  if(p==="windows")report.notes.push("Airfoil for Windows transmitter is retired; Airfoil Satellite is a receiver companion.");
  if(p==="android-termux")report.notes.push("Android audio depends on Termux:API, Android permissions and installed audio services.");
  if(p==="macos")report.notes.push("afplay is a single-file default-output player, not a multichannel router.");
  if(!found.ffmpeg)report.notes.push("FFmpeg not detected; format conversion and ffplay playback are unavailable.");
  console.log(JSON.stringify(report,null,2));log("doctor "+JSON.stringify(report));
}
function profiles(){console.log(fs.readFileSync(PERSONAS,"utf8"))}
async function assistant(name,text){
  const system=personaPrompt(name,text);
  const base=(process.env.CRYPTIC_RUNTIME_URL||"http://127.0.0.1:8765").replace(/\/+$/,"");
  const headers={"content-type":"application/json"};
  if(process.env.CRYPTIC_MCP_TOKEN)headers.authorization=`Bearer ${process.env.CRYPTIC_MCP_TOKEN}`;
  const response=await fetch(`${base}/v1/chat/completions`,{
    method:"POST",headers,signal:AbortSignal.timeout(Number(process.env.CRYPTIC_RUNTIME_TIMEOUT_MS||30000)),
    body:JSON.stringify({model:process.env.CRYPTIC_MODEL||undefined,stream:false,messages:[{role:"system",content:system},{role:"user",content:text||"Introduce yourself briefly."}]})
  });
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(`CRYPTIC Golem unavailable (${response.status}): ${JSON.stringify(data).slice(0,500)}`);
  const answer=data.choices?.[0]?.message?.content;
  if(typeof answer!=="string"||!answer.trim())throw new Error("CRYPTIC Golem returned no assistant text.");
  console.log(answer);log(`assistant profile=${name} response_chars=${answer.length}`);
}
function play(file){
  const target=path.resolve(file);
  if(!fs.existsSync(target)||!fs.statSync(target).isFile())throw new Error("Audio file does not exist.");
  const p=platform();
  if(p==="android-termux"&&which("termux-media-player"))return run(which("termux-media-player"),["play",target]);
  if(which("ffplay"))return run(which("ffplay"),["-nodisp","-autoexit","-loglevel","warning",target]);
  if(p==="macos"&&which("afplay"))return run(which("afplay"),[target]);
  if(p==="linux"&&which("paplay"))return run(which("paplay"),[target]);
  if(p==="linux"&&which("aplay"))return run(which("aplay"),[target]);
  if(p==="windows"&&which("powershell"))return run(which("powershell"),["-NoProfile","-Command","Start-Process -LiteralPath $args[0]","--",target]);
  throw new Error("No supported playback adapter detected. Run nx-audio doctor.");
}
function openUi(){
  const server=path.join(ROOT,"audio","server.mjs");
  const check=spawnSync(process.execPath,[server,"--check"],{stdio:"inherit"});
  if(check.status!==0)throw new Error("Audio server preflight failed.");
  const port=Number(process.env.NEXUS_AUDIO_PORT||6081);
  const proc=spawn(process.execPath,[server],{detached:true,stdio:"ignore",shell:false,env:{...process.env,NEXUS_AUDIO_PORT:String(port)}});
  proc.unref();
  const url=`http://127.0.0.1:${port}/`;
  console.log(`Omniaudio UI: ${url}\nStop server PID: ${proc.pid}`);
  log(`ui started pid=${proc.pid} url=${url}`);
  const p=platform();
  const opener=p==="android-termux"?which("termux-open-url"):p==="windows"?which("cmd"):p==="macos"?which("open"):which("xdg-open");
  if(opener){
    if(opener.toLowerCase().endsWith("cmd")||opener.toLowerCase().endsWith("cmd.exe"))spawnSync(opener,["/c","start","",url],{stdio:"ignore",shell:false});
    else spawnSync(opener,[url],{stdio:"ignore",shell:false});
  }
}
async function lyria(prompt){
  if(!process.env.GEMINI_API_KEY)throw new Error("Set GEMINI_API_KEY locally; never commit it.");
  if(!prompt.trim())throw new Error("A music prompt is required.");
  const response=await fetch("https://generativelanguage.googleapis.com/v1beta/interactions",{
    method:"POST",headers:{"x-goog-api-key":process.env.GEMINI_API_KEY,"content-type":"application/json"},
    body:JSON.stringify({model:"lyria-3.5",input:prompt})
  });
  const data=await response.json();
  if(!response.ok)throw new Error(`Lyria request failed (${response.status}): ${JSON.stringify(data).slice(0,1000)}`);
  const blocks=[];
  for(const step of data.steps||[])for(const item of step.content||[])if(item.type==="audio"&&item.data)blocks.push(item);
  if(data.output_audio?.data)blocks.push(data.output_audio);
  if(!blocks.length)throw new Error("Lyria response contained no audio block.");
  const outDir=path.join(AE,"downloads","omniaudio");fs.mkdirSync(outDir,{recursive:true});
  const stamp=new Date().toISOString().replace(/[:.]/g,"-");
  const ext=(blocks[0].mime_type||"audio/mpeg").includes("wav")?".wav":".mp3";
  const out=path.join(outDir,`lyria-${stamp}${ext}`);
  fs.writeFileSync(out,Buffer.from(blocks[0].data,"base64"),{flag:"wx",mode:0o600});
  fs.writeFileSync(out+".json",JSON.stringify({model:data.model||"lyria-3.5",created_at:new Date().toISOString(),prompt,output:out,mime_type:blocks[0].mime_type||"audio/mpeg"},null,2)+"\n",{mode:0o600});
  console.log(`Generated audio saved: ${out}`);log(`lyria generated file=${out} model=lyria-3.5`);
}
function help(){
  console.log(`NEXUS OMNIAUDIO v15
nx-audio doctor | profiles | prompt <azazel|lilith> [text...]
nx-audio assistant <azazel|lilith> [text...] | ui | play <file> | lyria <prompt>
omniava and abracadabra both open the assistant/media workbench.
Environment: AE, CRYPTIC_RUNTIME_URL, CRYPTIC_MCP_TOKEN, CRYPTIC_MODEL, GEMINI_API_KEY, NEXUS_AUDIO_PORT
`);
}
async function main(){
  const [cmd,...args]=process.argv.slice(2);
  try{
    if(!cmd||cmd==="help"||cmd==="--help")return help();
    if(cmd==="doctor")return doctor();
    if(cmd==="profiles")return profiles();
    if(cmd==="prompt")return console.log(personaPrompt(args.shift(),args.join(" ")));
    if(cmd==="assistant")return await assistant(args.shift(),args.join(" "));
    if(cmd==="play")return play(args[0]||"");
    if(["ui","omniava","abracadabra"].includes(cmd))return openUi();
    if(cmd==="lyria")return await lyria(args.join(" "));
    throw new Error(`Unknown command: ${cmd}`);
  }catch(e){console.error("[OMNIAUDIO ERROR]",e.message);log("ERROR "+(e.stack||e.message));process.exitCode=1;}
}
main();
