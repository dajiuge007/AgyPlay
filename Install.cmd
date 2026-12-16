@echo off
setlocal
title AgyPlay - Windows Setup
echo AgyPlay  /  Install or update for the current Windows user
echo.
echo This sets up a desktop launcher for Antigravity with Mini Games.
echo It uses a random local debugging port. Only use it on a trusted PC.
echo.
rem Find the installer in a source checkout or an extracted release.
set "setup=%~dp0Install.ps1"
if not exist "%setup%" set "setup=%~dp0AgyPlay\Install.ps1"
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -ExecutionPolicy RemoteSigned -File "%setup%" -Quick
if errorlevel 1 (
    echo.
    echo Setup failed. See the installation help at https://github.com/legend-yx/AgyPlay
    pause
    exit /b 1
)
echo.
echo Setup complete. You can close this window.
pause
