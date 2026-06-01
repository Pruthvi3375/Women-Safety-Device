# Women Safety — Dashboard setup (Windows PowerShell)
$ErrorActionPreference = "Stop"
Set-Location "$PSScriptRoot\..\dashboard"

if (-not (Test-Path ".env.local")) {
  Copy-Item ".env.local.example" ".env.local"
  Write-Host "Created dashboard/.env.local from .env.local.example"
}

npm install --legacy-peer-deps
Write-Host ""
Write-Host "Dashboard ready. Start with: npm run dev"
