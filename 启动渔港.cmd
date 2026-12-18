@echo off
setlocal
cd /d "%~dp0"
where.exe node.exe >nul 2>nul
if errorlevel 1 (
  echo Please install Node.js or serve this folder over localhost.
  pause
  exit /b 1
)
node.exe "%~dp0server.cjs"
if errorlevel 1 pause
