@echo off
cd /d "%~dp0"
node wallpaper\windows.mjs preview
if not errorlevel 1 start "" "http://127.0.0.1:42735/panorama"
if not errorlevel 1 start "" "http://127.0.0.1:42735/vertical"
pause
