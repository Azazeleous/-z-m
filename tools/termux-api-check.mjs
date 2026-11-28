// [SS][TDOC-META-WRAPPER-V15-§-TERMUX-API-DIAGNOSTICS]
// Node built-ins only. Distinguishes missing companion app from a stalled API call.
import {spawnSync} from 'node:child_process';

export function classifyTermuxApi({cliFound, companionInstalled, batteryResult}) {
  if (!cliFound) return {name:'termux-api',ok:false,state:'cli_missing',cliFound:false,companionInstalled,action:'Install the Termux:API package inside Termux: pkg install termux-api.'};
  if (companionInstalled === false) return {name:'termux-api',ok:false,state:'companion_missing',cliFound:true,companionInstalled:false,action:'Install the Termux:API Android companion app from the same trusted distribution source as Termux.'};
  if (batteryResult?.error?.code === 'ETIMEDOUT') return {name:'termux-api',ok:false,state:'timeout',cliFound:true,companionInstalled,action:'The API command timed out. Confirm the Termux:API companion app is installed, open it once, check Android app restrictions, then retry.'};
  if (batteryResult?.status === 0) return {name:'termux-api',ok:true,state:'ready',cliFound:true,companionInstalled,output:(batteryResult.stdout||'').trim().slice(0,1200)};
  return {name:'termux-api',ok:false,state:'command_failed',cliFound:true,companionInstalled,status:batteryResult?.status??null,error:batteryResult?.error?.message||null,action:'Open Termux:API once, review Android permissions and battery restrictions, then rerun nx termux-api.'};
}

export function diagnoseTermuxApi(run=spawnSync) {
  const cli=run('sh',['-lc','command -v termux-battery-status'],{encoding:'utf8',timeout:3000});
  const cliFound=cli.status===0 && Boolean(cli.stdout?.trim());
  let companionInstalled=null;
  if (process.platform==='android') {
    const pkg=run('pm',['path','com.termux.api'],{encoding:'utf8',timeout:3000});
    companionInstalled=pkg.status===0 && (pkg.stdout||'').includes('package:');
  }
  const batteryResult=cliFound?run('termux-battery-status',[],{encoding:'utf8',timeout:7000}):null;
  return classifyTermuxApi({cliFound,companionInstalled,batteryResult});
}

if (process.argv[1] && import.meta.url === new URL('file://'+process.argv[1]).href) {
  const result=diagnoseTermuxApi();
  console.log(JSON.stringify(result,null,2));
  if (!result.ok) process.exitCode=1;
}
