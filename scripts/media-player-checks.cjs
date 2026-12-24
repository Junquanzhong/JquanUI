'use strict';
module.exports = async function checkMediaPlayers() {
 const check=(ok,label)=>{if(!ok)throw Error(label);};
 const until=async (condition,label)=>{
   for(let i=0;i<150;i++){if(condition())return;await new Promise(r=>setTimeout(r,20));}
   throw Error(label);
 };
 // A deterministic 2-second silent PCM fixture, no external media request.
 const wav=new ArrayBuffer(32044), view=new DataView(wav);
 for(const [offset,text] of [[0,'RIFF'],[8,'WAVEfmt '],[36,'data']]){
   for(let i=0;i<text.length;i++)view.setUint8(offset+i,text.charCodeAt(i));
 }
 for(const [offset,n] of [[4,32036],[16,16],[24,8000],[28,16000],[40,32000]])view.setUint32(offset,n,true);
 for(const [offset,n] of [[20,1],[22,1],[32,2],[34,16]])view.setUint16(offset,n,true);
 const audioURL=URL.createObjectURL(new Blob([wav],{type:'audio/wav'}));
 const videoURL=URL.createObjectURL(await (await fetch("/examples/video-bg-lake.webm")).blob());
 const report={};
 try {
  for(const kind of ['audio','video']){
   const api=await JquanUI.import(kind), root=document.createElement('section'), media=document.createElement(kind);
   const events=[]; for(const name of ['ready','ratechange','playing','error'])root.addEventListener('jquan:'+kind+':'+name,e=>events.push([name,e.detail]));
   root.append(media);document.body.append(root); media.muted=true;
   try {
    const handle=api.mount(root);
    check(media.controls&&media.muted&&handle.state().nativeControls&&api.mount(root)===handle,kind+' native defaults');
    handle.setSource(kind==='audio'?audioURL:videoURL);
    await until(()=>events.some(([n])=>n==='ready'),kind+' metadata');
    const rate=handle.setPlaybackRate(1.25);
    check(rate.playbackRate===1.25&&Number(rate.duration)>0,kind+' rate/state');
    let rejected=false;try{handle.setPlaybackRate(0);}catch(e){rejected=e instanceof RangeError;}
    check(rejected,kind+' rejects invalid rate');
    await until(()=>media.seekable.length>0,kind+' seekable');
    handle.seek(.25);
    await until(()=>!media.seeking&&Math.abs(media.currentTime-.25)<.04,kind+' actual seek: '+media.currentTime);
    await handle.play();
    await until(()=>events.some(([n,s])=>n==='playing'&&!s.paused)&&events.some(([n,s])=>n==='ratechange'&&s.playbackRate===1.25),kind+' playback events');
    check(handle.pause()&&handle.state().paused,kind+' pause');
    check(handle.destroy()&&!media.controls&&!handle.destroy()&&!!media.getAttribute('src'),kind+' teardown');
    const button=document.createElement('button');button.setAttribute('jq-'+kind+'-play','');root.append(button);
    const custom=api.mount(root);
    check(!media.controls&&!custom.state().nativeControls,kind+' legacy custom');
    custom.destroy();media.controls=true;root.setAttribute('data-'+kind+'-controls','custom');
    const configured=api.mount(root);
    check(!media.controls&&configured.destroy()&&media.controls,kind+' explicit control mode restore');
    const override=api.mount(root,{nativeControls:true,muted:false});
    check(media.controls&&!media.muted,kind+' explicit option priority');
    media.dispatchEvent(new Event('error'));
    check(events.at(-1)[0]==='error',kind+' error bridge');
    const before=events.length;override.destroy();media.dispatchEvent(new Event('error'));
    check(events.length===before,kind+' listener release');
    report[kind]='native controls, playback, seek, rate, custom mode, teardown';
   }finally{api.destroy(root);root.remove();}
  }
 } finally{URL.revokeObjectURL(audioURL);URL.revokeObjectURL(videoURL);}
 return report;
};
