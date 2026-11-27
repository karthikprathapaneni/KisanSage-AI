@echo off
title KisanSage AI - One-Click Environment Setup
echo ===============================================================
echo            KisanSage AI - Environment Installation Setup
echo ===============================================================
echo.

cd /d "%~dp0"

echo [1/4] Checking Python installation...
python --version
if %errorlevel% neq 0 (
    echo [ERROR] Python is not installed or not in PATH! Please install Python 3.10+
    pause
    exit /b 1
)

echo.
echo [2/4] Setting up Python Virtual Environment (venv)...
if not exist venv (
    python -m venv venv
    echo Virtual environment created.
) else (
    echo Virtual environment already exists.
)

call venv\Scripts\activate.bat
echo Installing backend Python dependencies...
python -m pip install --upgrade pip
pip install -r backend\requirements.txt

echo.
echo [3/4] Setting up Frontend Dependencies (npm)...
cd frontend
if not exist node_modules (
    call npm install
) else (
    echo Frontend node_modules already exists.
)

echo Building production frontend bundle for verification...
call npm run build
cd ..

echo.
echo [4/4] Environment verification...
if not exist backend\.env (
    copy backend\.env.example backend\.env
    echo Created backend\.env from template.
)

echo.
echo ===============================================================
echo Setup completed successfully!
echo You can now start the entire application by running:
echo   run_all.bat
echo ===============================================================
pause
