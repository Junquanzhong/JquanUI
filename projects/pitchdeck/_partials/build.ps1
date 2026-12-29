# Composes the shared site header/footer into pages that opt in.
# Idempotent: safe to re-run after editing the partials.
$ErrorActionPreference = 'Stop'
$root = 'D:\wwwroot\pitchdeck'
$headerTpl = Get-Content -LiteralPath (Join-Path $root '_partials\header.html') -Raw -Encoding UTF8
$footerTpl = (Get-Content -LiteralPath (Join-Path $root '_partials\footer.html') -Raw -Encoding UTF8).TrimEnd()
$headerTpl = $headerTpl.TrimEnd()
$mark = ' data-active="on" aria-current="page"'

$pages = [ordered]@{
  'products.html'      = 'A_PRODUCTS'
  'product-portal.html'= 'A_PRODUCTS'
  'product-field.html' = 'A_PRODUCTS'
  'enterprise.html'    = 'A_PLATFORM'
  'trust.html'         = 'A_PLATFORM'
  'status.html'        = 'A_PLATFORM'
  'changelog.html'     = 'A_PLATFORM'
  'system.html'        = 'A_PLATFORM'
  'showcase.html'      = 'A_PLATFORM'
  'case-northline.html'= 'A_CASES'
  'case-vantage.html'  = 'A_CASES'
  'case-helio.html'    = 'A_CASES'
  'cases.html'         = 'A_CASES'
  'pricing.html'       = 'A_PRICING'
  'news.html'          = 'A_NEWS'
  'news-story.html'    = 'A_NEWS'
  'about.html'         = 'A_COMPANY'
  'contact.html'       = 'A_CONTACT'
  'gallery.html'       = 'A_COMPANY'
  'photos.html'        = 'A_COMPANY'
  'careers.html'       = 'A_COMPANY'
  'partners.html'      = 'A_COMPANY'
  'legal.html'         = 'A_COMPANY'
  'integrations.html'  = 'A_PRODUCTS'
  'industries.html'    = 'A_PRODUCTS'
  '404.html'           = ''
}

# One page per open role is written by render-job-pages.ps1; pick them up here so they
# get the same chrome and the Company nav highlight without a second list to maintain.
foreach ($f in Get-ChildItem -LiteralPath $root -Filter 'career-*.html') {
  if (-not $pages.Contains($f.Name)) { $pages[$f.Name] = 'A_COMPANY' }
}

$keys = 'A_PRODUCTS','A_PLATFORM','A_CASES','A_PRICING','A_NEWS','A_COMPANY','A_CONTACT'
$utf8 = New-Object System.Text.UTF8Encoding($false)

foreach ($page in $pages.Keys) {
  $path = Join-Path $root $page
  if (-not (Test-Path -LiteralPath $path)) { Write-Output "skip $page"; continue }

  $html = Get-Content -LiteralPath $path -Raw -Encoding UTF8
  $active = $pages[$page]

  $header = $headerTpl
  foreach ($k in $keys) {
    $value = if ($k -eq $active) { $mark } else { '' }
    $header = $header.Replace('{{' + $k + '}}', $value)
  }

  $hadHeader = $html -match '(?s)[ \t]*<header class="pd-header".*?</header>'
  if ($hadHeader) {
    $html = $html -replace '(?s)[ \t]*<header class="pd-header".*?</header>', '<!--HDR-->'
    $html = $html.Replace('<!--HDR-->', $header)
  } else {
    $html = $html.Replace('<!--SITE_HEADER-->', $header)
  }

  if ($html -match '(?s)<footer[^>]*>.*?</footer>') {
    $html = $html -replace '(?s)[ \t]*<footer[^>]*>.*?</footer>', '<!--FTR-->'
    $html = $html.Replace('<!--FTR-->', $footerTpl)
  } else {
    $html = $html.Replace('<!--SITE_FOOTER-->', $footerTpl)
  }

  if ($html -notmatch 'collection\.css') {
    $html = $html.Replace('</head>', '  <link rel="stylesheet" href="./css/collection.css">' + "`n" + '</head>')
  }

  # Print: JquanUI's opt-in preset owns the page box and the .no-print contract;
  # css/print.css only carries what is specific to this site.
  if ($html -notmatch 'css/print\.css') {
    $printLinks = '  <link rel="stylesheet" href="https://unpkg.com/jquanui@4.75.0/dist/print.css">' + "`n" +
                  '  <link rel="stylesheet" href="./css/print.css">' + "`n"
    $html = $html.Replace('</head>', $printLinks + '</head>')
  }
  if ($html -match '<main>') {
    $html = $html.Replace('<main>', '<main id="top">')
  }

  [System.IO.File]::WriteAllText($path, $html, $utf8)
  Write-Output "built $page"
}

# Asset versioning. python -m http.server sends Last-Modified, so a browser will
# happily reuse a stylesheet it cached minutes ago — which is how a fixed nav can
# still look broken after a rebuild. Every local css/js link carries a short
# content hash, so the URL changes exactly when the file does and no page needs
# a hard refresh. Runs over all root HTML, including the deck, which is not in
# $pages because it owns its own chrome.
$assetVersion = @{}
foreach ($dir in 'css', 'js') {
  $dirPath = Join-Path $root $dir
  if (-not (Test-Path -LiteralPath $dirPath)) { continue }
  foreach ($f in Get-ChildItem -LiteralPath $dirPath -File) {
    $hash = (Get-FileHash -LiteralPath $f.FullName -Algorithm MD5).Hash.Substring(0, 8).ToLower()
    $assetVersion["$dir/$($f.Name)"] = $hash
  }
}

$assetPattern = [regex]'(?<pre>(?:href|src)="(?:\./)?)(?<path>(?:css|js)/(?<file>[A-Za-z0-9\-\.]+))(?:[?]v=[A-Za-z0-9]*)?(?<post>")'

foreach ($page in (Get-ChildItem -LiteralPath $root -Filter '*.html')) {
  $html = Get-Content -LiteralPath $page.FullName -Raw -Encoding UTF8
  $stamped = $assetPattern.Replace($html, {
      param($m)
      $key = $m.Groups['path'].Value
      if ($assetVersion.ContainsKey($key)) {
        $m.Groups['pre'].Value + $key + '?v=' + $assetVersion[$key] + $m.Groups['post'].Value
      } else {
        $m.Value
      }
    })
  if ($stamped -ne $html) {
    [System.IO.File]::WriteAllText($page.FullName, $stamped, $utf8)
  }
}
