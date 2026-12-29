@echo off
chcp 65001 >nul
title D27 atualizar
cd /d "%~dp0"
node --no-warnings atualizar.mjs agora
if errorlevel 1 pause
timeout /t 5
