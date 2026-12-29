# Merge i18n/_parts/*.json into i18n/zh-CN.json (flat key -> Chinese string).
# Keys are the English source text. Later parts win on duplicate keys, so keep
# page-specific overrides in higher-numbered files when a shared string needs a
# different reading in one place.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$partsDir = Join-Path $root 'i18n\_parts'
$outPath = Join-Path $root 'i18n\zh-CN.json'

$merged = [ordered]@{}
foreach ($file in Get-ChildItem -LiteralPath $partsDir -Filter *.json | Sort-Object Name) {
  $raw = [IO.File]::ReadAllText($file.FullName)
  $obj = $raw | ConvertFrom-Json
  foreach ($prop in $obj.PSObject.Properties) {
    $merged[$prop.Name] = $prop.Value
  }
  "  {0,-28} {1,4} keys" -f $file.Name, @($obj.PSObject.Properties).Count
}

$sorted = [ordered]@{}
foreach ($key in ($merged.Keys | Sort-Object)) { $sorted[$key] = $merged[$key] }

$json = $sorted | ConvertTo-Json -Depth 4
[IO.File]::WriteAllText($outPath, $json, (New-Object System.Text.UTF8Encoding($false)))
"i18n: {0} keys -> i18n/zh-CN.json" -f $sorted.Count
