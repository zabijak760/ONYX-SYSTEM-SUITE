# ==========================================================
# Onyx System Suite v5.0 (Titanium Edition) Launcher
# Auto-elevates to Administrator for direct CIM/WMI & TRIM access
# ==========================================================

$CurrentDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $CurrentDir

# Self-elevate to Administrator
if (-not ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
    Write-Host "[*] Requesting Administrator Privileges for Low-Level CIM & TRIM Engine..." -ForegroundColor Cyan
    Start-Process powershell.exe -ArgumentList "-NoProfile -ExecutionPolicy Bypass -File `"$PSCommandPath`"" -Verb RunAs
    Exit
}

Write-Host "==========================================================" -ForegroundColor DarkGray
Write-Host "       ◈ ONYX SYSTEM SUITE v5.0 (TITANIUM ENGINE)        " -ForegroundColor White
Write-Host "==========================================================" -ForegroundColor DarkGray

# Check Node.js
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "[!] Node.js not detected. Please install Node.js (v18+) from https://nodejs.org" -ForegroundColor Red
    Pause
    Exit
}

# Install dependencies if node_modules missing
if (-not (Test-Path "node_modules")) {
    Write-Host "[*] Installing Onyx Electron Runtime Engine..." -ForegroundColor Yellow
    npm install
}

Write-Host "[*] Initializing Onyx Pitch-Black OLED UI & Controller..." -ForegroundColor Green
npm start
