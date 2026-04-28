@echo off
echo Starting RealityGuard AI...

echo.
echo Starting Backend Server...
start cmd /k "python -m uvicorn backend.app:app --reload"

echo.
echo Starting Frontend Server...
start cmd /k "cd frontend && npm run dev"

echo.
echo Both servers are starting. You can close this window now.
