param(
    [int]$PostgresPort = 5435,
    [int]$OllamaPort = 11434,
    [switch]$SkipModelPull
)

$ErrorActionPreference = "Stop"
$TwinRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$BackendDir = Join-Path $TwinRoot "backend"
$FrontendDir = Join-Path $TwinRoot "frontend"
$VenvPython = Join-Path $BackendDir ".venv\Scripts\python.exe"

Write-Host "=== TWIN 2.0 Local Setup ===" -ForegroundColor Cyan

# 1. Verify required tools
foreach ($tool in @("python", "node", "npm", "docker")) {
    if (-not (Get-Command $tool -ErrorAction SilentlyContinue)) {
        throw "Required dependency '$tool' was not found in PATH."
    }
}

# 2. Copy missing .env files from .env.example (never overwrite existing secrets)
$envPairs = @(
    @{ Example = (Join-Path $TwinRoot ".env.example"); Target = (Join-Path $TwinRoot ".env") },
    @{ Example = (Join-Path $BackendDir ".env.example"); Target = (Join-Path $BackendDir ".env") },
    @{ Example = (Join-Path $FrontendDir ".env.example"); Target = (Join-Path $FrontendDir ".env.local") }
)
foreach ($pair in $envPairs) {
    if ((Test-Path $pair.Example) -and -not (Test-Path $pair.Target)) {
        Copy-Item $pair.Example $pair.Target
        Write-Host "Created $($pair.Target) from template."
    } else {
        Write-Host "Preserved existing $($pair.Target)."
    }
}

# 3. Create or repair Python virtual environment
$needVenv = $false
if (-not (Test-Path $VenvPython)) {
    $needVenv = $true
} else {
    try {
        & $VenvPython --version | Out-Null
        if ($LASTEXITCODE -ne 0) { $needVenv = $true }
    } catch {
        $needVenv = $true
    }
}

if ($needVenv) {
    $venvDir = Join-Path $BackendDir ".venv"
    if (Test-Path $venvDir) { Remove-Item -Recurse -Force $venvDir }
    Write-Host "Creating Python virtual environment at $venvDir..."
    python -m venv $venvDir
}

Write-Host "Installing backend Python dependencies..."
& $VenvPython -m pip install -r (Join-Path $BackendDir "requirements.txt")

# 4. Install frontend dependencies if missing
if (-not (Test-Path (Join-Path $FrontendDir "node_modules"))) {
    Write-Host "Installing frontend npm dependencies..."
    Push-Location $FrontendDir
    try {
        npm install
    } finally {
        Pop-Location
    }
}

# 5. Generate updated CV PDF
Write-Host "Generating updated CV PDF..."
& $VenvPython (Join-Path $BackendDir "scripts\generate_cv_pdf.py")

# 6. Start Docker PostgreSQL + pgvector (and Ollama if 11434 is not already served)
Push-Location $TwinRoot
try {
    $env:POSTGRES_PORT = "$PostgresPort"
    $env:OLLAMA_PORT = "$OllamaPort"
    Write-Host "Starting PostgreSQL + pgvector container..."
    docker compose up -d postgres

    $ollamaServing = $false
    try {
        Invoke-RestMethod -Uri "http://127.0.0.1:$OllamaPort/api/tags" -TimeoutSec 2 | Out-Null
        $ollamaServing = $true
        Write-Host "Detected active Ollama service on http://127.0.0.1:$OllamaPort."
    } catch {
        $ollamaServing = $false
    }

    if (-not $ollamaServing) {
        Write-Host "Starting containerized Ollama service on http://127.0.0.1:$OllamaPort..."
        docker compose --profile ollama up -d ollama
        Start-Sleep -Seconds 3
    }

    if (-not $SkipModelPull) {
        $useContainerOllama = $false
        $runningOllama = docker ps --filter "name=twin-ollama" --format "{{.Names}}" 2>$null
        if ($runningOllama -match "twin-ollama") { $useContainerOllama = $true }

        foreach ($model in @("nomic-embed-text", "qwen2.5:3b")) {
            Write-Host "Ensuring Ollama model '$model' is available..."
            if ($useContainerOllama) {
                docker exec twin-ollama ollama pull $model
            } elseif (Get-Command ollama -ErrorAction SilentlyContinue) {
                ollama pull $model
            }
        }
    }
} finally {
    Pop-Location
}

# 7. Run Alembic migrations, legacy JSON/JSONL import, and RAG indexing
Push-Location $BackendDir
try {
    $env:DATABASE_URL = "postgresql+psycopg://twin:twin_local_dev@127.0.0.1:$PostgresPort/twin_db"
    $env:OLLAMA_BASE_URL = "http://127.0.0.1:$OllamaPort"
    Write-Host "Running Alembic migrations..."
    & $VenvPython -m alembic upgrade head

    Write-Host "Migrating legacy memory records..."
    & $VenvPython -m app.db.migrate_legacy

    Write-Host "Indexing knowledge base..."
    & $VenvPython -m app.rag.indexer --force
} finally {
    Pop-Location
}

Write-Host "=== TWIN 2.0 Setup Complete ===" -ForegroundColor Green
