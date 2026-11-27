# KisanSage AI - Run Frontend Client (PowerShell)
$Host.UI.RawUI.WindowTitle = "KisanSage AI - Frontend"
Write-Host "===============================================================" -ForegroundColor Green
Write-Host "Starting KisanSage AI Frontend (Vite + React + Tailwind)..." -ForegroundColor Green
Write-Host "===============================================================" -ForegroundColor Green

$RootPath = Split-Path -Parent $MyInvocation.MyCommand.Path
$FrontendPath = Join-Path $RootPath "frontend"
Set-Location $FrontendPath

if (-not (Test-Path (Join-Path $FrontendPath "node_modules"))) {
    Write-Host "[INFO] Installing npm dependencies..." -ForegroundColor Yellow
    npm install
}

npm run dev
