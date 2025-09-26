param(
  [Parameter(Mandatory=$false)]
  [string]$Token = $env:REACT_APP_GLOBAL_API_TOKEN
)

if (-not $Token) {
  Write-Host "Usage: .\build-with-token.ps1 -Token '<token>' or set REACT_APP_GLOBAL_API_TOKEN in env"
  exit 1
}

# Перейти в директорию frontend (относительно расположения скрипта)
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
# frontend is one level up from scripts directory
try {
  $frontendDir = Resolve-Path -Path (Join-Path $scriptDir '..') -ErrorAction Stop
} catch {
  Write-Error "Cannot resolve frontend directory from script location: $scriptDir"
  exit 2
}
Push-Location -Path $frontendDir.Path

# Установить переменную окружения для процесса сборки
$env:REACT_APP_GLOBAL_API_TOKEN = $Token
Write-Host "Building frontend with REACT_APP_GLOBAL_API_TOKEN (token not shown)..."

npm run build
if ($LASTEXITCODE -ne 0) { Write-Error "npm run build failed"; exit $LASTEXITCODE }

Write-Host "Build finished in frontend/build"

Pop-Location
