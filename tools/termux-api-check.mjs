// [SS][TDOC-META-WRAPPER-V15-§-TERMUX-API-DIAGNOSTICS]
// Node built-ins only. Detect Termux even when Node reports process.platform=linux.
import {spawnSync} from 'node:child_process';

export function isAndroidTermux(env=process.env, platform=process.platform) {
  return platform==='android' || Boolean(env.TERMUX_VERSION) || Boolean(env.PREFIX?.includes('/com.termux/'));
}

export function classifyTermuxApi({cliFound, companionInstalled, batteryResult}) {
  if (!cliFound) return {name:'termux-api',ok:false,state:'cli_missing',cliFound:false,companionInstalled,action:'Install the Termux:API CLI package inside Termux: pkg install termux-api.'};
  if (companionInstalled === false) return {name:'termux-api',ok:false,state:'companion_missing',cliFound:true,companionInstalled:false,action:'Install the Termux:API Android companion app from the same trusted distribution source as Termux.'};
  if (batteryResult?.error?.code === 'ETIMEDOUT') return {name:'termux-api',ok:false,state:'timeout',cliFound:true,companionInstalled,action:'The API command timed out. Confirm the companion app is installed and opened once, then check Android permissions and battery restrictions before retrying.'};
  if (batteryResult?.status === 0) return {name:'termux-api',ok:true,state:'ready',cliFound:true,companionInstalled,output:(batteryResult.stdout||'').trim().slice(0,1200)};
  return {name:'termux-api',ok:false,state:'command_failed',cliFound:true,companionInstalled,status:batteryResult?.status??null,error:batteryResult?.error?.message||null,action:'Open Termux:API once, review Android permissions and battery restrictions, then rerun nx termux-api.'};
}

export function diagnoseTermuxApi(run=spawnSync, env=process.env, platform=process.platform) {
  const cli=run('sh',['-lc','command -v termux-battery-status'],{encoding:'utf8',timeout:3000});
  const cliFound=cli.status===0 && Boolean(cli.stdout?.trim());
  let companionInstalled=null;
  if (isAndroidTermux(env,platform)) {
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
