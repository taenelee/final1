'use strict';

const reverseVisual=(()=>{
  const root=document.getElementById('reverse-viewport');
  const boundaries=[-.6,4,5,6,7,8,9.4];
  const edge=.24;
  const actorRoles=['heroine','single-man'];
  const artWidth=3840,artHeight=2160;
  const scenes=new Array(reverseStoryboard.length);

  function buildScene(frames,index){
    const panel=document.createElement('div');
    panel.className='reverse-panel';
    panel.dataset.scene=String(index+1);
    panel.hidden=true;
    const actors=document.createElement('div');
    actors.className='reverse-actors';
    actors.hidden=true;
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
        img.src='assets/'+file+(file.startsWith('reverse-')?'?v=display-p3':'');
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
        const parent=actorRoles.includes(role)?actors:panel;
        parent.append(slot);
        sprites.set(key,{slot,img});
      }
    }
    const chat=index===1?document.createElement('div'):null;
    if(chat){
      chat.className='reverse-chat';
      chat.innerHTML='<span>그 사람</span><p>연락은 그만해 주세요.</p><p>지금 뭐 해요?</p><p>저는 카페 왔어요.</p><p>오늘은 뭐 했어요?</p>';
      panel.append(chat);
    }
    const clock=index===3?addReverseClock(panel,frames[0].find(([role])=>role==='179')):null;
    root.append(panel,actors);
    return {
      panel,actors,sprites,frames,chat,clock,
      firstActors:actorPoses(frames[0]),
      lastActors:actorPoses(frames.at(-1))
    };
  }

  function addReverseClock(panel,[,,x,y,w,h]){
    const clock=document.createElement('div');
    clock.className='park-clock-hands reverse-clock-hands';
    clock.style.left=(x+w*.501)+'px';
    clock.style.top=(y+h*.5)+'px';
    clock.innerHTML='<i class="clock-hour"></i><i class="clock-minute"></i><i class="clock-second"></i><i class="clock-hub"></i>';
    panel.append(clock);
    return clock;
  }

  function prepare(index){
    if(index===undefined)return Promise.all(reverseStoryboard.map((_,i)=>prepare(i)));
    const scene=scenes[index]??=buildScene(reverseStoryboard[index],index);
    return scene.decoded??=Promise.all(Array.from(scene.sprites.values(),({img})=>
      img.decode().catch(()=>{})
    )).then(requestRender);
  }
  const preparedAhead=new Set();
  function prepareAhead(index){
    if(!reverseStoryboard[index]||scenes[index]||preparedAhead.has(index))return;
    preparedAhead.add(index);
    duringIdle(()=>prepare(index));
  }

  function actorPoses(frame){
    return Object.fromEntries(frame.filter(([role])=>actorRoles.includes(role))
      .map(layer=>[layer[0],layer.slice(2,7)]));
  }

  function bridgeActors(earlier,later,p){
    return Object.fromEntries(actorRoles.map(role=>{
      const a=earlier[role],b=later[role];
      return [role,a&&b?a.map((value,i)=>mix(value,b[i],p)):a||b];
    }));
  }

  function paint(scene,p,bridge,actorOpacity){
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
      const pose=bridge?.[role]||source.layer.slice(2,7)
        .map((v,i)=>mix(v,target.layer[i+2],progress));
      const [x,y,w,h,r]=pose;
      const sources=source.layer[1]===target.layer[1]?[source]:[source,target];
      for(const item of sources){
        const [name,file,,,,,,alpha,crop]=item.layer;
        const fade=role==='background'?progress:smooth(phase(progress,.32,.68));
        const weight=!first?progress:!last?1-progress:sources.length===1?1:item===source?
          (role==='background'?1:1-fade):fade;
        const opacity=weight*alpha*(actorOpacity?.[role]??1);
        if(opacity<=0)continue;
        const sprite=scene.sprites.get(name+':'+file+':'+(crop?.join(',')||''));
        sprite.slot.hidden=false;
        sprite.slot.style.transform=`translate(${x}px,${y}px) rotate(${-r}deg)`;
        sprite.slot.style.width=w+'px';
        sprite.slot.style.height=h+'px';
        sprite.slot.style.opacity=String(opacity);
        sprite.slot.style.zIndex=String(role==='heroine'?61:role==='single-man'?60:
          item.z*2+(item===target?1:0));
        visible.add(sprite.slot);
      }
      actors[role]={x,y,w,h};
    }
    for(const {slot} of scene.sprites.values())if(!visible.has(slot))slot.hidden=true;
    if(scene.clock){
      scene.clock.style.setProperty('--hour-angle',(151+p*65)+'deg');
      scene.clock.style.setProperty('--minute-angle',(4+p*780)+'deg');
      scene.clock.style.setProperty('--second-angle',(236+p*2580)+'deg');
    }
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

  function frameProgress(t,index){
    // The café spans four beats; its positions are spaced to the original chapter order.
    if(index===0){
      if(t<1.35)return phase(t,.1,1.35)/3;
      if(t<2.35)return (1+phase(t,1.35,2.35))/3;
      return (2+phase(t,2.35,3.55))/3;
    }
    const end=boundaries[index+1]-edge;
    return phase(t,boundaries[index]+edge,end);
  }

  function draw(t,width,height){
    const door=doorwayCamera(t,width,height);
    const zoom=mix(Math.min(width/artWidth,height/artHeight),door.zoom,door.weight);
    const left=(width-artWidth*zoom)/2;
    const top=(height-artHeight*zoom)/2;
    const boundary=boundaries.slice(1,-1).findIndex(value=>Math.abs(t-value)<edge);
    const selected=Math.min(scenes.length-1,boundaries.slice(1,-1).filter(value=>t>=value).length);
    const crossing=boundary>=0;
    if(crossing){
      prepare(boundary);
      prepare(boundary+1);
      prepareAhead(boundary-1);
    }else{
      prepare(selected);
      prepareAhead(selected-1);
    }
    const blend=crossing?cameraEase(phase(t,boundaries[boundary+1]-edge,boundaries[boundary+1]+edge)):0;
    const travel=reduced?0:Math.max(height*.62,artHeight*zoom*.94);
    const earlier=crossing?scenes[boundary].lastActors:null;
    const later=crossing?scenes[boundary+1].firstActors:null;
    const bridge=crossing?bridgeActors(earlier,later,blend):null;
    let actors;
    scenes.forEach((scene,i)=>{
      const visible=crossing?i===boundary||i===boundary+1:i===selected;
      scene.panel.hidden=scene.actors.hidden=!visible;
      if(!visible)return;
      const incoming=i===boundary+1;
      const amount=crossing?(incoming?blend:1-blend):1;
      const direction=incoming?1:-1;
      const y=crossing?direction*(1-amount)*travel:0;
      scene.panel.style.transform=`translate(${left}px,${top+y}px) scale(${zoom})`;
      scene.panel.style.opacity=String(reduced?amount:smooth(phase(amount,0,.5)));
      scene.actors.style.transform=`translate(${left}px,${top}px) scale(${zoom})`;
      // Draw one pose when the same character is present on both sides of a cut.
      const actorOpacity=crossing?Object.fromEntries(actorRoles.map(role=>[
        role,earlier[role]&&later[role]?Number(i===selected):amount
      ])):null;
      const roles=paint(scene,frameProgress(t,i),bridge,actorOpacity);
      if(i===selected)actors=roles;
    });
    return {zoom,left,top,actors,section:selected+1,transition:crossing?blend:null};
  }

  return {prepare,draw};
})();
