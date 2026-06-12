@echo off
title ZAVERA - Fashion Brand
color 0A

echo.
echo  ================================
echo     ZAVERA - Fashion Brand
echo  ================================
echo.

cd /d "%~dp0backend"

echo  [1/2] Menginstall dependencies...
call npm install

echo.
echo  [2/2] Menjalankan server...
echo.
echo  Website  : http://localhost:3000
echo  Admin    : http://localhost:3000/admin
echo  Password : zavera123
echo.
echo  Tekan Ctrl+C untuk berhenti.
echo  ================================
echo.

node server.js

pause
