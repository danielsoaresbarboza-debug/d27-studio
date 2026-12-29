@echo off
cd /d "%~dp0"
powershell.exe -NoProfile -Command "Add-Type -AssemblyName System.Windows.Forms; $screen=[System.Windows.Forms.Screen]::AllScreens | Where-Object {$_.Bounds.Height -gt $_.Bounds.Width} | Select-Object -First 1; if(!$screen){$screen=[System.Windows.Forms.Screen]::PrimaryScreen}; $area=$screen.WorkingArea; node janela.js $area.X $area.Y $area.Width $area.Height"
if errorlevel 1 pause
powershell.exe -NoProfile -File "%~dp0monitor.ps1"
