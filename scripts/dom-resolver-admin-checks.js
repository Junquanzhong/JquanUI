(function checkAdmin({name,api,node,foreign,listeners,check}) {
 const options={
  permissionMatrix:{rows:[{key:'pages',label:'Pages'},{key:'media',label:'Media'}],columns:[{key:'read',label:'Read'},{key:'write',label:'Write'}],values:{pages:{read:true}}},
  collectionFieldDesigner:{fields:[{id:'one',name:'title',type:'text'},{id:'two',name:'count',type:'number'}]},
  recordMetaPanel:{title:'<b>Record</b>',status:{label:'Draft',tone:'warning'},meta:[{key:'author',label:'Author',value:'Ada'}],stats:[{key:'views',label:'Views',value:0}],seo:[{key:'title',label:'SEO title',value:'Home'}],actions:[{key:'publish',label:'Publish',tone:'primary'}]},
  batchActions:{selected:[1],actions:[{key:'archive',label:'Archive',minSelected:2,confirm:true}]},
  queryToolbar:{keyword:'initial',filterFields:[{key:'status',options:['draft','published']},{key:'count',type:'number'},{key:'date',type:'date'}],filters:{status:'draft'},sortOptions:['title','-title']}
 }[name];
 const prefix={permissionMatrix:'permission-matrix',collectionFieldDesigner:'collection-field-designer',recordMetaPanel:'record-meta-panel',batchActions:'batch-actions',queryToolbar:'query-toolbar'}[name];
 const types=['change','action','execute','apply','reset'],events=[];
 const capture=event=>{if(event.target===node)events.push({type:event.type.split(':').at(-1),detail:event.detail});};
 const last=()=>events.at(-1),click=selector=>{const control=node.querySelector(selector);check(!!control,name+' control '+selector);control.click();};
 const input=(selector,value,checked)=>{const control=node.querySelector(selector);check(!!control,name+' input '+selector);if(checked===undefined)control.value=value;else control.checked=checked;control.dispatchEvent(new Event('input',{bubbles:true}));};
 const checkListeners=()=>{check((listeners.get('click')?.size||0)===1,name+' exactly one click listener');check((listeners.get('input')?.size||0)===(['permissionMatrix','collectionFieldDesigner','queryToolbar'].includes(name)?1:0),name+' exact input listeners');};
 for(const value of [null,undefined,false,0,'',document,document.createTextNode('x'),document.createDocumentFragment()])check(api.mount(value)===null,name+' rejects non-target');
 check(api.mount('#missing-target')===null,name+' missing');check(api.mount(node.id)===null,name+' no id fallback');
 let threw=false;try{api.mount('[');}catch(error){threw=error.name==='SyntaxError';}check(threw,name+' invalid selector');
 for(const type of types)document.body.addEventListener('jquan:'+prefix+':'+type,capture);
 try {
  const handle=api.mount('#'+node.id,options);check(!!handle,name+' mount');check(api.mount(node)===handle,name+' repeated mount identity');
  check(handle.state().id===node.id,name+' state id');checkListeners();
  if(name==='permissionMatrix') {
   check(handle.payload().pages.read===true&&handle.payload().media.read===false,'matrix initial coercion');
   input('[jq-permission-matrix-cell][data-row-key="pages"][data-column-key="write"]','',true);
   check(handle.payload().pages.write&&last().detail.action==='cell'&&last().detail.columnKey==='write','matrix cell event');
   input('[jq-permission-matrix-row][data-row-key="media"]','',true);check(handle.payload().media.read&&handle.payload().media.write&&last().detail.action==='row','matrix row');
   input('[jq-permission-matrix-column][data-column-key="read"]','',false);check(!handle.payload().pages.read&&!handle.payload().media.read&&last().detail.action==='column','matrix column');
   click('[jq-permission-matrix-all="true"]');check(Object.values(handle.payload()).every(row=>Object.values(row).every(Boolean))&&last().detail.action==='all','matrix all button');
   click('[jq-permission-matrix-all="false"]');check(Object.values(handle.payload()).every(row=>Object.values(row).every(value=>!value)),'matrix clear button');
   check(handle.checkAll().values.pages.read&&last().detail.action==='checkAll','matrix check API');check(!handle.clearAll().values.pages.read&&last().detail.action==='clearAll','matrix clear API');
   const state=handle.setValues({pages:{write:1},extra:{read:true}});check(state.values.pages.write===true&&state.values.pages.read===false&&!state.values.extra&&last().detail.action==='setValues','matrix replace bounds');
   const detached=handle.state();detached.rows[0].label='mutated';detached.values.pages.write=false;check(handle.state().rows[0].label==='Pages'&&handle.payload().pages.write,'matrix detached state');
   const payload=handle.payload();payload.pages.write=false;check(handle.payload().pages.write,'matrix detached payload');
  } else if(name==='collectionFieldDesigner') {
   const before=events.length;click('[jq-collection-field-up][data-field-id="one"]');check(events.length===before,'designer first boundary');
   click('[jq-collection-field-down][data-field-id="one"]');check(handle.schema()[1].id==='one'&&last().detail.action==='moveDown','designer move down');
   const count=events.length;click('[jq-collection-field-down][data-field-id="one"]');check(events.length===count,'designer last boundary');
   click('[jq-collection-field-up][data-field-id="one"]');check(handle.schema()[0].id==='one'&&last().detail.action==='moveUp','designer move up');
   input('[jq-collection-field-name][data-field-id="one"]','headline');input('[jq-collection-field-type][data-field-id="one"]','number');
   input('[jq-collection-field-default][data-field-id="one"]','0');input('[jq-collection-field-required][data-field-id="one"]','',true);
   check(handle.schema()[0].name==='headline'&&handle.schema()[0].type==='number'&&handle.schema()[0].defaultValue==='0'&&handle.schema()[0].required&&last().detail.fieldId==='one','designer edits');
   click('[jq-collection-field-designer-add]');check(handle.state().fieldCount===3&&last().detail.action==='appendField','designer add button');
   click('[jq-collection-field-remove][data-field-id="two"]');check(!handle.schema().some(field=>field.id==='two')&&last().detail.action==='removeField','designer remove button');
   handle.appendField({id:'custom',name:'active',type:'boolean',required:true});check(handle.schema().at(-1).order===3,'designer API append/order');
   handle.setFields([{id:'new',name:'replacement'}]);check(handle.schema().length===1&&handle.schema()[0].order===1&&last().detail.action==='setFields','designer replace');
   const detached=handle.schema();detached[0].name='mutated';check(handle.schema()[0].name==='replacement','designer detached schema');
   const state=handle.state();state.fields[0].name='mutated';check(handle.state().fields[0].name==='replacement','designer detached state');
   handle.setFields([]);check(handle.state().fieldCount===0,'designer empty');
  } else if(name==='recordMetaPanel') {
   check(node.textContent.includes('<b>Record</b>')&&!node.querySelector('b')&&node.textContent.includes('Ada')&&node.textContent.includes('0'),'record literal text and zero');
   click('[jq-record-meta-panel-action][data-key="publish"]');check(last().type==='action'&&last().detail.action.key==='publish','record action event');
   handle.setTitle('Updated');handle.setStatus({label:'Live',tone:'success'});check(node.textContent.includes('Updated')&&!!node.querySelector('.bg-emerald-50')&&last().detail.action==='setStatus','record title/status');
   handle.setMeta([{label:'Owner',value:'Lin'}]);handle.setStats([{label:'Views',value:12}]);handle.setSeo([{label:'Description',value:'New SEO'}]);
   check(node.textContent.includes('Lin')&&node.textContent.includes('12')&&node.textContent.includes('New SEO')&&last().detail.action==='setSeo','record sections');
   handle.setActions([{key:'preview',label:'Preview'}]);click('[jq-record-meta-panel-action][data-key="preview"]');check(last().detail.action.key==='preview','record replace actions');
   const state=handle.state();state.meta[0].value='mutated';state.status.label='mutated';check(handle.state().meta[0].value==='Lin'&&handle.state().status.label==='Live','record detached state');
   handle.setActions([]);handle.setMeta([]);handle.setStats([]);handle.setSeo([]);check(!node.querySelector('[jq-record-meta-panel-action]')&&handle.state().stats.length===0,'record empty sections');
  } else if(name==='batchActions') {
   check(handle.selected()[0]==='1'&&node.querySelector('button').disabled,'batch ids and threshold');
   const before=events.length;click('[jq-batch-actions-trigger]');handle.trigger('archive');handle.trigger('missing');check(events.length===before,'batch disabled/missing no execute');
   handle.setSelected([1,2]);check(!node.querySelector('button').disabled&&last().detail.action==='setSelected','batch selected enables');
   click('[jq-batch-actions-trigger]');check(last().type==='execute'&&last().detail.confirmed===true&&last().detail.action.key==='archive'&&last().detail.selected.join(',')==='1,2','batch execute metadata');
   handle.trigger('archive');check(last().type==='execute','batch trigger API');
   const selected=handle.selected();selected.push('3');const state=handle.state();state.actions[0].label='mutated';state.selected.length=0;check(handle.selected().length===2&&handle.state().actions[0].label==='Archive','batch detached snapshots');
   handle.setActions([{key:'export',label:'Export'}]);check(handle.state().actions[0].key==='export'&&last().detail.action==='setActions','batch replace actions');
   handle.clear();check(handle.selected().length===0&&node.querySelector('button').disabled&&last().detail.action==='clear','batch clear');
  } else if(name==='queryToolbar') {
   input('[jq-query-toolbar-search]','new search');check(handle.query().keyword==='new search'&&last().detail.action==='keyword','query search');
   input('[jq-query-toolbar-filter][data-key="status"]','published');input('[jq-query-toolbar-filter][data-key="count"]','0');input('[jq-query-toolbar-filter][data-key="date"]','2026-11-18');
   check(handle.query().filters.count==='0'&&handle.query().filters.date==='2026-11-18'&&last().detail.key==='date','query filters preserve input strings');
   input('[jq-query-toolbar-sort]','-title');check(handle.query().sort==='-title'&&last().detail.action==='sort','query sort');
   click('[jq-query-toolbar-apply]');check(last().type==='apply'&&last().detail.query.filters.status==='published','query apply event');
   handle.setKeyword('API');handle.setFilter('count',0);handle.setSort('title');check(handle.query().keyword==='API'&&handle.query().filters.count===0&&last().detail.action==='setSort','query API zero');
   handle.setFilters({status:'draft'});check(!('count' in handle.query().filters)&&handle.state().filters.count===''&&last().detail.action==='setFilters','query replace filters');
   const state=handle.state(),query=handle.query();state.filters.status='mutated';query.filters.status='mutated';check(handle.query().filters.status==='draft','query detached snapshots');
   handle.apply();check(last().type==='apply','query apply API');click('[jq-query-toolbar-reset]');check(last().type==='reset'&&handle.query().keyword===''&&Object.keys(handle.query().filters).length===0&&handle.query().sort==='','query reset');
  }
  check(events.length>0&&events.every(event=>event.detail.id===node.id),name+' bubbled original-state events');checkListeners();
  const button=node.querySelector('button'),field=node.querySelector('input'),snapshot=JSON.stringify(handle.state()),count=events.length;
  check(api.destroy('#'+node.id)===true,name+' selector destroy');check(!node.hasAttribute('data-'+prefix+'-id'),name+' marker removed');check([...listeners.values()].every(set=>set.size===0),name+' listeners removed');
  button?.click();if(field){field.value='after-destroy';field.dispatchEvent(new Event('input',{bubbles:true}));}
  check(JSON.stringify(handle.state())===snapshot&&events.length===count,name+' destroyed controls inert');check(api.destroy(node)===false,name+' missing instance');
  const again=api.mount(node,options);check(again&&again!==handle,name+' remount');again.destroy();check([...listeners.values()].every(set=>set.size===0),name+' remount cleanup');
  const cross=api.mount(foreign,options);check(!!cross,name+' cross-document mount');cross.destroy();
 } finally {
  for(const type of types)document.body.removeEventListener('jquan:'+prefix+':'+type,capture);
  api.destroy(node);node.remove();
 }
});
