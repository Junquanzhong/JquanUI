# jquan-gen

JquanUI 源码仓库的组件脚手架。需要 Node.js 18 或更新版本。生成逻辑无额外 npm 依赖。

## 本地打包使用

在 JquanUI 源码根目录运行。

```bash
npm pack ./packages/jquan-gen
npm exec --yes --offline --package=./jquan-gen-0.1.0.tgz -- jquan-gen component examplePanel --ui
npm exec --yes --offline --package=./jquan-gen-0.1.0.tgz -- jquan-gen component examplePanel --ui --write
```

发布至 npm 后可用 `npx jquan-gen@0.1.0 component examplePanel --ui`。仓库内也可运行 `node scripts/scaffold-component.cjs examplePanel --ui`。两者共用同一套模板。

| 参数 | 作用 |
| --- | --- |
| `NAME` | 组件名，使用 lower camel case，例如 `examplePanel`。 |
| `--ui` | 生成可挂载的 UI 组件，默认生成服务组件。 |
| `--write` | 创建骨架并更新登记文件，默认只预览路径。 |
| `--help` / `--version` | 显示帮助或生成器版本，可以在任意目录运行。 |

成功时打印文件路径并退出 0。用法错误、重名或源码布局不兼容时退出 2。`--write` 更新组件源码、独立 `.d.ts`、组件文档、索引、manifest、npm exports、运行时导入类型、依赖和 DOM 策略以及测试。生成目标由当前目录决定，需要完整的 JquanUI 源码仓库。

## 写入后

如果生成的是服务组件 `exampleService`，可用 `await JquanUI.import('exampleService')` 取得 API。UI 声明式示例为 `<div jq-example-panel data-text="示例"></div>`。命令式先执行 `await JquanUI.import('examplePanel', { install: false })`，再调用 `api.mount(host, { text })`，离开时执行 `handle?.destroy()`。UI 会按需加载 DOM 服务，示例文本用纯文本渲染。

实现组件后同步文档、类型、Skill 和行为回归。用以下命令刷新生成产物并检查。

```bash
node scripts/build-component-import.cjs
npm run build:core
npm run build:bundles
npm run build:component-deps
npm run build:dom-boundary
npm run manifest
npm run check:docs
npm run check:component-docs
npm run check:component-contract
npm run check:scaffold
```
