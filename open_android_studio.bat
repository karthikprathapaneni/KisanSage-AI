@echo off
title KisanSage AI - Open Android Studio
echo ===============================================================
echo Opening KisanSage AI Android Project in Android Studio...
echo ===============================================================

cd /d "%~dp0frontend"
npx cap open android
pause
