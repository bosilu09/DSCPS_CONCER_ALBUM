@echo off
cd /d "%~dp0"
set NODE_EXE=%APPDATA%\Antigravity\bin\agy-node.cmd
if exist "%NODE_EXE%" (
  "%NODE_EXE%" server.js
) else (
  node server.js
)
pause
