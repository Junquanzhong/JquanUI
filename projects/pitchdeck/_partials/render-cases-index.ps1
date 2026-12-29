# Renders the case index in cases.html from data/cases.json.
# Between <!-- CASES:LIST:START --> and <!-- CASES:LIST:END --> only.
# The case pages themselves are written by render-cases.ps1.
$ErrorActionPreference = 'Stop'
$root = 'D:\wwwroot\pitchdeck'
$dataPath = Join-Path $root 'data\cases.json'
$pagePath = Join-Path $root 'cases.html'

$cases = ([IO.File]::ReadAllText($dataPath) | ConvertFrom-Json).cases
$html = [IO.File]::ReadAllText($pagePath)
$nl = "`n"
$ind = '        '

function Get-Fact($case, $key) {
  $f = $case.hero.facts | Where-Object { $_.k -eq $key } | Select-Object -First 1
  if ($f) { return $f.v }
  return ''
}

$sb = New-Object Text.StringBuilder
foreach ($c in $cases) {
  $slug = $c.slug
  $href = "case-$slug.html"
  $lines = ($c.hero.lines | ForEach-Object { $_ }) -join '<br>'
  $sector = Get-Fact $c 'Sector'
  $img = $c.hero.image

  [void]$sb.Append("$ind<article class=`"grid items-start gap-8 border-t border-line py-10 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1fr)]`" data-reveal>$nl")

  [void]$sb.Append("$ind  <a class=`"group relative block overflow-hidden rounded-md bg-mist no-underline`" href=`"$href`" aria-label=`"$($c.client) case study`">$nl")
  [void]$sb.Append("$ind    <img class=`"block w-full [aspect-ratio:4/3] object-cover [transition:transform_var(--pd-dur-5)_var(--pd-ease)] group-hover:scale-[1.03]`" src=`"$($img.src)`" srcset=`"$($img.srcset)`" sizes=`"(min-width: 1024px) 34vw, 100vw`" alt=`"$($img.alt)`" loading=`"lazy`" width=`"$($img.w)`" height=`"$($img.h)`">$nl")
  [void]$sb.Append("$ind  </a>$nl")

  [void]$sb.Append("$ind  <div>$nl")
  [void]$sb.Append("$ind    <div class=`"flex flex-wrap items-center justify-between gap-3`">$nl")
  [void]$sb.Append("$ind      <span class=`"text-xs uppercase tracking-[0.14em] text-brand`">Case $($c.no)</span>$nl")
  [void]$sb.Append("$ind      <span class=`"text-xs uppercase tracking-[0.14em] text-muted`">$sector</span>$nl")
  [void]$sb.Append("$ind    </div>$nl")
  [void]$sb.Append("$ind    <h2 class=`"mt-3 mb-0 pb-[0.06em] text-[clamp(26px,2.8vw,42px)] font-[600] leading-none tracking-[-0.03em]`"><a class=`"text-ink no-underline [transition:color_var(--pd-dur-2)_var(--pd-ease)] hover:text-brand`" href=`"$href`">$lines</a></h2>$nl")
  [void]$sb.Append("$ind    <p class=`"mt-4 mb-0 max-w-[56ch] text-sm leading-relaxed text-muted [text-wrap:pretty]`">$($c.hero.lede)</p>$nl")

  [void]$sb.Append("$ind    <div class=`"mt-6 grid grid-cols-2 gap-6 border-t border-line pt-5`">$nl")
  foreach ($s in ($c.strip | Select-Object -First 2)) {
    $metric = "$($s.prefix)$($s.count)$($s.suffix)"
    $label = $s.label -replace '<br>', ' '
    [void]$sb.Append("$ind      <div>$nl")
    [void]$sb.Append("$ind        <p class=`"m-0 text-[clamp(24px,2.4vw,32px)] font-[600] leading-none tracking-[-0.03em] text-brand [font-variant-numeric:tabular-nums]`">$metric</p>$nl")
    [void]$sb.Append("$ind        <p class=`"mt-2 mb-0 text-xs leading-normal text-muted`">$label</p>$nl")
    [void]$sb.Append("$ind      </div>$nl")
  }
  [void]$sb.Append("$ind    </div>$nl")

  [void]$sb.Append("$ind    <a class=`"mt-6 inline-flex w-[fit-content] items-center gap-[6px] text-sm font-medium text-blue no-underline [transition:gap_var(--pd-dur-2)_var(--pd-ease)] hover:gap-[10px]`" href=`"$href`">Read the case <span aria-hidden=`"true`">→</span></a>$nl")
  [void]$sb.Append("$ind  </div>$nl")

  [void]$sb.Append("$ind</article>$nl")
}
$rows = $sb.ToString().TrimEnd()

$open = '<!-- CASES:LIST:START -->'
$close = '<!-- CASES:LIST:END -->'
$a = $html.IndexOf($open)
if ($a -lt 0) { throw 'CASES:LIST:START missing in cases.html' }
$b = $html.IndexOf($close, $a)
if ($b -lt 0) { throw 'CASES:LIST:END missing in cases.html' }
$html = $html.Substring(0, $a + $open.Length) + $nl + $rows + $nl + '      ' + $html.Substring($b)

# ---- comparison table -------------------------------------------------------
# Row order is taken from the first case, so the table follows the data rather
# than a hard-coded shape: add a key to any case's result.pairs and it appears.
$rowKeys = @()
foreach ($c in $cases) {
  foreach ($p in $c.result.pairs) {
    if ($rowKeys -notcontains $p.k) { $rowKeys += $p.k }
  }
}

$ind2 = '          '
$tsb = New-Object Text.StringBuilder
[void]$tsb.Append("$ind2<table class=`"cmp-table cmp-table--pinned w-full min-w-[720px] border-collapse text-sm`">$nl")
[void]$tsb.Append("$ind2  <caption>Three cases &middot; before and after</caption>$nl")
[void]$tsb.Append("$ind2  <thead>$nl")
[void]$tsb.Append("$ind2    <tr>$nl")
[void]$tsb.Append("$ind2      <th scope=`"col`">Measure</th>$nl")
foreach ($c in $cases) {
  $sector = Get-Fact $c 'Sector'
  [void]$tsb.Append("$ind2      <th scope=`"col`"><a class=`"text-ink no-underline hover:text-brand`" href=`"case-$($c.slug).html`">$($c.client)</a><span class=`"mt-[3px] block text-xs font-[400] normal-case tracking-[0.02em] text-muted`">$sector</span></th>$nl")
}
[void]$tsb.Append("$ind2    </tr>$nl")
[void]$tsb.Append("$ind2  </thead>$nl")
[void]$tsb.Append("$ind2  <tbody>$nl")

# headline row: the first strip metric of each case
[void]$tsb.Append("$ind2    <tr>$nl")
[void]$tsb.Append("$ind2      <th scope=`"row`">Headline</th>$nl")
foreach ($c in $cases) {
  $s = $c.strip[0]
  $metric = "$($s.prefix)$($s.count)$($s.suffix)"
  $label = ($s.label -replace '<br>', ' ')
  [void]$tsb.Append("$ind2      <td><span class=`"block text-md font-[600] tracking-[-0.02em] text-brand [font-variant-numeric:tabular-nums]`">$metric</span><span class=`"mt-[3px] block text-xs leading-normal text-muted`">$label</span></td>$nl")
}
[void]$tsb.Append("$ind2    </tr>$nl")

foreach ($k in $rowKeys) {
  $isAfter = ($k -eq 'After')
  $cellClass = if ($isAfter) { 'cmp-yes' } else { '' }
  [void]$tsb.Append("$ind2    <tr>$nl")
  [void]$tsb.Append("$ind2      <th scope=`"row`">$k</th>$nl")
  foreach ($c in $cases) {
    $val = ($c.result.pairs | Where-Object { $_.k -eq $k } | Select-Object -First 1).v
    if (-not $val) { $val = '<span class="cmp-dash">—</span>' }
    [void]$tsb.Append("$ind2      <td class=`"$cellClass`">$val</td>$nl")
  }
  [void]$tsb.Append("$ind2    </tr>$nl")
}
[void]$tsb.Append("$ind2  </tbody>$nl")
[void]$tsb.Append("$ind2</table>")
$table = $tsb.ToString()

$tOpen = '<!-- CASES:TABLE:START -->'
$tClose = '<!-- CASES:TABLE:END -->'
$ta = $html.IndexOf($tOpen)
if ($ta -lt 0) { throw 'CASES:TABLE:START missing in cases.html' }
$tb = $html.IndexOf($tClose, $ta)
if ($tb -lt 0) { throw 'CASES:TABLE:END missing in cases.html' }
$html = $html.Substring(0, $ta + $tOpen.Length) + $nl + $table + $nl + '        ' + $html.Substring($tb)

[IO.File]::WriteAllText($pagePath, $html, (New-Object Text.UTF8Encoding($false)))
Write-Output ("cases.html rendered from data/cases.json - {0} cases" -f $cases.Count)
