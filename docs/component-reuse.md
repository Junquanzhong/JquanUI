# 组件复用登记（生成）

运行 node scripts/check-component-reuse.cjs --write 更新。

已复用 **8/8（100.0%）**。目标为 80%，当前已达到。 另登记 1 项原生控件。

审计范围为 crud、table、pagination、schemaForm。每项按消费者与控件职责计一次。已复用和待复用纳入分母。原生输入与简单选择单独记录理由。

| 消费者 | 控件职责 | 状态 | 提供方 | 源码证据 | 说明 |
| --- | --- | --- | --- | --- | --- |
| crud | 记录表格 | 已复用 | table (load) | [295](../dist/components/crud.js#L295)、[337](../dist/components/crud.js#L337) | CRUD 调用 Table 来显示和更新记录。 |
| crud | 新增、编辑与删除对话框 | 已复用 | modal (load) | [228](../dist/components/crud.js#L228)、[239](../dist/components/crud.js#L239)、[394](../dist/components/crud.js#L394)、[398](../dist/components/crud.js#L398) | 编辑表单和删除确认共用同一个 Modal 能力。 |
| table | 表格分页 | 已复用 | pagination (load) | [101](../dist/components/table.js#L101)、[1517](../dist/components/table.js#L1517) | 启用分页时挂载 Pagination，重绘和销毁时释放句柄。 |
| pagination | 每页条数 | 已复用 | select (optional) | [187](../dist/components/pagination.js#L187)、[196](../dist/components/pagination.js#L196)、[281](../dist/components/pagination.js#L281) | 按需增强，未加载 Select 时保留原生选择。 |
| pagination | 跳页数字输入 | 已复用 | numberInput (optional) | [187](../dist/components/pagination.js#L187)、[196](../dist/components/pagination.js#L196)、[283](../dist/components/pagination.js#L283) | 按需增强，未加载 NumberInput 时保留原生输入。 |
| schemaForm | 表单选项字段 | 已复用 | select (optional) | [205](../dist/components/schemaForm.js#L205)、[212](../dist/components/schemaForm.js#L212)、[264](../dist/components/schemaForm.js#L264)、[308](../dist/components/schemaForm.js#L308)、[501](../dist/components/schemaForm.js#L501) | 可选增强，提供方未加载时使用原生字段。表单重建或销毁时释放实例。 |
| schemaForm | 表单数字字段 | 已复用 | numberInput (optional) | [205](../dist/components/schemaForm.js#L205)、[219](../dist/components/schemaForm.js#L219)、[264](../dist/components/schemaForm.js#L264)、[308](../dist/components/schemaForm.js#L308)、[501](../dist/components/schemaForm.js#L501) | 可选增强，提供方未加载时使用原生字段。表单重建或销毁时释放实例。 |
| schemaForm | 表单日期字段 | 已复用 | dateTimePicker (optional) | [205](../dist/components/schemaForm.js#L205)、[223](../dist/components/schemaForm.js#L223)、[264](../dist/components/schemaForm.js#L264)、[308](../dist/components/schemaForm.js#L308)、[501](../dist/components/schemaForm.js#L501) | 可选增强，提供方未加载时使用原生字段。表单重建或销毁时释放实例。 |
| schemaForm | 表单多行文本 | 原生控件 | — | [125](../dist/components/schemaForm.js#L125) | 原生多行编辑和表单语义已满足需求。 |

口径与检查方式见[组件依赖契约](architecture/component-dependencies.md#component-reuse)。
