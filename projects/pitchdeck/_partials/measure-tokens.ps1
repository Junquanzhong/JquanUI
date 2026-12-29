# Measures the site's class tokens, reproducibly.
#
#   powershell -File _partials\measure-tokens.ps1
#
# Definitions (kept here so the numbers on showcase.html and system.html can be re-derived):
#   total  = every whitespace-separated token inside a class="..." attribute, across all
#            HTML pages in the project root (occurrences, not unique names).
#   hooks  = tokens that also exist as a class selector in css/*.css, i.e. the hand-written
#            exception layer. Selector presence is the test: the engine generates atoms at
#            runtime, so anything the CSS files name is, by definition, not an atom.
#   atoms  = total - hooks.

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot

$css = (Get-ChildItem (Join-Path $root 'css') -Filter *.css | ForEach-Object { [IO.File]::ReadAllText($_.FullName) }) -join "`n"
$selectors = New-Object 'System.Collections.Generic.HashSet[string]'
foreach ($m in [regex]::Matches($css, '\.(-?[A-Za-z_][A-Za-z0-9_-]*)')) { [void]$selectors.Add($m.Groups[1].Value) }

$pages = Get-ChildItem $root -Filter *.html
$total = 0; $hooks = 0; $atoms = 0
$hookNames = New-Object 'System.Collections.Generic.HashSet[string]'
foreach ($f in $pages) {
  $html = [IO.File]::ReadAllText($f.FullName)
  foreach ($m in [regex]::Matches($html, 'class="([^"]*)"')) {
    foreach ($tok in ($m.Groups[1].Value -split '\s+')) {
      if (-not $tok) { continue }
      $total++
      if ($selectors.Contains($tok)) { $hooks++; [void]$hookNames.Add($tok) } else { $atoms++ }
    }
  }
}

$pct = if ($total -gt 0) { [math]::Round(100 * $atoms / $total, 2) } else { 0 }
Write-Output ("pages           : {0}" -f $pages.Count)
Write-Output ("class tokens    : {0}" -f $total)
Write-Output ("atom tokens     : {0} ({1}%)" -f $atoms, $pct)
Write-Output ("semantic hooks  : {0} occurrences, {1} distinct names" -f $hooks, $hookNames.Count)
