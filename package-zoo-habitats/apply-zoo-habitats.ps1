param([string]$ProjectRoot = (Get-Location).Path)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
$projectPath = (Resolve-Path $ProjectRoot).Path
if (-not (Test-Path (Join-Path $projectPath 'package.json'))) { throw 'Run from the english-vocabulary project root.' }
$files = @(
 'src/App.tsx',
 'src/pages/ZooPage.tsx',
 'src/entities/zoo/api.ts',
 'src/entities/zoo/AnimalIllustration.tsx',
 'src/shared/i18n/habitats.ts',
 'supabase/migrations/20260914_zoo_habitats.sql'
)
foreach ($file in $files) {
 if (-not (Test-Path (Join-Path $PSScriptRoot $file))) { throw "Missing package file: $file" }
}
$backup = Join-Path $projectPath ('.movanua-backups/zoo-habitats-' + (Get-Date -Format 'yyyyMMdd-HHmmss'))
foreach ($file in $files) {
 $target = Join-Path $projectPath $file
 if (Test-Path $target) {
  $saved = Join-Path $backup $file
  New-Item -ItemType Directory -Force -Path (Split-Path -Parent $saved) | Out-Null
  Copy-Item -LiteralPath $target -Destination $saved -Force
 }
 New-Item -ItemType Directory -Force -Path (Split-Path -Parent $target) | Out-Null
 Copy-Item -LiteralPath (Join-Path $PSScriptRoot $file) -Destination $target -Force
}
Write-Host "Backup: $backup"
Push-Location $projectPath
try {
 & npm run build
 if ($LASTEXITCODE -ne 0) { throw 'Build failed. Please send the error output.' }
} finally { Pop-Location }
Write-Host 'Habitats installed. Ensure HABITATS-SUPABASE.sql has been applied to your Supabase project.' -ForegroundColor Green
