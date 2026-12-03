# [SS][TDOC-UNIVERSAL-TEMPLATE-vFINAL][NEXUS-BOOTSTRAP-V16]
# The Architect / Nexus / Cryptic News LLC
# Windows GAIA bootstrap. Uses the repository's real tools/nx.mjs command router.
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'

$AE = if ($env:AE) { $env:AE } else { Join-Path $HOME 'Æ' }
$LogDir = Join-Path $AE 'logs'
$Dirs = @('bin','autonomous','system','docs','downloads','tmp','remedy','cloud\NexusDrive')
New-Item -ItemType Directory -Force -Path $LogDir | Out-Null
foreach ($Dir in $Dirs) { New-Item -ItemType Directory -Force -Path (Join-Path $AE $Dir) | Out-Null }
$Log = Join-Path $LogDir ('nexus-bootstrap-' + (Get-Date -Format 'yyyyMMdd-HHmmss') + '.log')
$Ledger = Join-Path $AE 'ledger.appendonly'
if (-not (Test-Path $Ledger)) { New-Item -ItemType File -Path $Ledger -Force | Out-Null }

function Write-Log([string]$Message) {
    $Line = "[$(Get-Date -Format o)] $Message"
    $Line | Tee-Object -FilePath $Log -Append
}
function Stop-Bootstrap([string]$Message) {
    Write-Log "ERROR: $Message"
    throw $Message
}

$ScriptRoot = $PSScriptRoot
$Candidate = [IO.Path]::GetFullPath((Join-Path $ScriptRoot '..\..'))
if (Test-Path (Join-Path $Candidate 'tools\nx.mjs')) {
    $Root = $Candidate
} elseif ($env:NEXUS_REPO) {
    $Root = $env:NEXUS_REPO
} else {
    $Root = Join-Path $AE 'NEXUS'
}
$Git = Get-Command git -ErrorAction SilentlyContinue
$Node = Get-Command node -ErrorAction SilentlyContinue
if (-not $Git) { Stop-Bootstrap 'Git is required. Install Git for Windows and rerun.' }
if (-not $Node) { Stop-Bootstrap 'Node.js 20+ is required. Install Node.js LTS and rerun.' }
$NodeMajor = [int](& $Node.Source -p "Number(process.versions.node.split('.')[0])")
if ($NodeMajor -lt 20) { Stop-Bootstrap "Node.js 20+ required; found $(& $Node.Source --version)." }

if (-not (Test-Path (Join-Path $Root 'tools\nx.mjs'))) {
    if ((Test-Path $Root) -and (Get-ChildItem -LiteralPath $Root -Force | Select-Object -First 1)) {
        Stop-Bootstrap "Target exists but is not a NEXUS checkout: $Root"
    }
    New-Item -ItemType Directory -Force -Path (Split-Path -Parent $Root) | Out-Null
    Write-Log "Cloning canonical repository into $Root"
    $CloneRef = if ($env:NEXUS_REF) { $env:NEXUS_REF } else { 'feat/nexus-cross-platform-bootstrap-v16' }
    & $Git.Source clone --filter=blob:none --branch $CloneRef --single-branch 'https://github.com/Azazeleous/-z-m.git' $Root
    if ($LASTEXITCODE -ne 0) { Stop-Bootstrap 'Git clone failed.' }
}
if (-not (Test-Path (Join-Path $Root 'core\bridge\server.mjs')) -or -not (Test-Path (Join-Path $Root 'package.json'))) {
    Stop-Bootstrap "Repository structure is incomplete: $Root"
}

$env:AE = $AE
$env:NEXUS_REPO = $Root
$env:NEXUS_HOST = '127.0.0.1'
$env:NEXUS_PORT = '6080'
$env:NEXUS_URL = 'http://127.0.0.1:6080'
[Environment]::SetEnvironmentVariable('AE', $AE, 'User')
[Environment]::SetEnvironmentVariable('NEXUS_REPO', $Root, 'User')

$BinDir = Join-Path $AE 'bin'
$NxCmd = Join-Path $BinDir 'nx.cmd'
@'
@echo off
setlocal
if not defined AE set "AE=%USERPROFILE%\Æ"
if not defined NEXUS_REPO set "NEXUS_REPO=%AE%\NEXUS"
node "%NEXUS_REPO%\tools\nx.mjs" %*
exit /b %ERRORLEVEL%
'@ | Set-Content -LiteralPath $NxCmd -Encoding ASCII

$UserPath = [Environment]::GetEnvironmentVariable('Path', 'User')
$PathParts = @($UserPath -split ';' | Where-Object { $_ })
if (-not ($PathParts | Where-Object { $_.TrimEnd('\') -ieq $BinDir.TrimEnd('\') })) {
    $NewPath = (@($PathParts) + $BinDir) -join ';'
    [Environment]::SetEnvironmentVariable('Path', $NewPath, 'User')
    Write-Log "Added $BinDir to the user PATH."
} else {
    Write-Log 'NEXUS bin directory already exists in user PATH.'
}
$env:Path = "$BinDir;$env:Path"

function Test-NexusBridge {
    try {
        $Health = Invoke-RestMethod -Uri 'http://127.0.0.1:6080/health' -TimeoutSec 2
        return [bool]$Health.ok
    } catch { return $false }
}
if (Test-NexusBridge) {
    Write-Log 'Existing NEXUS bridge is healthy on 127.0.0.1:6080.'
} else {
    Write-Log 'Starting NEXUS bridge on loopback only.'
    $Proc = Start-Process -FilePath $Node.Source -ArgumentList @('core/bridge/server.mjs') -WorkingDirectory $Root -PassThru -WindowStyle Hidden
    $Ready = $false
    for ($i = 0; $i -lt 15; $i++) {
        Start-Sleep -Seconds 1
        if (Test-NexusBridge) { $Ready = $true; break }
        if ($Proc.HasExited) { break }
    }
    if (-not $Ready) { Stop-Bootstrap "Bridge failed its health check. Log: $Log" }
}

Write-Log 'Running NEXUS bridge regression tests.'
Push-Location $Root
try {
    & $Node.Source --test 'core/bridge/server.test.mjs' 2>&1 | Tee-Object -FilePath $Log -Append
    if ($LASTEXITCODE -ne 0) { Stop-Bootstrap "Bridge regression tests failed. Log: $Log" }
    & $Node.Source 'tools/nx.mjs' health 2>&1 | Tee-Object -FilePath $Log -Append
    if ($LASTEXITCODE -ne 0) { Stop-Bootstrap 'NEXUS CLI health command failed.' }
    $EventCode = 'const r=await fetch("http://127.0.0.1:6080/api/events",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({type:"bootstrap.completed",payload:{platform:process.platform,node:process.env.COMPUTERNAME||"unknown",node_version:process.versions.node}}),signal:AbortSignal.timeout(4000)});if(!r.ok)process.exit(1)'
    & $Node.Source --input-type=module -e $EventCode
    if ($LASTEXITCODE -ne 0) { Write-Log 'WARN: event receipt unavailable.' }
    $CliHash = (Get-FileHash -Algorithm SHA256 -LiteralPath (Join-Path $Root 'tools\nx.mjs')).Hash.ToLowerInvariant()
    $Head = (& $Git.Source -C $Root rev-parse --short HEAD 2>$null)
    if (-not $Head) { $Head = 'unversioned' }
    Add-Content -LiteralPath $Ledger -Value ("NEXUS_BOOTSTRAP_V16|{0}|{1}|{2}" -f (Get-Date -Format o), $Head, $CliHash)
} finally {
    Pop-Location
}
Write-Log "NEXUS V16 bootstrap complete. Root=$Root"
Write-Log 'Commands: nx doctor | nx health | nx projects | nx workflows | nx heartbeat'
Write-Log "SESSION ALIVE. Log=$Log"
