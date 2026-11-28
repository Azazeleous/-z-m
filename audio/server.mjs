#!/usr/bin/env node
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import {fileURLToPath} from "node:url";
const ROOT=path.dirname(fileURLToPath(import.meta.url));
const HOST=process.env.NEXUS_AUDIO_HOST||"127.0.0.1";
const PORT=Number(process.env.NEXUS_AUDIO_PORT||6081);
const send=(res,status,body,type="application/json; charset=utf-8")=>{res.writeHead(status,{"content-type":type,"cache-control":"no-store","x-content-type-options":"nosniff"});res.end(body)};
async function readBody(req){
  let raw="";for await(const chunk of req){raw+=chunk;if(Buffer.byteLength(raw)>65536)throw new Error("body_too_large")}
  return raw?JSON.parse(raw):{};
}
async function askGolem(input){
  const base=(process.env.CRYPTIC_RUNTIME_URL||"http://127.0.0.1:8765").replace(/\/+$/,"");
  const personas=JSON.parse(fs.readFileSync(path.join(ROOT,"personas.json"),"utf8"));
  const p=personas.profiles[input.profile];
  if(!p)throw new Error("unknown_profile");
  if(typeof input.text!=="string"||!input.text.trim())throw new Error("empty_prompt");
  const headers={"content-type":"application/json"};
  if(process.env.CRYPTIC_MCP_TOKEN)headers.authorization=`Bearer ${process.env.CRYPTIC_MCP_TOKEN}`;
  const response=await fetch(`${base}/v1/chat/completions`,{
    method:"POST",headers,signal:AbortSignal.timeout(Number(process.env.CRYPTIC_RUNTIME_TIMEOUT_MS||30000)),
    body:JSON.stringify({model:process.env.CRYPTIC_MODEL||undefined,stream:false,messages:[
      {role:"system",content:[`You are ${p.display_name}, ${p.role}.`,`Tone: ${p.tone.join(", ")}.`,p.response_contract,"Be transparent that you are an AI assistant. Do not claim to be human or to have heard unprovided audio."].join("\n")},
      {role:"user",content:input.text}
    ]})
  });
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(`golem_http_${response.status}: ${JSON.stringify(data).slice(0,400)}`);
  const answer=data.choices?.[0]?.message?.content;
  if(typeof answer!=="string"||!answer.trim())throw new Error("golem_empty_response");
  return answer;
}
const server=http.createServer(async(req,res)=>{
  const url=new URL(req.url,"http://localhost");
  try{
    if(req.method==="GET"&&url.pathname==="/health")return send(res,200,JSON.stringify({ok:true,service:"nexus-omniaudio",version:"15.0.0",host:HOST,port:PORT,platform:process.platform,hostname:os.hostname()}));
    if(req.method==="GET"&&url.pathname==="/personas")return send(res,200,fs.readFileSync(path.join(ROOT,"personas.json"),"utf8"));
    if(req.method==="GET"&&url.pathname==="/registry")return send(res,200,fs.readFileSync(path.join(ROOT,"registry.json"),"utf8"));
    if(req.method==="POST"&&url.pathname==="/api/assistant"){
      const input=await readBody(req);
      try{return send(res,200,JSON.stringify({ok:true,profile:input.profile,answer:await askGolem(input)}))}
      catch(e){return send(res,502,JSON.stringify({ok:false,error:e.message}))}
    }
    if(req.method==="GET"&&(url.pathname==="/"||url.pathname==="/index.html"))return send(res,200,fs.readFileSync(path.join(ROOT,"web","omniaudio.html"),"utf8"),"text/html; charset=utf-8");
    return send(res,404,JSON.stringify({error:"not_found"}));
  }catch(e){return send(res,e.message==="body_too_large"?413:400,JSON.stringify({error:"invalid_request",detail:e.message}))}
});
if(process.argv.includes("--check"))process.exit(0);
server.listen(PORT,HOST,()=>console.log(`[OMNIAUDIO] http://${HOST}:${PORT}`));
server.on("error",e=>{console.error("[OMNIAUDIO]",e.message);process.exitCode=1});
