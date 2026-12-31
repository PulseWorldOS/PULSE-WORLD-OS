@echo off
title PulseEngine Tier 3 - Windows Auto-Start Toggle
set "STARTUP_DIR=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup"
set "SHORTCUT=%STARTUP_DIR%\PulseEngine-Tier3-Bridge.bat"

if exist "%SHORTCUT%" (
  del "%SHORTCUT%"
  echo Removed PulseEngine Tier 3 Bridge from Windows Startup.
) else (
  echo @echo off > "%SHORTCUT%"
  echo start /min "" "%~dp0START-PULSE-TIER3.bat" >> "%SHORTCUT%"
  echo Added PulseEngine Tier 3 Bridge to Windows Startup!
)
pause
