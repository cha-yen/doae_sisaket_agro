@echo off
chcp 65001 >nul
cd /d "%~dp0"
title DOAE Sisaket Agro Data Center (Dev Server)
echo ============================================================
echo   DOAE Sisaket Agro Data Center - Local Development Server
echo   URL: http://localhost:5173/
echo ============================================================
echo.
if not exist "node_modules" (
  echo [INFO] Installing dependencies...
  call npm install
)
call npm run dev
pause
