# 观澜台 · 运行时文案闸门
# 静态闸门（check-guanlan-i18n.cjs）只看 HTML 源码，组件与脚本运行时生成的文案它看不见。
# 这里用无头 Edge + CDP 逐页加载，在中文态下抓「仍只有拉丁字母」的可见文本与属性，再按白名单把
# 演示数据（公司名、单号、slug、rel、单位、技术名）滤掉，剩下的才算漏翻。
# 用法：需要站点已在 http://127.0.0.1:5181 起服
#   pwsh -File scripts/check-guanlan-i18n-runtime.ps1
#   pwsh -File scripts/check-guanlan-i18n-runtime.ps1 -Only "notifications.html,recycle-bin.html"
# 退出码：0 无漏翻 / 1 存在漏翻
param(
  [string]$Base = "http://127.0.0.1:5181/projects/guanlan-console/pages/",
  [string]$Only = "",
  [int]$Port = 9360,
  [switch]$Json
)

$edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
if (-not (Test-Path $edge)) { $edge = "C:\Program Files\Microsoft\Edge\Application\msedge.exe" }
# 必须用闸门自己的 profile 与端口：与截图脚本共用 profile 时，上一次点过 EN / 深色就会被继承下来，
# 于是整轮扫描都跑在英文态上，输出 1185 处"漏翻"这种假警报。
$profile = Join-Path $env:TEMP "edge-i18n-gate"

$alive = $false
try { $null = Invoke-RestMethod "http://127.0.0.1:$Port/json/version" -TimeoutSec 1; $alive = $true } catch {}
if (-not $alive) {
  # 起新实例前清掉上次的语言/主题偏好，保证测的是"默认中文态"
  $ls = Join-Path $profile "Default\Local Storage"
  if (Test-Path $ls) { try { Remove-Item $ls -Recurse -Force -ErrorAction Stop } catch { Write-Host "WARN: 无法清空 $ls（可能被占用），语言断言会兜底" } }
  $eargs = @("--headless=new","--remote-debugging-port=$Port","--user-data-dir=$profile","--no-first-run","--no-default-browser-check","--disable-extensions","--force-device-scale-factor=1","--hide-scrollbars","--window-size=1440,950","about:blank")
  Start-Process -FilePath $edge -ArgumentList $eargs | Out-Null
  for ($i=0; $i -lt 60; $i++) { try { $null = Invoke-RestMethod "http://127.0.0.1:$Port/json/version" -TimeoutSec 1; break } catch {}; Start-Sleep -Milliseconds 250 }
}

$pagesDir = Join-Path $PSScriptRoot "..\pages"
$pages = if ($Only -ne "") { $Only -split "," } else { (Get-ChildItem $pagesDir -Filter *.html | Sort-Object Name).Name }

$target = Invoke-RestMethod "http://127.0.0.1:$Port/json/new?about:blank" -Method Put -TimeoutSec 5
$ws = New-Object System.Net.WebSockets.ClientWebSocket
$ct = [System.Threading.CancellationToken]::None
$ws.ConnectAsync([Uri]$target.webSocketDebuggerUrl, $ct).Wait()

function Send-Cmd($id, $method, $params) {
  $json = @{ id = $id; method = $method; params = $params } | ConvertTo-Json -Depth 12 -Compress
  $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
  $seg = New-Object System.ArraySegment[byte] -ArgumentList @(,$bytes)
  $ws.SendAsync($seg, [System.Net.WebSockets.WebSocketMessageType]::Text, $true, $ct).Wait()
}
function Read-Msg($timeoutMs) {
  $buf = New-Object byte[] 8388608
  $seg = New-Object System.ArraySegment[byte] -ArgumentList @(,$buf)
  $sb = New-Object System.Text.StringBuilder
  $deadline = (Get-Date).AddMilliseconds($timeoutMs)
  while ((Get-Date) -lt $deadline) {
    $task = $ws.ReceiveAsync($seg, $ct)
    if (-not $task.Wait(500)) { continue }
    $res = $task.Result
    [void]$sb.Append([System.Text.Encoding]::UTF8.GetString($buf, 0, $res.Count))
    if ($res.EndOfMessage) { return $sb.ToString() }
  }
  return $null
}
function Wait-Id($id, $timeoutMs) {
  $deadline = (Get-Date).AddMilliseconds($timeoutMs)
  while ((Get-Date) -lt $deadline) {
    $m = Read-Msg 1500
    if (-not $m) { continue }
    $o = $m | ConvertFrom-Json
    if ($o.id -eq $id) { return $o }
  }
  return $null
}
$gid = 100
function Eval-Sync($expression, $timeout = 20000) {
  $script:gid += 1
  Send-Cmd $script:gid "Runtime.evaluate" @{ expression = $expression; returnByValue = $true }
  $r = Wait-Id $script:gid $timeout
  if ($r -and $r.result.result) { return $r.result.result.value }
  return "NORESP"
}

Send-Cmd 1 "Page.enable" @{}
Send-Cmd 2 "Runtime.enable" @{}
Send-Cmd 3 "Emulation.setDeviceMetricsOverride" @{ width=1440; height=950; deviceScaleFactor=1; mobile=$false }

$probe = @'
(function(){
  var out=[];
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:function(n){
    if(!n.nodeValue||!n.nodeValue.trim())return NodeFilter.FILTER_REJECT;
    var p=n.parentElement;if(!p)return NodeFilter.FILTER_REJECT;
    if(/^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|CODE|PRE)$/.test(p.tagName))return NodeFilter.FILTER_REJECT;
    if(p.closest('[hidden]'))return NodeFilter.FILTER_REJECT;
    var cs=getComputedStyle(p);
    if(cs.display==='none'||cs.visibility==='hidden'||cs.opacity==='0')return NodeFilter.FILTER_REJECT;
    return NodeFilter.FILTER_ACCEPT;}});
  var n;while(n=w.nextNode()){var t=n.nodeValue.replace(/\s+/g,' ').trim();if(!t)continue;
    if(/[A-Za-z]{2,}/.test(t)&&!/[\u4e00-\u9fa5]/.test(t)) out.push(t);}
  var attrs=['placeholder','title','aria-label','alt'];
  Array.prototype.forEach.call(document.querySelectorAll('[placeholder],[title],[aria-label],[alt]'),function(el){
    if(el.closest('[hidden]'))return;
    attrs.forEach(function(a){var v=el.getAttribute(a);if(!v)return;
      if(/[A-Za-z]{2,}/.test(v)&&!/[\u4e00-\u9fa5]/.test(v)) out.push('@'+a+': '+v);});});
  var uniq={},list=[];out.forEach(function(s){if(uniq[s])return;uniq[s]=1;list.push(s);});
  return JSON.stringify({lang:document.documentElement.lang,n:list.length,items:list});
})()
'@

# —— 白名单：命中即判为"演示数据 / 技术标识"，不算漏翻 ——
$allow = @(
  '^EN$', '^ZH$', '^CN$',                                          # 语言切换按钮
  '@(placeholder|title|aria-label|alt): https?://',                 # URL 占位符
  '@(placeholder|title|aria-label|alt): [\w.+-]+@[\w.-]+',          # 邮箱占位符
  '^[^@\s]+@[\w.-]+\.\w+$',                                         # 邮箱
  'https?://',                                                      # URL
  '^[\w.-]+\.(com|de|nl|org|io|co|cn|jp|it|fr|kr|in|net|example\.\w+)(\S*)$', # 域名
  '^/',                                                             # 站内路径
  '^[\w-]+\.(csv|xlsx|png|jpe?g|svg|json|xml|html|js|css|md|ya?ml)$', # 文件名
  '^[a-z][a-z0-9-]*$',                                              # slug / rel 值（dofollow、sponsored、list-report、growth）
  '^[A-Z]{2,6}$',                                                   # 缩写与贸易术语（API、CSV、EUR、DAP、FOB、EXW、CIF、DDP）
  '^\d+(\.\d+)?\s?(GB|MB|KB|ms|s|%)$',                              # 单位
  '^p95\s\d+\s?ms$',                                                # 性能指标
  '^[\w.-]+\s·\s[\w.-]+$',                                          # 设备 · 浏览器 / 平台 · 账号
  '^(UTC|GMT)[+-]\d+', '^Asia/\w+$',                                # 时区
  '^\s*<', '^\s*</',                                                # 模板源码行（templates 页代码块）
  '^·\s',                                                           # 用量行的单位续行
  '^[\d.]+\s*/\s*[\d.]+\s*(GB|MB)$',                                # 容量用量 6.8 / 10 GB
  '^Visa\b', '^Mastercard\b', '^Amex\b',                            # 卡号掩码
  '^[a-z][\w-]*\.[a-z][\w.]*$',                                     # 事件名 content.published / lead.created
  '^nofollow',                                                      # rel 组合值
  '^guanlan-[a-z]',                                                 # 实例名
  '^#[a-z]',                                                        # 频道名 #sales-asia
  '^(PostgreSQL|MySQL|MariaDB|Redis|Node|Vue|React|Okta|SAML|OAuth|JWT|S3|CDN|Cloudflare|GitHub|Stripe|Slack|Notion|Figma|Zapier|HubSpot|WordPress|Algolia|Sentry|Vercel)', # 技术/产品名
  '^(Windows|macOS|iPhone|iPad|Android|Chrome|Safari|Edge|Firefox)',  # 设备与浏览器
  '^User-agent:', '^Allow:', '^Disallow:',                           # robots.txt 代码块
  '^\{\{', '^\{\{/',                                                 # 模板语法
  '^(templates/|partials/|index\.html|list\.html|detail\.html|single\.html|hero|editing)', # 模板目录树
  '^Guanlan ML v\d',                                                # 引擎标识
  '^QT-\d', '^GL-\d', '^CNT-\d', '^PRD-\d', '^INV-\d', '^IS-\d', '^gl_(live|test)_',  # 单号与密钥
  '^[A-Z][a-zà-ÿ''-]+\s[A-Z][a-zà-ÿ''-]+$',                          # 两词人名（Mina Chen / Sao Paulo）
  '^[\w.\s''-]+,\s[A-Z]{2}$'                                        # 城市 + 国家码（Stuttgart, DE）
)

# 演示数据白名单：一人一行的纯文本，命中即放过（客户名、公司、询盘正文等真实感数据）
$allowFile = Join-Path $PSScriptRoot "i18n-runtime-allow.txt"
$allowText = @()
if (Test-Path $allowFile) {
  $allowText = Get-Content $allowFile -Encoding utf8 | ForEach-Object { $_.TrimEnd() } | Where-Object { $_ -ne "" -and $_ -notmatch '^\s*#' }
}

$findings = [ordered]@{}
$scanned = 0
foreach ($p in $pages) {
  $scanned += 1
  $idx = 900 + $scanned
  Send-Cmd $idx "Page.navigate" @{ url = ($Base + $p + "?nc=" + $idx) }
  Start-Sleep -Milliseconds 3200
  # 自证前提：这一轮抓的必须是中文态。不是中文就先点回中文（属性选择器不加引号，免得和 PowerShell 单引号打架）
  $lang = Eval-Sync 'document.documentElement.lang'
  if ($lang -ne 'zh-CN') {
    [void](Eval-Sync 'var b=document.querySelector("[data-gl-locale=zh-CN]");if(b){b.click();} "ok"')
    Start-Sleep -Milliseconds 1400
    $lang = Eval-Sync 'document.documentElement.lang'
    if ($lang -ne 'zh-CN') { $findings[$p] = @("PROBE FAILED: locale=$lang（不是中文态，本页未计入结果）"); continue }
  }
  $raw = Eval-Sync $probe 20000
  if ($raw -eq "NORESP") { Start-Sleep -Milliseconds 1500; $raw = Eval-Sync $probe 20000 }
  try { $obj = $raw | ConvertFrom-Json } catch { $obj = $null }
  if (-not $obj) { $findings[$p] = @("PROBE FAILED: $raw"); continue }
  $bad = @()
  foreach ($item in $obj.items) {
    $hit = $false
    foreach ($rule in $allow) { if ($item -match $rule) { $hit = $true; break } }
    $bare = $item -replace '^@[a-z-]+:\s*', ''
    if (-not $hit -and ($allowText -contains $item -or $allowText -contains $bare)) { $hit = $true }
    if (-not $hit) { $bad += $item }
  }
  if ($bad.Count -gt 0) { $findings[$p] = $bad }
}

try { $ws.Dispose() } catch {}
try { Invoke-RestMethod "http://127.0.0.1:$Port/json/close/$($target.id)" -TimeoutSec 3 | Out-Null } catch {}

$total = 0
foreach ($k in $findings.Keys) { $total += $findings[$k].Count }
if ($Json) {
  $findings | ConvertTo-Json -Depth 6
} else {
  foreach ($k in $findings.Keys) {
    "== $k"
    $findings[$k] | ForEach-Object { "   $_" }
  }
  "runtime i18n: $scanned pages scanned, $total suspicious"
}
if ($total -gt 0) { exit 1 } else { exit 0 }
