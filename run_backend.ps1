# KisanSage AI - Run Backend Server (PowerShell)
$Host.UI.RawUI.WindowTitle = "KisanSage AI - Backend"
Write-Host "===============================================================" -ForegroundColor Green
Write-Host "Starting KisanSage AI Backend Server (FastAPI + Uvicorn)..." -ForegroundColor Green
Write-Host "===============================================================" -ForegroundColor Green

$RootPath = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $RootPath

$VenvPython = Join-Path $RootPath "venv\Scripts\python.exe"
if (Test-Path $VenvPython) {
    & $VenvPython -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
} else {
    Write-Warning "Virtual environment not found. Using system python."
    python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
}
