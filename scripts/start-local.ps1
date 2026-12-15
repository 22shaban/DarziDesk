$ErrorActionPreference = "Stop"

$RootDir = Split-Path -Parent $PSScriptRoot
$BackendDir = Join-Path $RootDir "backend"
$FrontendDir = Join-Path $RootDir "frontend"
$VenvDir = Join-Path $BackendDir ".venv"
$VenvPython = Join-Path $VenvDir "Scripts\python.exe"
$DbPath = Join-Path $BackendDir "darzidesk.db"

Write-Host "=== DarziDesk 2.0 Local Launcher ===" -ForegroundColor Cyan

# 1. Ensure backend/.venv exists and requirements are installed
if (-not (Test-Path $VenvPython)) {
    Write-Host "Creating Python virtual environment at backend\.venv..." -ForegroundColor Yellow
    python -m venv $VenvDir
    & $VenvPython -m pip install -r (Join-Path $BackendDir "requirements.txt")
}

# 2. Seed SQLite database if not yet present
if (-not (Test-Path $DbPath)) {
    Write-Host "Seeding initial SQLite database at backend\darzidesk.db..." -ForegroundColor Yellow
    & $VenvPython (Join-Path $BackendDir "seed.py")
}

# 3. Ensure frontend dependencies are installed
if (-not (Test-Path (Join-Path $FrontendDir "node_modules"))) {
    Write-Host "Installing frontend dependencies..." -ForegroundColor Yellow
    Push-Location $FrontendDir
    npm install
    Pop-Location
}

# 4. Start Flask backend and Vite frontend in separate windows
Write-Host "Starting Flask backend (http://localhost:5000)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$RootDir'; & '$VenvPython' 'backend\app.py'"

Write-Host "Starting Vite frontend (http://localhost:5173)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$FrontendDir'; npm run dev"

Start-Sleep -Seconds 3
Write-Host "Opening http://localhost:5173 in default browser..." -ForegroundColor Cyan
Start-Process "http://localhost:5173"
