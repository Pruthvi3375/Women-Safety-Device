# Women Safety — Mobile setup (Windows PowerShell)
$ErrorActionPreference = "Stop"
Set-Location "$PSScriptRoot\..\mobile"

if (-not (Test-Path ".env")) {
  Copy-Item ".env.example" ".env"
  Write-Host "Created mobile/.env from .env.example"
  Write-Host "IMPORTANT: For Expo Go on a physical Android phone, edit .env and set your PC LAN IP."
}

node scripts/ensure-assets.mjs
npm install --legacy-peer-deps
Write-Host ""
Write-Host "Mobile ready. Start with: npm start"
