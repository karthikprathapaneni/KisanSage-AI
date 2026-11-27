@echo off
title KisanSage AI - Master Launcher
echo ===============================================================
echo            KisanSage AI - System Orchestration Launcher
echo ===============================================================
echo.
echo 1. Launching Backend Server (FastAPI on http://127.0.0.1:8000)...
start "KisanSage AI - Backend" cmd /k "call "%~dp0run_backend.bat""

echo.
echo 2. Launching Frontend Server (Vite on http://localhost:5173)...
start "KisanSage AI - Frontend" cmd /k "call "%~dp0run_frontend.bat""

echo.
echo Waiting 4 seconds for servers to initialize...
timeout /t 4 /nobreak >nul

echo 3. Opening KisanSage AI in your default browser...
start http://localhost:5173

echo.
echo ===============================================================
echo KisanSage AI is now running!
echo - Frontend UI: http://localhost:5173
echo - Backend API: http://127.0.0.1:8000
echo - Swagger Docs: http://127.0.0.1:8000/docs
echo ===============================================================
echo Keep the backend and frontend terminal windows open while using the app.
pause
