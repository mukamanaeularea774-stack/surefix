@echo off
echo Starting SureFix Development Servers...
echo.

echo Starting Backend (port 5000)...
start "Backend" cmd /k "cd /d d:\surefix\backend && npm run dev"

echo Starting Frontend (port 3000)...
start "Frontend" cmd /k "cd /d d:\surefix\frontend && npm run dev"

echo.
echo Both servers should be starting up!
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
pause
