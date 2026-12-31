@echo off
title PulseEngine OS - Tier 3 FlashCUA Desktop Bridge
color 0B
echo ====================================================================
echo   PULSEENGINE OS - TIER 3 FLASHCUA DESKTOP BRIDGE (WINDOWS)
echo   Localhost Only (127.0.0.1:47821) - 100%% AMD/WebGPU Compatible
echo ====================================================================
echo.

where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
  echo [ERROR] Node.js 18+ is required to run the Tier 3 Desktop Bridge.
  echo Download Node.js LTS free from: https://nodejs.org/
  echo.
  pause
  exit /b 1
)

cd /d "%~dp0"
node pulse-bridge-server.mjs %*
echo.
pause
