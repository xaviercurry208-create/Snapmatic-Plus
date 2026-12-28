@echo off
setlocal EnableExtensions DisableDelayedExpansion
title Snapmatic+ 1.1.1 startup repair - Uninstall
echo Restoring the old plugins can bring back the startup crash.
choice /M "Restore the old versions before uninstalling"
if errorlevel 2 exit /b 1
set "runner=%USERPROFILE%\Downloads\vodka-win64"
if not "%~1"=="" set "runner=%~f1"
if not exist "%~dp0Setup.ps1" (
 echo Extract the whole Snapmatic-Plus-1.1.1-Startup-Fix.zip first.
 pause
 exit /b 1
)
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -ExecutionPolicy RemoteSigned -File "%~dp0Setup.ps1" -Mode Uninstall -Runner "%runner%"
set "result=%errorlevel%"
echo.
pause
exit /b %result%
