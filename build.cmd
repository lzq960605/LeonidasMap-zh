@echo off
cd /d "%~dp0"
powershell.exe -NoProfile -Command "& ([scriptblock]::Create([IO.File]::ReadAllText((Resolve-Path ./zh/build.ps1))))"
if errorlevel 1 (echo Build failed. & pause & exit /b 1)
pause
