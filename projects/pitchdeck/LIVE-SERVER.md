# LIVE-SERVER · 本地预览启动器

这个目录不是双击 `index.html` 就能看的静态稿。页面启动时会 `fetch('./i18n/zh-CN.json')` 拉中文词典、按需 `import()` 组件、读 `data/*.json` 渲染列表——`file://` 协议下这些请求会被浏览器拦掉，所以必须挂一个本地 HTTP 服务。

下面三种启动方式按推荐顺序排列，任选一种，端口统一 `5180`。

---

## 0. 最省事：双击 `preview.cmd`

根目录的 `preview.cmd` 就是这套流程的启动器：切到自身目录 → 检查端口占用（占用时给 K/O/C 三个选项）→ 优先用 `npx live-server` 起服务并自动开浏览器 → 没有 npx 就退回 `python -m http.server`。

```powershell
.\preview.cmd            # 默认 5180
.\preview.cmd 5190       # 换端口
```

> 它不能叫 `live-server.cmd`：那样 `npx` 会把这个名字解析回脚本自身，造成无限自我调用（已实测踩过）。

---

## 1. 推荐：live-server（改文件自动刷新）

```powershell
cd D:\wwwroot\pitchdeck
npx --yes live-server . --port=5180 --no-browser --host=127.0.0.1 --ignore=_partials,print-samples
```

首次运行会临时下载 `live-server`，之后走 npm 缓存，几秒即可启动。打开 <http://127.0.0.1:5180/>。

改 `html / css / js / i18n / data` 里任何文件，浏览器自动整页刷新；构建脚本重写页面时也会刷新。

常用参数（按需加，不必全用）：

| 参数 | 作用 | 本项目建议 |
|---|---|---|
| `--port=5180` | 端口 | 固定 5180，和验收脚本、截图工具一致 |
| `--no-browser` | 不自动弹浏览器 | 用，避免每次启动多开标签 |
| `--host=127.0.0.1` | 只监听本机 | 用；要手机同网段调试再改 `0.0.0.0` |
| `--ignore=_partials,print-samples` | 不监视的路径 | 用，`_partials` 是构建脚本，改了不刷新页面 |
| `--entry-file=index.html` | 目录访问的默认页 | 可选 |
| `--quiet` | 少打日志 | 可选 |

> 注意：live-server 会往返回的 HTML 里注入一段热刷新脚本，只存在于响应中，不会写进磁盘，所以构建产物、资源指纹都不受影响。

---

## 2. 零依赖回退：Python 静态服务

`live-server` 下载不下来（内网、npm 源抽风）时用这个，代价是没有自动刷新，改完手动 F5。

```powershell
cd D:\wwwroot
python -m http.server 5180 --directory D:\wwwroot
```

这个方式的 URL 带目录名：<http://127.0.0.1:5180/pitchdeck/>。

想让它和 live-server 一样以站点根为根，就换目录：

```powershell
cd D:\wwwroot\pitchdeck
python -m http.server 5180
```

Python 3.7+ 都支持 `--directory`；当前机器是 3.13，两个写法都能用。

---

## 3. Node 一行式（不想装包、也不想用 Python）

Node 22 没有内置静态服务器，但用 `npx` 拉一个更轻的 `serve` 也可以：

```powershell
cd D:\wwwroot\pitchdeck
npx --yes serve . -l 5180
```

`serve` 默认会加压缩和缓存头，调样式时如果发现改了没生效，`Ctrl+F5` 强刷，或直接回到方式 1。

---

## 停止 / 重启

按端口收掉进程（保留这一条就够，不用记 PID）：

```powershell
# 看谁占着 5180
Get-NetTCPConnection -LocalPort 5180 -State Listen | Select-Object OwningProcess

# 停掉它
Get-NetTCPConnection -LocalPort 5180 -State Listen | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }
```

`EADDRINUSE` / `Address already in use` 就是这个原因，先跑上面两行再启动。

---

## 启动后怎么验

| 检查点 | 预期 |
|---|---|
| <http://127.0.0.1:5180/> | 中文首页（Deck 封面），没有英文闪现 |
| 右上角 `中文 / EN` | 点击切换，"中文"为按下态；刷新后保持上次选择 |
| <http://127.0.0.1:5180/case-northline.html> | 案例详情，含信头式排版和图表 |
| <http://127.0.0.1:5180/404.html> | 状态页样式（直接访问文件即可预览） |
| 页脚「打印本页」 | 打开系统打印预览，带信头与页脚 |

强制语言用于对照截图：`?lang=en` / `?lang=zh-CN`；再加一个 `&x=1`、`&x=2` 之类可绕开 HTML 缓存。

---

## 为什么不用 `file://` 直接打开

- `fetch('i18n/zh-CN.json')`：`file://` 下被 CORS 拦，中文永远不生效。
- `JquanUI.import('modal' | 'toast' | ...)`：动态 `import()` 同样受协议限制。
- 组件、字体、`data/*.json` 的相对路径在 `file://` 下会解析成盘符路径，报 404。
- 资源带 `?v=<hash>` 指纹，`file://` 不参与 HTTP 缓存协商，改了样式容易看到旧文件。

---

## 改完内容后的完整刷新流程

页面数据（新闻、案例、职位、价格、状态、更新日志）都在 `data/*.json`，改完要跑构建才会重写 HTML 与指纹：

```powershell
cd D:\wwwroot\pitchdeck
pwsh -NoProfile -File .\_partials\build-all.ps1
```

只改了 `css/` 或 `js/`：也要跑一次，否则 `?v=` 指纹不变，浏览器可能仍用旧缓存。

只改了 `i18n\_parts\*.json`：

```powershell
pwsh -NoProfile -File .\_partials\build-i18n.ps1
pwsh -NoProfile -File .\_partials\build-all.ps1
```

---

## 常见问题

| 现象 | 原因 | 处理 |
|---|---|---|
| 页面样式全丢、只有裸 HTML | 端口被占，服务没起来；或 CDN 被墙 | 先确认 5180 在听；`unpkg.com` 不通时引擎与字体加载失败 |
| 中文没生效，仍是英文 | 字典 `fetch` 失败，或直接用了 `file://` | 看 Network 里 `i18n/zh-CN.json` 是否 200；确认走的是 http |
| 改了 CSS 没变化 | 指纹没刷新 | 跑 `build-all.ps1`，或 `Ctrl+F5` 强刷 |
| 图片/字体 404 | 路径大小写不一致（Linux 部署后才会暴雷） | 按磁盘实际文件名改，别靠 Windows 的大小写宽容 |
| 首次 `npx` 卡很久 | 正在下载 live-server | 等一次；之后走缓存。内网环境直接用方式 2 |
| 刷新风暴 | 构建脚本一次写几十个文件 | 启动时加 `--ignore=_partials,print-samples` |
