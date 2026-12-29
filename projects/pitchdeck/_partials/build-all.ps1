# One command for the whole build:
#   powershell -File _partials\build-all.ps1
#
# Order matters: data -> markup -> shared chrome.
#   1. render-news.ps1      data/news.json      -> news.html list
#   2. render-products.ps1  data/products.json  -> products.html grid
#   3. render-cases.ps1     data/cases.json     -> case-*.html (one per case)
#   4. render-cases-index.ps1 data/cases.json   -> cases.html index
#   5. render-pricing.ps1   data/pricing.json   -> pricing.html plans + comparison
#   6. render-status.ps1    data/status.json    -> status.html services + incidents
#   7. render-jobs.ps1      data/jobs.json      -> careers.html roles
#   8. render-job-pages.ps1 data/jobs.json      -> career-*.html (one per role)
#   9. render-integrations.ps1 data/integrations.json -> integrations.html directory
#  10. render-changelog.ps1 data/changelog.json  -> changelog.html timeline
#  11. build.ps1           _partials/header|footer -> every page
#
# The renderers only rewrite what sits between their START/END markers, so
# copy edits outside those markers survive a rebuild.

$ErrorActionPreference = 'Stop'
$here = $PSScriptRoot

& (Join-Path $here 'render-news.ps1')
& (Join-Path $here 'render-products.ps1')
& (Join-Path $here 'render-cases.ps1')
& (Join-Path $here 'render-cases-index.ps1')
& (Join-Path $here 'render-pricing.ps1')
& (Join-Path $here 'render-status.ps1')
& (Join-Path $here 'render-jobs.ps1')
& (Join-Path $here 'render-job-pages.ps1')
& (Join-Path $here 'render-integrations.ps1')
& (Join-Path $here 'render-changelog.ps1')
& (Join-Path $here 'build.ps1')

Write-Output 'build-all: done'
