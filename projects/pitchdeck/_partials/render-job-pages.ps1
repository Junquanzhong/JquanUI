# Renders one page per open role: career-<slug>.html, from _partials/job-page.html + data/jobs.json.
# Run before build.ps1 - the pages carry <!--SITE_HEADER--> / <!--SITE_FOOTER--> placeholders.
$ErrorActionPreference = 'Stop'
$root = 'D:\wwwroot\pitchdeck'
$dataPath = Join-Path $root 'data\jobs.json'
$tplPath  = Join-Path $root '_partials\job-page.html'

$posts = ([IO.File]::ReadAllText($dataPath) | ConvertFrom-Json).posts
$tpl = [IO.File]::ReadAllText($tplPath)
$nl = "`n"
$ind = '            '

function New-Rows($items, $pad) {
  $sb = New-Object Text.StringBuilder
  [void]$sb.Append("$pad<div class=`"mt-6 grid gap-0`">$nl")
  $i = 0
  foreach ($it in $items) {
    $i++
    $n = '{0:00}' -f $i
    [void]$sb.Append("$pad  <div class=`"grid items-baseline gap-x-6 gap-y-1 border-t border-line py-4 md:grid-cols-[52px_minmax(0,1fr)]`">$nl")
    [void]$sb.Append("$pad    <span class=`"text-xs uppercase tracking-[0.14em] text-brand`">$n</span>$nl")
    [void]$sb.Append("$pad    <span class=`"text-sm leading-relaxed text-ink`">$it</span>$nl")
    [void]$sb.Append("$pad  </div>$nl")
  }
  [void]$sb.Append("$pad</div>")
  return $sb.ToString()
}

foreach ($j in $posts) {
  $page = $tpl

  $desc = ("{0} — {1}, {2}. {3}" -f $j.title, $j.team, $j.location, $j.summary)
  if ($desc.Length -gt 300) { $desc = $desc.Substring(0, 297) + '...' }

  $page = $page.Replace('{{SLUG}}', ("career-" + $j.slug))
  $page = $page.Replace('{{TITLE}}', $j.title)
  $page = $page.Replace('{{DESC}}', $desc)
  $page = $page.Replace('{{TEAM}}', $j.team)
  $page = $page.Replace('{{LOCATION}}', $j.location)
  $page = $page.Replace('{{TYPE}}', $j.type)
  $page = $page.Replace('{{LEVEL}}', $j.level)
  $page = $page.Replace('{{SALARY}}', $j.salary)
  $page = $page.Replace('{{CLOSING}}', $j.closing)

  $salaryNote = if ($j.type -eq 'Contract') {
    'Day rate, invoiced monthly. Roughly 24 hours a week for six months, renewable.'
  } else {
    'Published band, reviewed each year. The offer lands inside this range — it is not a starting point for a negotiation.'
  }
  $page = $page.Replace('{{SALARY_NOTE}}', $salaryNote)
  $page = $page.Replace('{{SUMMARY}}', $j.summary)
  $page = $page.Replace('{{NICE}}', $j.nice)
  $page = $page.Replace('{{REPORTS}}', $j.reports)

  $page = $page.Replace('<!-- JOB:OWNS:START -->' + $nl + '<!-- JOB:OWNS:END -->', ('<!-- JOB:OWNS:START -->' + $nl + (New-Rows $j.owns $ind) + $nl + '<!-- JOB:OWNS:END -->'))
  $page = $page.Replace('<!-- JOB:NEEDS:START -->' + $nl + '<!-- JOB:NEEDS:END -->', ('<!-- JOB:NEEDS:START -->' + $nl + (New-Rows $j.needs $ind) + $nl + '<!-- JOB:NEEDS:END -->'))

  # three other roles, in data order, wrapping around
  $others = @($posts | Where-Object { $_.slug -ne $j.slug } | Select-Object -First 3)
  $sb = New-Object Text.StringBuilder
  [void]$sb.Append("$ind<div class=`"mt-8 grid gap-3 md:grid-cols-3`">$nl")
  foreach ($o in $others) {
    [void]$sb.Append("$ind  <a class=`"group flex flex-col justify-between gap-6 rounded-lg border border-line bg-white p-5 no-underline [transition:border-color_var(--pd-dur-2)_var(--pd-ease),transform_var(--pd-dur-2)_var(--pd-ease)] hover:-translate-y-[3px] hover:border-brand`" href=`"career-$($o.slug).html`">$nl")
    [void]$sb.Append("$ind    <div>$nl")
    [void]$sb.Append("$ind      <p class=`"m-0 text-xs uppercase tracking-[0.14em] text-muted leading-normal`">$($o.team) · $($o.level)</p>$nl")
    [void]$sb.Append("$ind      <p class=`"mt-2 mb-0 text-md font-[560] leading-tight text-ink`">$($o.title)</p>$nl")
    [void]$sb.Append("$ind    </div>$nl")
    [void]$sb.Append("$ind    <p class=`"m-0 text-xs text-muted leading-normal`">$($o.location) · $($o.type)</p>$nl")
    [void]$sb.Append("$ind  </a>$nl")
  }
  [void]$sb.Append("$ind</div>")
  $page = $page.Replace('<!-- JOB:MORE:START -->' + $nl + '<!-- JOB:MORE:END -->', ('<!-- JOB:MORE:START -->' + $nl + $sb.ToString() + $nl + '<!-- JOB:MORE:END -->'))

  $outPath = Join-Path $root ("career-{0}.html" -f $j.slug)
  [IO.File]::WriteAllText($outPath, $page, (New-Object Text.UTF8Encoding($false)))
}

Write-Output ("career-*.html rendered from data/jobs.json - {0} pages" -f $posts.Count)
