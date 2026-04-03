@echo off
cd /d %~dp0
REM Start PlanSphere Local Development Server
REM This script starts the database in Docker and the web server locally

echo ====================================
echo  PlanSphere Local Development
echo ====================================
echo.

echo Checking Docker database...
docker ps --filter "name=plansphereai-db" >nul 2>&1
if errorlevel 1 (
    echo Starting database container...
    docker-compose up -d db
    echo Waiting for database to be ready...
    timeout /t 5 /nobreak >nul
) else (
    echo Database is already running
)

echo.
echo Stopping Docker web container if running...
docker stop plansphereai-web-1 >nul 2>&1

echo.
echo ====================================
echo  Starting server on port 8000
echo  URL: http://localhost:8000
echo  Press Ctrl+C to stop
echo ====================================
echo.

REM Set environment variables and start server
set DATABASE_URL=postgresql+psycopg2://plansphere:plansphere@localhost:5432/plansphere
set SECRET_KEY=dev-secret-change-me-please
set JWT_ALGORITHM=HS256
set ACCESS_TOKEN_EXPIRE_MINUTES=1440

..\Roshanenv\Scripts\python.exe -m uvicorn backend.app.main:app --reload --host 0.0.0.0 --port 8000
