# Mint 薄荷 · 加密钱包 App 演示

**定位**：JquanUI 移动 App 演示矩阵第 8 个项目 —— 非托管加密钱包，深墨绿底 + 薄荷荧光 + 玻璃层叠。既是可交付的产品视觉案例，也是原子引擎在**深色金融类**界面上的能力检验（高密度数字、图表、状态色、地址哈希）。

- 端口：**5192** · 入口：`http://127.0.0.1:5192/projects/mint/pages/index.html`
- 设计系统前缀：`mi-`（`mt-` 与 Tailwind margin-top 冲突，故避开）
- 值班版本：`20261228-m6` · 19 页 · 133.7 KB（HTML 合计）

---

## 一、设计语言

| 维度 | 取值 |
| --- | --- |
| 画布 | `#06110C` 深墨绿（`color-scheme: dark`） |
| 表面 / 柔和 / 分割线 | `#0C1B14` / `#12271D` / `#1E3328` |
| 输入底色 | `#0A1710` |
| 正文 / 次正文 / 弱化 / 极弱 | `#E9FBF1` / `#C9E6D6` / `#7C9C8B` / `#55705F` |
| 主色 | `#7CFFB2` 薄荷荧光（`primary-deep #2FD98A`） |
| 点缀 | `#B6FF3C` 酸性青柠 |
| 语义 | 涨 `#4ADE80` · 跌 `#FF5D7A` · 链 `#6FC6FF` · 治理 `#A78BFA` · 提醒 `#FFC860` |

三层质感叠加：**玻璃**（`mi-glass`，blur 16 + 白 7%→2% 渐变）、**发光**（`mi-hero-card` 径向薄荷光 + `::after` 网格掩码、`mi-glow-ring`）、**网格**（`mi-grid` 28px + 径向 mask）。

命名双关：`Mint` = 薄荷 + 链上「铸造」。

## 二、页面清单（19 页）

### 入口与资产
| 页 | 作用 | 关键组件 |
| --- | --- | --- |
| `onboarding.html` | 欢迎 / 创建·导入钱包 | 大图 hero + 三条卖点 + 双按钮 |
| `index.html` | 资产总览 | `mi-hero-card` 总资产 + 24h 折线 + 四快捷 + 分类 seg + 资产行 + 账户切换 sheet |
| `assets.html` | 资产明细 | 79% 环（占比）+ 图例 + 类别 seg + 带单价的行 |
| `coin.html` | 代币详情 MINT | 价格 + 12 根 K 线 + 1H/24H/1W/1M + 三格 + 持仓卡 + 最近成交 |

### 转账与收益
| 页 | 作用 | 关键组件 |
| --- | --- | --- |
| `send.html` | 转账 | 代币行 + 地址块 + 联系人 chips + 大金额 + 数字键盘 + 手续费 |
| `receive.html` | 收款 | 伪二维码（纯 CSS）+ 地址复制 + 今日统计 + 最近收款 |
| `swap.html` | 兑换 | 付出/获得双卡 + 接缝交换钮 + 汇率明细 + 设置 sheet |
| `stake.html` | 质押 | 8.4% APY 环 + 锁仓期限 seg + 数量 + 预估 + 仓位卡 + 说明时间线 |
| `earn.html` | 收益 | 累计收益 + 7 根月度竖柱 + 结算明细 + 同期对比条 |

### 记录
| 页 | 作用 | 关键组件 |
| --- | --- | --- |
| `history.html` | 交易记录 | 分类 seg + 月度三格 + 按日期分组 |
| `tx.html` | 交易详情 | 状态徽章 + 四步时间线 + 明细 + 哈希复制 |
| `notifications.html` | 通知 | 分类 seg + 未读点 + 今天/更早分组 |

### 藏品与安全
| 页 | 作用 | 关键组件 |
| --- | --- | --- |
| `nft.html` | 藏品 | 2 列方形网格 + 状态徽章 + 铸造进度 |
| `security.html` | 安全中心 | 92 分环 + 硬件钱包大图 + 开关列表 + 12 格助记词 |
| `approvals.html` | 授权管理 | 风险预警 + 按风险过滤 + 撤销/改额度 |
| `profile.html` | 我的 | 头像卡 + 四格统计 + 账户列表 + 设置列表 |

### 工具
| 页 | 作用 | 关键组件 |
| --- | --- | --- |
| `scan.html` | 扫一扫 | 取景框 + 四角 + 扫描线动画 + 识别结果 sheet |
| `states.html` | 状态样例 | 骨架 / 空 / 错误 / 离线 四态统一写法 |

## 三、文件结构

```
projects/mint/
├── pages/                       19 个 HTML
├── design-system/tokens/
│   ├── mi.config.js             色板 + 圆角 + 阴影 + 22 个 mi- 快捷类
│   ├── mi-theme.css             外壳、玻璃、seg/switch/radio、bar/vbar/arc、徽章、
│   │                            横滑、dock、sheet、进场、骨架、金额/哈希、币圈、
│   │                            扫码取景框、桌面背景光
│   └── mi-ui.css                胶囊、媒体、资产行、快捷格、三格、K 线、时间线、
│                                地址、二维码、NFT、助记词、键盘、设置行、手续费、
│                                网络胶囊、骨架宽度档
├── scripts/
│   ├── mi-shell.js              10 个 init（见下）
│   └── verify-mint.cjs          静态闸门
├── assets/media/                flow / leaf / device / crystal / ripple（5 张，均 ≤133 KB）
└── verification/                b-*-390.png ×19 + b-*-1440.png ×3
```

## 四、交互契约（`data-*`）

| 属性 | 挂在 | 行为 |
| --- | --- | --- |
| `data-seg="key"` | 分段容器 | 子项 `data-filter="tag"` 点击切换 `aria-selected`；命中元素需带 `data-seg-key="key" data-tag="tag1 tag2"`，不命中就 `hidden` |
| `data-switch` | 开关按钮 | 切 `aria-checked` |
| `data-radio-group` / `data-radio` | 单选容器 / 选项 | 切 `mi-opt-on` 与 `aria-checked` |
| `data-sheet-open="id"` / `data-sheet-close` | 按钮 | 开/关 `.mi-sheet` 与 `.mi-veil`（veil 点击也关） |
| `data-bar="72"` | 填充元素 | 父级是 `.mi-vbar` / `.mi-kline` 改 `height`，否则改 `width` |
| `data-arc="92"` | `.mi-ring-wrap` | 计算 dasharray/dashoffset 画环 |
| `data-count` | 数字元素 | 滚动动画；`data-count-dec` 千分位、`data-count-fix="2"` 小数位、`data-count-cur="$"` 前缀 |
| `data-copy` | 按钮 | 复制并临时改文案为「已复制」 |
| `data-mask-toggle` | 按钮 | 切换最近 `[data-maskable]` 的 `.mi-masked`（金额打码） |
| `data-keypad="targetId"` | 键盘容器 | 子键 `data-key` / `data-key="del"` / `data-key="."` |

## 五、预览与验收

```powershell
# 起服（仓库根目录）
Start-Process -FilePath "python" -ArgumentList "-m","http.server","5192" `
  -WorkingDirectory "D:\OneDrive\Documents\web\JquanUI V3.2" -WindowStyle Hidden

# 静态闸门：引用顺序 / 版本一致 / 禁用写法 / mi- 类与图标存在 / 链接与图片可达
cd "projects\mint"; node scripts/verify-mint.cjs
```

闸门当前结果：`页面数：19 · 总字节：133.7 KB · 版本：20261228-m6 · ✓ 全部通过`
（两条提示为正常：`onboarding.html` 是入口、`states.html` 是组件验收页，均无需被引用。）

运行时实测（CDP + computed style）：

- `mi-seg` 过滤：点「藏品」后 `[data-seg-key=home]` 仅 1 个可见；
- `mi-sheet`：`data-open=true` 且 veil 同步打开；
- `mi-kline`：柱高 `42%` / `94%` 生效；
- `mi-bar`：76%、94% 生效；
- `data-count`：`$0.8421` 四位小数、`$12,847.36` 千分位 + 两位小数、`+$286.42` 前缀正确。

## 六、深色金融界面的三条经验

1. **金额用 tnum，不用 monospace**：等宽字体（Consolas 等）的零带斜杠，38px 的 `120` 会像 `Ø`。金额统一 `font-variant-numeric: tabular-nums` + 系统无衬线，等宽只留给地址哈希。
2. **状态色只做点缀**：深色底上强调色面积一大就脏。利润绿/亏损红只出现在数字与徽章，卡片底色保持在 `surface` 一档。
3. **信息分层靠玻璃与线，不靠阴影**：深色里阴影几乎不可见，改用 1px `line` + 顶部内高光（`inset 0 1px 0 rgba(255,255,255,.05)`）区分层级。
