@echo off
setlocal EnableExtensions DisableDelayedExpansion
title Snapmatic+ 1.1.1 startup repair - Install
set "runner=%USERPROFILE%\Downloads\vodka-win64"
if not "%~1"=="" set "runner=%~f1"
if not exist "%~dp0Setup.ps1" (
 echo Extract the whole Snapmatic-Plus-1.1.1-Startup-Fix.zip first.
 pause
 exit /b 1
)
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -ExecutionPolicy RemoteSigned -File "%~dp0Setup.ps1" -Mode Install -Runner "%runner%"
set "result=%errorlevel%"
echo.
pause
exit /b %result%
