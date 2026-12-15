$ErrorActionPreference = "Stop"

$RootDir = Split-Path -Parent $PSScriptRoot
$BackendDir = Join-Path $RootDir "backend"
$FrontendDir = Join-Path $RootDir "frontend"
$VenvDir = Join-Path $BackendDir ".venv"
$VenvPython = Join-Path $VenvDir "Scripts\python.exe"
$DistIndex = Join-Path $FrontendDir "dist\index.html"

Write-Host "=== DarziDesk 2.0 Desktop Launcher ===" -ForegroundColor Cyan

# 1. Ensure backend/.venv exists and requirements (including pywebview) are installed
if (-not (Test-Path $VenvPython)) {
    Write-Host "Creating Python virtual environment at backend\.venv..." -ForegroundColor Yellow
    python -m venv $VenvDir
    & $VenvPython -m pip install -r (Join-Path $BackendDir "requirements.txt")
} else {
    $hasWebview = & $VenvPython -c "import webview" 2>$null
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Installing updated backend requirements..." -ForegroundColor Yellow
        & $VenvPython -m pip install -r (Join-Path $BackendDir "requirements.txt")
    }
}

# 2. Build frontend/dist if missing or outdated
$needsBuild = -not (Test-Path $DistIndex)
if (-not $needsBuild) {
    $distTime = (Get-Item $DistIndex).LastWriteTime
    $latestSrc = Get-ChildItem -Path (Join-Path $FrontendDir "src") -Recurse -File |
        Sort-Object LastWriteTime -Descending |
        Select-Object -First 1
    if ($latestSrc -and $latestSrc.LastWriteTime -gt $distTime) {
        $needsBuild = $true
    }
}

if ($needsBuild) {
    Write-Host "Building frontend production bundle (frontend\dist)..." -ForegroundColor Yellow
    Push-Location $FrontendDir
    if (-not (Test-Path (Join-Path $FrontendDir "node_modules"))) {
        npm install
    }
    npm run build
    Pop-Location
}

# 3. Launch native PyWebView desktop window
Write-Host "Launching DarziDesk Desktop Window..." -ForegroundColor Green
Set-Location $RootDir
& $VenvPython (Join-Path $RootDir "desktop.py")
