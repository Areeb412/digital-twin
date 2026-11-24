param(
    [switch]$StopDocker
)

$ErrorActionPreference = "SilentlyContinue"
$TwinRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$StateFile = Join-Path $TwinRoot ".local-run.json"

if (Test-Path $StateFile) {
    $state = Get-Content $StateFile -Raw | ConvertFrom-Json
    foreach ($procId in @($state.frontend_pid, $state.backend_pid)) {
        if ($procId -and (Get-Process -Id $procId -ErrorAction SilentlyContinue)) {
            taskkill /PID $procId /T /F 2>$null | Out-Null
            Write-Host "Stopped process tree PID $procId"
        }
    }
    Remove-Item $StateFile -Force
} else {
    Write-Host "No .local-run.json found."
}

if ($StopDocker) {
    Push-Location $TwinRoot
    docker compose --profile ollama stop
    Pop-Location
    Write-Host "Stopped TWIN Docker services."
}
