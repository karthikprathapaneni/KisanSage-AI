@echo off
title KisanSage AI - Backend Server
echo ===============================================================
echo Starting KisanSage AI Backend Server (FastAPI + Uvicorn)...
echo ===============================================================

cd /d "%~dp0"

if exist venv\Scripts\activate.bat (
    call venv\Scripts\activate.bat
) else (
    echo [WARNING] venv not found. Using system Python...
)

echo Starting Uvicorn on http://127.0.0.1:8000
python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
pause
