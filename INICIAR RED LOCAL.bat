@echo off
title Control Prestamos - Servidor Local
color 0A

cd /d "%~dp0"

echo ==========================================
echo       SISTEMA CONTROL PRESTAMOS
echo ==========================================
echo.
echo Iniciando servidor...
echo.

npm run dev -- --host 0.0.0.0 --port 5173 --strictPort

pause