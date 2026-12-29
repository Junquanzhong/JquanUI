# Renders the integration directory in integrations.html from data/integrations.json.
# Between <!-- INTEGRATIONS:LIST:START --> and <!-- INTEGRATIONS:LIST:END --> only.
$ErrorActionPreference = 'Stop'
$root = 'D:\wwwroot\pitchdeck'
$dataPath = Join-Path $root 'data\integrations.json'
$pagePath = Join-Path $root 'integrations.html'

$groups = ([IO.File]::ReadAllText($dataPath) | ConvertFrom-Json).groups
$html = [IO.File]::ReadAllText($pagePath)
$nl = "`n"

$chipLive = 'inline-flex flex-none items-center gap-[5px] rounded-full border border-[rgba(43,70,255,0.24)] bg-[rgba(43,70,255,0.07)] px-[9px] py-[3px] text-xs uppercase tracking-[0.1em] text-brand whitespace-nowrap'
$chipBeta = 'inline-flex flex-none items-center gap-[5px] rounded-full border border-[rgba(201,138,0,0.3)] bg-[rgba(201,138,0,0.1)] px-[9px] py-[3px] text-xs uppercase tracking-[0.1em] text-[#8a5f00] whitespace-nowrap'
$chipPlan = 'inline-flex flex-none items-center gap-[5px] rounded-full border border-line bg-white px-[9px] py-[3px] text-xs uppercase tracking-[0.1em] text-muted whitespace-nowrap'

$sb = New-Object Text.StringBuilder
$n = 0
foreach ($g in $groups) {
  $n++
  $no = '{0:d2}' -f $n
  [void]$sb.Append("        <div class=`"mt-14 first:mt-10`" data-reveal>$nl")
  [void]$sb.Append("          <div class=`"flex flex-wrap items-baseline justify-between gap-3 border-b border-line pb-3`">$nl")
  [void]$sb.Append("            <h3 class=`"m-0 flex items-baseline gap-3 text-md font-[560] tracking-[-0.015em] leading-normal`"><span class=`"text-xs tracking-[0.14em] text-brand`">$no</span>$($g.name)<span class=`"text-xs font-[400] tracking-[0.02em] text-muted`">$($g.items.Count) connectors</span></h3>$nl")
  [void]$sb.Append("            <p class=`"m-0 max-w-[62ch] text-xs leading-relaxed text-muted`">$($g.note)</p>$nl")
  [void]$sb.Append("          </div>$nl")
  [void]$sb.Append("          <div class=`"mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3`">$nl")
  foreach ($i in $g.items) {
    $chip = switch ($i.status) { 'Live' { $chipLive } 'Beta' { $chipBeta } default { $chipPlan } }
    [void]$sb.Append("            <article class=`"flex flex-col gap-2 rounded-md border border-line bg-white p-5 [transition:border-color_var(--pd-dur-2)_var(--pd-ease),transform_var(--pd-dur-2)_var(--pd-ease),box-shadow_var(--pd-dur-2)_var(--pd-ease)] hover:-translate-y-[3px] hover:border-[#c9cfe4] hover:[box-shadow:0_18px_36px_-28px_rgba(10,16,45,0.45)]`">$nl")
    [void]$sb.Append("              <div class=`"flex items-start justify-between gap-3`">$nl")
    [void]$sb.Append("                <h4 class=`"m-0 text-md font-[560] tracking-[-0.01em] leading-normal`">$($i.name)</h4>$nl")
    [void]$sb.Append("                <span class=`"$chip`">$($i.status)</span>$nl")
    [void]$sb.Append("              </div>$nl")
    [void]$sb.Append("              <p class=`"m-0 text-sm leading-relaxed text-muted`">$($i.note)</p>$nl")
    [void]$sb.Append("            </article>$nl")
  }
  [void]$sb.Append("          </div>$nl")
  [void]$sb.Append("        </div>$nl")
}
$body = $sb.ToString().TrimEnd()

$open = '<!-- INTEGRATIONS:LIST:START -->'
$close = '<!-- INTEGRATIONS:LIST:END -->'
$a = $html.IndexOf($open)
if ($a -lt 0) { throw 'INTEGRATIONS:LIST:START missing' }
$b = $html.IndexOf($close, $a)
if ($b -lt 0) { throw 'INTEGRATIONS:LIST:END missing' }
$html = $html.Substring(0, $a + $open.Length) + $nl + $body + $nl + $html.Substring($b)

[IO.File]::WriteAllText($pagePath, $html, (New-Object Text.UTF8Encoding($false)))
$count = ($groups | ForEach-Object { $_.items.Count } | Measure-Object -Sum).Sum
Write-Output ("integrations.html rendered from data/integrations.json - {0} groups, {1} connectors" -f $groups.Count, $count)
