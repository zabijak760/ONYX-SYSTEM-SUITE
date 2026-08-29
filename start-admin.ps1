# Self-elevate to Administrator
if (-not ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
    Start-Process powershell.exe "-NoProfile -ExecutionPolicy Bypass -File `"$PSCommandPath`"" -Verb RunAs
    exit
}

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "       ONYX SYSTEM SUITE v6.0 (OFFICIAL RELEASE)          " -ForegroundColor White
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "Status: Elevated Administrator Authority Acquired." -ForegroundColor Green
Write-Host ""

$WorkingDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
Set-Location $WorkingDir

# Check Node.js
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "[ERROR] Node.js is not installed." -ForegroundColor Red
    Write-Host "Please install Node.js (LTS) from https://nodejs.org" -ForegroundColor Yellow
    Pause
    exit
}

# Install dependencies if needed
if (-not (Test-Path "node_modules")) {
    Write-Host "[INIT] Installing runtime packages (first launch)..." -ForegroundColor Yellow
    npm install
}

Write-Host "[LAUNCH] Starting Onyx System Suite Engine..." -ForegroundColor Cyan
npm start
