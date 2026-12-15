'use strict';

module.exports = async function checkPlacement({evaluate, command, expectFix}) {
  await command('Emulation.setDeviceMetricsOverride', {width:800,height:300,deviceScaleFactor:1,mobile:false});
  try {
    const result = await evaluate(`(async()=>{
      const flags={};
      const tick=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
      const rect=node=>node.getBoundingClientRect();
      await JquanUI.import(['dropdown','select','modal'],{install:false});
      let setup;
      JquanUIComponents.dropdown.install({addBehaviors:behavior=>setup=behavior.setup});
      const box=document.createElement('div');
      box.style.cssText='position:fixed;top:100px;left:660px;width:120px;height:194px;overflow:auto';
      box.innerHTML='<div style="height:150px"></div><div jq-dropdown><button jq-dropdown-trigger>Menu</button><div jq-dropdown-menu><button jq-dropdown-item>Action</button></div></div><div style="height:160px"></div>';
      document.body.append(box);
      const root=box.querySelector('[jq-dropdown]'), menu=root.querySelector('[jq-dropdown-menu]'), button=root.firstElementChild;
      menu.style.cssText='width:170px;height:90px;transition:none';
      const original=menu.getAttribute('style');
      const cleanup=setup(root);
      button.click(); await tick();
      flags.dropdownFlip=rect(menu).bottom<rect(button).top && rect(menu).right<=innerWidth-7;
      const dropdownTop=rect(menu).top;
      box.scrollTop=90; await tick();
      flags.dropdownScroll=Math.abs(rect(menu).top-dropdownTop)>10 && Math.abs(rect(menu).top-rect(button).bottom-8)<2;
      cleanup();
      const cleanStyle=menu.getAttribute('style');
      await tick();
      flags.dropdownCleanup=original===cleanStyle && menu.getAttribute('style')===cleanStyle;
      box.remove();

      const target=document.createElement('select');
      target.innerHTML=Array.from({length:28},(_,i)=>'<option>Value '+i+'</option>').join('');
      document.body.append(target);
      const select=JquanUIComponents.selectApi.mount(target,{searchable:false});
      const selectTrigger=target.nextElementSibling.querySelector('[jq-select-trigger]');
      selectTrigger.style.cssText='position:fixed;top:230px;left:42px;width:240px;height:32px';
      select.open(); await tick();
      const panel=document.querySelector('[jq-select-panel]'), list=panel.querySelector('[jq-select-list]');
      flags.selectLargerSide=panel.dataset.placement==='top' && rect(panel).bottom<=rect(selectTrigger).top-7 && list.clientHeight<list.scrollHeight;
      selectTrigger.style.width='280px'; await tick();
      flags.selectResize=rect(panel).width===280;
      select.close();
      const closed=panel.getAttribute('style');
      selectTrigger.style.width='310px'; dispatchEvent(new Event('resize')); await tick();
      flags.selectCleanup=panel.hidden && panel.getAttribute('style')===closed;
      select.destroy(); target.remove();

      const modal=JquanUIComponents.modalApi.open({title:'Placement',content:'<div style="height:900px">Long content</div>'});
      const body=modal.element().querySelector('.jq-modal-body');
      await new Promise(resolve=>setTimeout(resolve,270));
      const bounds=rect(modal.element().querySelector('.jq-modal-panel'));
      flags.modalFits=bounds.top>=15 && bounds.bottom<=innerHeight-15 && body.scrollHeight>body.clientHeight;
      modal.destroy();
      flags.modalCleanup=JquanUIComponents.overlayManagerApi.stack().length===0;
      return flags;
    })()`);
    if (expectFix) {
      for (const [name, value] of Object.entries(result)) {
        if (!value) throw Error(name + ': ' + JSON.stringify(result));
      }
    }
    return result;
  } finally {
    await command('Emulation.clearDeviceMetricsOverride');
  }
};
