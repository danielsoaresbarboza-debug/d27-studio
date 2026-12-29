@echo off
cd /d "%~dp0"
node abrir-expediente.js
powershell.exe -NoProfile -File "%~dp0monitor-expediente.ps1"
