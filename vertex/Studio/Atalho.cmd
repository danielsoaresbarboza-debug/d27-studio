@echo off
cd /d "%~dp0"
powershell.exe -NoProfile -Command "$shell=New-Object -ComObject WScript.Shell; $file=Join-Path ([Environment]::GetFolderPath('Desktop')) 'D27 Studio.lnk'; if(Test-Path -LiteralPath $file){Write-Output 'Atalho ja existente'; exit}; $shortcut=$shell.CreateShortcut($file); $shortcut.TargetPath=(Join-Path (Get-Location).Path 'Janela.cmd'); $shortcut.WorkingDirectory=(Get-Location).Path; $shortcut.WindowStyle=7; $shortcut.Save()"
