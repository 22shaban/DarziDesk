$ErrorActionPreference = "Stop"

$RootDir = Split-Path -Parent $PSScriptRoot
$BackendDir = Join-Path $RootDir "backend"
$FrontendDir = Join-Path $RootDir "frontend"
$VenvDir = Join-Path $BackendDir ".venv"
$VenvPython = Join-Path $VenvDir "Scripts\python.exe"

Write-Host "=== DarziDesk 2.0 Standalone .exe Builder ===" -ForegroundColor Cyan

# 1. Ensure backend/.venv exists
if (-not (Test-Path $VenvPython)) {
    python -m venv $VenvDir
    & $VenvPython -m pip install -r (Join-Path $BackendDir "requirements.txt")
}

# 2. Ensure PyInstaller is installed in backend/.venv
& $VenvPython -m pip install pyinstaller

# 3. Build frontend/dist
Push-Location $FrontendDir
if (-not (Test-Path (Join-Path $FrontendDir "node_modules"))) {
    npm install
}
npm run build
Pop-Location

# 4. Bundle desktop.py + frontend/dist + backend/ into dist/DarziDesk.exe
Set-Location $RootDir
& $VenvPython -m PyInstaller `
    --noconfirm `
    --onefile `
    --windowed `
    --name "DarziDesk" `
    --paths $BackendDir `
    --add-data "frontend\dist;frontend\dist" `
    --add-data "backend;backend" `
    desktop.py

Write-Host "Standalone executable created at: dist\DarziDesk.exe" -ForegroundColor Green
