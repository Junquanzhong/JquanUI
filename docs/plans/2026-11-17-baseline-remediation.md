# 第一批整改：真源恢复与版本闸门

日期：2026-11-17。A3 已实现；A1 / G3 部分完成。Core 仍为 4.72.0，Review Mode 恢复点仍为 0.18.1。本轮没有重建运行时产物或更改发布版本。

## 事实与采纳结论

原清单 A3 的方向成立，但当前版本检查已经存在，Core 4.5 是公开历史导出，目录名 V3.2 也不决定运行时版本。采纳的是“以 package.json 为当前版本真源、发现漂移就失败”，不删除历史出口、不直接按清单重写 Core。

旧检查校验 Core、Full、迁移 CLI、CHANGELOG 和历史文件存在性，却未核对 manifest、发布摘要、压缩 Core、README 与文档标签。隔离故障注入证明这些版本错位仍退出 0。新版补全检查并对错误统一退出 2；保留旧的公开版本字段/标签检查。

OneDrive 重试仍读不出原云 Skill，但可读冲突副本匹配上轮验收哈希；保留云原件后恢复正式 Skill，check:docs 已恢复通过。两份可读副本经 ZIP 解压哈希校验后归档，详见 [补充归档](../archives/2026-11-17-sync-copies.md)。原云 Skill 仍待内容核对，不把 A1 / G3 整体标为完成。

## A3 完成标准与用法

```sh
npm run check:version
npm run check:version-contract
```

- package.json 是当前版本真源；校验 Core/min/Full 与迁移 CLI 常量、manifest.version、release-summary Package、README engineVersion、intro 唯一版本徽章，以及 index/components/admin-blocks 三入口的 Core URL 版本。
- 同时保留 Core 的 engineVersion/versionLabel 结构检查和 CHANGELOG 当前发布节检查。
- 输入缺失、JSON 错误、标签缺失/重复或版本不匹配均退出 2；当前一致时退出 0，输出明确指出失败字段。
- `core-archive-v4.5` 的公开 browser 导出与文件必须存在，但保持自己的 4.5.3，不要求与当前版本一致。
- 检查只读、无参数；依赖 Node 和本地工作区文件，无第三方模块或浏览器依赖，无实例需要销毁。它不是发布包内置 CLI，也不代替运行时浏览器回归或完整 manifest 哈希检查。
- 更新版本时先同步源码/文档并按现有构建流程生成产物，再 `npm run manifest`、`npm run check:version`；不要通过改检查预期绕过真实漂移。
- 故障注入在 OS 临时副本修改 18 种输入并还原，另验证一致基线、历史入口与非仓库 cwd；不修改真实项目。两项检查均接入完整 `npm run check`。

复用提示词：

```text
核对 JquanUI 当前版本，以 package.json 为真源。先运行 check:version 并根据失败字段同步源码、构建产物、manifest/summary 与当前文档；保留 core-archive-v4.5 的独立版本和导出。再运行 check:version-contract 与相关行为回归，不自动覆盖运行时产物。同步开发者文档与项目 skill，记录已有失败和本次结果。
```

## 验证与后续

基线、修改、回退与完整命令输出见 [VERIFICATION.txt](../../verification/remediation-baseline-2026-11-17/VERIFICATION.txt)。新闸门不涉及扫描、解析、排序、缓存或提取，性能基准不属于本切片验收；按需 Review 运行时原字节保留。

本轮完整 `npm run check`、`check:docs`、`check:version`、`check:version-contract` 均退出 0；版本专项 18 项故障全部返回预期 2，当前版本与历史入口兼容通过。隔离回退 11 个修改文件及 2 份副本哈希匹配，原旧闸门漏检行为得到复现。Core/min/Full/Components、Review 源码与 intro 原字节保留。打包 128 文件、3982590 unpacked bytes、860114 packed bytes，低于原 860160 预算；初次 860290 超限已留日志，通过精简 skill 的重复说明收回空间。发布级 verify 本轮未执行。

下一步优先核验 A4 遗留 CSS 的实际引用及样式层叠，再形成 E1 依赖矩阵和 B/C 组实施切片。A2 的公开历史入口继续保留，产物布局变更须另做兼容性评估。28 项总体状态在 [接入记录](2026-11-17-component-remediation-intake.md) 更新。
