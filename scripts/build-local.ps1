param([string]$QuartoPath)
$ErrorActionPreference = 'Stop'
$repoRoot = Split-Path -Parent $PSScriptRoot
if (-not $QuartoPath) {
    $quartoCommand = Get-Command quarto -ErrorAction SilentlyContinue
    if ($quartoCommand) { $QuartoPath = $quartoCommand.Source }
    elseif (Test-Path -LiteralPath 'C:\workspace\quarto-1.11.10\bin\quarto.cmd') {
        $QuartoPath = 'C:\workspace\quarto-1.11.10\bin\quarto.cmd'
    } else { throw 'Install Quarto from https://quarto.org/docs/download/ or pass -QuartoPath.' }
}
Push-Location $repoRoot
try {
    & $QuartoPath render
    if ($LASTEXITCODE -ne 0) { throw 'Quarto render failed.' }
    python scripts/check.py
    if ($LASTEXITCODE -ne 0) { throw 'Rendered site validation failed.' }
    python scripts/stage_static.py
    if ($LASTEXITCODE -ne 0) { throw 'Static staging failed.' }
    python scripts/check.py --root .
    if ($LASTEXITCODE -ne 0) { throw 'Staged website validation failed.' }
    Write-Output 'Ready. Commit the generated files and push with GitHub Desktop.'
} finally { Pop-Location }
