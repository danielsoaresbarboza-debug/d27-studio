@echo off
chcp 65001 >nul
title Instalar o Jarvis
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Nao achei o Node.js, que o Vertex tambem usa.
  pause
  exit /b 1
)
node --no-warnings instalar.mjs
if errorlevel 1 (
  pause
  exit /b 1
)
node --no-warnings hermes-gratis.mjs
pause
