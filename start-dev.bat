@echo off
setlocal
set "PATH=%~dp0.tools\node;%PATH%"
cd /d "%~dp0"
npm run dev -- --open
