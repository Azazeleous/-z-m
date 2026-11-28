# [SS][TDOC-META-WRAPPER-V13-§-GAIA-WINDOW]
# GAIA's Window — Windows 11 profile bootstrap / NEXUS bridge
# Run from a cloned -z-m repository: powershell -ExecutionPolicy Bypass -File .\bootstrap\windows\GAIA-WINDOW.ps1
$ErrorActionPreference = 'Continue'
$Root = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$LogDir = Join-Path $env:LOCALAPPDATA 'Azazeleous\logs'
New-Item -ItemType Directory -Force -Path $LogDir | Out-Null
$Log = Join-Path $LogDir ('gaia-window-' + (Get-Date -Format 'yyyyMMdd-HHmmss') + '.log')
function Write-Stage([string]$Message) { $line = "[$(Get-Date -Format o)] $Message"; $line | Tee-Object -FilePath $Log -Append }
Write-Stage "GAIA WINDOW bootstrap starting; root=$Root"
$Node = Get-Command node -ErrorAction SilentlyContinue
if (-not $Node) { Write-Stage "Node.js not found. Install current Node.js LTS, reopen PowerShell, rerun."; return }
$HealthUrl = 'http://127.0.0.1:6080/health'
try {
  $health = Invoke-RestMethod -Uri $HealthUrl -TimeoutSec 2
  Write-Stage "NEXUS bridge already responds: $($health.version)"
} catch {
  Write-Stage "Starting local NEXUS bridge on loopback port 6080"
  $env:NEXUS_HOST = '127.0.0.1'; $env:NEXUS_PORT = '6080'
  $proc = Start-Process -FilePath $Node.Source -ArgumentList @((Join-Path $Root 'core\bridge\server.mjs')) -WorkingDirectory $Root -PassThru -WindowStyle Hidden
  Start-Sleep -Seconds 2
  try { $health = Invoke-RestMethod -Uri $HealthUrl -TimeoutSec 3; Write-Stage "Bridge healthy; PID=$($proc.Id)" }
  catch { Write-Stage "Bridge did not pass health check. Inspect process and log; PID=$($proc.Id)" }
}
Write-Stage "Project registry: $Root\ecosystem\PROJECT_REGISTRY.json"
Write-Stage "Workflow registry: $Root\ecosystem\WORKFLOW_REGISTRY.json"
Write-Stage "Desktop security boundary preserved: Windows Hello and Ctrl+Alt+Del remain OS-managed."
Write-Stage "Bootstrap complete. Log=$Log"
