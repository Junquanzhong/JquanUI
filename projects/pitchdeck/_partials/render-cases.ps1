# Render the case-study pages from data/cases.json.
#
# One page per case: case-<slug>.html. The section skeleton is shared and fixed;
# only the copy, numbers and image change. "Two more" grids are built from the
# other entries in the same file, so a new case appears on its siblings' pages
# automatically — no cross-page editing.
#
#   powershell -File _partials\render-cases.ps1

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$dataPath = Join-Path $root 'data\cases.json'
$utf8 = New-Object Text.UTF8Encoding($false)
if (-not (Test-Path $dataPath)) { throw "missing $dataPath" }

$cases = ([IO.File]::ReadAllText($dataPath) | ConvertFrom-Json).cases

$arrow12 = '<svg width="12" height="12" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7h9M7.5 3.2 11.3 7l-3.8 3.8" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
$label = 'm-0 mb-3 text-[clamp(11px,0.82vw,12.5px)] font-[560] uppercase tracking-[0.145em] text-muted'

function Render-Case($c, $all) {
  $slug = $c.slug
  $h = $c.hero
  $sb = [Text.StringBuilder]::new()

  # ---- head
  [void]$sb.AppendLine('<!DOCTYPE html>')
  [void]$sb.AppendLine('<html lang="zh-CN" class="pd-i18n-boot">')
  [void]$sb.AppendLine('<head>')
  [void]$sb.AppendLine('  <meta charset="utf-8">')
  [void]$sb.AppendLine('  <meta name="viewport" content="width=device-width, initial-scale=1">')
  [void]$sb.AppendLine('  <title>' + $c.meta.title + '</title>')
  [void]$sb.AppendLine('  <meta name="description" content="' + $c.meta.desc + '">')
  [void]$sb.AppendLine('  <meta name="color-scheme" content="light">')
  [void]$sb.AppendLine('  <meta name="theme-color" content="#2b46ff">')
  [void]$sb.AppendLine('  <link rel="icon" href="./assets/favicon.svg" type="image/svg+xml">')
  [void]$sb.AppendLine('')
  [void]$sb.AppendLine('  <link rel="preconnect" href="https://unpkg.com" crossorigin>')
  [void]$sb.AppendLine('  <link rel="stylesheet" href="https://unpkg.com/@fontsource-variable/inter@5.0.20/index.css">')
  [void]$sb.AppendLine('  <link rel="stylesheet" href="./css/main.css">')
  [void]$sb.AppendLine('  <link rel="stylesheet" href="./css/motion.css">')
  [void]$sb.AppendLine('  <link rel="stylesheet" href="./css/overlay.css">')
  [void]$sb.AppendLine('  <link rel="stylesheet" href="./css/inner.css">')
  [void]$sb.AppendLine('  <link rel="stylesheet" href="./css/collection.css">')
  [void]$sb.AppendLine('')
  [void]$sb.AppendLine('  <script src="./js/jquan-config.js"></script>')
  [void]$sb.AppendLine('  <script src="https://unpkg.com/jquanui@4.75.0/dist/core/JquanUI@Core.min.js"></script>')
  [void]$sb.AppendLine('')
  [void]$sb.AppendLine('  <!-- seo:generated -->')
  [void]$sb.AppendLine('  <link rel="canonical" href="https://pitchdeck.studio/case-' + $slug + '.html">')
  [void]$sb.AppendLine('  <meta property="og:type" content="article">')
  [void]$sb.AppendLine('  <meta property="og:site_name" content="Pitch Deck Studio">')
  [void]$sb.AppendLine('  <meta property="og:title" content="' + $c.meta.title + '">')
  [void]$sb.AppendLine('  <meta property="og:description" content="' + $c.meta.desc + '">')
  [void]$sb.AppendLine('  <meta property="og:url" content="https://pitchdeck.studio/case-' + $slug + '.html">')
  [void]$sb.AppendLine('  <meta property="og:image" content="https://pitchdeck.studio/assets/' + $c.meta.image + '">')
  [void]$sb.AppendLine('  <meta property="og:image:alt" content="' + $c.meta.imageAlt + '">')
  [void]$sb.AppendLine('  <meta name="twitter:card" content="summary_large_image">')
  [void]$sb.AppendLine('  <meta name="twitter:title" content="' + $c.meta.title + '">')
  [void]$sb.AppendLine('  <meta name="twitter:description" content="' + $c.meta.desc + '">')
  [void]$sb.AppendLine('  <meta name="twitter:image" content="https://pitchdeck.studio/assets/' + $c.meta.image + '">')
  [void]$sb.AppendLine('</head>')
  [void]$sb.AppendLine('')
  [void]$sb.AppendLine('<body class="bg-white text-ink" data-components="overlayManager modal toast tooltip">')
  [void]$sb.AppendLine('')
  [void]$sb.AppendLine('  <div class="pd-progress" aria-hidden="true"><span id="pdProgressBar"></span></div>')
  [void]$sb.AppendLine('')
  [void]$sb.AppendLine('  <!--SITE_HEADER-->')
  [void]$sb.AppendLine('')
  [void]$sb.AppendLine('  <main id="top">')
  [void]$sb.AppendLine('')

  # ---- 01 hero
  [void]$sb.AppendLine('    <!-- 01 · hero -->')
  [void]$sb.AppendLine('    <section class="in-hero in-hero--band">')
  [void]$sb.AppendLine('      <div class="shell grid items-center gap-12 lg:grid-cols-[1.08fr_0.92fr]">')
  [void]$sb.AppendLine('        <div data-reveal>')
  [void]$sb.AppendLine('          <p class="in-kicker mb-6">' + $h.kicker + '</p>')
  [void]$sb.AppendLine('          <h1 class="in-h1 m-0 pb-[0.12em] text-[clamp(38px,4.6vw,72px)] font-semibold leading-none tracking-[-0.035em] [text-wrap:balance]">' + (($h.lines) -join '<br>') + '</h1>')
  [void]$sb.AppendLine('          <p class="in-lede m-0 max-w-[54ch] text-[clamp(16px,1.25vw,19px)] leading-relaxed text-muted [text-wrap:pretty] mt-7">' + $h.lede + '</p>')
  [void]$sb.AppendLine('')
  [void]$sb.AppendLine('          <dl class="mt-10 grid grid-cols-2 gap-x-4 gap-y-6 border-t border-line pt-6 md:grid-cols-4">')
  foreach ($f in $h.facts) {
    [void]$sb.AppendLine('            <div>')
    [void]$sb.AppendLine('              <dt class="m-0 mb-2 text-xs font-[560] uppercase tracking-[0.14em] text-muted leading-normal">' + $f.k + '</dt>')
    [void]$sb.AppendLine('              <dd class="m-0 text-md font-medium tracking-[-0.01em]">' + $f.v + '</dd>')
    [void]$sb.AppendLine('            </div>')
  }
  [void]$sb.AppendLine('          </dl>')
  [void]$sb.AppendLine('        </div>')
  [void]$sb.AppendLine('')
  [void]$sb.AppendLine('        <figure class="in-art m-0 aspect-[4/3] lg:aspect-square" data-reveal>')
  [void]$sb.AppendLine('          <img class="parallax-cover" data-parallax="24" src="' + $h.image.src + '" srcset="' + $h.image.srcset + '" sizes="' + $h.image.sizes + '" alt="' + $h.image.alt + '" width="' + $h.image.w + '" height="' + $h.image.h + '">')
  [void]$sb.AppendLine('          <figcaption>' + $h.image.caption + '</figcaption>')
  [void]$sb.AppendLine('        </figure>')
  [void]$sb.AppendLine('      </div>')
  [void]$sb.AppendLine('    </section>')
  [void]$sb.AppendLine('')

  # ---- 02 strip
  $cellClass = @('pr-4 lg:border-r lg:border-line lg:pr-8', 'pl-4 lg:border-r lg:border-line lg:px-8', 'pr-4 lg:border-r lg:border-line lg:px-8', 'pl-4 lg:pl-8')
  [void]$sb.AppendLine('    <!-- 02 · result strip -->')
  [void]$sb.AppendLine('    <section class="border-y border-line bg-mist">')
  [void]$sb.AppendLine('      <div class="shell grid grid-cols-2 gap-y-8 py-10 lg:grid-cols-4 lg:gap-y-0">')
  for ($i = 0; $i -lt $c.strip.Count; $i++) {
    $s = $c.strip[$i]
    $cls = 'm-0 text-[clamp(30px,3vw,44px)] font-semibold leading-none tracking-[-0.045em] [font-variant-numeric:tabular-nums]'
    if ($s.prefix -or $s.suffix -eq '%') { $cls += ' text-brand' }
    $inner = ''
    if ($s.prefix) { $inner += '<span aria-hidden="true">' + $s.prefix + '</span>' }
    if ($s.count) { $inner += '<span data-count="' + $s.count + '">' + $s.count + '</span>' }
    if ($s.suffix) { $inner += $s.suffix }
    [void]$sb.AppendLine('        <div class="' + $cellClass[$i] + '" data-reveal>')
    [void]$sb.AppendLine('          <p class="' + $cls + '">' + $inner + '</p>')
    [void]$sb.AppendLine('          <p class="m-0 mt-3 text-xs leading-normal text-muted">' + $s.label + '</p>')
    [void]$sb.AppendLine('        </div>')
  }
  [void]$sb.AppendLine('      </div>')
  [void]$sb.AppendLine('    </section>')
  [void]$sb.AppendLine('')

  # ---- 03 problem
  $pb = $c.problem
  [void]$sb.AppendLine('    <!-- 03 · the problem -->')
  [void]$sb.AppendLine('    <section class="[padding-block:clamp(56px,6vw,104px)]">')
  [void]$sb.AppendLine('      <div class="shell grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">')
  [void]$sb.AppendLine('        <div data-reveal>')
  [void]$sb.AppendLine('          <p class="' + $label + '">' + $pb.no + '</p>')
  [void]$sb.AppendLine('          <h2 class="m-0 text-[clamp(30px,3.4vw,52px)] font-semibold leading-none tracking-[-0.032em] [text-wrap:balance]">' + (($pb.lines) -join '<br>') + '</h2>')
  [void]$sb.AppendLine('          <p class="m-0 mt-6 max-w-[46ch] text-md leading-relaxed text-muted [text-wrap:pretty]">' + $pb.p1 + '</p>')
  [void]$sb.AppendLine('          <p class="m-0 mt-4 max-w-[46ch] text-md leading-relaxed text-muted [text-wrap:pretty]">' + $pb.p2 + '</p>')
  [void]$sb.AppendLine('        </div>')
  [void]$sb.AppendLine('')
  [void]$sb.AppendLine('        <div data-reveal>')
  [void]$sb.AppendLine('          <ul class="m-0 list-none border-t border-line p-0">')
  foreach ($it in $pb.items) {
    [void]$sb.AppendLine('            <li class="grid grid-cols-[34px_1fr] items-baseline gap-4 border-b border-line py-5">')
    [void]$sb.AppendLine('              <span class="text-xs font-[560] tracking-[0.08em] text-muted [font-variant-numeric:tabular-nums]">' + $it.n + '</span>')
    [void]$sb.AppendLine('              <p class="m-0 text-md leading-relaxed"><strong class="font-[560]">' + $it.strong + '</strong><br><span class="text-muted">' + $it.text + '</span></p>')
    [void]$sb.AppendLine('            </li>')
  }
  [void]$sb.AppendLine('          </ul>')
  [void]$sb.AppendLine('')
  [void]$sb.AppendLine('          <blockquote class="m-0 mt-8 border-l-2 border-brand pl-5">')
  [void]$sb.AppendLine('            <p class="m-0 text-[clamp(17px,1.5vw,21px)] leading-normal tracking-[-0.015em] [text-wrap:pretty]">' + $pb.quote + '</p>')
  [void]$sb.AppendLine('            <p class="m-0 mt-3 text-xs uppercase tracking-[0.13em] text-muted leading-normal">' + $pb.by + '</p>')
  [void]$sb.AppendLine('          </blockquote>')
  [void]$sb.AppendLine('        </div>')
  [void]$sb.AppendLine('      </div>')
  [void]$sb.AppendLine('    </section>')
  [void]$sb.AppendLine('')

  # ---- 04 build
  $bd = $c.build
  [void]$sb.AppendLine('    <!-- 04 · what we built -->')
  [void]$sb.AppendLine('    <section class="border-t border-line [padding-block:clamp(56px,6vw,104px)]">')
  [void]$sb.AppendLine('      <div class="shell">')
  [void]$sb.AppendLine('        <div class="flex flex-wrap items-end justify-between gap-8" data-reveal>')
  [void]$sb.AppendLine('          <div>')
  [void]$sb.AppendLine('            <p class="' + $label + '">' + $bd.no + '</p>')
  [void]$sb.AppendLine('            <h2 class="m-0 text-[clamp(30px,3.6vw,56px)] font-semibold leading-none tracking-[-0.032em] [text-wrap:balance]">' + (($bd.lines) -join '<br>') + '</h2>')
  [void]$sb.AppendLine('          </div>')
  [void]$sb.AppendLine('          <p class="m-0 max-w-[42ch] text-md leading-relaxed text-muted [text-wrap:pretty]">' + $bd.lede + '</p>')
  [void]$sb.AppendLine('        </div>')
  [void]$sb.AppendLine('')
  [void]$sb.AppendLine('        <div class="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-reveal>')
  foreach ($card in $bd.cards) {
    [void]$sb.AppendLine('          <a class="group flex flex-col gap-6 rounded-md border border-line bg-white p-6 no-underline text-ink [transition:transform_var(--pd-dur-3)_var(--pd-ease),box-shadow_var(--pd-dur-3)_var(--pd-ease),border-color_var(--pd-dur-3)_var(--pd-ease)] hover:-translate-y-[3px] hover:border-brand hover:shadow-[0_28px_50px_-34px_rgba(10,16,45,0.45)]" href="' + $card.href + '">')
    [void]$sb.AppendLine('            <span class="text-xs font-[560] tracking-[0.12em] text-muted [font-variant-numeric:tabular-nums]">' + $card.n + '</span>')
    [void]$sb.AppendLine('            <span class="text-lg font-[560] tracking-[-0.02em] leading-tight">' + $card.title + '</span>')
    [void]$sb.AppendLine('            <span class="text-sm leading-relaxed text-muted">' + $card.desc + '</span>')
    [void]$sb.AppendLine('            <span class="mt-auto inline-flex items-center gap-[6px] text-xs text-brand [transition:gap_var(--pd-dur-2)_var(--pd-ease)] group-hover:gap-[10px]">' + $card.cta)
    [void]$sb.AppendLine('              ' + $arrow12)
    [void]$sb.AppendLine('            </span>')
    [void]$sb.AppendLine('          </a>')
  }
  [void]$sb.AppendLine('        </div>')
  [void]$sb.AppendLine('      </div>')
  [void]$sb.AppendLine('    </section>')
  [void]$sb.AppendLine('')

  # ---- 05 weeks
  $wk = $c.weeks
  [void]$sb.AppendLine('    <!-- 05 · the weeks -->')
  [void]$sb.AppendLine('    <section class="border-t border-line bg-mist [padding-block:clamp(56px,6vw,104px)]">')
  [void]$sb.AppendLine('      <div class="shell grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">')
  [void]$sb.AppendLine('        <div data-reveal>')
  [void]$sb.AppendLine('          <p class="' + $label + '">' + $wk.no + '</p>')
  [void]$sb.AppendLine('          <h2 class="m-0 text-[clamp(30px,3.4vw,52px)] font-semibold leading-none tracking-[-0.032em] [text-wrap:balance]">' + (($wk.lines) -join '<br>') + '</h2>')
  [void]$sb.AppendLine('          <p class="m-0 mt-6 max-w-[42ch] text-md leading-relaxed text-muted [text-wrap:pretty]">' + $wk.lede + '</p>')
  [void]$sb.AppendLine('        </div>')
  [void]$sb.AppendLine('')
  [void]$sb.AppendLine('        <ol class="m-0 list-none border-t border-line p-0" data-reveal>')
  $last = $wk.rows.Count - 1
  for ($i = 0; $i -le $last; $i++) {
    $r = $wk.rows[$i]
    $liCls = 'grid grid-cols-[74px_1fr] items-baseline gap-5 py-5 md:grid-cols-[96px_1fr] md:gap-8'
    if ($i -lt $last) { $liCls = 'grid grid-cols-[74px_1fr] items-baseline gap-5 border-b border-line py-5 md:grid-cols-[96px_1fr] md:gap-8' }
    [void]$sb.AppendLine('          <li class="' + $liCls + '">')
    [void]$sb.AppendLine('            <span class="text-xs font-[560] uppercase tracking-[0.1em] text-brand [font-variant-numeric:tabular-nums]">' + $r.w + '</span>')
    [void]$sb.AppendLine('            <div>')
    [void]$sb.AppendLine('              <p class="m-0 text-md font-[560] tracking-[-0.015em]">' + $r.title + '</p>')
    [void]$sb.AppendLine('              <p class="m-0 mt-1 text-sm leading-relaxed text-muted">' + $r.desc + '</p>')
    [void]$sb.AppendLine('            </div>')
    [void]$sb.AppendLine('          </li>')
  }
  [void]$sb.AppendLine('        </ol>')
  [void]$sb.AppendLine('      </div>')
  [void]$sb.AppendLine('    </section>')
  [void]$sb.AppendLine('')

  # ---- 06 result
  $rs = $c.result
  $pairCell = @(
    'pr-4 lg:border-b lg:border-[rgba(255,255,255,0.14)] lg:pb-6',
    'pl-4 lg:border-b lg:border-[rgba(255,255,255,0.14)] lg:pb-6 lg:pl-8',
    'pr-4 lg:pt-6',
    'pl-4 lg:pt-6 lg:pl-8'
  )
  [void]$sb.AppendLine('    <!-- 06 · result -->')
  [void]$sb.AppendLine('    <section class="relative overflow-hidden bg-ink text-white [padding-block:clamp(56px,6vw,104px)]">')
  [void]$sb.AppendLine('      <div class="shell">')
  [void]$sb.AppendLine('        <div class="grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">')
  [void]$sb.AppendLine('          <div data-reveal>')
  [void]$sb.AppendLine('            <p class="m-0 mb-3 text-[clamp(11px,0.82vw,12.5px)] font-[560] uppercase tracking-[0.145em] text-white/50">' + $rs.no + '</p>')
  [void]$sb.AppendLine('            <blockquote class="m-0">')
  [void]$sb.AppendLine('              <p class="m-0 text-[clamp(24px,2.9vw,42px)] font-semibold leading-tight tracking-[-0.03em] [text-wrap:balance]">' + $rs.quote + '</p>')
  [void]$sb.AppendLine('              <p class="m-0 mt-6 text-xs uppercase tracking-[0.13em] text-white/55 leading-normal">' + $rs.by + '</p>')
  [void]$sb.AppendLine('            </blockquote>')
  [void]$sb.AppendLine('          </div>')
  [void]$sb.AppendLine('')
  [void]$sb.AppendLine('          <dl class="m-0 grid grid-cols-2 gap-y-8 md:grid-cols-4 lg:grid-cols-2" data-reveal>')
  for ($i = 0; $i -lt $rs.pairs.Count; $i++) {
    $p = $rs.pairs[$i]
    [void]$sb.AppendLine('            <div class="' + $pairCell[$i] + '">')
    [void]$sb.AppendLine('              <dt class="m-0 text-xs uppercase tracking-[0.13em] text-white/50 leading-normal">' + $p.k + '</dt>')
    [void]$sb.AppendLine('              <dd class="m-0 mt-2 text-md leading-normal text-[rgba(255,255,255,0.85)]">' + $p.v + '</dd>')
    [void]$sb.AppendLine('            </div>')
  }
  [void]$sb.AppendLine('          </dl>')
  [void]$sb.AppendLine('        </div>')
  [void]$sb.AppendLine('')
  [void]$sb.AppendLine('        <p class="m-0 mt-12 max-w-[62ch] border-t border-[rgba(255,255,255,0.14)] pt-6 text-sm leading-relaxed text-white/55">' + $rs.note + '</p>')
  [void]$sb.AppendLine('      </div>')
  [void]$sb.AppendLine('    </section>')
  [void]$sb.AppendLine('')

  # ---- 07 next cases (the other entries, in order)
  $others = @($all | Where-Object { $_.slug -ne $slug })
  [void]$sb.AppendLine('    <!-- 07 · next cases -->')
  [void]$sb.AppendLine('    <section class="border-t border-line [padding-block:clamp(48px,5vw,88px)]">')
  [void]$sb.AppendLine('      <div class="shell">')
  [void]$sb.AppendLine('        <div class="flex flex-wrap items-end justify-between gap-6" data-reveal>')
  [void]$sb.AppendLine('          <div>')
  [void]$sb.AppendLine('            <p class="' + $label + '">' + $c.next.no + '</p>')
  [void]$sb.AppendLine('            <h2 class="m-0 text-[clamp(26px,2.8vw,42px)] font-semibold leading-none tracking-[-0.03em]">' + (($c.next.lines) -join '<br>') + '</h2>')
  [void]$sb.AppendLine('          </div>')
  [void]$sb.AppendLine('          <a class="inline-flex items-center gap-2 text-sm text-muted no-underline [transition:color_var(--pd-dur-2)_var(--pd-ease),gap_var(--pd-dur-2)_var(--pd-ease)] hover:gap-[10px] hover:text-ink" href="enterprise.html#cases">All cases →</a>')
  [void]$sb.AppendLine('        </div>')
  [void]$sb.AppendLine('')
  [void]$sb.AppendLine('        <div class="mt-10 grid gap-4 md:grid-cols-2" data-reveal>')
  foreach ($o in $others) {
    [void]$sb.AppendLine('          <a class="flex flex-col gap-4 rounded-md border border-line bg-white p-6 no-underline text-ink [transition:transform_var(--pd-dur-3)_var(--pd-ease),border-color_var(--pd-dur-3)_var(--pd-ease),box-shadow_var(--pd-dur-3)_var(--pd-ease)] hover:-translate-y-[3px] hover:border-brand hover:shadow-[0_24px_44px_-34px_rgba(10,16,45,0.4)]" href="case-' + $o.slug + '.html">')
    [void]$sb.AppendLine('            <p class="m-0 text-md leading-relaxed tracking-[-0.01em]">' + $o.card.quote + '</p>')
    [void]$sb.AppendLine('            <p class="m-0 mt-auto text-[clamp(26px,2.4vw,34px)] font-[600] tracking-[-0.04em] text-brand">' + $o.card.metric + '</p>')
    [void]$sb.AppendLine('            <p class="m-0 flex items-center justify-between gap-3 text-xs uppercase tracking-[0.14em] text-muted leading-normal">' + $o.card.meta + '<span class="text-brand">' + $arrow12 + '</span></p>')
    [void]$sb.AppendLine('          </a>')
  }
  [void]$sb.AppendLine('        </div>')
  [void]$sb.AppendLine('      </div>')
  [void]$sb.AppendLine('    </section>')
  [void]$sb.AppendLine('')

  # ---- 08 cta
  $ct = $c.cta
  [void]$sb.AppendLine('    <!-- 08 · cta -->')
  [void]$sb.AppendLine('    <section class="in-band relative overflow-hidden bg-brand text-white">')
  [void]$sb.AppendLine('      <div class="shell relative grid items-center gap-10 py-16 md:py-20 lg:grid-cols-[1.3fr_0.7fr]">')
  [void]$sb.AppendLine('        <div data-reveal>')
  [void]$sb.AppendLine('          <p class="m-0 text-xs font-medium tracking-[0.16em] uppercase text-white leading-normal">' + $ct.kicker + '</p>')
  [void]$sb.AppendLine('          <h2 class="m-0 mt-5 pb-[0.08em] text-[clamp(30px,3.4vw,52px)] font-semibold leading-none tracking-[-0.03em] [text-wrap:balance] text-white">' + (($ct.lines) -join '<br>') + '</h2>')
  [void]$sb.AppendLine('          <p class="m-0 mt-5 max-w-[46ch] text-md leading-relaxed text-white">' + $ct.para + '</p>')
  [void]$sb.AppendLine('        </div>')
  [void]$sb.AppendLine('        <div class="flex flex-wrap items-center gap-5 lg:justify-end" data-reveal>')
  [void]$sb.AppendLine('          <button class="pd-btn pd-btn--light" type="button" data-open-contact>Book a call</button>')
  [void]$sb.AppendLine('          <a class="inline-flex items-center gap-2 border-0 bg-transparent text-sm text-[rgba(255,255,255,0.88)] no-underline [padding:0_0_4px] [border-bottom:1px_solid_rgba(255,255,255,0.3)] [transition:border-color_var(--pd-dur-2)_var(--pd-ease),color_var(--pd-dur-2)_var(--pd-ease)] hover:border-white hover:text-white" href="pricing.html">See pricing →</a>')
  [void]$sb.AppendLine('        </div>')
  [void]$sb.AppendLine('      </div>')
  [void]$sb.AppendLine('    </section>')
  [void]$sb.AppendLine('  </main>')
  [void]$sb.AppendLine('')
  [void]$sb.AppendLine('  <!--SITE_FOOTER-->')
  [void]$sb.AppendLine('')
  [void]$sb.AppendLine('  <script src="./js/site.js"></script>')
  [void]$sb.AppendLine('  <script src="./js/i18n-site.js"></script>')
  [void]$sb.AppendLine('  <script src="./js/cursor.js"></script>')
  [void]$sb.AppendLine('  <script src="./js/motion.js"></script>')
  [void]$sb.AppendLine('</body>')
  [void]$sb.AppendLine('</html>')

  $out = Join-Path $root ('case-' + $slug + '.html')
  [IO.File]::WriteAllText($out, $sb.ToString(), $utf8)
  Write-Output ('case-' + $slug + '.html rendered')
}

foreach ($c in $cases) { Render-Case $c $cases }
Write-Output ('render-cases: {0} pages' -f $cases.Count)
