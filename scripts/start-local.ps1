param(
    [int]$FrontendPort = 3000,
    [int]$BackendPort = 8000,
    [int]$PostgresPort = 5435,
    [int]$OllamaPort = 11434,
    [switch]$AutoSelectFreePorts
)

$ErrorActionPreference = "Stop"
$TwinRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$BackendDir = Join-Path $TwinRoot "backend"
$FrontendDir = Join-Path $TwinRoot "frontend"
$VenvPython = Join-Path $BackendDir ".venv\Scripts\python.exe"
$StateFile = Join-Path $TwinRoot ".local-run.json"
$LogDir = Join-Path $TwinRoot ".local-logs"
New-Item -ItemType Directory -Force -Path $LogDir | Out-Null

function Test-PortInUse {
    param([int]$Port)
    $conn = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($conn) { return $conn }
    try {
        $client = New-Object System.Net.Sockets.TcpClient
        $ar = $client.BeginConnect("127.0.0.1", $Port, $null, $null)
        $ok = $ar.AsyncWaitHandle.WaitOne(250, $false)
        if ($ok -and $client.Connected) {
            $client.Close()
            return @{ OwningProcess = 0 }
        }
        $client.Close()
    } catch {}
    return $null
}

function Find-FreePort {
    param([int]$StartPort)
    $p = $StartPort
    while (Test-PortInUse -Port $p) {
        $p++
    }
    return $p
}

if (-not (Test-Path $VenvPython)) {
    throw "Backend venv missing. Run .\scripts\setup-local.ps1 first."
}

# Check port conflicts for Backend & Frontend
$beConflict = Test-PortInUse -Port $BackendPort
if ($beConflict) {
    if ($AutoSelectFreePorts) {
        $newPort = Find-FreePort -StartPort ($BackendPort + 5)
        Write-Warning "Port $BackendPort is already in use (PID $($beConflict.OwningProcess)). Using free backend port $newPort."
        $BackendPort = $newPort
    } else {
        throw "Backend port $BackendPort is already in use (PID $($beConflict.OwningProcess)). Stop the conflicting process or rerun with -AutoSelectFreePorts."
    }
}

$feConflict = Test-PortInUse -Port $FrontendPort
if ($feConflict) {
    if ($AutoSelectFreePorts) {
        $newPort = Find-FreePort -StartPort ($FrontendPort + 5)
        Write-Warning "Port $FrontendPort is already in use (PID $($feConflict.OwningProcess)). Using free frontend port $newPort."
        $FrontendPort = $newPort
    } else {
        throw "Frontend port $FrontendPort is already in use (PID $($feConflict.OwningProcess)). Stop the conflicting process or rerun with -AutoSelectFreePorts."
    }
}

# Start Docker PostgreSQL & Ollama if needed
Push-Location $TwinRoot
try {
    $env:POSTGRES_PORT = "$PostgresPort"
    $env:OLLAMA_PORT = "$OllamaPort"
    docker compose up -d postgres | Out-Null

    $ollamaUp = $false
    try {
        Invoke-RestMethod -Uri "http://127.0.0.1:$OllamaPort/api/tags" -TimeoutSec 2 | Out-Null
        $ollamaUp = $true
    } catch {}

    if (-not $ollamaUp) {
        docker compose --profile ollama up -d ollama | Out-Null
    }
} finally {
    Pop-Location
}

# Wait briefly for PostgreSQL
for ($i = 0; $i -lt 15; $i++) {
    $pgReady = docker exec twin-postgres pg_isready -U twin -d twin_db 2>$null
    if ($LASTEXITCODE -eq 0) { break }
    Start-Sleep -Seconds 1
}

# Launch Backend (FastAPI)
$backendOut = Join-Path $LogDir "backend.out.log"
$backendErr = Join-Path $LogDir "backend.err.log"
$env:DATABASE_URL = "postgresql+psycopg://twin:twin_local_dev@127.0.0.1:$PostgresPort/twin_db"
$env:OLLAMA_BASE_URL = "http://127.0.0.1:$OllamaPort"
$env:CORS_ORIGINS = "http://localhost:$FrontendPort,http://127.0.0.1:$FrontendPort,http://localhost:3000,http://127.0.0.1:3000"
$env:HOST = "127.0.0.1"
$env:PORT = "$BackendPort"

$beProc = Start-Process -FilePath $VenvPython `
    -ArgumentList "-m", "uvicorn", "app.main:app", "--host", "127.0.0.1", "--port", "$BackendPort" `
    -WorkingDirectory $BackendDir `
    -RedirectStandardOutput $backendOut `
    -RedirectStandardError $backendErr `
    -WindowStyle Hidden `
    -PassThru

# Wait for backend health
$beHealthy = $false
for ($i = 0; $i -lt 30; $i++) {
    try {
        $h = Invoke-RestMethod -Uri "http://127.0.0.1:$BackendPort/health" -TimeoutSec 2
        if ($h.status -eq "healthy") { $beHealthy = $true; break }
    } catch {}
    Start-Sleep -Seconds 1
}
if (-not $beHealthy) {
    Write-Warning "Backend did not respond healthy within 30s. Check $backendErr"
}

# Launch Frontend (Next.js)
$frontendOut = Join-Path $LogDir "frontend.out.log"
$frontendErr = Join-Path $LogDir "frontend.err.log"
$env:NEXT_PUBLIC_API_URL = "http://127.0.0.1:$BackendPort"
$nextBin = Join-Path $FrontendDir "node_modules\.bin\next.cmd"

$feProc = Start-Process -FilePath "cmd.exe" `
    -ArgumentList "/c", "`"$nextBin`" dev -H 127.0.0.1 -p $FrontendPort" `
    -WorkingDirectory $FrontendDir `
    -RedirectStandardOutput $frontendOut `
    -RedirectStandardError $frontendErr `
    -WindowStyle Hidden `
    -PassThru

$feHealthy = $false
for ($i = 0; $i -lt 30; $i++) {
    try {
        $r = Invoke-WebRequest -Uri "http://127.0.0.1:$FrontendPort" -TimeoutSec 2 -UseBasicParsing
        if ($r.StatusCode -eq 200) { $feHealthy = $true; break }
    } catch {}
    Start-Sleep -Seconds 1
}

$state = @{
    frontend_pid = $feProc.Id
    backend_pid = $beProc.Id
    frontend_port = $FrontendPort
    backend_port = $BackendPort
    postgres_port = $PostgresPort
    ollama_port = $OllamaPort
    started_at = (Get-Date).ToString("o")
} | ConvertTo-Json
$state | Set-Content -Path $StateFile -Encoding UTF8

Write-Host "=== TWIN 2.0 Local Services ===" -ForegroundColor Cyan
Write-Host "Frontend:  http://localhost:$FrontendPort (healthy=$feHealthy, PID=$($feProc.Id))"
Write-Host "Backend:   http://localhost:$BackendPort (healthy=$beHealthy, PID=$($beProc.Id))"
Write-Host "API Docs:  http://localhost:$BackendPort/docs"
Write-Host "Ollama:    http://localhost:$OllamaPort"
Write-Host "Postgres:  127.0.0.1:$PostgresPort"
