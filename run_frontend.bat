@echo off
title KisanSage AI - Frontend Client
echo ===============================================================
echo Starting KisanSage AI Frontend (Vite + React + Tailwind)...
echo ===============================================================

cd /d "%~dp0frontend"

if not exist node_modules (
    echo [INFO] node_modules not detected. Installing dependencies...
    npm install
)

echo Starting Vite development server on http://localhost:5173
npm run dev
pause
