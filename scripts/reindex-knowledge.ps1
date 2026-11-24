param(
    [switch]$Force,
    [int]$PostgresPort = 5435,
    [int]$OllamaPort = 11434
)

$ErrorActionPreference = "Stop"
$TwinRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$BackendDir = Join-Path $TwinRoot "backend"
$VenvPython = Join-Path $BackendDir ".venv\Scripts\python.exe"

if (-not (Test-Path $VenvPython)) {
    throw "Backend venv missing. Run .\scripts\setup-local.ps1 first."
}

Push-Location $BackendDir
try {
    $env:DATABASE_URL = "postgresql+psycopg://twin:twin_local_dev@127.0.0.1:$PostgresPort/twin_db"
    $env:OLLAMA_BASE_URL = "http://127.0.0.1:$OllamaPort"
    if ($Force) {
        & $VenvPython -m app.rag.indexer --force
    } else {
        & $VenvPython -m app.rag.indexer
    }
} finally {
    Pop-Location
}
