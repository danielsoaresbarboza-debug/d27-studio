@echo off
chcp 65001 >nul
title D27 nuvem
cd /d "%~dp0"
node --no-warnings ligar-nuvem.mjs %1
pause
