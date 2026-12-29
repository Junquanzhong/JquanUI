# Render the product grid from data/products.json into products.html.
# Same contract as render-news.ps1: JSON is the source, the list is regenerated
# between markers, everything outside the markers is untouched.

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$dataPath = Join-Path $root 'data\products.json'
$pagePath = Join-Path $root 'products.html'

if (-not (Test-Path $dataPath)) { throw "missing $dataPath" }
if (-not (Test-Path $pagePath)) { throw "missing $pagePath" }

$products = ([IO.File]::ReadAllText($dataPath) | ConvertFrom-Json).products
$arrow = '<svg width="13" height="13" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7h9M7.5 3.2 11.3 7l-3.8 3.8" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'

$sb = [Text.StringBuilder]::new()
foreach ($p in $products) {
  [void]$sb.AppendLine('')
  [void]$sb.AppendLine('          <article class="pl-card" data-reveal data-tilt="' + $p.tilt + '">')
  [void]$sb.AppendLine('            <div class="pl-card__media">')
  [void]$sb.AppendLine('              <img src="' + $p.img.src + '" srcset="' + $p.img.srcset + '" sizes="' + $p.img.sizes + '" alt="' + $p.img.alt + '" width="' + $p.img.w + '" height="' + $p.img.h + '" loading="lazy">')
  [void]$sb.AppendLine('            </div>')
  [void]$sb.AppendLine('            <div class="flex flex-1 flex-col gap-5 p-6">')
  [void]$sb.AppendLine('              <div class="flex items-center justify-between gap-3">')
  [void]$sb.AppendLine('                <p class="in-label m-0 text-xs font-[560] uppercase tracking-[0.14em] text-muted leading-normal">' + $p.label + '</p>')
  [void]$sb.AppendLine('                <span class="rounded-full border border-line px-2.5 py-1 text-xs uppercase tracking-[0.1em] text-muted">' + $p.badge + '</span>')
  [void]$sb.AppendLine('              </div>')
  [void]$sb.AppendLine('              <h3 class="in-h3 m-0 text-[clamp(19px,1.65vw,25px)] font-[560] leading-tight tracking-[-0.02em]">' + $p.title + '</h3>')
  [void]$sb.AppendLine('              <p class="m-0 text-sm leading-relaxed text-muted">' + $p.desc + '</p>')
  [void]$sb.AppendLine('              <ul class="m-0 grid list-none gap-2 p-0 text-sm leading-normal">')
  foreach ($b in $p.bullets) { [void]$sb.AppendLine('                <li>' + $b + '</li>') }
  [void]$sb.AppendLine('              </ul>')
  [void]$sb.AppendLine('              <div class="mt-auto pt-2">')
  [void]$sb.AppendLine('                <a class="pl-link inline-flex items-center gap-2 text-sm font-medium text-brand" href="' + $p.href + '">')
  [void]$sb.AppendLine('                  ' + $p.cta)
  [void]$sb.AppendLine('                  ' + $arrow)
  [void]$sb.AppendLine('                </a>')
  [void]$sb.AppendLine('              </div>')
  [void]$sb.AppendLine('            </div>')
  [void]$sb.AppendLine('          </article>')
}

$html = [IO.File]::ReadAllText($pagePath)
$start = $html.IndexOf('<!-- PRODUCTS:GRID:START -->')
$end = $html.IndexOf('<!-- PRODUCTS:GRID:END -->')
if ($start -lt 0 -or $end -lt 0) { throw 'PRODUCTS:GRID markers not found in products.html' }

$startBody = $start + '<!-- PRODUCTS:GRID:START -->'.Length
$block = $sb.ToString().TrimEnd() + "`r`n        "
$html = $html.Substring(0, $startBody) + $block + $html.Substring($end)

[IO.File]::WriteAllText($pagePath, $html, (New-Object Text.UTF8Encoding($false)))
Write-Output ("products.html rendered from data/products.json — {0} cards" -f ($products | Measure-Object).Count)
