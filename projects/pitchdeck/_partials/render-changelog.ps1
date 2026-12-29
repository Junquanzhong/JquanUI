# Renders the release timeline in changelog.html from data/changelog.json.
# Between <!-- CHANGELOG:LIST:START --> and <!-- CHANGELOG:LIST:END --> only.
$ErrorActionPreference = 'Stop'
$root = 'D:\wwwroot\pitchdeck'
$dataPath = Join-Path $root 'data\changelog.json'
$pagePath = Join-Path $root 'changelog.html'

$entries = ([IO.File]::ReadAllText($dataPath) | ConvertFrom-Json).entries
$html = [IO.File]::ReadAllText($pagePath)
$nl = "`n"

$tone = @{
  'Shipped'  = 'border-[rgba(43,70,255,0.24)] bg-[rgba(43,70,255,0.07)] text-brand'
  'Improved' = 'border-line bg-mist text-ink'
  'Fixed'    = 'border-[rgba(18,133,91,0.28)] bg-[rgba(18,133,91,0.08)] text-[#0f6b49]'
}

$sb = New-Object Text.StringBuilder
$ind = '        '
foreach ($e in $entries) {
  $chip = 'inline-flex items-center gap-[5px] rounded-full border px-[9px] py-[3px] text-xs uppercase tracking-[0.1em] whitespace-nowrap ' + $tone[$e.kind]
  [void]$sb.Append("$ind<article class=`"tl-row md:grid-cols-[128px_minmax(0,1fr)]`" data-reveal>$nl")
  [void]$sb.Append("$ind  <div class=`"flex items-baseline gap-3 md:flex-col md:items-start md:gap-1`">$nl")
  [void]$sb.Append("$ind    <p class=`"m-0 text-xs tracking-[0.02em] text-muted leading-normal`">$($e.date)</p>$nl")
  [void]$sb.Append("$ind    <p class=`"m-0 text-xs font-[520] text-brand leading-normal`">v$($e.version)</p>$nl")
  [void]$sb.Append("$ind  </div>$nl")
  [void]$sb.Append("$ind  <div>$nl")
  [void]$sb.Append("$ind    <div class=`"flex flex-wrap items-center gap-3`">$nl")
  [void]$sb.Append("$ind      <span class=`"$chip`">$($e.kind)</span>$nl")
  [void]$sb.Append("$ind      <h3 class=`"m-0 text-md font-[560] tracking-[-0.015em] leading-normal`">$($e.title)</h3>$nl")
  [void]$sb.Append("$ind    </div>$nl")
  [void]$sb.Append("$ind    <ul class=`"m-0 mt-2 grid list-none gap-[6px] p-0 text-sm leading-relaxed text-muted`">$nl")
  foreach ($it in $e.items) {
    [void]$sb.Append("$ind      <li class=`"relative pl-[14px] before:absolute before:left-0 before:top-[9px] before:h-[3px] before:w-[3px] before:rounded-full before:bg-[#c4c9db]`">$it</li>$nl")
  }
  [void]$sb.Append("$ind    </ul>$nl")
  [void]$sb.Append("$ind  </div>$nl")
  [void]$sb.Append("$ind</article>$nl")
}
$body = $sb.ToString().TrimEnd()

$open = '<!-- CHANGELOG:LIST:START -->'
$close = '<!-- CHANGELOG:LIST:END -->'
$a = $html.IndexOf($open)
if ($a -lt 0) { throw 'CHANGELOG:LIST:START missing' }
$b = $html.IndexOf($close, $a)
if ($b -lt 0) { throw 'CHANGELOG:LIST:END missing' }
$html = $html.Substring(0, $a + $open.Length) + $nl + $body + $nl + $html.Substring($b)

[IO.File]::WriteAllText($pagePath, $html, (New-Object Text.UTF8Encoding($false)))
Write-Output ("changelog.html rendered from data/changelog.json - {0} releases" -f $entries.Count)
