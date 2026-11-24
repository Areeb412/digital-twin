param(
    [switch]$SkipFrontendBuild
)

$ErrorActionPreference = "Stop"
$TwinRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$BackendDir = Join-Path $TwinRoot "backend"
$FrontendDir = Join-Path $TwinRoot "frontend"
$VenvPython = Join-Path $BackendDir ".venv\Scripts\python.exe"

Write-Host "=== Running TWIN 2.0 Backend Tests ===" -ForegroundColor Cyan
Push-Location $BackendDir
try {
    & $VenvPython -m pytest -v
    if ($LASTEXITCODE -ne 0) { throw "Backend pytest failed." }
} finally {
    Pop-Location
}

Write-Host "=== Running TWIN 2.0 Frontend Lint & Build ===" -ForegroundColor Cyan
Push-Location $FrontendDir
try {
    npm run lint
    if ($LASTEXITCODE -ne 0) { throw "Frontend lint failed." }
    if (-not $SkipFrontendBuild) {
        npm run build
        if ($LASTEXITCODE -ne 0) { throw "Frontend build failed." }
    }
} finally {
    Pop-Location
}

Write-Host "=== All Automated Checks Passed ===" -ForegroundColor Green
