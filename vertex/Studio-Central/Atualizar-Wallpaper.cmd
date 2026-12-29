@echo off
chcp 65001 >nul
title D27 papel de parede
powershell -NoProfile -Command "$p=(Get-Process Lively -ErrorAction SilentlyContinue | Select-Object -First 1).Path; if(-not $p){ Write-Host 'O Lively esta fechado. Abra o Lively e tente de novo.'; exit 1 }; foreach($m in 1,2){ Start-Process -FilePath $p -ArgumentList 'setwp','--file','reload','--monitor',$m; Start-Sleep -Seconds 2 }; Write-Host 'Pronto. As duas telas foram recarregadas.'"
if errorlevel 1 echo Nao deu certo. Feche o Lively perto do relogio e abra de novo.
timeout /t 6
