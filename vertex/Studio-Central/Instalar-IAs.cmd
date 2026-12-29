@echo off
chcp 65001 >nul
title D27 - Instalar Ollama e Gemini
cd /d "%~dp0"
node --no-warnings instalar-ias.mjs
pause
