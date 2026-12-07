'use strict';

const siteMusic=(()=>{
  const button=document.getElementById('music-toggle');
  const files=['assets/audio/cafe.mp3','assets/audio/rewind.mp3'];
  let context,master,tracks,loading,suspendTimer;
  let enabled=false,decided=false,rewinding=false,request=0;

  function updateButton(){
    button.textContent=enabled?'음악 끄기':'음악 켜기';
    button.setAttribute('aria-pressed',String(enabled));
  }

  function fade(gain,value,seconds){
    const now=context.currentTime;
    if(gain.cancelAndHoldAtTime)gain.cancelAndHoldAtTime(now);
    else {
      const current=gain.value;
      gain.cancelScheduledValues(now);
      gain.setValueAtTime(current,now);
    }
    gain.linearRampToValueAtTime(value,now+seconds);
  }

  function changePerspective(reverse){
    rewinding=reverse;
    if(!tracks)return;
    tracks.forEach((track,index)=>fade(track.gain,Number(index===Number(reverse)),1.1));
  }

  function loadTracks(){
    if(loading)return loading;
    loading=Promise.all(files.map(async file=>{
      const response=await fetch(file);
      if(!response.ok)throw new Error('Unable to load background music');
      return context.decodeAudioData(await response.arrayBuffer());
    })).then(buffers=>{
      const start=context.currentTime+.025;
      tracks=buffers.map((buffer,index)=>{
        const source=context.createBufferSource();
        const track=context.createGain();
        track.gain.value=Number(index===Number(rewinding));
        source.buffer=buffer;
        source.loop=true;
        source.connect(track).connect(master);
        source.start(start);
        return track;
      });
    }).catch(error=>{
      loading=null;
      throw error;
    });
    return loading;
  }

  async function setEnabled(value){
    const current=++request;
    enabled=value;
    updateButton();
    clearTimeout(suspendTimer);
    if(!enabled){
      if(!master)return;
      fade(master.gain,0,.2);
      suspendTimer=setTimeout(()=>{
        if(!enabled&&context.state==='running')context.suspend().catch(()=>{});
      },260);
      return;
    }
    try{
      if(!context){
        const AudioEngine=window.AudioContext||window.webkitAudioContext;
        context=new AudioEngine();
        master=context.createGain();
        master.gain.value=0;
        master.connect(context.destination);
      }
      const resumed=context.resume();
      await Promise.all([resumed,loadTracks()]);
      if(current===request&&enabled)fade(master.gain,.69,.55);
    }catch{
      if(current!==request)return;
      setEnabled(false);
    }
  }

  function startReading(){
    if(decided)return;
    decided=true;
    setEnabled(true);
  }

  button.addEventListener('click',()=>{
    decided=true;
    setEnabled(!enabled);
  });
  return {startReading,changePerspective};
})();
