// JquanUI component documentation: formValidator
export default {
  "id": "formValidator",
  "title": "FormValidator",
  "chinese": "表单校验",
  "category": "表单输入",
  "version": "1.3.0",
  "file": "dist/components/formValidator.js",
  "api": "JquanUIComponents.formValidatorApi",
  "summary": "提供规则注册、字段级校验、整表校验与表单值收集，适合表单弹窗和提交前校验。声明式初始化读取 data-validate-on-blur。直接 mount 请传 validateOnBlur，manual 模式关闭失焦校验。",
  "install": "await JquanUI.import('formValidator');",
  "declarative": "<form jq-form-validate id=\"demo-form\">\n  <input name=\"email\">\n</form>",
  "imperative": "const form = JquanUIComponents.formValidatorApi.mount('#demo-form', {\n  schema: {\n    email: ['required', 'email']\n  }\n});\n\nawait form.validate();\nawait form.validateField('email');",
  "attrs": [
    [
      "`jq-form-validate` / `data-jq-validate`",
      "声明式入口"
    ],
    [
      "`data-validate-mode`",
      "校验触发模式"
    ],
    [
      "`data-validate-on-input`",
      "输入时校验"
    ],
    [
      "`data-validate-on-blur`",
      "失焦时校验"
    ]
  ],
  "methods": [
    [
      "`mount(target, options)`",
      "返回稳定句柄；同一 form 重复挂载复用原实例和原选项；同 id 新节点替换并退休旧实例。"
    ],
    [
      "`validate / validateField`",
      "执行校验"
    ],
    [
      "`values(target)`",
      "读取表单值"
    ],
    [
      "`registerRule(name, validator)`",
      "注册自定义规则"
    ],
    [
      "句柄 `get / state / reset / updateSchema / destroy`",
      "get(target) 返回稳定句柄；state() 含 fields、destroyed。reset() 清空状态并使旧异步结果失效；updateSchema(patch) 合并规则并重新绑定字段事件；destroy() 幂等，旧句柄返回 false。"
    ]
  ],
  "notes": [
    "TypeScript 可从 jquanui/components/formValidator 导入 FormValidatorApi。JquanUI.import(组件名) 会推断该类型。",
    "modal 的 form 模式、crud 的编辑弹窗都会依赖它。",
    "无额外组件依赖。target 使用表单元素、选择器或已挂载业务 id；节点寻址按对象身份，不用旧节点 id 命中新实例。自动增强复用已手动 mount 的配置；需要修改规则用 updateSchema，改其他选项先 destroy 再 mount。",
    "异步规则遵循同字段最新请求优先；reset、updateSchema、destroy、同 id 替换使旧结果失效，旧结果不写 DOM、不发校验回调或继续提交。已发起 Promise 仍自行结算，不会物理取消业务网络请求。被淘汰校验返回 valid:false、cancelled:true。",
    "destroy 后 form()/values() 返回 null，reset()/destroy() 返回 false，updateSchema() 返回 null；state().destroyed 为 true。路由卸载时使用自己保存的 handle.destroy()，避免按旧 id 清理替代节点。",
    "默认 nativeValidation:false 会拦截 submit；没有 onSuccess 时有效结果会调用 form.submit()。应用自行提交时必须提供 onSuccess，返回 false；Modal form 已由 Modal 管理提交，业务只配置校验规则。默认 validateOnBlur:true、validateOnInput:false、focusOnError/scrollToError:true。提交失败时按当前 prefers-reduced-motion 即时或平滑滚动到首个无效字段。聚焦和滚动可分别关闭。",
    "1.2 新增 bindSubmit:boolean=true。外部宿主配置 false 后，本组件不绑定 submit、不 preventDefault、不执行提交成功/失败通知或原生 form.submit；宿主必须自行拦截 submit。blur/input、手动校验、updateSchema、destroy 保留。该配置只支持命令式挂载，重复 mount 不更新它，切换需销毁重挂。",
    "handle.validate(trigger=\"manual\") 与 api.validate(target,trigger=\"manual\") 可指定规则触发名；submit 会执行所有规则，包括声明了其他 trigger 的规则，保持原 submit 语义。显式 validate 仍返回 Promise<{valid,fields,values,trigger,cancelled?}>，触发 onValidate/onFieldValidate，不执行 onSuccess/onError 或原生提交；宿主负责根据结果继续。Modal2.2 使用 FormValidator1.2 的 bindSubmit:false 和 validate(\"submit\")，两者配套更新。"
  ],
  "kind": "ui",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<form jq-form-validate id=\"demo-form\">\n  <input name=\"email\">\n</form>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const form = JquanUIComponents.formValidatorApi.mount('#demo-form', {\n  schema: {\n    email: ['required', 'email']\n  }\n});\n\nawait form.validate();\nawait form.validateField('email');",
      "preview": false
    },
    {
      "id": "stable-lifecycle",
      "title": "稳定句柄与动态卸载",
      "language": "javascript",
      "code": "const validators = await JquanUI.import('formValidator');\nconst handle = validators.mount('#demo-form', {\n  schema: { email: ['required', 'email'] },\n  onSuccess({ values }) { console.log(values); return false; }\n});\nJquanUI.enhance(document.querySelector('#demo-form')); // 保留原挂载选项\nconsole.log(validators.get('#demo-form') === handle); // true\nhandle.updateSchema({ email: ['required'] });\nconst result = await handle.validate();\nif (!result.cancelled) console.log(result.valid);\n// 路由卸载：handle.destroy();",
      "preview": false
    },
    {
      "id": "submit-owner",
      "title": "最小完整示例：宿主统一管理提交",
      "language": "html",
      "preview": false,
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><script src=\"./dist/core/JquanUI@Core.js\"></script></head>\n<body class=\"p-4\"><form id=\"owned\" class=\"mx-auto max-w-xl grid gap-3\"><label>名称<input name=\"value\" value=\"Alpha\"></label><button type=\"submit\">保存</button><output id=\"status\">待提交</output></form>\n<script type=\"module\">\nconst api=await JquanUI.import('formValidator',{install:false});\nconst form=document.querySelector('#owned'),stats={rules:0,saves:0};let pending=false,active=true;\nconst handle=api.mount(form,{bindSubmit:false,validateOnBlur:false,schema:{value:[{trigger:'submit',validator:value=>{stats.rules++;return String(value).trim().length>0;}}]}});\nasync function submit(event){event.preventDefault();if(pending)return;pending=true;try{const result=await handle.validate('submit');if(!active||result.cancelled)return;if(result.valid)stats.saves++;document.querySelector('#status').textContent=JSON.stringify(stats);}finally{pending=false;}}\nform.addEventListener('submit',submit);window.submitOwnerExample={handle,stats};\naddEventListener('pagehide',()=>{active=false;form.removeEventListener('submit',submit);handle.destroy();},{once:true});\n</script></body></html>"
    }
  ],
  "schema": {
    "submit": {
      "signature": "mount(target,{bindSubmit:true}); handle.validate(trigger?); api.validate(target,trigger?)",
      "options": [
        [
          "bindSubmit",
          "boolean",
          "true",
          "false 将 submit 事件与提交通知交给宿主，不影响输入/失焦校验。"
        ],
        [
          "trigger",
          "string",
          "manual",
          "规则匹配名；submit 沿用整表提交规则。"
        ]
      ],
      "returns": "validate 返回 Promise<校验结果>；旧任务 valid:false,cancelled:true。bindSubmit 无独立返回值；卸载使用原 handle.destroy()。"
    }
  }
};
