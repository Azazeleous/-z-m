#!/usr/bin/env node
/**
 * [SS][TDOC-META-WRAPPER-V15-§-OMNIAUDIO]
 * Cross-platform capability-aware audio CLI. No shell interpolation.
 */
import os from "node:os";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..", "..");
const AE = process.env.AE || path.join(os.homedir(), "Æ");
const LOG = path.join(AE, "logs", "omniaudio.log");
const PERSONAS = path.join(ROOT, "audio", "personas.json");
const REGISTRY = path.join(ROOT, "audio", "registry.json");

function log(message) {
  fs.mkdirSync(path.dirname(LOG), { recursive: true });
  fs.appendFileSync(LOG, `[${new Date().toISOString()}] ${message}\n`, { mode: 0o600 });
}
function which(command) {
  const dirs = (process.env.PATH || "").split(path.delimiter);
  const extensions = process.platform === "win32" ? (process.env.PATHEXT || ".EXE;.CMD;.BAT").split(";") : [""];
  for (const dir of dirs) for (const ext of extensions) {
    const candidate = path.join(dir, process.platform === "win32" && !command.toLowerCase().endsWith(ext.toLowerCase()) ? command + ext : command);
    try { fs.accessSync(candidate, fs.constants.X_OK); return candidate; } catch {}
  }
  return null;
}
function run(command, args) {
  const result = spawnSync(command, args, { stdio: "inherit", shell: false, timeout: 120000 });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${command} exited with ${result.status}`);
}
function platform() {
  if (process.env.PREFIX?.includes("com.termux") || process.env.TERMUX_VERSION) return "android-termux";
  return ({win32:"windows",darwin:"macos",linux:"linux"})[process.platform] || process.platform;
}
function printHelp() {
  console.log(`NEXUS OMNIAUDIO v15
Usage:
  nx-audio doctor
  nx-audio profiles
  nx-audio assistant <azazel|lilith> [text...]
  nx-audio ui
  nx-audio play <audio-file>
  nx-audio lyria <prompt>

Aliases:
  omniava       open the Omniaudio assistant surface
  abracadabra   open the creative voice / music workbench

Environment:
  AE, GEMINI_API_KEY, NEXUS_AUDIO_PORT (default 6081)
`);
}
function doctor() {
  const p = platform();
  const tools = ["ffmpeg","ffplay","sox","pacat","paplay","pactl","aplay","arecord","termux-media-player","termux-microphone-record","afplay","powershell","adb"];
  const found = Object.fromEntries(tools.map(t => [t, which(t)]));
  const report = { system:"NEXUS OMNIAUDIO", version:"15.0.0", platform:p, arch:process.arch, node:process.version, prefix:process.env.PREFIX || null, capabilities:found, notes:[] };
  if (p === "windows") report.notes.push("Airfoil for Windows transmitter is retired; Airfoil Satellite is a receiver companion.");
  if (p === "android-termux") report.notes.push("Android microphone and output capabilities depend on Termux:API, Android permissions, and installed audio services.");
  if (p === "macos") report.notes.push("afplay is a single-file default-output player, not a multichannel router.");
  if (!found.ffmpeg) report.notes.push("FFmpeg not detected; format conversion and ffplay playback are unavailable.");
  console.log(JSON.stringify(report,null,2));
  log("doctor " + JSON.stringify(report));
}
function profiles() {
  const data = JSON.parse(fs.readFileSync(PERSONAS,"utf8"));
  console.log(JSON.stringify(data,null,2));
}
function assistant(name, text) {
  const data = JSON.parse(fs.readFileSync(PERSONAS,"utf8"));
  const profile = data.profiles[name];
  if (!profile) throw new Error("Unknown profile. Choose azazel or lilith.");
  const prompt = [
    `You are ${profile.display_name}, the ${profile.role}.`,
    `Conversational tone: ${profile.tone.join(", ")}.`,
    profile.response_contract,
    "Be transparent that you are an AI assistant. Do not claim to be a human or to have heard audio that was not supplied.",
    text || "Introduce yourself briefly and ask how you can help."
  ].join("\n");
  console.log(prompt);
}
function play(file) {
  const target = path.resolve(file);
  if (!fs.existsSync(target) || !fs.statSync(target).isFile()) throw new Error("Audio file does not exist.");
  const p = platform();
  if (p === "android-termux" && which("termux-media-player")) return run(which("termux-media-player"),["play",target]);
  if (which("ffplay")) return run(which("ffplay"),["-nodisp","-autoexit","-loglevel","warning",target]);
  if (p === "macos" && which("afplay")) return run(which("afplay"),[target]);
  if (p === "linux" && which("paplay")) return run(which("paplay"),[target]);
  if (p === "linux" && which("aplay")) return run(which("aplay"),[target]);
  if (p === "windows" && which("powershell")) return run(which("powershell"),["-NoProfile","-Command","Start-Process -FilePath $args[0]","--",target]);
  throw new Error("No supported playback adapter detected. Run nx-audio doctor.");
}
function openUi() {
  const server = path.join(ROOT,"audio","server.mjs");
  const child = spawnSync(process.execPath,[server,"--check"],{stdio:"inherit"});
  if (child.status !== 0) throw new Error("Audio server preflight failed.");
  const childProcess = (awaitImportSpawn());
  const port = Number(process.env.NEXUS_AUDIO_PORT || 6081);
  const proc = childProcess(process.execPath,[server],{detached:true,stdio:"ignore",shell:false,env:{...process.env,NEXUS_AUDIO_PORT:String(port)}});
  proc.unref();
  const url = `http://127.0.0.1:${port}/`;
  console.log(`Omniaudio UI: ${url}\nStop server PID: ${proc.pid}`);
  log(`ui started pid=${proc.pid} url=${url}`);
  const opener = platform()==="android-termux" ? which("termux-open-url") : platform()==="windows" ? which("cmd") : platform()==="macos" ? which("open") : which("xdg-open");
  if (opener) {
    if (opener.endsWith("cmd.exe") || opener.toLowerCase().endsWith("cmd")) spawnSync(opener,["/c","start","",url],{stdio:"ignore",shell:false});
    else spawnSync(opener,[url],{stdio:"ignore",shell:false});
  }
}
function awaitImportSpawn(){ return (await import("node:child_process")).spawn; }

async function lyria(prompt) {
  if (!process.env.GEMINI_API_KEY) throw new Error("Set GEMINI_API_KEY in the local environment; do not put it in Git.");
  if (!prompt.trim()) throw new Error("A music prompt is required.");
  const response = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions",{
    method:"POST",
    headers:{"x-goog-api-key":process.env.GEMINI_API_KEY,"content-type":"application/json"},
    body:JSON.stringify({model:"lyria-3.5",input:prompt})
  });
  const data = await response.json();
  if (!response.ok) throw new Error(`Lyria request failed (${response.status}): ${JSON.stringify(data).slice(0,1000)}`);
  const blocks = [];
  for (const step of data.steps || []) for (const item of step.content || []) if (item.type==="audio" && item.data) blocks.push(item);
  if (data.output_audio?.data) blocks.push(data.output_audio);
  if (!blocks.length) throw new Error("Lyria response contained no audio block.");
  const outDir = path.join(AE,"downloads","omniaudio");
  fs.mkdirSync(outDir,{recursive:true});
  const stamp = new Date().toISOString().replace(/[:.]/g,"-");
  const out = path.join(outDir,`lyria-${stamp}.mp3`);
  fs.writeFileSync(out,Buffer.from(blocks[0].data,"base64"),{flag:"wx",mode:0o600});
  fs.writeFileSync(out+".json",JSON.stringify({model:data.model || "lyria-3.5",created_at:new Date().toISOString(),prompt,output:out,mime_type:blocks[0].mime_type || "audio/mpeg"},null,2)+"\n",{mode:0o600});
  console.log(`Generated audio saved: ${out}`);
  log(`lyria generated file=${out} model=lyria-3.5`);
}
async function main() {
  const [command,...args]=process.argv.slice(2);
  try {
    if (!command || command==="help" || command==="--help") return printHelp();
    if (command==="doctor") return doctor();
    if (command==="profiles") return profiles();
    if (command==="assistant") return assistant(args.shift(),args.join(" "));
    if (command==="play") return play(args[0] || "");
    if (command==="ui" || command==="omniava" || command==="abracadabra") return openUi();
    if (command==="lyria") return await lyria(args.join(" "));
    throw new Error(`Unknown command: ${command}`);
  } catch (error) {
    console.error(`[OMNIAUDIO ERROR] ${error.message}`);
    log(`ERROR ${error.stack || error.message}`);
    process.exitCode=1;
  }
}
main();
