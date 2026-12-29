@echo off
chcp 65001 >nul
title D27 Central
cd /d "%~dp0"
node --no-warnings ligar-tudo.mjs
pause
