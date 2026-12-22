@echo off
set ELECTRON_RUN_AS_NODE=
cd /d "%~dp0"
start "" "%~dp0runtime\electron.exe" --no-sandbox --disable-gpu "%~dp0."
