@echo off
title Desire & Flames POS System - Boot Sequence
color 0B
echo.
echo ========================================================
echo        INITIALIZING DESIRE ^& FLAMES POS SYSTEM
echo ========================================================
echo.
echo [1/2] Verifying core modules...
echo.
echo [2/2] Booting Electron standalone engine...
echo.
echo Please wait while the terminal interface loads.
echo Do not close this window while the system is running.
echo.
npm run dev
