$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$sourceRoot = Join-Path $root "data\sources\chinese-poetry"
$sourcePath = Get-ChildItem -Path $sourceRoot -Recurse -Filter "baijiaxing.json" | Select-Object -First 1 -ExpandProperty FullName
$outputDir = Join-Path $root "data\processed"
$outputPath = Join-Path $outputDir "surnames.json"

New-Item -ItemType Directory -Force -Path $outputDir | Out-Null

$source = Get-Content -Raw -Encoding UTF8 $sourcePath | ConvertFrom-Json
$items = @()
$index = 1

foreach ($entry in $source.origin) {
    $surname = [string]$entry.surname
    $items += [PSCustomObject]@{
        id = "baijiaxing_$index"
        surname = $surname
        place = [string]$entry.place
        char_count = $surname.Length
        type = if ($surname.Length -gt 1) { "compound" } else { "single" }
        source = "baijiaxing"
    }
    $index += 1
}

$result = [PSCustomObject]@{
    name = "baijiaxing-surnames"
    generated_date = "2026-07-14"
    source_path = "data/sources/chinese-poetry/*/baijiaxing.json"
    source_license = "MIT via chinese-poetry/chinese-poetry"
    count = $items.Count
    single_surname_count = @($items | Where-Object { $_.type -eq "single" }).Count
    compound_surname_count = @($items | Where-Object { $_.type -eq "compound" }).Count
    items = $items
}

$result | ConvertTo-Json -Depth 5 | Set-Content -Encoding UTF8 $outputPath
Write-Output "Wrote $outputPath"
