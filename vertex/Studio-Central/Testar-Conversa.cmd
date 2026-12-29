@echo off
chcp 65001 >nul
title Teste com a Cora
cd /d "%~dp0"
node --no-warnings testar-conversa.mjs
if errorlevel 1 pause
