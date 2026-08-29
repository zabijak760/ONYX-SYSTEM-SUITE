# Disk Analyzer Pro v4.0 Titanium - Elevated Launcher
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path

# Check for Administrator privileges
$isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $isAdmin) {
    Write-Host "Elevating privileges for direct disk CIM & SMART telemetry access..." -ForegroundColor Cyan
    Start-Process powershell.exe -ArgumentList "-NoProfile -ExecutionPolicy Bypass -File `"$PSCommandPath`"" -Verb RunAs
    exit
}

Set-Location -Path $ScriptDir

# Check node modules
if (-not (Test-Path "node_modules")) {
    Write-Host "Installing production dependencies..." -ForegroundColor Yellow
    npm install
}

Write-Host "Starting Disk Analyzer Pro Titanium v4.0..." -ForegroundColor Green
npm start
