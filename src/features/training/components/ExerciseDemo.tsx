// @ts-nocheck — Physitrack启发 专业级运动动画 V6
import React,{useRef,useEffect,useState}from'react'
type V={x:number;y:number}
type Ps={head:V;neck:V;shoulderL:V;shoulderR:V;elbowL:V;elbowR:V;handL:V;handR:V;hipL:V;hipR:V;kneeL:V;kneeR:V;footL:V;footR:V;zone?:string}
const V=(x:number,y:number):V=>({x,y});const N=():Ps=>({head:V(.5,.08),neck:V(.5,.18),shoulderL:V(.36,.26),shoulderR:V(.64,.26),elbowL:V(.28,.42),elbowR:V(.72,.42),handL:V(.22,.56),handR:V(.78,.56),hipL:V(.43,.5),hipR:V(.57,.5),kneeL:V(.42,.68),kneeR:V(.58,.68),footL:V(.4,.86),footR:V(.6,.86)})
const lv=(a:V,b:V,t:number):V=>V(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t)
function lp(a:Ps,b:Ps,t:number):Ps{const r:any={};for(const k of['head','neck','shoulderL','shoulderR','elbowL','elbowR','handL','handR','hipL','hipR','kneeL','kneeR','footL','footR'])r[k]=lv(a[k],b[k],t);r.zone=b.zone||a.zone;return r}

// 肌群着色
const zoneColors:Record<string,string[]>={hip:['#059669','#d1fae5'],knee:['#d97706','#fef3c7'],shoulder:['#dc2626','#fee2e2'],core:['#4f46e5','#ede9fe'],back:['#2563eb','#dbeafe'],neck:['#7c3aed','#ede9fe'],ankle:['#0891b2','#e0f2fe']}

function drawBody(ctx:CanvasRenderingContext2D,p:Ps,w:number,h:number,alpha:number,active:boolean){
  const s=(x:number)=>x*w,t=(y:number)=>y*h;ctx.globalAlpha=alpha
  const[zc,zcFill]=zoneColors[p.zone||'']||['#64748b','#f1f5f9']
  const sc=active?zc:'#94a3b8';const fc=active?zcFill:'rgba(148,163,184,.04)'
  ctx.save();if(active){ctx.shadowColor=zc+'60';ctx.shadowBlur=16}
  // 头
  ctx.fillStyle='#fff';ctx.strokeStyle=sc;ctx.lineWidth=2.8
  ctx.beginPath();ctx.arc(s(p.head.x),t(p.head.y),14,0,Math.PI*2);ctx.fill();ctx.stroke()
  ctx.fillStyle='#334155';ctx.beginPath();ctx.arc(s(p.head.x)-5,t(p.head.y)-2,2.5,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(s(p.head.x)+5,t(p.head.y)-2,2.5,0,Math.PI*2);ctx.fill()
  // 躯干
  const nx=s(p.neck.x),ny=t(p.neck.y),hx=(s(p.hipL.x)+s(p.hipR.x))/2,hy=(t(p.hipL.y)+t(p.hipR.y))/2
  const sw=s(p.shoulderR.x)-s(p.shoulderL.x),hw=s(p.hipR.x)-s(p.hipL.x),bw=Math.max(sw,hw)*.32
  ctx.fillStyle=fc;ctx.strokeStyle=sc;ctx.lineWidth=2.5;ctx.beginPath()
  ctx.moveTo(s(p.shoulderL.x)+bw*.35,t(p.shoulderL.y));ctx.quadraticCurveTo(s(p.shoulderL.x)-bw*.3,(ny+hy)/2,s(p.hipL.x)+bw*.2,hy)
  ctx.lineTo(s(p.hipR.x)-bw*.2,hy);ctx.quadraticCurveTo(s(p.shoulderR.x)+bw*.3,(ny+hy)/2,s(p.shoulderR.x)-bw*.35,t(p.shoulderR.y))
  ctx.closePath();ctx.fill();ctx.stroke()
  // 脊柱虚线
  ctx.strokeStyle=sc+'40';ctx.lineWidth=1.2;ctx.setLineDash([3,4]);ctx.beginPath();ctx.moveTo(nx,ny);ctx.bezierCurveTo(nx,(ny+hy)/2,nx,(ny+hy)/2,hx,hy);ctx.stroke();ctx.setLineDash([])
  // 四肢
  const limb=(a:V,b:V,c:V)=>{ctx.strokeStyle=sc;ctx.lineWidth=3.2;ctx.beginPath();ctx.moveTo(s(a.x),t(a.y));ctx.lineTo(s(b.x),t(b.y));ctx.stroke();ctx.lineWidth=2.3;ctx.beginPath();ctx.moveTo(s(b.x),t(b.y));ctx.lineTo(s(c.x),t(c.y));ctx.stroke()}
  limb(p.shoulderL,p.elbowL,p.handL);limb(p.shoulderR,p.elbowR,p.handR);limb(p.hipL,p.kneeL,p.footL);limb(p.hipR,p.kneeR,p.footR)
  // 关节白底圆
  const jnt=(j:V,r=5.5)=>{ctx.fillStyle='#fff';ctx.strokeStyle=sc;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(s(j.x),t(j.y),r,0,Math.PI*2);ctx.fill();ctx.stroke()}
  jnt(p.shoulderL,6.5);jnt(p.shoulderR,6.5);jnt(p.elbowL);jnt(p.elbowR);jnt(p.hipL,6.5);jnt(p.hipR,6.5);jnt(p.kneeL);jnt(p.kneeR)
  // 手脚
  ctx.fillStyle=sc;ctx.beginPath();ctx.arc(s(p.handL.x),t(p.handL.y),4.5,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(s(p.handR.x),t(p.handR.y),4.5,0,Math.PI*2);ctx.fill()
  ctx.beginPath();ctx.ellipse(s(p.footL.x),t(p.footL.y),8.5,4.2,-.08,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.ellipse(s(p.footR.x),t(p.footR.y),8.5,4.2,-.08,0,Math.PI*2);ctx.fill()
  // 微笑
  if(active&&p.zone){ctx.strokeStyle=sc;ctx.lineWidth=1.8;ctx.beginPath();ctx.arc(s(p.head.x),t(p.head.y)+5,5.5,.2,Math.PI-.2);ctx.stroke()}
  ctx.restore();ctx.globalAlpha=1
}

function drawArrow(ctx:CanvasRenderingContext2D,from:V,to:V,w:number,h:number,color:string){
  const fx=from.x*w,fy=from.y*h,tx=to.x*w,ty=to.y*h
  const g=ctx.createLinearGradient(fx,fy,tx,ty);g.addColorStop(0,'rgba(79,70,229,0)');g.addColorStop(.5,'rgba(79,70,229,.5)');g.addColorStop(1,'#4f46e5')
  ctx.strokeStyle=g;ctx.lineWidth=3.5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(fx,fy);ctx.lineTo(tx,ty);ctx.stroke()
  const a=Math.atan2(ty-fy,tx-fx),l=12;ctx.fillStyle='#4f46e5';ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(tx-l*Math.cos(a-.4),ty-l*Math.sin(a-.4));ctx.lineTo(tx-l*Math.cos(a+.4),ty-l*Math.sin(a+.4));ctx.closePath();ctx.fill()
}

function drawROM(ctx:CanvasRenderingContext2D,center:V,sa:number,ea:number,r:number,w:number,h:number,label:string){
  const cx=center.x*w,cy=center.y*h,rad=r*Math.min(w,h)*.6
  ctx.strokeStyle='rgba(79,70,229,.35)';ctx.lineWidth=2;ctx.setLineDash([5,5]);ctx.beginPath();ctx.arc(cx,cy,rad,sa,ea);ctx.stroke();ctx.setLineDash([])
  const ma=(sa+ea)/2,lx=cx+(rad+20)*Math.cos(ma),ly=cy+(rad+20)*Math.sin(ma)
  ctx.fillStyle='#4f46e5';ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.fillText(label,lx,ly)
}

// 动画数据
const anims=[
  {name:'桥式(臀桥)',tips:['仰卧屈膝脚踩地','收紧臀部抬起','身体成直线','顶点夹臀3秒','缓慢放下4秒'],frames:[
    {l:'起始',p:(()=>{const p=N();p.head.y=.04;p.neck.y=.1;p.shoulderL.y=.14;p.shoulderR.y=.14;p.elbowL=V(.32,.28);p.elbowR=V(.68,.28);p.handL=V(.27,.42);p.handR=V(.73,.42);p.hipL.y=.48;p.hipR.y=.48;p.kneeL=V(.44,.58);p.kneeR=V(.56,.58);p.footL=V(.42,.7);p.footR=V(.58,.7);p.zone='hip';return p})(),a:{from:V(.5,.5),to:V(.5,.28)},rom:{c:V(.5,.28),sa:Math.PI*.7,ea:Math.PI*1.3,l:'45°'}},
    {l:'抬起',p:(()=>{const p=N();p.head.y=.04;p.neck.y=.1;p.shoulderL.y=.14;p.shoulderR.y=.14;p.elbowL=V(.32,.28);p.elbowR=V(.68,.28);p.handL=V(.27,.42);p.handR=V(.73,.42);p.hipL.y=.3;p.hipR.y=.3;p.kneeL=V(.44,.44);p.kneeR=V(.56,.44);p.footL=V(.42,.63);p.footR=V(.58,.63);p.zone='hip';return p})()},
    {l:'顶点(保持)',p:(()=>{const p=N();p.head.y=.04;p.neck.y=.1;p.shoulderL.y=.14;p.shoulderR.y=.14;p.elbowL=V(.32,.28);p.elbowR=V(.68,.28);p.handL=V(.27,.42);p.handR=V(.73,.42);p.hipL.y=.18;p.hipR.y=.18;p.kneeL=V(.44,.36);p.kneeR=V(.56,.36);p.footL=V(.42,.56);p.footR=V(.58,.56);p.zone='hip';return p})()},
    {l:'慢放(离心)',p:(()=>{const p=N();p.head.y=.04;p.neck.y=.1;p.shoulderL.y=.14;p.shoulderR.y=.14;p.elbowL=V(.32,.28);p.elbowR=V(.68,.28);p.handL=V(.27,.42);p.handR=V(.73,.42);p.hipL.y=.38;p.hipR.y=.38;p.kneeL=V(.44,.5);p.kneeR=V(.56,.5);p.footL=V(.42,.66);p.footR=V(.58,.66);p.zone='hip';return p})(),a:{from:V(.5,.3),to:V(.5,.45)}},
  ]},
  {name:'浅蹲',tips:['脚与肩宽','慢蹲膝不超脚尖','背挺直','臀发力站起'],frames:[
    {l:'站直',p:(()=>{const p=N();p.head.y=.03;p.neck.y=.08;p.shoulderL.y=.16;p.shoulderR.y=.16;p.elbowL=V(.3,.28);p.elbowR=V(.7,.28);p.handL=V(.26,.4);p.handR=V(.74,.4);p.hipL.y=.42;p.hipR.y=.42;p.kneeL=V(.42,.6);p.kneeR=V(.58,.6);p.footL=V(.4,.88);p.footR=V(.6,.88);p.zone='knee';return p})(),a:{from:V(.5,.5),to:V(.5,.68)},rom:{c:V(.45,.6),sa:-.3,ea:.5,l:'30°'}},
    {l:'下蹲',p:(()=>{const p=N();p.head.y=.1;p.neck.y=.15;p.shoulderL.y=.22;p.shoulderR.y=.22;p.elbowL=V(.3,.33);p.elbowR=V(.7,.33);p.handL=V(.26,.47);p.handR=V(.74,.47);p.hipL.y=.55;p.hipR.y=.55;p.kneeL=V(.45,.72);p.kneeR=V(.55,.72);p.footL=V(.4,.88);p.footR=V(.6,.88);p.zone='knee';return p})()},
    {l:'站起',p:(()=>{const p=N();p.head.y=.03;p.neck.y=.08;p.shoulderL.y=.16;p.shoulderR.y=.16;p.elbowL=V(.3,.28);p.elbowR=V(.7,.28);p.handL=V(.26,.4);p.handR=V(.74,.4);p.hipL.y=.42;p.hipR.y=.42;p.kneeL=V(.42,.6);p.kneeR=V(.58,.6);p.footL=V(.4,.88);p.footR=V(.6,.88);p.zone='knee';return p})(),a:{from:V(.5,.68),to:V(.5,.5)}},
  ]},
  {name:'猫牛式',tips:['四足跪位','吸气抬头塌腰','呼气低头拱背','慢速无痛'],frames:[
    {l:'中立',p:(()=>{const p=N();p.head=V(.44,.18);p.neck=V(.48,.22);p.shoulderL=V(.34,.28);p.shoulderR=V(.56,.28);p.elbowL=V(.3,.38);p.elbowR=V(.62,.38);p.handL=V(.28,.5);p.handR=V(.64,.5);p.hipL=V(.38,.56);p.hipR=V(.52,.56);p.kneeL=V(.36,.7);p.kneeR=V(.54,.7);p.footL=V(.33,.86);p.footR=V(.57,.86);p.zone='back';return p})()},
    {l:'牛式(吸气)',p:(()=>{const p=N();p.head=V(.42,.15);p.neck=V(.46,.2);p.shoulderL=V(.35,.26);p.shoulderR=V(.55,.26);p.elbowL=V(.3,.38);p.elbowR=V(.62,.38);p.handL=V(.28,.5);p.handR=V(.64,.5);p.hipL=V(.38,.54);p.hipR=V(.52,.54);p.kneeL=V(.36,.7);p.kneeR=V(.54,.7);p.footL=V(.33,.86);p.footR=V(.57,.86);p.zone='back';return p})(),a:{from:V(.35,.55),to:V(.35,.48)}},
    {l:'猫式(呼气)',p:(()=>{const p=N();p.head=V(.46,.2);p.neck=V(.5,.24);p.shoulderL=V(.38,.3);p.shoulderR=V(.53,.3);p.elbowL=V(.3,.38);p.elbowR=V(.62,.38);p.handL=V(.28,.5);p.handR=V(.64,.5);p.hipL=V(.38,.58);p.hipR=V(.52,.58);p.kneeL=V(.36,.7);p.kneeR=V(.54,.7);p.footL=V(.33,.86);p.footR=V(.57,.86);p.zone='back';return p})(),a:{from:V(.35,.48),to:V(.35,.57)}},
  ]},
]

function match(id:string,name:string):any{
  const l=(id+' '+name).toLowerCase()
  for(let i=0;i<anims.length;i++)if(l.includes(anims[i].name.slice(0,5)))return anims[i]
  if(l.includes('桥')||l.includes('臀'))return anims[0]
  if(l.includes('蹲')||l.includes('膝'))return anims[1]
  if(l.includes('猫')||l.includes('牛')||l.includes('背')||l.includes('腰')||l.includes('脊柱'))return anims[2]
  return anims[0]
}

export const ExerciseDemo:React.FC<{exerciseId:string;exerciseName:string;width?:number;height?:number}>=({exerciseId,exerciseName,width=200,height=240})=>{
  const cRef=useRef<HTMLCanvasElement>(null);const[fi,setFi]=useState(0);const[playing,setPlaying]=useState(false)
  const aRef=useRef<any>(anims[0]);const tRef=useRef(0);const raf=useRef(0)
  useEffect(()=>{aRef.current=match(exerciseId,exerciseName);tRef.current=0;setFi(0)},[exerciseId,exerciseName])
  useEffect(()=>{if(!playing)return;let last=performance.now();const loop=(now:number)=>{const dt=Math.min(now-last,50);last=now;tRef.current+=dt*.0007;if(tRef.current>=aRef.current.frames.length)tRef.current=0;setFi(Math.floor(tRef.current));raf.current=requestAnimationFrame(loop)};raf.current=requestAnimationFrame(loop);return()=>cancelAnimationFrame(raf.current)},[playing])
  useEffect(()=>{
    const c=cRef.current;if(!c)return;const ctx=c.getContext('2d');if(!ctx)return
    const dpr=window.devicePixelRatio||1;c.width=width*dpr;c.height=height*dpr;c.style.width=width+'px';c.style.height=height+'px';ctx.scale(dpr,dpr)
    const bg=ctx.createLinearGradient(0,0,0,height);bg.addColorStop(0,'#eef2ff');bg.addColorStop(.5,'#f8fafc');bg.addColorStop(1,'#f0fdf4');ctx.fillStyle=bg;ctx.fillRect(0,0,width,height)
    ctx.strokeStyle='#e2e8f0';ctx.lineWidth=.3;for(let i=0;i<height;i+=25){ctx.beginPath();ctx.moveTo(0,i);ctx.lineTo(width,i);ctx.stroke()}
    ctx.fillStyle='rgba(0,0,0,.02)';ctx.fillRect(0,height-22,width,22);ctx.strokeStyle='#cbd5e1';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(8,height-20);ctx.lineTo(width-8,height-20);ctx.stroke()
    const anim=aRef.current;if(!anim){ctx.fillStyle='#64748b';ctx.font='12px system-ui';ctx.textAlign='center';ctx.fillText('按文字指导练习',width/2,height/2);return}
    const idx=Math.floor(tRef.current);const nidx=(idx+1)%anim.frames.length;const frac=tRef.current-idx;const pose=lp(anim.frames[idx].p,anim.frames[nidx].p,frac);const frame=anim.frames[idx]
    // ROM弧线
    if(frame.rom)drawROM(ctx,frame.rom.c,frame.rom.sa,frame.rom.ea,frame.rom.r||.15,width,height,frame.rom.l)
    // 残影
    for(let i=3;i>=1;i--){const past=Math.max(0,tRef.current-i*.1);const pi=Math.floor(past)%anim.frames.length;const ni=(pi+1)%anim.frames.length;drawBody(ctx,lp(anim.frames[pi].p,anim.frames[ni].p,past-Math.floor(past)),width,height,.04*(4-i),false)}
    drawBody(ctx,pose,width,height,1,true)
    if(frame.a)drawArrow(ctx,frame.a.from,frame.a.to,width,height,'#4f46e5')
    // 标签
    ctx.fillStyle='#0f172a';ctx.font='bold 14px system-ui';ctx.textAlign='center';ctx.fillText(anim.name,width/2,20)
    ctx.fillStyle='#4f46e5';ctx.font='10px system-ui';ctx.fillText(frame.l+' · '+(idx+1)+'/'+anim.frames.length,width/2,34)
    if(frame.l.includes('吸气')){ctx.fillStyle='#3b82f6';ctx.font='bold 11px system-ui';ctx.textAlign='right';ctx.fillText('↗吸气',width-10,34)}
    else if(frame.l.includes('呼气')){ctx.fillStyle='#ef4444';ctx.font='bold 11px system-ui';ctx.textAlign='right';ctx.fillText('↘呼气',width-10,34)}
    else if(frame.l.includes('保持')||frame.l.includes('顶点')){ctx.fillStyle='#f59e0b';ctx.font='bold 11px system-ui';ctx.textAlign='right';ctx.fillText('⏸保持',width-10,34)}
    else if(frame.l.includes('离心')||frame.l.includes('慢放')){ctx.fillStyle='#ef4444';ctx.font='bold 11px system-ui';ctx.textAlign='right';ctx.fillText('↘离心',width-10,34)}
  },[fi,playing,width,height])
  return<div style={{borderRadius:'12px',overflow:'hidden',border:'1.5px solid #e2e8f0',boxShadow:'0 4px 16px rgba(0,0,0,.05)'}}>
    <canvas ref={cRef}style={{display:'block',width:'100%',maxWidth:width,touchAction:'none'}}/>
    <div style={{display:'flex',justifyContent:'center',gap:'4px',padding:'5px',background:'#fff',borderTop:'1px solid #f1f5f9'}}>
      <button onClick={()=>{tRef.current=Math.max(0,tRef.current-1);setFi(Math.floor(tRef.current))}}style={bs}>◀</button>
      <button onClick={()=>setPlaying(!playing)}style={{...bs,background:playing?'#fef2f2':'#4f46e5',color:playing?'#dc2626':'#fff',fontWeight:700,padding:'4px 16px',border:'none'}}>{playing?'⏸':'▶'}</button>
      <button onClick={()=>{tRef.current=(tRef.current+1)%(aRef.current?.frames.length||1);setFi(Math.floor(tRef.current))}}style={bs}>▶</button>
    </div>
  </div>
}
const bs:React.CSSProperties={padding:'4px 9px',border:'1.5px solid #e2e8f0',borderRadius:'6px',background:'#fff',cursor:'pointer',fontFamily:'system-ui',fontSize:'12px',color:'#64748b'}
