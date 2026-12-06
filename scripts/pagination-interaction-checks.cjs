'use strict';
const assert = require('node:assert/strict');

module.exports = async ({ evaluate, key, command, expectFix }) => {
  let assertions = 0;
  const flags = {};
  async function check(expression, message) {
    assert(await evaluate(expression), message);
    assertions++;
  }
  async function probe(name, expression) {
    flags[name] = Boolean(await evaluate(expression));
    assert.equal(flags[name], expectFix, name);
    assertions++;
  }
  await evaluate(`(async () => {
    const api = await JquanUI.import('pagination', {install:false});
    window.p = {
      api, create(options = {}, attrs = {}) {
        const host = document.createElement('div');
        Object.entries(attrs).forEach(([key, value]) => host.setAttribute(key, value));
        document.body.append(host);
        const h = api.mount(host, options);
        return {host, h, get root(){return host.firstElementChild;}, by(selector){return host.querySelector(selector);}};
      }
    };
  })()`);
  await probe('finiteState', `(() => {
    const {h}=p.create({total:Infinity,page:Infinity,pageSize:Infinity,showSizer:false});
    const s=h.state(); return s.total===0&&s.page===1&&s.pageSize===10&&s.pageCount===1;
  })()`);
  await probe('integerPages', `(() => {
    const q=p.create({}, {'data-total':'87.9','data-page':'4.9','data-page-size':'9.9'});
    const s=q.h.state(); return s.total===87&&s.pageSize===9&&s.page===4&&q.by('[aria-current=page]')?.dataset.page==='4';
  })()`);
  await probe('boundedButtons', `(() => {
    const q=p.create({total:5000,maxButtons:Infinity});return q.h.state().maxButtons===7&&q.host.querySelectorAll('[data-page]').length===7;
  })()`);
  await probe('sizeOptions', `(() => {
    const q=p.create({total:100,pageSize:25,pageSizes:[0,-5,20.9,20,Infinity,NaN]});
    const select=q.by('select');return q.h.state().pageSizes.join(',')==='20'&&[...select.options].map(o=>o.value).join(',')==='20,25'&&select.value==='25';
  })()`);
  await evaluate(`p.q=p.create({total:40,page:2,onChange:()=>{p.change=(p.change||0)+1;}});p.jump=p.q.by('input');p.jump.value='';p.jump.focus()`);
  await key('Enter');
  await probe('blankJump',`p.q.h.state().page===2&&p.jump.value==='2'&&!p.change`);
  await evaluate(`p.q=p.create({total:20});p.q.by('[data-action=next]').focus()`);
  await key('Enter');
  await probe('boundaryFocus',`p.q.h.state().page===2&&document.activeElement===p.q.by('[aria-current=page]')`);
  await evaluate(`p.q=p.create({total:80});p.q.by('[data-page="4"]').focus();p.q.h.update({page:4})`);
  await probe('updateFocus',`document.activeElement===p.q.by('[data-page="4"]')`);
  await evaluate(`p.q=p.create({total:80,labels:{navigation:'Products pagination',page:({page})=>'Result page '+page,sizeControl:'Items per page',jumpControl:'Jump to result page'}})`);
  const ax = await command('Accessibility.getFullAXTree');
  const has = (role,name) => ax.nodes.some(n => !n.ignored && n.role?.value===role && n.name?.value===name);
  flags.accessibleNames = has('navigation','Products pagination')&&has('button','Result page 1')&&has('combobox','Items per page')&&has('spinbutton','Jump to result page');
  assert.equal(flags.accessibleNames,expectFix,'accessibleNames');
  assertions++;
  if (expectFix) {
    await check(`(() => {
      const q=p.create({total:Number.MAX_VALUE,page:Number.MAX_VALUE,pageSize:1,maxButtons:1000});
      return q.h.state().page===Number.MAX_SAFE_INTEGER&&q.h.state().maxButtons===100&&q.host.querySelectorAll('[data-page]').length===100;
    })()`,'safe integer ceiling and rendered page cap');
    await check(`(() => {
      const q=p.create({total:'90',page:'6',pageSize:'20',pageSizes:[0,-1,NaN]});
      return q.h.state().page===5&&q.h.state().pageSizes.join(',')==='10,20,50,100';
    })()`,'numeric strings and invalid list fallback');
    await check(`(() => {
      const q=p.create({total:100,page:5,pageSize:10});p.api.updatePage(q.h,{total:35});
      return q.h.state().page===4&&q.h.state().pageSize===10;
    })()`,'partial result preserves omitted fields and clamps page');
    await check(`(() => {
      const q=p.create({total:90,page:4,showSizer:false,showJumper:false});
      q.by('[data-page="4"]').focus();q.h.update({total:20});
      return document.activeElement===q.by('[aria-current=page]')&&q.h.state().page===2;
    })()`,'focus falls back to current page after shrink');
    await check(`(() => {
      const q=p.create({total:20,simple:true,showSizer:false,showJumper:false});
      q.by('[data-action=next]').focus();q.by('[data-action=next]').click();
      return document.activeElement===q.by('[data-action=prev]');
    })()`,'last page simple-mode fallback');
    await check(`(() => {
      const q=p.create({total:80});const outside=document.body.appendChild(document.createElement('button'));
      q.by('[data-page="1"]').focus();q.h.update({page:2,labels:{total:()=>{outside.focus();return 'Outside';}}});
      return document.activeElement===outside;
    })()`,'focus moved by business formatter wins');
    await check(`(() => {
      const q=p.create({total:100});q.by('[data-page="1"]').focus();
      let count=0;q.host.addEventListener('focusin',()=>{count++;q.h.update({page:4});});
      return q.h.update({page:2})===null&&q.h.state().page===4&&count===1;
    })()`,'focus listener reentry supersedes old operation once');
    await check(`(() => {
      const q=p.create({total:80,page:2});const f=document.createElement('fieldset');
      q.host.before(f);f.append(q.host);q.by('[data-page="2"]').focus();f.disabled=true;
      q.h.update({page:3});return !q.host.contains(document.activeElement);
    })()`,'native disabled fieldset does not regain focus');
    await evaluate(`(async()=>{
      [p.select]=await JquanUI.import(['select','numberInput'],{install:false});
      p.q=p.create({total:80,labels:{sizeControl:'Enhanced size',jumpControl:'Enhanced jump'}});
      p.select.get(p.q.by('select')).control().focus();p.q.h.update({page:2});
    })()`);
    await check(`document.activeElement===p.select.get(p.q.by('select')).control()`,'enhanced Select retains trigger focus');
    const enhanced = await command('Accessibility.getFullAXTree');
    assert(enhanced.nodes.some(n => !n.ignored && n.role?.value==='combobox' && n.name?.value==='Enhanced size'));
    assert(enhanced.nodes.some(n => !n.ignored && n.role?.value==='spinbutton' && n.name?.value==='Enhanced jump'));
    assertions+=2;
    await evaluate(`p.q.by('input').focus()`);await key('ArrowUp');
    await check(`p.q.h.state().page===3&&document.activeElement===p.q.by('input')`,'enhanced number step preserves input focus');
    await evaluate(`(async()=>{
      p.i18n=await JquanUI.import('i18n',{install:false});
      p.i18n.registerMessages({'en-US':{common:{pagination:{navigation:'Catalog pages',page:'Catalog page {{page}}',sizeControl:'Rows per page'}}},'zh-CN':{common:{pagination:{navigation:'商品分页',page:'商品第 {{page}} 页',sizeControl:'每页条数'}}}},{nested:true});
      await p.i18n.init({locale:'en-US',fallbackLocale:'en-US',availableLocales:['en-US','zh-CN'],detectOrder:['default'],persist:false,autoObserve:false});
      p.q=p.create({total:80,labels:{navigation:'Custom landmark'}});
      await p.i18n.setLocale('zh-CN');p.q.h.update({});
    })()`);
    await check(`p.q.root.getAttribute('aria-label')==='Custom landmark'&&p.q.by('[data-page="1"]').getAttribute('aria-label')==='商品第 1 页'&&p.select.get(p.q.by('select')).control().getAttribute('aria-label')==='每页条数'`,'i18n names refresh with explicit update, explicit names take precedence');
    await evaluate(`p.q.by('[aria-current=page]').focus()`);await key('Tab');
    await check(`document.activeElement===p.q.by('[data-page="2"]')`,'Tab keeps native button order');
  }
  return { assertions, version: await evaluate('JquanUIComponents.pagination.version'), flags };
};
