#!/usr/bin/env node
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import {fileURLToPath} from "node:url";
const ROOT=path.dirname(fileURLToPath(import.meta.url));
const HOST=process.env.NEXUS_AUDIO_HOST || "127.0.0.1";
const PORT=Number(process.env.NEXUS_AUDIO_PORT || 6081);
const send=(res,status,body,type="application/json; charset=utf-8")=>{res.writeHead(status,{"content-type":type,"cache-control":"no-store","x-content-type-options":"nosniff"});res.end(body);};
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,"http://localhost");
  if(req.method==="GET" && url.pathname==="/health") return send(res,200,JSON.stringify({ok:true,service:"nexus-omniaudio",version:"15.0.0",host:HOST,port:PORT,platform:process.platform,hostname:os.hostname()}));
  if(req.method==="GET" && url.pathname==="/personas") return send(res,200,fs.readFileSync(path.join(ROOT,"personas.json"),"utf8"));
  if(req.method==="GET" && (url.pathname==="/" || url.pathname==="/index.html")) return send(res,200,fs.readFileSync(path.join(ROOT,"web","omniaudio.html"),"utf8"),"text/html; charset=utf-8");
  return send(res,404,JSON.stringify({error:"not_found"}));
});
if(process.argv.includes("--check")) process.exit(0);
server.listen(PORT,HOST,()=>console.log(`[OMNIAUDIO] http://${HOST}:${PORT}`));
server.on("error",e=>{console.error("[OMNIAUDIO]",e.message);process.exitCode=1;});
