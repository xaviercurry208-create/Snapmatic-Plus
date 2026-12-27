@echo off
setlocal EnableExtensions DisableDelayedExpansion
title Snapmatic+ 1.1 mobile update - Uninstall
set "runner=%USERPROFILE%\Downloads\vodka-win64"
if not "%~1"=="" set "runner=%~f1"
if not exist "%~dp0Setup.ps1" (
 echo Extract the whole Snapmatic-Plus-1.1-Mobile-Update.zip first.
 pause
 exit /b 1
)
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -ExecutionPolicy RemoteSigned -File "%~dp0Setup.ps1" -Mode Uninstall -Runner "%runner%"
set "result=%errorlevel%"
echo.
pause
exit /b %result%
