@echo off
chcp 65001 >nul
cd /d "%~dp0"
node --no-warnings windows.mjs abrir
if errorlevel 1 pause
