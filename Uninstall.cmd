@echo off
setlocal
title AgyPlay - Uninstall
echo This stops Mini Games and removes AgyPlay. Scores and settings are kept.
echo Finish your current game first.
rem Require confirmation before running the packaged uninstaller.
"%SystemRoot%\System32\choice.exe" /C YN /N /M "Uninstall AgyPlay? [Y/N] "
if errorlevel 2 exit /b 0
if not errorlevel 1 exit /b 1
set "setup=%~dp0Uninstall.ps1"
if not exist "%setup%" set "setup=%~dp0AgyPlay\Uninstall.ps1"
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -ExecutionPolicy RemoteSigned -File "%setup%"
if errorlevel 1 (
    echo Uninstall failed. See https://github.com/legend-yx/AgyPlay for help.
    pause
    exit /b 1
)
pause
