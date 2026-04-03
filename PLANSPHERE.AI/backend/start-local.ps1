# Start the PlanSphere development server locally
# This script:
# 1. Starts only the database in Docker (if not running)
# 2. Loads the local environment variables
# 3. Starts the web server using the Roshanenv Python environment

Set-Location $PSScriptRoot

Write-Host "=== PlanSphere Local Development Server ===" -ForegroundColor Cyan
Write-Host ""

# Check if database container is running
Write-Host "Checking database container..." -ForegroundColor Yellow
$dbContainer = docker ps --filter "name=plansphereai-db" --format "{{.Names}}"

if (-not $dbContainer) {
    Write-Host "Database container not running. Starting database only..." -ForegroundColor Yellow
    docker-compose up -d db
    Write-Host "Waiting for database to be ready..." -ForegroundColor Yellow
    Start-Sleep -Seconds 5
}
else {
    Write-Host "Database container is already running: $dbContainer" -ForegroundColor Green
}

# Stop the web container if it's running (to avoid port conflicts)
$webContainer = docker ps --filter "name=plansphereai-web" --format "{{.Names}}"
if ($webContainer) {
    Write-Host "Stopping Docker web container to avoid port conflicts..." -ForegroundColor Yellow
    docker stop $webContainer
}

Write-Host ""
Write-Host "Starting local web server on http://localhost:8000" -ForegroundColor Green
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Gray
Write-Host ""

# Load environment variables from .env.local
$envFile = Get-Content .env.local
foreach ($line in $envFile) {
    if ($line -match '^([^#].+?)=(.+)$') {
        $name = $matches[1].Trim()
        $value = $matches[2].Trim()
        [Environment]::SetEnvironmentVariable($name, $value, "Process")
    }
}

# Start the server using Roshanenv
& ..\Roshanenv\Scripts\python.exe -m uvicorn backend.app.main:app --reload --host 0.0.0.0 --port 8000
