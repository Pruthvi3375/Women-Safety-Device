# Women Safety — Backend setup (Windows PowerShell)
$ErrorActionPreference = "Stop"
Set-Location "$PSScriptRoot\..\backend"

if (-not (Test-Path ".env")) {
  Copy-Item ".env.example" ".env"
  Write-Host "Created backend/.env from .env.example"
}

npm install
npm run setup
Write-Host ""
Write-Host "Backend ready. Start with: npm run dev"
