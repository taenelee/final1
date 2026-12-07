'use strict';
// Original Figma artwork and geometry; the canvas is never flattened into screenshots.
const el=id=>document.getElementById(id);
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const mix=(a,b,p)=>a+(b-a)*p;
const smooth=p=>p*p*(3-2*p);
const phase=(n,a,b)=>clamp((n-a)/(b-a));
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const W=3840,H=2160,END=9.4;
const SCENE_EDGE=.24;
const INTRO_OFFSET=.6;
const meetings=[{start:6.72,end:6.76},{start:7.73,end:7.76}];
const roomArrival=4+SCENE_EDGE;
const firstWindowChange=roomArrival+.15;
const windowDusk=4.56,windowNight=4.70;
const strayPhones=new Set(['3:5','3:61','3:69']);
const sharedActors=new Set(['heroine','single-man']);
const sceneSlot=(section,role)=>sharedActors.has(role)?role:section+"-"+role;
const sky=[167,211,222];
const frameTimes={1:[-INTRO_OFFSET,.2,.6,.95,1.35,1.95,3.1,3.45,3.8],2:[4.04,4.3,4.56,4.72],3:[5.08,5.38,5.66,5.95],4:[6.24,6.35,6.46,6.55,6.63,6.72],5:[7.05,7.24,7.42,7.57,7.73],6:[8.03,8.15,8.27,8.4,8.53,8.67,8.8,8.94]};
const GIRLS=new Set([98,99,100,101,102,110,115,129,146,147,148,150,151]);
const MEN=new Set([94,95,104,111,138,139,140]);
const BACKGROUNDS=new Set([103,107,108,109,116,133,134,135,145]);
const clearBackdrops=new Set([103,107,133,134,145]);
const walkingArt=new Set([99,102,115,129,148]);
const slots=new Map(),backdrops=new Map(),frames={};
const sceneTrack=document.createElement('div');
sceneTrack.id='scene-track';
el('world').prepend(sceneTrack);
const cameraEase=globalThis.gsap?.parseEase('sine.inOut')||smooth;
let viewWidth=0,viewHeight=0,copyTop=0,captionInset=0,captionClearance=0;
let fear=false,reverseAnchor=null,pending=false,resetting=false,scale=1,offsetX=0,offsetY=0,lastDistance=0;
const unit=()=>innerHeight*1.95;
const pace=[{distance:0,time:-INTRO_OFFSET}];
// Add scroll room around story cuts without shifting the artwork's authored cue points.
const breathingRoom=[
  ...Array.from({length:9},(_,i)=>[i+1-.07,i+1+.07,1.1]),
  ...Array.from({length:9},(_,i)=>[i+.455,i+.545,.9]),
  [5+1/3-.04,5+1/3+.04,.65],
  [5+2/3-.04,5+2/3+.04,.65]
];
const paceCuts=breathingRoom.flatMap(([start,end])=>[start,end]).sort((a,b)=>a-b);
function addPace(time,rate=1){
  const from=pace.at(-1).time;
  const stops=paceCuts.filter(cut=>cut>from&&cut<time);
  for(const stop of [...stops,time]){
    const previous=pace.at(-1);
    const middle=(stop+previous.time)/2;
    const allowance=breathingRoom.reduce((sum,[start,end,extra])=>
      middle>start&&middle<end?sum+extra:sum,0);
    pace.push({time:stop,distance:previous.distance+(stop-previous.time)*(rate+allowance)});
  }
}
for(let next=1;next<=9;next++){
  addPace(next-.39);
  if(next===5){
    addPace(4.72,2);
    addPace(next-SCENE_EDGE,14);
  }else if(next===7||next===8){
    const {start,end}=meetings[next-7];
    addPace(start,2.2);
    addPace(end,.50/(end-start));
  }else addPace(next-SCENE_EDGE,3.1);
  if(next>=4&&next<=8){
    addPace(next+SCENE_EDGE,1.5);
    if(next===4)addPace(firstWindowChange,3);
  }
}
addPace(END);
const length=pace.at(-1).distance;
// Interpolate the authored timing points with continuous speed in both directions.
const paceSlopes=pace.slice(1).map((point,i)=>
  (point.time-pace[i].time)/(point.distance-pace[i].distance));
const paceTangents=pace.map((_,i)=>{
  const before=paceSlopes[i-1],after=paceSlopes[i];
  if(before===undefined||after===undefined)return before??after;
  return 2*before*after/(before+after);
});
function pacedTime(i,p){
  const a=pace[i-1],b=pace[i],span=b.distance-a.distance;
  return mix(a.time,b.time,smooth(p))+
    span*p*(1-p)*(paceTangents[i-1]*(1-p)-paceTangents[i]*p);
}
function mapPace(value,from,to){
  const i=pace.findIndex(point=>point[from]>=value);
  if(i<=0)return pace.at(i===0?0:-1)[to];
  const a=pace[i-1],b=pace[i];
  if(value===b[from])return b[to];
  if(from==='distance')return pacedTime(i,phase(value,a.distance,b.distance));
  let low=0,high=1;
  for(let step=0;step<20;step++){
    const mid=(low+high)/2;
    if(pacedTime(i,mid)<value)low=mid;
    else high=mid;
  }
  return mix(a.distance,b.distance,(low+high)/2);
}
const scrollState={distance:0};
let scrollTrigger;
function seek(top){
  if(!scrollTrigger){
    scrollTo({top,behavior:'instant'});
    return;
  }
  scrollTrigger.scroll(top);
  ScrollTrigger.update();
  scrollTrigger.getTween()?.progress(1);
  scrollTrigger.animation.totalProgress(clamp(top/(scrollTrigger.end-scrollTrigger.start)));
}
function roleOf(n){
  if(GIRLS.has(n.art))return 'heroine';
  if(MEN.has(n.art))return 'single-man';
  if(BACKGROUNDS.has(n.art))return 'background';
  if(n.art===96||n.art===105||n.art===106)return 'phone';
  if(n.art===97)return 'phone-hand';
  return 'prop-'+n.art;
}
for(const [section,rows] of Object.entries(FIGMA_SCENES)){
  frames[section]=rows.map(frame=>{
    const map={};
    frame.layers.forEach((n,i)=>{
      if(strayPhones.has(n.node)||[114,137].includes(n.art))return;
      map[roleOf(n)]={...n,z:i*10,alpha:1};
    });
    return map;
  });
}
// The phone, chat and room artwork share one horizontal pan.
const roomFrames=frames[2];
const roomPhone=roomFrames[0].phone;
const roomOffset=roomFrames.at(-1).background.x-roomFrames[0].background.x;
const roomStart=mapPace(4.50,'time','distance');
const roomEnd=mapPace(4.72,'time','distance');
for(const frame of roomFrames){
  frame.background=roomFrames[0].background;
  frame.phone=roomPhone;
}
const parkFrames=frames[4];
const parkBackdrop=parkFrames[1].background;
const parkClock=parkFrames[0]['prop-136'];
const parkHeroine=parkFrames[0].heroine;
for(const frame of parkFrames){
  frame.background=parkBackdrop;
  delete frame['prop-136'];
  frame.heroine=parkHeroine;
}
const room=document.createElement('div');
room.className='phone-room';
let lastRoomX;
function ensurePanel(section){
  if(backdrops.has(section))return backdrops.get(section);
  const panel=document.createElement('div'),art=document.createElement('div');
  panel.className='scene-panel';art.className='scene-panel-art';
  panel.append(art);sceneTrack.append(panel);
  const state={panel,art};
  backdrops.set(section,state);
  return state;
}
function ensureSlot(role){
  if(slots.has(role))return slots.get(role);
  const node=document.createElement('div');node.className='art-slot'+(role.endsWith('-background')?' backdrop':'');node.id=role;
  const crop=document.createElement('div');crop.className='art-crop';
  node.append(crop);
  if(sharedActors.has(role))el('world').append(node);
  else if(role==='2-background'||role==='2-phone')room.append(node);
  else ensurePanel(Number(role.split('-')[0])).art.append(node);
  const state={node,crop,images:new Map(),ready:new Set(),rigs:new Map(),pose:null};slots.set(role,state);
  return state;
}
function sprite(slot,art){
  if(slot.images.has(art))return slot.images.get(art);
  const img=document.createElement('img');
  img.alt='';img.draggable=false;img.decoding='async';img.style.opacity='0';
  img.dataset.artwork=String(art);
  const extension=clearBackdrops.has(art)?'-clear.webp':BACKGROUNDS.has(art)?'.webp':'.png';
  img.src=art===135?'assets/first-snow-park.webp':'assets/art-'+art+extension;
  slot.crop.append(img);slot.images.set(art,img);
  img.decode().then(()=>{
    if(slot.node.id==='heroine'&&walkingArt.has(art))buildWalkingRig(slot,img,art);
    slot.ready.add(art);
    slot.dirty=true;
    requestRender();
  }).catch(()=>{});
  return img;
}
const primedSections=new Set();
function primeSection(section){
  if(!frames[section]||primedSections.has(section))return;
  primedSections.add(section);
  for(const frame of frames[section])for(const [role,n] of Object.entries(frame)){
    sprite(ensureSlot(sceneSlot(section,role)),n.art);
  }
}
const duringIdle=globalThis.requestIdleCallback
  ? task=>requestIdleCallback(task,{timeout:600})
  : task=>setTimeout(task,80);
function primeAhead(section){
  if(!frames[section]||primedSections.has(section)||queuedSections.has(section))return;
  queuedSections.add(section);
  duringIdle(()=>primeSection(section));
}
const queuedSections=new Set();
const fullCrop=[[1,0,0],[0,1,0]];
const paintedCrops=new WeakMap();
const variants=n=>n.variants||[{art:n.art,crop:n.crop,weight:1}];
function lerpPose(a,b,p,wideFade=false){
  if(a===b)return a;
  if(!a)return b&&{...b,alpha:(b.alpha??1)*p};
  if(!b)return {...a,alpha:(a.alpha??1)*(1-p)};
  const from=variants(a),to=variants(b);
  const fade=wideFade?p:smooth(phase(p,.38,.62));
  const n={...((p<.5)?a:b),alpha:mix(a.alpha??1,b.alpha??1,p)};
  for(const k of ['x','y','w','h','r'])n[k]=mix(a[k],b[k],p);
  if(from.length===1&&to.length===1&&from[0].art===to[0].art){
    const ca=from[0].crop||fullCrop,cb=to[0].crop||fullCrop;
    n.crop=ca.map((row,i)=>row.map((v,j)=>mix(v,cb[i][j],p)));
    delete n.variants;
  }else{
    const layers=new Map();
    for(const [list,amount] of [[from,1-fade],[to,fade]]){
      for(const layer of list){
        const previous=layers.get(layer.art);
        layers.set(layer.art,{...layer,weight:layer.weight*amount+(previous?.weight||0)});
      }
    }
    n.variants=[...layers.values()];
  }
  return n;
}
// Footfalls advance with scroll distance. The artwork follows a separate smooth path.
const walks={
  1:{heroine:{start:0,end:3,art:102,stride:465}},
  3:{heroine:{start:0,end:2,art:129,stride:410}},
  4:{'single-man':{start:1,end:5,cycle:[138,139,140,139],stride:470}},
  5:{
    heroine:{start:0,end:4,art:148,stride:450},
    'single-man':{start:0,end:4,cycle:[138,139,140,139],stride:440}
  },
  6:{heroine:{start:0,end:5,art:148,stride:450}}
};
function walkCoordinate(axis,keys,maps,i,role,walk,p){
  const before=i-1,after=i;
  const a=maps[before][role][axis],b=maps[after][role][axis];
  const duration=keys[after]-keys[before];
  const slope=(b-a)/duration;
  const limit=near=>near*slope>0?2*near*slope/(near+slope):0;
  const m0=before===walk.start?0:limit((a-maps[before-1][role][axis])/(keys[before]-keys[before-1]));
  const m1=after===walk.end?0:limit((maps[after+1][role][axis]-b)/(keys[after+1]-keys[after]));
  return mix(a,b,smooth(p))+duration*(m0*p*(1-p)**2+m1*p*p*(p-1));
}
function walkPose(section,role,t,keys,maps,i,pose){
  const walk=walks[section]?.[role];
  if(!walk||i<=walk.start||i>walk.end)return pose;
  const first=maps[walk.start][role],last=maps[walk.end][role];
  const start=mapPace(keys[walk.start],'time','distance');
  const end=mapPace(keys[walk.end],'time','distance');
  const progress=phase(mapPace(t,'time','distance'),start,end);
  const movement=Math.hypot(last.x-first.x,last.y-first.y);
  const cycles=Math.max(1,Math.round(movement/walk.stride));
  const footfall=progress*cycles;
  const amount=smooth(phase(progress,0,.12))*(1-smooth(phase(progress,.87,1)));
  const p=phase(t,keys[i-1],keys[i]);
  const x=walkCoordinate('x',keys,maps,i,role,walk,p);
  const y=walkCoordinate('y',keys,maps,i,role,walk,p);
  if(reduced)return {...pose,x,y};

  const bob=(1-Math.cos(footfall*Math.PI*4))*.5*7*amount;
  if(walk.art){
    const art=progress>=.93?last.art:walk.art;
    const swing=Math.sin(footfall*Math.PI*2)*amount;
    return {...pose,art,variants:null,crop:null,x,y:y-bob,legs:{art,swing}};
  }

  const step=footfall*walk.cycle.length;
  const index=Math.round(step)%walk.cycle.length;
  const art=progress<.05?first.art:progress>=.93?last.art:walk.cycle[index];
  return {...pose,art,variants:null,crop:null,x,y:y-bob};
}
function sample(section,t){
  const keys=frameTimes[section],maps=frames[section];
  if(t<=keys[0])return maps[0];
  if(t>=keys.at(-1))return maps.at(-1);
  let i=1;while(t>keys[i])i++;
  const p=smooth(phase(t,keys[i-1],keys[i])),a=maps[i-1],b=maps[i],out={};
  for(const role of new Set([...Object.keys(a),...Object.keys(b)])){
    const pose=lerpPose(a[role],b[role],p,role==='background');
    out[role]=walkPose(section,role,t,keys,maps,i,pose);
  }
  return out;
}
function sceneAt(t){
  for(let boundary=4;boundary<=8;boundary++){
    if(Math.abs(t-boundary)>=SCENE_EDGE)continue;
    const p=cameraEase(phase(t,boundary-SCENE_EDGE,boundary+SCENE_EDGE));
    return {a:sample(boundary-3,t),b:sample(boundary-2,t),p,from:boundary-3,to:boundary-2,section:boundary-(p<.5?3:2)};
  }
  const section=t<4?1:Math.min(6,Math.floor(t)-2);
  return {a:sample(section,t),b:null,p:0,from:section,to:null,section};
}
// Cut the artwork once after decoding. GSAP then moves just the two leg layers.
function buildWalkingRig(slot,img,art){
  const rig=document.createElement('div');
  rig.className='walking-sprite';
  rig.hidden=true;
  const width=600,height=1000;
  const compact=art===99||art===129;
  const left=compact?.28:.27,right=compact?.65:.82,split=compact?.447:.52,top=.568;
  const makePart=(x,y,w,h)=>{
    const part=document.createElement('canvas');
    part.width=Math.ceil(w*width);part.height=Math.ceil(h*height);
    part.style.left=(x*100)+'%';part.style.top=(y*100)+'%';
    part.style.width=(w*100)+'%';part.style.height=(h*100)+'%';
    rig.append(part);
    return [part,part.getContext('2d')];
  };
  const [,torso]=makePart(0,0,1,1);
  if(!torso)return;
  torso.drawImage(img,0,0,width,height);
  torso.clearRect(left*width,top*height,(right-left)*width,(1-top)*height);
  const legs=[[left,split],[split,right]].map(([a,b])=>{
    const [part,context]=makePart(a,top,b-a,1-top);
    if(!context)return null;
    context.drawImage(img,a*img.naturalWidth,top*img.naturalHeight,
      (b-a)*img.naturalWidth,(1-top)*img.naturalHeight,0,0,part.width,part.height);
    part.className='walking-leg';
    return globalThis.gsap?.quickSetter(part,'rotation','deg')
      ||(angle=>{part.style.transform=`rotate(${angle}deg)`;});
  });
  if(legs.some(leg=>!leg))return;
  slot.crop.append(rig);
  slot.rigs.set(art,{rig,legs});
}
function showWalkingRig(slot,art,swing){
  const next=slot.rigs.get(art);
  if(slot.activeRig!==next){
    if(slot.activeRig)slot.activeRig.rig.hidden=true;
    if(next)next.rig.hidden=false;
    slot.activeRig=next;
  }
  if(!next)return false;
  next.legs[0](swing*3.72);
  next.legs[1](-swing*3.72);
  return true;
}
function draw(role,n){
  const slot=ensureSlot(role);
  if(!slot.dirty&&slot.pose===n&&slot.fear===fear)return;
  slot.dirty=false;slot.pose=n;slot.fear=fear;
  const background=role.endsWith('-background');
  if(!n||(n.alpha??1)<=0){
    slot.node.style.opacity='0';
    return;
  }
  let layers=new Map();
  for(const layer of variants(n)){
    if(layer.weight<=0)continue;
    const art=layer.art;
    sprite(slot,art);
    const previous=layers.get(art);
    if(slot.ready.has(art)){
      layers.set(art,{...layer,weight:layer.weight+(previous?.weight||0)});
    }
  }
  // Keep a decoded placeholder until the intended frame is ready.
  if(!layers.size&&slot.lastReady){
    layers.set(slot.lastReady.art,{...slot.lastReady,weight:1});
  }
  const swatches=[...layers.entries()].sort((a,b)=>a[0]-b[0]);
  const strongest=swatches.reduce((best,entry)=>!best||entry[1].weight>best[1].weight?entry:best,null);
  const readyArt=strongest?.[0];
  if(strongest)slot.lastReady={...strongest[1],art:readyArt};
  if(!background)layers=new Map(strongest?[strongest]:[]);

  const walking=role==='heroine'&&n.legs&&readyArt===n.legs.art;
  const posed=showWalkingRig(slot,walking?readyArt:null,walking?n.legs.swing:0);

  let paintedWeight=0;
  for(const [art,layer] of swatches){
    if(!layers.has(art))continue;
    paintedWeight+=layer.weight;
    const img=slot.images.get(art),c=layer.crop||fullCrop,sx=c[0][0],sy=c[1][1];
    const cropKey=`${sx}/${sy}/${c[0][2]}/${c[1][2]}`;
    if(paintedCrops.get(img)!==cropKey){
      img.style.width=(100/sx)+'%';
      img.style.height=(100/sy)+'%';
      img.style.left=(-c[0][2]/sx*100)+'%';
      img.style.top=(-c[1][2]/sy*100)+'%';
      paintedCrops.set(img,cropKey);
    }
    setOpacity(img,posed?0:background?layer.weight/paintedWeight:1);
    // Constant stacking order keeps opaque crossfades reversible.
    if(background)img.style.zIndex=String(art);
  }
  for(const [id,img] of slot.images)if(!layers.has(id)&&img.style.opacity!=='0')img.style.opacity='0';
  if(!slot.size){
    slot.size=[n.w,n.h];
    slot.node.style.width=n.w+'px';
    slot.node.style.height=n.h+'px';
  }
  const [baseWidth,baseHeight]=slot.size;
  slot.node.style.transform=`translate3d(${n.x}px,${n.y}px,0) rotate(${-n.r}deg) scale(${n.w/baseWidth},${n.h/baseHeight})`;
  slot.node.style.opacity=String(clamp(n.alpha??1));slot.node.style.zIndex=String(role==='heroine'?61:role==='single-man'?60:(background?0:(n.z??0)));
  slot.node.dataset.artwork=String(readyArt??n.art);slot.node.dataset.sourceNode=n.node||'';
}
function scenePresence(t,section){
  return smooth(phase(t,section-SCENE_EDGE,section+SCENE_EDGE))
    *(1-smooth(phase(t,section+1-SCENE_EDGE,section+1+SCENE_EDGE)));
}
// Each hand uses the same pivot, at the center of the drawn clock face.
const clockHands=document.createElement('div');
clockHands.className='park-clock-hands';
clockHands.style.left=(parkClock.x+parkClock.w*.5)+'px';
clockHands.style.top=(parkClock.y+parkClock.h*.5)+'px';
clockHands.innerHTML='<i class="clock-hour"></i><i class="clock-minute"></i><i class="clock-hub"></i>';
ensurePanel(4).art.append(clockHands);
const hourHand=clockHands.querySelector('.clock-hour');
const minuteHand=clockHands.querySelector('.clock-minute');
const clockStart=mapPace(6.24,'time','distance');
const clockFinish=mapPace(meetings[0].start,'time','distance');
const meetingBeats=meetings.map(({start,end})=>[
  mapPace(start,'time','distance'),mapPace(end,'time','distance')
]);
const meetingHeart=document.createElement('span');
meetingHeart.className='meeting-heart';
meetingHeart.textContent='♥';
meetingHeart.hidden=true;
el('world').append(meetingHeart);

function pairProgress(distance){
  if(fear)return 0;
  const beat=meetingBeats.find(([start,end])=>distance>start&&distance<end);
  return beat?phase(distance,...beat):0;
}
function updateMeeting(progress,hero,man){
  const hidden=!progress||!hero||!man;
  meetingHeart.hidden=hidden;
  if(hidden)return;
  const x=(hero.x+hero.w*.52+man.x+man.w*.52)*.5;
  const y=Math.max(hero.y+hero.h*.37,man.y+man.h*.36);
  const pop=reduced?1:smooth(phase(progress,0,.22));
  meetingHeart.style.transform=`translate3d(${x}px,${y-90}px,0) translate(-50%,-50%) scale(${.75+.25*pop})`;
  setOpacity(meetingHeart,smooth(phase(progress,0,.13))*(1-smooth(phase(progress,.85,1))));
}

const artworkScale=.86;
function fittedArtwork(width,height){
  const minimumSpace=Math.max(height*.55,height-captionClearance);
  return Math.min(width/W,height/H,minimumSpace/(H*.91))*artworkScale;
}
function artworkTop(zoom,width,height){
  const openSpace=height-H*zoom;
  const preferredTop=openSpace*(width<=700?.39:.8);
  return Math.max(preferredTop,captionClearance-H*zoom*.075);
}
function doorwayCamera(t,width,height){
  return {weight:smooth(phase(t,8.24,8.8)),zoom:fittedArtwork(width,height)};
}

function drawScene(t){
  const scene=sceneAt(t),{a,b,p}=scene,used=new Set();
  primeSection(scene.from);
  if(scene.to)primeSection(scene.to);
  primeAhead((scene.to||scene.from)+1);
  const paint=(role,pose)=>{draw(role,pose);used.add(role);};
  const distance=mapPace(t,'time','distance');
  const progress=pairProgress(distance);
  const lift=reduced?0:38*Math.sin(Math.PI*progress)**2;
  for(const role of sharedActors){
    const pose=b?lerpPose(a[role],b[role],p):a[role];
    paint(role,lift&&pose?{...pose,y:pose.y-lift}:pose);
  }
  const hero=slots.get('heroine')?.pose;
  const man=slots.get('single-man')?.pose;
  const phone=scene.from===2?a.phone:scene.to===2?b.phone:null;
  const roomX=phone?roomOffset*cameraEase(phase(distance,roomStart,roomEnd)):0;
  if(phone&&roomX!==lastRoomX){
    room.style.transform=`translate3d(${roomX}px,0,0)`;
    lastRoomX=roomX;
  }
  const width=viewWidth,height=viewHeight;
  const fit=fittedArtwork(width,height);
  scale=fit;
  let focus=W/2;
  if(width<=700){
    scale=Math.max(scale,height*.52/H);
    if(hero){focus=hero.x+hero.w*.54;if(man)focus=mix(focus,man.x+man.w*.5,.4*(man.alpha??1));}
    if(phone)focus=mix(focus,phone.x+roomX+phone.w*.5,.5*scenePresence(t,4));
    const signalFocus=smooth(phase(t,4.54,4.72))*(1-smooth(phase(t,4.76,5.12)));
    focus=mix(focus,3060,signalFocus);
    focus=mix(focus,2750,.4*scenePresence(t,5));
    focus=mix(focus,2600,.3*scenePresence(t,8));
    focus=scale<=width/W?W/2:clamp(focus,width/(2*scale),W-width/(2*scale));
  }
  const parkWeight=scenePresence(t,6);
  if(parkWeight){
    // Fit the clock on the left and the incoming actor on the right together.
    if(width<=700){
      scale=mix(scale,fit,parkWeight);
      focus=mix(focus,W/2,parkWeight);
      focus=clamp(focus,Math.min(W/2,width/(2*scale)),Math.max(W/2,W-width/(2*scale)));
    }
    const minutes=800*phase(distance,clockStart,clockFinish);
    minuteHand.style.rotate=`${minutes}deg`;
    hourHand.style.rotate=`${146+minutes/12}deg`;
  }
  updateMeeting(progress,hero,man);
  const door=doorwayCamera(t,width,height);
  scale=mix(scale,door.zoom,door.weight);
  focus=mix(focus,W/2,door.weight);
  offsetX=width/2-focus*scale;
  offsetY=artworkTop(scale,width,height);
  const nightTransition=Boolean(b&&(scene.from===4||scene.to===4));
  const travel=reduced?0:height/scale*(nightTransition?.18:1);
  for(const [section,{panel}] of backdrops){
    const entering=section===scene.to;
    const visible=section===scene.from||entering;
    if(panel.hidden===visible)panel.hidden=!visible;
    if(!visible)continue;
    const shift=b?(entering?1-p:-p)*travel:0;
    const opacity=nightTransition?(entering?smooth(phase(p,.31,.76)):1-smooth(phase(p,.24,.69))):
      reduced&&entering?p:1;
    const transform=shift?`translate3d(0,${shift}px,0)`:'';
    if(panel.style.transform!==transform)panel.style.transform=transform;
    setOpacity(panel,opacity);
  }
  function paintSet(section,poses){
    paint(sceneSlot(section,'background'),poses.background);
    for(const [role,pose] of Object.entries(poses)){
      if(sharedActors.has(role)||role==='background'||!pose)continue;
      paint(sceneSlot(section,role),pose);
    }
  }
  paintSet(scene.from,a);
  if(b)paintSet(scene.to,b);
  for(const [role,slot] of slots)if(!used.has(role)&&slot.pose){
    slot.node.style.opacity='0';
    slot.pose=null;
    showWalkingRig(slot,null,0);
  }
  const darkness=nightTransition?(scene.to===4?p:1-p):Number(scene.from===4);
  setOpacity(el('night-light'),darkness);
  const dark=darkness>=.51;
  el('stage').classList.toggle('night-caption',dark);
  const ink=dark?'#f4f3e8':'#172b32';
  el('stage').style.setProperty('--page-color',`rgb(${sky.join(',')})`);
  el('copy-pane').style.color=ink;
  el('restart').style.color=ink;
  el('music-toggle').style.color=ink;
  el('scene-nav').style.color=ink;
  el('stage').dataset.transition=b?p.toFixed(3):'';
  el('world').style.transform=`translate(${offsetX}px,${offsetY}px) scale(${scale})`;
  el('stage').dataset.section=String(scene.section);
  if(phone){
    updateWindow(t);
    renderPhone(t);
  }else if(!overlay.hidden)overlay.hidden=true;
  el('stage').classList.toggle('is-knocking',!reduced&&t>=8.83);
}
ensurePanel(2).art.prepend(room);
const windowPatches=['dusk','night'].map(state=>{
  const image=document.createElement('img');
  image.alt='';image.src=`assets/window-${state}.webp`;
  image.className='room-window-light';
  room.append(image);
  return image;
});
const hearts=document.createElement('div');
hearts.id='signal-hearts';
hearts.innerHTML='<span class="signal-heart">♥</span><span class="signal-heart">♥</span><span class="signal-heart">♥</span>';
ensurePanel(2).art.append(hearts);
function setOpacity(element,value){
  const opacity=String(value);
  if(element.style.opacity!==opacity)element.style.opacity=opacity;
}
function updateWindow(t){
  setOpacity(windowPatches[0],smooth(phase(t,firstWindowChange,windowDusk)));
  setOpacity(windowPatches[1],smooth(phase(t,windowDusk,windowNight)));
  const hidden=reduced||fear||t<4.69||t>=4.98;
  if(hearts.hidden!==hidden)hearts.hidden=hidden;
}
const overlay=document.createElement('div');
overlay.id='phone-messages-overlay';
overlay.hidden=true;
Object.assign(overlay.style,{
  left:(roomPhone.x+roomPhone.w*.236)+'px',
  top:(roomPhone.y+roomPhone.h*.25)+'px',
  width:(roomPhone.w*.497)+'px',
  height:(roomPhone.h*.57)+'px',
  zIndex:String(roomPhone.z+1)
});
room.append(overlay);
overlay.innerHTML='<div class="phone-messages"><span class="phone-label">그 사람</span><span class="message received">개인적인 연락은<br>하지 말아주세요.</span><span class="message sent">지금 뭐 해요?</span><span class="message sent">저는 카페 왔어요.</span><span class="message sent">오늘은 뭐 했어요?</span><span class="message unread">답장 0</span></div>';
const sentMessages=[...overlay.querySelectorAll('.sent')];
const phoneNotes=[overlay.querySelector('.received'),overlay.querySelector('.unread')];
let previousPhoneMode;
function renderPhone(t){
  const hidden=t<4||t>=5||!slots.get('2-phone')?.ready.has(roomPhone.art);
  if(overlay.hidden!==hidden)overlay.hidden=hidden;
  if(hidden)return;
  if(previousPhoneMode!==fear){
    for(const note of phoneNotes)note.hidden=!fear;
    previousPhoneMode=fear;
  }
  setOpacity(overlay,smooth(phase(t,4,4.24))*(1-smooth(phase(t,4.8,5))));
  sentMessages.forEach((message,i)=>setOpacity(message,phase(t-4,.04+i*.16,.16+i*.16)));
}
const rain=document.createElement('div');
rain.className='rain-field';
const rainTile=document.createElement('canvas');
rainTile.width=390;
rainTile.height=400;
const rainInk=rainTile.getContext('2d');
if(rainInk){
  rainInk.lineCap='round';
  rainInk.strokeStyle='#346b88';
  for(let i=0;i<24;i++){
    const x=i*139%rainTile.width;
    const y=i*163%rainTile.height;
    const height=21+i%5*5;
    rainInk.globalAlpha=.45+i%4*.08;
    rainInk.lineWidth=i%4===0?2.7:1.65;
    for(const start of [y-rainTile.height,y,y+rainTile.height]){
      rainInk.beginPath();
      rainInk.moveTo(x,start);
      rainInk.lineTo(x-height*.22,start+height);
      rainInk.stroke();
    }
  }
  rain.style.setProperty('--rain-tile',`url("${rainTile.toDataURL()}")`);
}
const snow=document.createElement('div');
snow.className='snow-layer';
el('weather').append(rain,snow);
function weather(t){
  const rainOpacity=1-smooth(phase(t,4-SCENE_EDGE,4+SCENE_EDGE));
  const snowOpacity=smooth(phase(t,6.1,6.42))*(1-smooth(phase(t,6.92,7.18)));
  rain.hidden=rainOpacity===0;
  snow.hidden=snowOpacity===0;
  setOpacity(rain,rainOpacity);
  setOpacity(snow,snowOpacity);
}
const speech=[
  {from:1.08,to:1.95,actor:'single-man',love:'우산 두 개 있어요.\n이거 쓰고 가세요.'},
  {from:2.02,to:2.46,actor:'heroine',love:'그럼 언제 돌려드리면 돼요?'},
  {from:2.46,to:2.98,actor:'single-man',love:'이 카페 거의 매일 와요.\n편할 때 두고 가세요.'},
  {from:3.02,to:3.8,actor:'heroine',love:'고마워서 그런데,\n전화번호라도 알려주세요.',fear:['전화번호라도…','번호만 알려주시면…','한 번만요.']},
  {from:5.55,to:5.92,actor:'heroine',love:'생일 축하해요.'},
  {from:6.65,to:6.94,actor:'heroine',love:'같이 첫눈 보고 싶었어요.',fear:'기다리고 있었어요.'},
  {from:7.65,to:7.94,actor:'heroine',love:'여기서 또 만나네요!',fear:'이 길로 가시는구나.'},
  {from:8.7,to:8.98,actor:'heroine',love:'우산 돌려주러 왔어요.',fear:'안에 계시죠?'}
];
let bubbleMetrics=null,copyHeight=0,reverseActors;
const storyCopy=el('story-copy');
if(globalThis.ResizeObserver){
  const captionObserver=new ResizeObserver(([entry])=>{
    copyHeight=entry.borderBoxSize?.[0]?.blockSize??storyCopy.offsetHeight;
    requestRender();
  });
  captionObserver.observe(storyCopy);
}
function dialogue(t){
  const bubble=el('dialogue-bubble'),entry=speech.find(s=>t>=s.from&&t<s.to);
  if(!entry){bubble.hidden=true;return;}
  const words=fear?(entry.fear||entry.love):entry.love;
  const progress=phase(t,entry.from,entry.to);
  const beat=Array.isArray(words)?Math.min(words.length-1,Math.floor(progress*words.length)):0;
  const text=Array.isArray(words)?words[beat]:words;
  const line=el('dialogue-text');
  if(line.textContent!==text){
    line.textContent=text;
    bubbleMetrics=null;
  }
  bubble.hidden=false;
  bubbleMetrics??=bubble.getBoundingClientRect();
  const {width,height}=bubbleMetrics;
  const actor=fear?reverseActors?.[entry.actor]:(slots.get(entry.actor)?.pose||slots.get('heroine')?.pose);
  if(!actor){bubble.hidden=true;return;}
  const headX=offsetX+(actor.x+actor.w*.52)*scale;
  const headY=offsetY+(actor.y+actor.h*.13)*scale;
  const margin=viewWidth<=700?12:22;
  const left=clamp(headX-width/2,margin,Math.max(margin,viewWidth-width-margin-12));
  const copyBottom=storyCopy.hidden?copyTop:copyTop+captionInset+copyHeight;
  const top=clamp(headY-height-20,copyBottom+12,innerHeight-height-18);
  bubble.style.transform=`translate3d(${left}px,${top}px,0)`;
  bubble.style.setProperty('--tail',clamp(headX-left,14,width-14)+'px');
  const within=Array.isArray(words)?progress*words.length-beat:progress;
  bubble.style.opacity=String(smooth(phase(within,0,.17))*(1-smooth(phase(within,.83,1))));
  bubble.dataset.scene=String(Math.floor(t));
}
let reversePrepared=false;
function prepareReverse(){
  if(reversePrepared)return;
  reversePrepared=true;
  duringIdle(()=>reverseVisual.prepare(5).then(requestRender));
}
function drawReverse(t){
  const layout=reverseVisual.draw(t,viewWidth,viewHeight);
  scale=layout.zoom;
  offsetX=layout.left;
  offsetY=layout.top;
  reverseActors=layout.actors;
  const stage=el('stage');
  stage.style.setProperty('--page-color','var(--reverse-paper)');
  stage.dataset.section=String(layout.section);
  stage.dataset.transition=layout.transition?.toFixed(3)||'';
  for(const name of ['copy-pane','restart','music-toggle','scene-nav'])el(name).style.color='#f4f3e8';
}
function setMode(){
  if(fear)return;
  siteMusic.changePerspective(true);fear=true;document.body.classList.add('reverse');document.title='우산을 돌려주는 날';
  navButtons.forEach((b,i)=>b.setAttribute('aria-label',STORY[i].fearTitle));
}
let activeChapter=-1;
function render(){
  pending=false;
  const rawDistance=clamp(scrollY/unit(),0,length);
  const distance=scrollTrigger?scrollState.distance:rawDistance;
  const t=mapPace(distance,'distance','time');
  const rawTime=mapPace(rawDistance,'distance','time');
  lastDistance=distance;
  if(!resetting){
    if(!fear&&rawTime>=9.12)reverseAnchor=Math.max(reverseAnchor??0,scrollY);
    if(!fear&&reverseAnchor!==null&&scrollY<reverseAnchor-2)setMode();
  }
  el('stage').dataset.timeline=t.toFixed(3);el('stage').dataset.perspective=fear?'fear':'love';
  if(fear)drawReverse(t);
  else{
    drawScene(t);weather(t);
    if(t>=7.85)prepareReverse();
  }
  const ending=el('ending');
  const endFade=fear?1-smooth(phase(t,-INTRO_OFFSET,-.1)):0;
  ending.hidden=endFade===0;
  ending.style.setProperty('--ending-shade',String(endFade*.66));
  el('replay').style.opacity=String(smooth(phase(endFade,.24,.94)));
  el('replay').disabled=endFade<.4;
  document.body.classList.toggle('story-ended',endFade>0);
  el('intro-copy').hidden=fear||t>=0;
  const chapter=Math.floor(t);
  const progress=t-chapter;
  const captionStart=chapter>=4?SCENE_EDGE:chapter===0?0:.07;
  const captionEnd=chapter>=3&&chapter<=7?1-SCENE_EDGE:.93;
  const moving=progress<captionStart||progress>=captionEnd;
  storyCopy.hidden=t<0||t>=9||moving;
  if(!storyCopy.hidden){
    const narrative=el('narrative');
    const row=STORY[chapter];
    const lines=fear?row.fear:row.love;
    const settled=phase(progress,captionStart,captionEnd);
    const beat=Math.min(Math.floor((fear?1-settled:settled)*lines.length),lines.length-1);
    if(narrative.textContent!==lines[beat])narrative.textContent=lines[beat];
    narrative.dataset.scene=String(chapter);
    narrative.dataset.beat=String(beat+1);
  }
  el('turn-copy').hidden=t<9||fear;
  if(t>=0&&t<9&&!moving)dialogue(t);
  else el('dialogue-bubble').hidden=true;
  const chapterIndex=t>=0&&t<9?Math.floor(t):-1;
  if(chapterIndex!==activeChapter){
    navButtons[activeChapter]?.removeAttribute('aria-current');
    navButtons[chapterIndex]?.setAttribute('aria-current','true');
    activeChapter=chapterIndex;
  }
  el('reading-progress').style.transform=`scaleX(${clamp(distance/length)})`;
  resetting=false;
}
function requestRender(){if(!pending){pending=true;requestAnimationFrame(render);}}
function jump(i,p=.4){el('ending').hidden=true;scrollTo({top:mapPace(i+p,'time','distance')*unit(),behavior:reduced?'instant':'smooth'});}
function reset(){siteMusic.changePerspective(false);resetting=true;fear=false;reverseAnchor=null;document.body.classList.remove('reverse');el('ending').hidden=true;document.title='우산을 돌려주는 날';navButtons.forEach((b,i)=>b.setAttribute('aria-label',STORY[i].title));seek(0);render();}
const navButtons=STORY.map((row,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',row.title);b.innerHTML='<span aria-hidden="true"></span>';b.onclick=()=>jump(i);el('scene-nav').append(b);return b;});
el('start').onclick=()=>{siteMusic.startReading();jump(0);};el('restart').onclick=reset;el('replay').onclick=()=>{reset();el('start').focus({preventScroll:true});};el('turn-btn').onclick=()=>{setMode();jump(8,.93);};
function measureView(){
  const viewport=el('visual');
  viewWidth=viewport.clientWidth;
  viewHeight=viewport.clientHeight;
  copyTop=el('copy-pane').offsetTop;
  captionInset=parseFloat(getComputedStyle(storyCopy).marginTop)||0;
  const lineHeight=parseFloat(getComputedStyle(el('narrative')).lineHeight)||26;
  const lines=viewWidth<=350?4:viewWidth<=700?3:viewWidth<950?2:1;
  captionClearance=copyTop+captionInset+lineHeight*lines+28;
  bubbleMetrics=null;
}
function resize(){measureView();el('scroll-space').style.height=(length*unit()+innerHeight)+'px';const top=lastDistance*unit();scrollTrigger?.refresh();seek(top);requestRender();}
history.scrollRestoration='manual';
measureView();
document.fonts?.ready.then(()=>{bubbleMetrics=null;requestRender();});
el('scroll-space').style.height=(length*unit()+innerHeight)+'px';
if(!reduced&&globalThis.gsap&&globalThis.ScrollTrigger){
  gsap.registerPlugin(ScrollTrigger);
  scrollTrigger=gsap.to(scrollState,{
    distance:length,
    ease:'none',
    onUpdate:requestRender,
    scrollTrigger:{
      trigger:el('scroll-space'),
      start:0,
      end:()=> length*unit(),
      scrub:.12
    }
  }).scrollTrigger;
}
addEventListener('scroll',()=>{if(!scrollTrigger)requestRender();},{passive:true});addEventListener('resize',resize);reset();
