# Render the newsroom list from data/news.json into news.html.
# Source of truth is the JSON; the page keeps the markup, we only refill the list.
# Idempotent: safe to run any number of times.

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$dataPath = Join-Path $root 'data\news.json'
$pagePath = Join-Path $root 'news.html'

if (-not (Test-Path $dataPath)) { throw "missing $dataPath" }
if (-not (Test-Path $pagePath)) { throw "missing $pagePath" }

$posts = ([IO.File]::ReadAllText($dataPath) | ConvertFrom-Json).posts

$arrow = '<svg width="12" height="12" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7h9M7.5 3.2 11.3 7l-3.8 3.8" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'

$sb = [Text.StringBuilder]::new()
foreach ($p in $posts) {
  [void]$sb.AppendLine('')
  [void]$sb.AppendLine('        <article class="news-item" data-cat="' + $p.cat + '" data-reveal>')
  [void]$sb.AppendLine('          <p class="news-item__date text-xs tracking-[0.06em] [font-variant-numeric:tabular-nums] text-muted m-0 leading-normal">' + $p.date + '</p>')
  [void]$sb.AppendLine('          <div>')
  [void]$sb.AppendLine('            <h3 class="news-item__title m-0 text-lg font-[560] tracking-[-0.02em] leading-tight"><a class="text-ink" href="' + $p.href + '">' + $p.title + '</a></h3>')
  [void]$sb.AppendLine('            <p class="news-item__excerpt mt-[6px] mb-0 text-sm leading-relaxed text-muted max-w-[62ch]">' + $p.excerpt + '</p>')
  [void]$sb.AppendLine('          </div>')
  [void]$sb.AppendLine('          <span class="news-item__more justify-self-end inline-flex items-center gap-[6px] text-xs text-muted">' + $p.category + $arrow + '</span>')
  [void]$sb.AppendLine('        </article>')
}

$html = [IO.File]::ReadAllText($pagePath)
$start = $html.IndexOf('<!-- NEWS:LIST:START -->')
$end = $html.IndexOf('<!-- NEWS:LIST:END -->')
if ($start -lt 0 -or $end -lt 0) { throw 'NEWS:LIST markers not found in news.html' }

$startBody = $start + '<!-- NEWS:LIST:START -->'.Length
$block = $sb.ToString().TrimEnd() + "`r`n      "
$html = $html.Substring(0, $startBody) + $block + $html.Substring($end)

$count = ($posts | Measure-Object).Count
$html = [regex]::Replace($html, '(data-news-count[^>]*>)\d+ stories', '${1}' + $count + ' stories')

[IO.File]::WriteAllText($pagePath, $html, (New-Object Text.UTF8Encoding($false)))
Write-Output ("news.html rendered from data/news.json — {0} posts" -f $count)
