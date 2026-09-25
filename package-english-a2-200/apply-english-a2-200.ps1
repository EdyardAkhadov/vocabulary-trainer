param([string]$ProjectRoot = (Get-Location).Path)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
$projectPath = (Resolve-Path -LiteralPath $ProjectRoot).Path
foreach ($required in @('package.json','src/pages/CatalogPage.tsx','src/shared/i18n/catalog.ts','supabase/catalog/a1-expansion/entries.txt')) {
 if (-not (Test-Path -LiteralPath (Join-Path $projectPath $required))) { throw "Run this script from the project folder after installing English A1 300. Missing: $required" }
}
$files = @(
 'src/pages/CatalogPage.tsx',
 'src/shared/i18n/catalog.ts',
 'supabase/catalog/build_a2.py',
 'supabase/migrations/20261009_catalog_a2.sql',
 'tests/catalog.test.mjs',
 'tests/catalog-a2.mjs',
 'tests/catalog-db.mjs',
 'supabase/catalog/a2/ar.txt',
 'supabase/catalog/a2/de.txt',
 'supabase/catalog/a2/entries.txt',
 'supabase/catalog/a2/es.txt',
 'supabase/catalog/a2/fr.txt',
 'supabase/catalog/a2/ga.txt',
 'supabase/catalog/a2/hi.txt',
 'supabase/catalog/a2/it.txt',
 'supabase/catalog/a2/ja.txt',
 'supabase/catalog/a2/ko.txt',
 'supabase/catalog/a2/pl.txt',
 'supabase/catalog/a2/pt.txt',
 'supabase/catalog/a2/ru.txt',
 'supabase/catalog/a2/tr.txt',
 'supabase/catalog/a2/uk.txt',
 'supabase/catalog/a2/zh.txt'
)
foreach ($file in $files) {
 if (-not (Test-Path -LiteralPath (Join-Path $PSScriptRoot $file))) { throw "Missing package file: $file. Extract the whole ZIP first." }
}
$backup = Join-Path $projectPath ('.movanua-backups/english-a2-200-' + (Get-Date -Format 'yyyyMMdd-HHmmss-fff'))
foreach ($file in $files) {
 $target = Join-Path $projectPath $file
 if (Test-Path -LiteralPath $target) {
  $saved = Join-Path $backup $file
  New-Item -ItemType Directory -Force -Path (Split-Path -Parent $saved) | Out-Null
  Copy-Item -LiteralPath $target -Destination $saved -Force
 }
}
foreach ($file in $files) {
 $target = Join-Path $projectPath $file
 New-Item -ItemType Directory -Force -Path (Split-Path -Parent $target) | Out-Null
 Copy-Item -LiteralPath (Join-Path $PSScriptRoot $file) -Destination $target -Force
}
Write-Host "Backup: $backup"
Push-Location $projectPath
try {
 & npm run build
 if ($LASTEXITCODE -ne 0) { throw 'Build failed. Send the full output. Original files are in the backup folder.' }
} finally { Pop-Location }
Write-Host 'Files installed. Run INSTALL-ENGLISH-A2-200.sql in Supabase SQL Editor if not done yet.' -ForegroundColor Green
