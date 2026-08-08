// 肌骨康复Pro V2 — SVG动画引擎 + 身体图谱 + 计时器
const AnimEngine = {
  W:380, H:420, CX:190, CY:160,
  body:{headR:26,neckLen:16,torsoLen:100,shoulderW:56,hipW:42,upperArmL:62,forearmL:58,handR:7,thighLen:85,shinLen:78,footLen:28},
  cols:{head:'#fbbf24',torso:'#34d399',uarm:'#60a5fa',farm:'#60a5fa',hand:'#fbbf24',thigh:'#f472b6',shin:'#f472b6',foot:'#fbbf24',joint:'#ef4444',target:'#f59e0b',rom:'#3b82f6',grid:'#e2e8f0',breathIn:'#06b6d4',breathOut:'#8b5cf6'},
  ex:null, phase:0, playing:false, reps:0, targetReps:10, speed:1, timer:null, phaseTimer:null, totalTime:0, elapsed:0,

  init(containerId){
    this.el=document.getElementById(containerId);
    if(!this.el) return;
    this.el.innerHTML=`
      <svg viewBox="0 0 ${this.W} ${this.H}" style="width:100%;max-width:380px">
        <g id="ag-grid"></g>
        <ellipse cx="${this.CX}" cy="${this.H-22}" rx="55" ry="7" fill="rgba(0,0,0,.06)" id="a-shadow"/>
        <g id="a-human" transform="translate(${this.CX},${this.CY})">
          <line x1="0" y1="0" x2="0" y2="${this.body.torsoLen}" stroke="#d1d5db" stroke-width="2" opacity=".4"/>
          <ellipse cx="0" cy="${this.body.torsoLen}" rx="${this.body.hipW/2}" ry="16" fill="none" stroke="#9ca3af" stroke-width="1.5"/>
          <rect id="a-torso" x="${-this.body.shoulderW/2}" y="0" width="${this.body.shoulderW}" height="${this.body.torsoLen}" rx="10" fill="${this.cols.torso}" opacity=".85"/>
          <circle id="a-head" cx="0" cy="${-this.body.neckLen-this.body.headR}" r="${this.body.headR}" fill="${this.cols.head}" opacity=".85"/>
          <circle cx="-6" cy="${-this.body.neckLen-this.body.headR-2}" r="2.5" fill="#1f2937"/>
          <circle cx="6" cy="${-this.body.neckLen-this.body.headR-2}" r="2.5" fill="#1f2937"/>
          <g id="a-larm"><line id="a-lua" x1="${-this.body.shoulderW/2}" y1="0" x2="${-this.body.shoulderW/2}" y2="${this.body.upperArmL}" stroke="${this.cols.uarm}" stroke-width="13" stroke-linecap="round" opacity=".85"/><line id="a-lfa" x1="${-this.body.shoulderW/2}" y1="${this.body.upperArmL}" x2="${-this.body.shoulderW/2}" y2="${this.body.upperArmL+this.body.forearmL}" stroke="${this.cols.farm}" stroke-width="10" stroke-linecap="round" opacity=".85"/><circle id="a-lh" cx="${-this.body.shoulderW/2}" cy="${this.body.upperArmL+this.body.forearmL+6}" r="${this.body.handR}" fill="${this.cols.hand}" opacity=".85"/></g>
          <g id="a-rarm"><line id="a-rua" x1="${this.body.shoulderW/2}" y1="0" x2="${this.body.shoulderW/2}" y2="${this.body.upperArmL}" stroke="${this.cols.uarm}" stroke-width="13" stroke-linecap="round" opacity=".85"/><line id="a-rfa" x1="${this.body.shoulderW/2}" y1="${this.body.upperArmL}" x2="${this.body.shoulderW/2}" y2="${this.body.upperArmL+this.body.forearmL}" stroke="${this.cols.farm}" stroke-width="10" stroke-linecap="round" opacity=".85"/><circle id="a-rh" cx="${this.body.shoulderW/2}" cy="${this.body.upperArmL+this.body.forearmL+6}" r="${this.body.handR}" fill="${this.cols.hand}" opacity=".85"/></g>
          <g id="a-lleg"><line id="a-lth" x1="${-this.body.hipW/4}" y1="${this.body.torsoLen}" x2="${-this.body.hipW/4}" y2="${this.body.torsoLen+this.body.thighLen}" stroke="${this.cols.thigh}" stroke-width="17" stroke-linecap="round" opacity=".85"/><line id="a-lsh" x1="${-this.body.hipW/4}" y1="${this.body.torsoLen+this.body.thighLen}" x2="${-this.body.hipW/4}" y2="${this.body.torsoLen+this.body.thighLen+this.body.shinLen}" stroke="${this.cols.shin}" stroke-width="14" stroke-linecap="round" opacity=".85"/><rect id="a-lft" x="${-this.body.hipW/4-7}" y="${this.body.torsoLen+this.body.thighLen+this.body.shinLen}" width="14" height="${this.body.footLen}" rx="5" fill="${this.cols.foot}" opacity=".85"/></g>
          <g id="a-rleg"><line id="a-rth" x1="${this.body.hipW/4}" y1="${this.body.torsoLen}" x2="${this.body.hipW/4}" y2="${this.body.torsoLen+this.body.thighLen}" stroke="${this.cols.thigh}" stroke-width="17" stroke-linecap="round" opacity=".85"/><line id="a-rsh" x1="${this.body.hipW/4}" y1="${this.body.torsoLen+this.body.thighLen}" x2="${this.body.hipW/4}" y2="${this.body.torsoLen+this.body.thighLen+this.body.shinLen}" stroke="${this.cols.shin}" stroke-width="14" stroke-linecap="round" opacity=".85"/><rect id="a-rft" x="${this.body.hipW/4-7}" y="${this.body.torsoLen+this.body.thighLen+this.body.shinLen}" width="14" height="${this.body.footLen}" rx="5" fill="${this.cols.foot}" opacity=".85"/></g>
          <g id="a-joints" fill="${this.cols.joint}" opacity=".7">
            <circle cx="${-this.body.shoulderW/2}" cy="0" r="4.5"/><circle cx="${this.body.shoulderW/2}" cy="0" r="4.5"/>
            <circle cx="${-this.body.shoulderW/2}" cy="${this.body.upperArmL}" r="3.5"/><circle cx="${this.body.shoulderW/2}" cy="${this.body.upperArmL}" r="3.5"/>
            <circle cx="${-this.body.hipW/4}" cy="${this.body.torsoLen}" r="4.5"/><circle cx="${this.body.hipW/4}" cy="${this.body.torsoLen}" r="4.5"/>
            <circle cx="${-this.body.hipW/4}" cy="${this.body.torsoLen+this.body.thighLen}" r="3.5"/><circle cx="${this.body.hipW/4}" cy="${this.body.torsoLen+this.body.thighLen}" r="3.5"/>
          </g>
        </g>
        <g id="a-breath" transform="translate(${this.W-55},30)"><circle r="18" fill="none" stroke="${this.cols.breathIn}" stroke-width="1.5" opacity=".3"/><circle id="a-bc" r="5" fill="${this.cols.breathIn}"/><text y="32" text-anchor="middle" font-size="8" fill="#6b7280" id="a-bt">呼吸</text></g>
        <g id="a-roms"></g>
      </svg>`;
    this._drawGrid();
    // 默认姿势
    setTimeout(()=>this._applyPose({angle:0,description:''}),100);
  },

  load(exData){
    this.ex=exData; this.phase=0; this.reps=0; this.elapsed=0;
    this.totalTime=exData.phases.reduce((s,p)=>s+(p.h||2),0);
    document.getElementById('rep-count').textContent=`0/${this.targetReps}`;
    document.getElementById('timer-fill').style.width='0%';
    this._renderPhase(0);
  },

  _renderPhase(idx){
    if(!this.ex) return;
    const p=this.ex.phases[idx];
    document.getElementById('timer-phase').textContent=p.t||'';
    document.getElementById('train-name').textContent='🏃 '+this.ex.name;
    document.getElementById('train-desc').textContent=p.description||'';
    document.getElementById('pain-rule-text').textContent=this.ex.pain||'运动中≤5/10,24h回基线';
    const bt=document.getElementById('a-bt');
    if(p.t?.includes('吸气')){bt.textContent='吸气↑';bt.setAttribute('fill',this.cols.breathIn)}
    else if(p.t?.includes('呼气')){bt.textContent='呼气↓';bt.setAttribute('fill',this.cols.breathOut)}
    else{bt.textContent='自然';bt.setAttribute('fill','#6b7280')}
    this._applyPose(p);
    this._drawROM(p);
  },

  _applyPose(p){
    const a=p.a||0; const r=a*Math.PI/180;
    const t=document.getElementById('a-torso');
    const h=document.getElementById('a-head');
    const key=this.ex?.anim||'';
    // Reset
    [t,h,'a-lua','a-lfa','a-lh','a-rua','a-rfa','a-rh','a-lth','a-lsh','a-lft','a-rth','a-rsh','a-rft'].forEach(id=>{
      const el=document.getElementById(id); if(el) el.removeAttribute('transform');
    });

    switch(key){
    case'spine_wave':if(t)t.setAttribute('transform',`rotate(${a*.3},0,0)`);if(h)h.setAttribute('transform',`rotate(${a*1.2},0,${-this.body.neckLen-this.body.headR})`);break;
    case'pelvic_rock':if(t)t.setAttribute('transform',`rotate(${a*.4},0,${this.body.torsoLen})`);break;
    case'bird_dog':document.getElementById('a-larm')?.setAttribute('transform',`rotate(${-30},${-this.body.shoulderW/2},0)`);document.getElementById('a-rleg')?.setAttribute('transform',`rotate(${15},${this.body.hipW/4},${this.body.torsoLen})`);break;
    case'chin_tuck':if(h)h.setAttribute('transform',`translate(0,${a})`);break;
    case'scap_retract':{const m=a*.8;['a-larm','a-rarm'].forEach(g=>{const el=document.getElementById(g);if(el)el.setAttribute('transform',`translate(${g==='a-larm'?-m:m},0)`)});break;}
    case'knee_ext':{const ka=90-Math.abs(a);const kr=ka*Math.PI/180;const sx=Math.sin(kr)*this.body.shinLen;const sy=this.body.shinLen-Math.cos(kr)*this.body.shinLen;const lsh=document.getElementById('a-lsh');const lft=document.getElementById('a-lft');if(lsh){lsh.setAttribute('x2',-this.body.hipW/4+sx);lsh.setAttribute('y2',this.body.torsoLen+this.body.thighLen-sy)}if(lft){lft.setAttribute('x',-this.body.hipW/4-7+sx);lft.setAttribute('y',this.body.torsoLen+this.body.thighLen-sy)}break;}
    case'bridge':if(t)t.setAttribute('transform',`translate(0,${-Math.abs(a)*2}) rotate(${-a*.2},0,${this.body.torsoLen})`);break;
    case'clamshell':document.getElementById('a-lth')?.setAttribute('transform',`rotate(${-Math.abs(a)},${-this.body.hipW/4},${this.body.torsoLen})`);break;
    case'pendulum':document.getElementById('a-larm')?.setAttribute('transform',`rotate(${Math.sin(Date.now()/600)*Math.abs(a)},${-this.body.shoulderW/2},0)`);break;
    case'wall_slide':document.getElementById('a-larm')?.setAttribute('transform',`rotate(${-a},${-this.body.shoulderW/2},0)`);break;
    case'er_band':document.getElementById('a-rarm')?.setAttribute('transform',`rotate(${-a},${this.body.shoulderW/2},0)`);break;
    case'calf_stretch':if(t)t.setAttribute('transform',`rotate(${a*.5},0,${this.body.torsoLen})`);break;
    case'ankle_pump':document.getElementById('a-lft')?.setAttribute('transform',`rotate(${a*.5},${-this.body.hipW/4-7},${this.body.torsoLen+this.body.thighLen+this.body.shinLen})`);break;
    case'mini_squat':if(t)t.setAttribute('transform',`translate(0,${Math.abs(a)*1.5})`);document.getElementById('a-lleg')?.setAttribute('transform',`rotate(${a*.5},${-this.body.hipW/4},${this.body.torsoLen})`);document.getElementById('a-rleg')?.setAttribute('transform',`rotate(${a*.5},${this.body.hipW/4},${this.body.torsoLen})`);break;
    case'child_pose':if(t)t.setAttribute('transform',`rotate(${a*.4},0,0) scale(1,${1-a*.005})`);break;
    default:if(t){const b=Math.sin(Date.now()/2000)*1.5;t.setAttribute('transform',`scale(1,${1+b*.005})`)}
    }
  },

  _drawROM(p){
    const el=document.getElementById('a-roms'); if(!el) return;
    el.innerHTML='';
    const a=Math.abs(p.a||0); if(a<8) return;
    const cx=this.CX,cy=this.CY+this.body.torsoLen,r=35+a*1.5;
    const sa=-90-a/2,ea=-90+a/2;
    const x1=cx+r*Math.cos(sa*Math.PI/180),y1=cy+r*Math.sin(sa*Math.PI/180);
    const x2=cx+r*Math.cos(ea*Math.PI/180),y2=cy+r*Math.sin(ea*Math.PI/180);
    el.innerHTML=`<path d="M${x1},${y1} A${r},${r} 0 0,1 ${x2},${y2}" fill="none" stroke="${this.cols.rom}" stroke-width="2.5" stroke-dasharray="5,3" opacity=".5"/><text x="${cx+r+6}" y="${cy}" font-size="10" fill="${this.cols.rom}" font-weight="700">${Math.round(a)}°</text>`;
  },

  _drawGrid(){
    const g=document.getElementById('ag-grid'); if(!g) return;
    let s=''; for(let y=20;y<this.H-20;y+=30)s+=`<line x1="10" y1="${y}" x2="${this.W-10}" y2="${y}" stroke="${this.cols.grid}" stroke-width=".5" opacity=".2"/>`;
    for(let x=20;x<this.W-20;x+=30)s+=`<line x1="${x}" y1="10" x2="${x}" y2="${this.H-20}" stroke="${this.cols.grid}" stroke-width=".5" opacity=".2"/>`;
    g.innerHTML=s;
  },

  play(){
    if(!this.ex) return;
    this.playing=true; document.getElementById('btn-play-train').textContent='⏸';
    this._loop();
  },
  pause(){this.playing=false;document.getElementById('btn-play-train').textContent='▶';clearTimeout(this.phaseTimer)},
  toggle(){this.playing?this.pause():this.play()},

  _loop(){
    if(!this.playing||!this.ex) return;
    const p=this.ex.phases[this.phase];
    const dur=(p.h||2)*1000/this.speed;
    this._renderPhase(this.phase);
    this.elapsed+=dur/1000;
    const progress=Math.min(100,(this.elapsed/(this.totalTime*this.targetReps))*100);
    document.getElementById('timer-fill').style.width=progress+'%';
    const min=Math.floor(this.elapsed/60),sec=Math.floor(this.elapsed%60);
    document.getElementById('timer-text').textContent=`${String(min).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;

    this.phaseTimer=setTimeout(()=>{
      this.phase++;
      if(this.phase>=this.ex.phases.length){this.phase=0;this.reps++;document.getElementById('rep-count').textContent=`${this.reps}/${this.targetReps}`;
        if(this.reps>=this.targetReps){this.pause();this.reps=0;this.elapsed=0;beep();return}}
      this._loop();
    },dur);
  },

  nextPhase(){if(!this.ex)return;this.phase=(this.phase+1)%this.ex.phases.length;this._renderPhase(this.phase)},
  prevPhase(){if(!this.ex)return;this.phase=(this.phase-1+this.ex.phases.length)%this.ex.phases.length;this._renderPhase(this.phase)},
  toggleSpeed(){const ss=[.5,1,1.5,2];const i=ss.indexOf(this.speed);this.speed=ss[(i+1)%ss.length];document.getElementById('btn-speed-train').textContent=this.speed+'×'},
};

function beep(){try{document.getElementById('beep-sound')?.play()}catch(e){}}

// Body chart
const BodyChart={
  points:[
    {id:'neck',x:50,y:12,label:'颈'},{id:'lsh',x:24,y:24,label:'左肩'},{id:'rsh',x:76,y:24,label:'右肩'},
    {id:'lb',x:50,y:40,label:'上背'},{id:'wb',x:50,y:54,label:'腰'},{id:'lhip',x:28,y:60,label:'左髋'},
    {id:'rhip',x:72,y:60,label:'右髋'},{id:'lknee',x:28,y:80,label:'左膝'},{id:'rknee',x:72,y:80,label:'右膝'},
    {id:'lankle',x:28,y:94,label:'左踝'},{id:'rankle',x:72,y:94,label:'右踝'},
  ],
  selected:[],
  render(containerId){
    const el=document.getElementById(containerId); if(!el) return;
    el.innerHTML=`
      <div style="position:relative;width:200px;height:280px;margin:0 auto">
        <!-- simplified body outline -->
        <svg viewBox="0 0 100 110" style="width:100%;height:100%">
          <ellipse cx="50" cy="8" rx="10" ry="12" fill="none" stroke="var(--bd)" stroke-width="1.5"/>
          <line x1="50" y1="20" x2="50" y2="45" stroke="var(--bd)" stroke-width="1.5"/>
          <line x1="20" y1="28" x2="80" y2="28" stroke="var(--bd)" stroke-width="1.5"/>
          <line x1="20" y1="28" x2="15" y2="55" stroke="var(--bd)" stroke-width="1.5"/>
          <line x1="80" y1="28" x2="85" y2="55" stroke="var(--bd)" stroke-width="1.5"/>
          <line x1="50" y1="45" x2="25" y2="80" stroke="var(--bd)" stroke-width="1.5"/>
          <line x1="50" y1="45" x2="75" y2="80" stroke="var(--bd)" stroke-width="1.5"/>
          <line x1="25" y1="80" x2="20" y2="105" stroke="var(--bd)" stroke-width="1.5"/>
          <line x1="75" y1="80" x2="80" y2="105" stroke="var(--bd)" stroke-width="1.5"/>
        </svg>
        ${this.points.map(p=>`<div class="bp-dot${this.selected.includes(p.id)?' selected':''}" style="left:${p.x-5}%;top:${p.y-3}%" data-label="${p.label}" data-id="${p.id}" onclick="BodyChart.toggle('${p.id}',this)"></div>`).join('')}
      </div>`;
  },
  toggle(id,el){
    const i=this.selected.indexOf(id);
    if(i>=0) this.selected.splice(i,1); else this.selected.push(id);
    el.classList.toggle('selected');
  },
  getSelected(){return this.selected}
};
