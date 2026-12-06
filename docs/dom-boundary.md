# DOM 复用核验清单（生成）

更新命令：`npm run build:dom-boundary`。裁决与限制见 [DOM 边界](architecture/dom-boundary.md)。

共 79 组件；44 个 DOM API；541 个可静态识别的 document 调用；993 个候选调用（含 window、作用域节点和其他 EventTarget，不能直接等同于重复 DOM 逻辑）。

## 当前 DOM API

`addClass`、`after`、`append`、`attr`、`before`、`build`、`children`、`closest`、`create`、`css`、`data`、`debounce`、`delegate`、`empty`、`hasClass`、`hide`、`html`、`next`、`observeIntersection`、`observeMutation`、`observeResize`、`off`、`on`、`once`、`parent`、`prepend`、`prev`、`query`、`queryAll`、`ready`、`remove`、`removeAttr`、`removeClass`、`resolveElement`、`resolveRoot`、`resolveTargets`、`serializeForm`、`show`、`text`、`throttle`、`toggle`、`toggleClass`、`trigger`、`val`

| 组件 | document 调用 | 方法计数 | 其他候选调用 |
|---|---:|---|---:|
| overlayPreset | 0 | — | 0 |
| overlayManager | 7 | addEventListener×3, dispatchEvent×1, removeEventListener×3 | 4 |
| uiPreset | 0 | — | 0 |
| template | 14 | createElement×3, createTreeWalker×1, getElementById×8, querySelector×2 | 2 |
| appShell | 16 | createElement×14, getElementById×1, querySelector×1 | 17 |
| button | 0 | — | 2 |
| cookie | 0 | — | 0 |
| copy | 3 | createElement×1, getElementById×2 | 7 |
| reviewMode | 12 | addEventListener×2, createElement×2, createTextNode×2, createTreeWalker×1, querySelector×1, querySelectorAll×2, removeEventListener×2 | 12 |
| codeBlock | 14 | createElement×10, execCommand×1, querySelector×2, querySelectorAll×1 | 3 |
| dialog | 5 | querySelector×3, querySelectorAll×2 | 6 |
| drawer | 1 | querySelector×1 | 2 |
| dropdown | 3 | addEventListener×1, getElementById×1, removeEventListener×1 | 17 |
| formValidator | 4 | createElement×2, getElementById×1, querySelector×1 | 8 |
| http | 0 | — | 2 |
| i18n | 0 | — | 4 |
| localStorage | 0 | — | 1 |
| map | 6 | createElement×1, getElementById×2, querySelector×3 | 8 |
| mdViewer | 7 | createElement×3, getElementById×2, querySelector×2 | 7 |
| modal | 32 | addEventListener×1, createElement×28, querySelector×2, removeEventListener×1 | 19 |
| msg | 8 | createElement×8 | 4 |
| select | 22 | createElement×20, getElementById×1, querySelector×1 | 17 |
| pagination | 4 | createElement×1, getElementById×2, querySelector×1 | 11 |
| permission | 0 | — | 1 |
| popover | 3 | createElement×1, querySelector×2 | 18 |
| router | 3 | createElement×1, getElementById×1, querySelector×1 | 2 |
| sessionStorage | 0 | — | 0 |
| storage | 0 | — | 0 |
| store | 0 | — | 0 |
| table | 2 | getElementById×1, querySelector×1 | 6 |
| tabs | 4 | createElement×1, querySelector×3 | 24 |
| tagInput | 21 | addEventListener×2, createElement×13, getElementById×3, querySelector×1, removeEventListener×2 | 23 |
| dateTimePicker | 35 | addEventListener×1, createElement×29, getElementById×3, querySelector×1, removeEventListener×1 | 9 |
| toast | 9 | createElement×9 | 5 |
| tooltip | 3 | createElement×2, getElementById×1 | 10 |
| upload | 3 | createElement×1, getElementById×1, querySelector×1 | 4 |
| accordion | 3 | getElementById×1, querySelector×2 | 7 |
| carousel | 20 | addEventListener×1, createElement×15, querySelector×3, removeEventListener×1 | 32 |
| infiniteScroll | 6 | addEventListener×1, createElement×2, querySelector×2, removeEventListener×1 | 20 |
| crud | 2 | getElementById×1, querySelector×1 | 4 |
| dom | 5 | addEventListener×1, createElement×2, querySelector×2 | 6 |
| recentActivityFeed | 2 | createElement×1, querySelector×1 | 0 |
| quickActionLauncher | 2 | createElement×1, querySelector×1 | 4 |
| siteLocaleSwitcher | 2 | createElement×1, querySelector×1 | 2 |
| reviewQueuePanel | 2 | createElement×1, querySelector×1 | 2 |
| assetFolderTree | 2 | createElement×1, querySelector×1 | 2 |
| taskInbox | 2 | createElement×1, querySelector×1 | 2 |
| notificationCenterPanel | 2 | createElement×1, querySelector×1 | 2 |
| workspaceSwitcher | 2 | createElement×1, querySelector×1 | 2 |
| dataFilterPresetBar | 2 | createElement×1, querySelector×1 | 2 |
| roleMemberAssigner | 2 | createElement×1, querySelector×1 | 2 |
| contentOutlinePanel | 2 | createElement×1, querySelector×1 | 2 |
| mediaLibraryPanel | 11 | createElement×10, querySelector×1 | 4 |
| revisionCompare | 1 | querySelector×1 | 0 |
| publishScheduler | 11 | createElement×10, querySelector×1 | 4 |
| kanbanBoard | 13 | createElement×12, querySelector×1 | 2 |
| approvalFlow | 2 | createElement×1, querySelector×1 | 2 |
| commentThread | 2 | createElement×1, querySelector×1 | 2 |
| navigationBuilder | 2 | createElement×1, querySelector×1 | 4 |
| dashboardStats | 2 | createElement×1, querySelector×1 | 0 |
| auditTimeline | 2 | createElement×1, querySelector×1 | 0 |
| permissionMatrix | 23 | createElement×22, querySelector×1 | 4 |
| collectionFieldDesigner | 18 | createElement×17, querySelector×1 | 4 |
| recordMetaPanel | 19 | createElement×18, querySelector×1 | 2 |
| batchActions | 7 | createElement×6, querySelector×1 | 2 |
| queryToolbar | 12 | createElement×11, querySelector×1 | 4 |
| filterBuilder | 14 | createElement×13, querySelector×1 | 4 |
| watermark | 2 | createElement×1, querySelector×1 | 0 |
| export | 3 | createElement×2, querySelector×1 | 5 |
| print | 6 | close×1, createElement×1, open×1, querySelector×1, querySelectorAll×1, write×1 | 3 |
| iframeBridge | 1 | querySelector×1 | 4 |
| favicon | 2 | createElement×1, querySelector×1 | 3 |
| video | 3 | exitFullscreen×1, exitPictureInPicture×1, querySelector×1 | 11 |
| audio | 1 | querySelector×1 | 11 |
| tree | 8 | createElement×7, querySelector×1 | 5 |
| schemaForm | 22 | createElement×21, querySelector×1 | 7 |
| mediaPicker | 26 | createElement×25, querySelector×1 | 4 |
| relationPicker | 17 | createElement×16, querySelector×1 | 4 |
| numberInput | 12 | addEventListener×2, createElement×5, getElementById×2, querySelector×1, removeEventListener×2 | 11 |

## 相同 AST 的局部助手候选

仅比较目标解析/toArray 的参数与函数体，忽略位置和注释。相同函数仍需核对输入域、调用条件与生命周期后再迁移；这不是复用比例。

- appShell.resolveElement:78、select.resolveElement:134、pagination.resolveElement:142、router.resolveElement:170、tagInput.resolveElement:224
- mdViewer.resolveElement:279、table.resolveElement:112、upload.resolveElement:194、crud.resolveElement:107
- recentActivityFeed.resolveTarget:16、quickActionLauncher.resolveTarget:19、siteLocaleSwitcher.resolveTarget:18、reviewQueuePanel.resolveTarget:17、taskInbox.resolveTarget:19、notificationCenterPanel.resolveTarget:20、workspaceSwitcher.resolveTarget:17、dataFilterPresetBar.resolveTarget:11、roleMemberAssigner.resolveTarget:22、contentOutlinePanel.resolveTarget:16、mediaLibraryPanel.resolveTarget:23、revisionCompare.resolveTarget:17、publishScheduler.resolveTarget:21、kanbanBoard.resolveTarget:23、approvalFlow.resolveTarget:22、commentThread.resolveTarget:17、navigationBuilder.resolveTarget:15、permissionMatrix.resolveTarget:34、collectionFieldDesigner.resolveTarget:31、recordMetaPanel.resolveTarget:44、batchActions.resolveTarget:30、queryToolbar.resolveTarget:35、filterBuilder.resolveTarget:36、watermark.resolveTarget:39、export.resolveTarget:21、video.resolveTarget:21、audio.resolveTarget:20、tree.resolveTarget:42、schemaForm.resolveTarget:37、mediaPicker.resolveTarget:47、relationPicker.resolveTarget:42
- assetFolderTree.resolveTarget:16、dashboardStats.resolveTarget:16、auditTimeline.resolveTarget:17
