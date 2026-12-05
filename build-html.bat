@echo off
setlocal
set "PATH=%~dp0.tools\node;%PATH%"
cd /d "%~dp0"
npm run build:single
echo.
echo 单文件版本已生成于 dist-single\index.html
pause
