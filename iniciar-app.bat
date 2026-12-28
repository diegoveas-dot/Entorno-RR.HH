@echo off
title App Administracion - Liceo Javiera Carrera
cd /d "%~dp0"

echo Iniciando servidor de base de datos (SQLite)...
start "Base de Datos SQLite (Puerto 3001)" cmd /k "node server.js"

timeout /t 2 /nobreak >nul

echo Iniciando aplicacion web (Puerto 3000)...
start "Pagina Web Vite (Puerto 3000)" cmd /k "npm run dev"

timeout /t 3 /nobreak >nul
start http://localhost:3000
