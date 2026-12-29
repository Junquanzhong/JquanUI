# Renders the open-roles list in careers.html from data/jobs.json.
# Between <!-- JOBS:LIST:START --> and <!-- JOBS:LIST:END --> only.
$ErrorActionPreference = 'Stop'
$root = 'D:\wwwroot\pitchdeck'
$dataPath = Join-Path $root 'data\jobs.json'
$pagePath = Join-Path $root 'careers.html'

$posts = ([IO.File]::ReadAllText($dataPath) | ConvertFrom-Json).posts
$html = [IO.File]::ReadAllText($pagePath)
$nl = "`n"

$sb = New-Object Text.StringBuilder
$ind = '            '
foreach ($j in $posts) {
  [void]$sb.Append("$ind<a class=`"group grid items-center gap-x-4 gap-y-1 border-t border-line py-[16px] text-ink no-underline [transition:background_var(--pd-dur-2)_var(--pd-ease)] hover:bg-mist md:grid-cols-[minmax(0,1.7fr)_minmax(0,0.7fr)_minmax(0,0.9fr)_minmax(0,0.6fr)]`" href=`"career-$($j.slug).html`">$nl")
  [void]$sb.Append("$ind  <span class=`"text-md font-[520] tracking-[-0.015em]`">$($j.title)<span class=`"ml-2 align-middle text-xs uppercase tracking-[0.12em] text-muted`">$($j.level)</span></span>$nl")
  [void]$sb.Append("$ind  <span class=`"text-sm text-muted`">$($j.team)</span>$nl")
  [void]$sb.Append("$ind  <span class=`"text-sm text-muted`">$($j.location)</span>$nl")
  [void]$sb.Append("$ind  <span class=`"text-xs uppercase tracking-[0.1em] text-muted`">$($j.type)</span>$nl")
  [void]$sb.Append("$ind</a>$nl")
}
$rows = $sb.ToString().TrimEnd()

$open = '<!-- JOBS:LIST:START -->'
$close = '<!-- JOBS:LIST:END -->'
$a = $html.IndexOf($open)
if ($a -lt 0) { throw 'JOBS:LIST:START missing' }
$b = $html.IndexOf($close, $a)
if ($b -lt 0) { throw 'JOBS:LIST:END missing' }
$html = $html.Substring(0, $a + $open.Length) + $nl + $rows + $nl + $html.Substring($b)

[IO.File]::WriteAllText($pagePath, $html, (New-Object Text.UTF8Encoding($false)))
Write-Output ("careers.html rendered from data/jobs.json - {0} roles" -f $posts.Count)
