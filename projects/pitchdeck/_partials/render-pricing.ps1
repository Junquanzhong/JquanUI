$ErrorActionPreference = 'Stop'
$root = 'D:\wwwroot\pitchdeck'
$data = [IO.File]::ReadAllText("$root\data\pricing.json") | ConvertFrom-Json
$html = [IO.File]::ReadAllText("$root\pricing.html")
$nl = "`n"

$ind = '          '
$sb = New-Object Text.StringBuilder

# ---------- plan cards ----------
foreach ($p in $data.plans) {
  $cardCls = if ($p.featured) { 'price-card price-card--featured' } else { 'price-card' }
  $ink = if ($p.featured) { ' text-white' } else { '' }
  [void]$sb.Append("$ind<article class=`"$cardCls`" data-reveal>$nl")
  if ($p.featured -and $p.ribbon) {
    [void]$sb.Append("$ind  <span class=`"price-ribbon absolute [inset:18px_18px_auto_auto] [padding:5px_10px] rounded-full bg-[rgba(255,255,255,0.18)] text-xs font-[520] tracking-[0.1em] uppercase`">$($p.ribbon)</span>$nl")
  }
  [void]$sb.Append("$ind  <div>$nl")
  [void]$sb.Append("$ind    <p class=`"in-label m-0 text-xs font-[560] uppercase tracking-[0.14em] text-muted mb-3$ink leading-normal`">$($p.name)</p>$nl")
  [void]$sb.Append("$ind    <p class=`"m-0 text-md leading-normal text-muted$ink`">$($p.tagline)</p>$nl")
  [void]$sb.Append("$ind  </div>$nl")
  if ($p.price.type -eq 'custom') {
    [void]$sb.Append("$ind  <p class=`"price-amount`">$($p.price.label)</p>$nl")
  } else {
    [void]$sb.Append("$ind  <p class=`"price-amount`"><strong data-price data-monthly=`"$($p.price.monthly)`" data-annual=`"$($p.price.annual)`">$($p.price.monthly)</strong><small>$($p.price.unit)</small></p>$nl")
  }
  $noteAttr = if ($p.billing) { ' data-billing-note' } else { '' }
  [void]$sb.Append("$ind  <p class=`"price-note m-0 text-xs text-muted$ink leading-normal`"$noteAttr>$($p.note)</p>$nl")
  [void]$sb.Append("$ind  <ul class=`"price-list flex flex-col gap-[11px] m-0 pt-5 px-0 pb-0 border-t border-line list-none text-sm leading-normal text-[#2b3046]`">$nl")
  foreach ($f in $p.features) { [void]$sb.Append("$ind    <li>$f</li>$nl") }
  [void]$sb.Append("$ind  </ul>$nl")
  $btnCls = if ($p.cta.variant -eq 'light') { 'pd-btn pd-btn--light mt-auto w-full' } else { 'pd-btn pd-btn--dark mt-auto w-full' }
  [void]$sb.Append("$ind  <button class=`"$btnCls`" type=`"button`" data-open-contact>$($p.cta.label)</button>$nl")
  [void]$sb.Append("$ind</article>$nl")
  if ($p -ne $data.plans[-1]) { [void]$sb.Append($nl) }
}
$plansHtml = $sb.ToString().TrimEnd()

# ---------- comparison table ----------
$tb = New-Object Text.StringBuilder
$ti = '          '
[void]$tb.Append("$ti<table class=`"cmp-table w-full min-w-[720px] border-collapse text-sm`">$nl")
[void]$tb.Append("$ti  <caption>$($data.compare.caption)</caption>$nl")
[void]$tb.Append("$ti  <thead>$nl$ti    <tr>$nl")
[void]$tb.Append("$ti      <th scope=`"col`">Capability</th>$nl")
foreach ($c in $data.compare.columns) { [void]$tb.Append("$ti      <th scope=`"col`">$c</th>$nl") }
[void]$tb.Append("$ti    </tr>$nl$ti  </thead>$nl$ti  <tbody>$nl")
foreach ($r in $data.compare.rows) {
  [void]$tb.Append("$ti    <tr>$nl")
  [void]$tb.Append("$ti      <th scope=`"row`">$($r.label)</th>$nl")
  foreach ($c in $r.cells) {
    $attr = switch ($c.cls) { 'dash' { ' class="cmp-dash"' } 'yes' { ' class="cmp-yes"' } default { '' } }
    [void]$tb.Append("$ti      <td$attr>$($c.v)</td>$nl")
  }
  [void]$tb.Append("$ti    </tr>$nl")
}
[void]$tb.Append("$ti  </tbody>$nl$ti</table>")
$tableHtml = $tb.ToString()

function Replace-Block([string]$src, [string]$name, [string]$body) {
  $open = "<!-- $name`:START -->"; $close = "<!-- $name`:END -->"
  $a = $src.IndexOf($open); if ($a -lt 0) { throw "marker $name START missing" }
  $b = $src.IndexOf($close, $a); if ($b -lt 0) { throw "marker $name END missing" }
  return $src.Substring(0, $a + $open.Length) + $nl + $body + $nl + $src.Substring($b)
}

$html = Replace-Block $html 'PRICING:PLANS' $plansHtml
$html = Replace-Block $html 'PRICING:TABLE' $tableHtml
[IO.File]::WriteAllText("$root\pricing.html", $html, (New-Object Text.UTF8Encoding($false)))
"pricing.html rendered: $($data.plans.Count) plans, $($data.compare.rows.Count) rows, $($html.Length) chars"
