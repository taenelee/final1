'use strict';

const reverseVisual=(()=>{
  const root=document.getElementById('reverse-viewport');
  const boundaries=[-.6,4,5,6,7,8,9.4];
  const edge=.24;
  const artWidth=3840,artHeight=2160;
  let scenes;

  function buildScene(frames,index){
    const panel=document.createElement('div');
    panel.className='reverse-panel';
    panel.dataset.scene=String(index+1);
    panel.hidden=true;
    const sprites=new Map();
    for(const frame of frames){
      for(const layer of frame){
        const [role,file,,,,,,,crop]=layer;
        const key=role+':'+file+':'+(crop?.join(',')||'');
        if(sprites.has(key))continue;
        const slot=document.createElement('div');
        const img=new Image();
        img.alt='';
        img.decoding='async';
        img.src='assets/'+file;
        if(crop){
          const [sx,sy,x,y]=crop;
          img.style.width=100/sx+'%';
          img.style.height=100/sy+'%';
          img.style.left=-100*x/sx+'%';
          img.style.top=-100*y/sy+'%';
          img.style.objectFit='fill';
        }
        slot.hidden=true;
        slot.append(img);
        panel.append(slot);
        sprites.set(key,{slot,img});
      }
    }
    const chat=index===1?document.createElement('div'):null;
    if(chat){
      chat.className='reverse-chat';
      chat.innerHTML='<span>그 사람</span><p>연락은 그만해 주세요.</p><p>지금 뭐 해요?</p><p>저는 카페 왔어요.</p><p>오늘은 뭐 했어요?</p>';
      panel.append(chat);
    }
    root.append(panel);
    return {panel,sprites,frames,chat};
  }

  function prepare(){
    if(!scenes)scenes=reverseStoryboard.map(buildScene);
    return Promise.all(scenes.flatMap(scene=>Array.from(scene.sprites.values(),({img})=>
      img.decode().catch(()=>{})
    )));
  }

  function paint(scene,p){
    const position=p*(scene.frames.length-1);
    const index=Math.floor(position);
    const a=scene.frames[index];
    const b=scene.frames[index+1]||a;
    const progress=smooth(position-index);
    const before=new Map(a.map((layer,z)=>[layer[0],{layer,z}]));
    const after=new Map(b.map((layer,z)=>[layer[0],{layer,z}]));
    const visible=new Set();
    const actors={};
    for(const role of new Set([...before.keys(),...after.keys()])){
      const first=before.get(role);
      const last=after.get(role);
      const source=first||last;
      const target=last||first;
      const pose=source.layer.slice(2,7).map((v,i)=>mix(v,target.layer[i+2],progress));
      const [x,y,w,h,r]=pose;
      const sources=source.layer[1]===target.layer[1]?[source]:[source,target];
      for(const item of sources){
        const [name,file,,,,,,alpha,crop]=item.layer;
        const fade=role==='background'?progress:smooth(phase(progress,.32,.68));
        const weight=!first?progress:!last?1-progress:sources.length===1?1:item===source?
          (role==='background'?1:1-fade):fade;
        if(weight<=0)continue;
        const sprite=scene.sprites.get(name+':'+file+':'+(crop?.join(',')||''));
        sprite.slot.hidden=false;
        sprite.slot.style.transform=`translate(${x}px,${y}px) rotate(${-r}deg)`;
        sprite.slot.style.width=w+'px';
        sprite.slot.style.height=h+'px';
        sprite.slot.style.opacity=String(weight*alpha);
        sprite.slot.style.zIndex=String(item.z*2+(item===target?1:0));
        visible.add(sprite.slot);
      }
      actors[role]={x,y,w,h};
    }
    for(const {slot} of scene.sprites.values())if(!visible.has(slot))slot.hidden=true;
    if(scene.chat&&actors.phone){
      const {x,y,w,h}=actors.phone;
      scene.chat.style.transform=`translate(${x+w*.234}px,${y+h*.245}px)`;
      scene.chat.style.width=w*.515+'px';
      Array.from(scene.chat.querySelectorAll('p')).forEach((line,i)=>{
        line.style.opacity=String(smooth(phase(p,i*.12-.08,i*.12+.10)));
      });
    }
    return actors;
  }

  function draw(t,width,height){
    if(!scenes)prepare();
    const zoom=Math.min(width/artWidth,height/artHeight);
    const left=(width-artWidth*zoom)/2;
    const top=(height-artHeight*zoom)/2;
    const boundary=boundaries.slice(1,-1).findIndex(value=>Math.abs(t-value)<edge);
    const active=boundaries.slice(1).findIndex(value=>t<value);
    const selected=active<0?scenes.length-1:active;
    const blend=boundary<0?0:smooth(phase(t,boundaries[boundary+1]-edge,boundaries[boundary+1]+edge));
    let actors;
    scenes.forEach((scene,i)=>{
      const weight=boundary<0?Number(i===selected):i===boundary?1-blend:i===boundary+1?blend:0;
      scene.panel.hidden=weight===0;
      if(!weight)return;
      const u=1-phase(t,boundaries[i]+edge,boundaries[i+1]-edge);
      const y=reduced||boundary<0?0:(i===boundary?-blend:1-blend)*height*.24;
      scene.panel.style.transform=`translate(${left}px,${top+y}px) scale(${zoom})`;
      scene.panel.style.opacity=String(weight);
      const roles=paint(scene,u);
      if(i===selected){
        actors=Object.fromEntries(Object.entries(roles).map(([role,pose])=>[role,{...pose,y:pose.y+y/zoom}]));
      }
    });
    return {zoom,left,top,actors};
  }

  return {prepare,draw};
})();
