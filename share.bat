@echo off
SETLOCAL

REM -------------------------------
REM Start Next.js frontend in this window
REM -------------------------------
echo Starting Next.js frontend...
call npx next build
call npx next start -H 0.0.0.0 -p 3000

REM -------------------------------
REM Notes:
REM 1. Using 0.0.0.0 as host allows other devices on the same network to access the servers.
REM 2. Django runs on port 8000, frontend on 3000, LiveKit on 3001.
REM 3. Make sure your firewall allows these ports.
REM -------------------------------
pause