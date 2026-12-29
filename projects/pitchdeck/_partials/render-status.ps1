$ErrorActionPreference = 'Stop'
$root = 'D:\wwwroot\pitchdeck'
$data = [IO.File]::ReadAllText("$root\data\status.json") | ConvertFrom-Json
$html = [IO.File]::ReadAllText("$root\status.html")
$nl = "`n"

# ---------- service rows ----------
$sb = New-Object Text.StringBuilder
$ind = '          '
foreach ($s in $data.services) {
  $bar = if ($s.incident) { 'st-bar st-bar--has-incident' } else { 'st-bar' }
  [void]$sb.Append("$ind<div class=`"st-row`">$nl")
  [void]$sb.Append("$ind  <div class=`"flex items-center gap-3`"><span class=`"st-dot`" aria-hidden=`"true`"></span><span class=`"text-sm`">$($s.name)</span></div>$nl")
  [void]$sb.Append("$ind  <div class=`"$bar`" aria-hidden=`"true`"></div>$nl")
  [void]$sb.Append("$ind  <span class=`"st-uptime text-xs [font-variant-numeric:tabular-nums] text-muted text-right`">$($s.uptime)</span>$nl")
  [void]$sb.Append("$ind</div>$nl")
}
$servicesHtml = $sb.ToString().TrimEnd()

# ---------- incidents ----------
$warnCls = 'tag-warn border border-[rgba(201,138,0,0.34)] bg-[rgba(201,138,0,0.1)] text-[#8a5f00] rounded-full px-2.5 py-1 text-xs uppercase tracking-[0.1em]'
$okCls   = 'rounded-full border border-line bg-white px-2.5 py-1 text-xs uppercase tracking-[0.1em] text-muted'
$ib = New-Object Text.StringBuilder
foreach ($i in $data.incidents) {
  $tagCls = if ($i.tone -eq 'warn') { $warnCls } else { $okCls }
  [void]$ib.Append("$ind<div class=`"st-incident relative pl-[22px] border-l border-line`">$nl")
  [void]$ib.Append("$ind  <div class=`"flex flex-wrap items-center gap-3`">$nl")
  [void]$ib.Append("$ind    <span class=`"$tagCls`">$($i.tag)</span>$nl")
  [void]$ib.Append("$ind    <span class=`"text-xs text-muted`">$($i.date)</span>$nl")
  [void]$ib.Append("$ind  </div>$nl")
  [void]$ib.Append("$ind  <h3 class=`"m-0 mt-3 text-md font-medium tracking-[-0.015em] leading-normal`">$($i.title)</h3>$nl")
  [void]$ib.Append("$ind  <p class=`"m-0 mt-2 max-w-[62ch] text-sm leading-relaxed text-muted`">$($i.body)</p>$nl")
  [void]$ib.Append("$ind  <p class=`"m-0 mt-3 text-xs text-muted leading-normal`"><span class=`"text-ink`">Fix:</span> $($i.fix)</p>$nl")
  [void]$ib.Append("$ind</div>$nl")
  if ($i -ne $data.incidents[-1]) { [void]$ib.Append($nl) }
}
$incidentsHtml = $ib.ToString().TrimEnd()

function Replace-Block([string]$src, [string]$name, [string]$body) {
  $open = "<!-- $name`:START -->"; $close = "<!-- $name`:END -->"
  $a = $src.IndexOf($open); if ($a -lt 0) { throw "marker $name START missing" }
  $b = $src.IndexOf($close, $a); if ($b -lt 0) { throw "marker $name END missing" }
  return $src.Substring(0, $a + $open.Length) + $nl + $body + $nl + $src.Substring($b)
}

$html = Replace-Block $html 'STATUS:SERVICES' $servicesHtml
$html = Replace-Block $html 'STATUS:INCIDENTS' $incidentsHtml
[IO.File]::WriteAllText("$root\status.html", $html, (New-Object Text.UTF8Encoding($false)))
"status.html rendered: $($data.services.Count) services, $($data.incidents.Count) incidents"
