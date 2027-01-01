@echo off
title AI Remotion Studio - Web Timeline Editor
cd /d "%~dp0"
echo Starting AI Remotion Studio Web Editor at http://127.0.0.1:4173 ...
start "" "http://127.0.0.1:4173"
node apps\studio-web\server.mjs
pause
