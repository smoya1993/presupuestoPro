@echo off
chcp 65001 >nul
title PresupuestosPro
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 goto sin_node

set "NODE_MAYOR="
for /f "delims=" %%v in ('node -p "process.versions.node.split('.')[0]"') do set "NODE_MAYOR=%%v"
if not defined NODE_MAYOR goto sin_node
if %NODE_MAYOR% LSS 24 goto node_antiguo

rem Abre el navegador cuando el servidor ya está escuchando (unos segundos después).
start "" /min cmd /c "ping -n 3 127.0.0.1 >nul & start http://localhost:3210"

node servidor/servidor.js
echo.
pause
exit /b

:sin_node
echo.
echo  Para usar PresupuestosPro necesitas instalar Node.js (versión 24 o superior).
echo  Descárgalo de https://nodejs.org (elige la versión LTS), instálalo con las
echo  opciones por defecto y vuelve a hacer doble clic en este archivo.
echo.
pause
exit /b 1

:node_antiguo
echo.
echo  Tienes instalada una versión antigua de Node.js (%NODE_MAYOR%).
echo  PresupuestosPro necesita la versión 24 o superior.
echo  Descarga la versión LTS de https://nodejs.org, instálala y vuelve a hacer
echo  doble clic en este archivo.
echo.
pause
exit /b 1
