// 肌骨康复Pro V2 — 应用主逻辑
let selVAS=5, selPainSites=[], selRedFlags=[], selYellowFlags=[], quickPainVAS=5;

async function fetchAPI(path, opts={}){
  try{
    const r=await fetch(path,opts);
    if(!r.ok) throw new Error('API error');
    return await r.json();
  }catch(e){
    return JSON.parse(offlineAPI(path, opts.body||null));
  }
}

document.addEventListener('DOMContentLoaded',()=>{
  updateGreeting(); loadHomeStats(); loadBodyChart(); loadFlagLists(); loadExercises();
  initBottomNav(); initVASSlider();
  // 默认加载学习卡
  setTimeout(()=>loadLearnCards('all'),600);
});

// ═══ 页面切换 ═══
function switchPage(name){
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  const p=document.getElementById('page-'+name); if(p) p.classList.add('active');
  document.querySelectorAll('.nav-btn').forEach(b=>b.classList.remove('active'));
  const nb=document.querySelector(`.nav-btn[data-page="${name}"]`); if(nb) nb.classList.add('active');
  if(name==='train'){if(!AnimEngine.el||!document.getElementById('svg-stage').children.length)AnimEngine.init('svg-stage')}
  if(name==='progress') drawChart();
  if(name==='home') loadHomeStats();
}
function initBottomNav(){
  document.querySelectorAll('.nav-btn').forEach(b=>b.addEventListener('click',()=>switchPage(b.dataset.page)));
}

// ═══ 首页 ═══
function updateGreeting(){
  const h=new Date().getHours(); const g=h<12?'早上好':h<18?'下午好':'晚上好';
  document.getElementById('greeting-text').textContent=g+' 👋';
}
async function loadHomeStats(){
  try{
    const r=await fetch('/api/stats/1'); const d=await r.json();
    document.getElementById('week-stats').innerHTML=`
      <div class="stat-item"><div class="stat-val">${d.weekly}</div><div class="stat-lbl">本周训练</div></div>
      <div class="stat-item"><div class="stat-val">${d.monthly}</div><div class="stat-lbl">本月累计</div></div>
      <div class="stat-item"><div class="stat-val">🔥${d.streak}</div><div class="stat-lbl">连续打卡</div></div>`;
    document.getElementById('home-streak').textContent=d.streak;
  }catch(e){}
  // load pain score
  try{
    const r=await fetch('/api/pain/1?days=1'); const d=await r.json();
    if(d.length>0){document.getElementById('home-pain-score').textContent=d[d.length-1].vas}
    else{document.getElementById('home-pain-score').textContent='—'}
  }catch(e){}
}

// ═══ 评估 ═══
function initVASSlider(){
  const s=document.getElementById('vas-inp'); if(!s) return;
  s.addEventListener('input',()=>{selVAS=parseInt(s.value);document.getElementById('vas-num').textContent=selVAS});
}
function updateVAS(){selVAS=parseInt(document.getElementById('vas-inp').value);document.getElementById('vas-num').textContent=selVAS}
function loadBodyChart(){BodyChart.render('body-chart')}
function loadFlagLists(){
  document.getElementById('rf-list').innerHTML=`
    <button class="flag-btn" onclick="this.classList.toggle('on-red');toggleRF('cauda')">会阴麻木/尿失禁/双腿无力?<span class="flag-sub">马尾综合征🚨急症!</span></button>
    <button class="flag-btn" onclick="this.classList.toggle('on-red');toggleRF('myelopathy')">手笨(扣扣子难)/踩棉花/双手麻?<span class="flag-sub">脊髓病🚨急症!</span></button>
    <button class="flag-btn" onclick="this.classList.toggle('on-red');toggleRF('fracture')">近期外伤史?</button>
    <button class="flag-btn" onclick="this.classList.toggle('on-red');toggleRF('tumor')">静息/夜间痛+体重下降?</button>
    <button class="flag-btn" onclick="this.classList.toggle('on-red');toggleRF('infection')">发热+背痛?</button>
    <button class="flag-btn" onclick="this.classList.toggle('on-red');toggleRF('inflammatory')">晨僵>30分钟+对称性?</button>`;
  document.getElementById('yf-list').innerHTML=`
    <button class="flag-btn" onclick="this.classList.toggle('on-yellow');toggleYF('A')">灾难化信念(总觉得越来越糟)</button>
    <button class="flag-btn" onclick="this.classList.toggle('on-yellow');toggleYF('B')">恐惧回避(因为怕疼不敢动)</button>
    <button class="flag-btn" onclick="this.classList.toggle('on-yellow');toggleYF('C')">情绪低落/抑郁</button>
    <button class="flag-btn" onclick="this.classList.toggle('on-yellow');toggleYF('D')">对康复期望过低</button>
    <button class="flag-btn" onclick="this.classList.toggle('on-yellow');toggleYF('E')">工作/家庭压力</button>
    <button class="flag-btn" onclick="this.classList.toggle('on-yellow');toggleYF('F')">过度依赖被动治疗</button>`;
}
function toggleRF(id){const i=selRedFlags.indexOf(id);if(i>=0)selRedFlags.splice(i,1);else selRedFlags.push(id)}
function toggleYF(id){const i=selYellowFlags.indexOf(id);if(i>=0)selYellowFlags.splice(i,1);else selYellowFlags.push(id)}
async function runAssess(){
  selPainSites=BodyChart.getSelected();
  const r=await fetch('/api/assess',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({vas:selVAS,condition:'clbp',red_flags:selRedFlags,yellow_flags:selYellowFlags,pain_site:selPainSites.join(',')})});
  const d=await r.json();
  const out=document.getElementById('assess-out');
  out.innerHTML=d.hasEmergency?`
    <div class="card" style="background:var(--dl);border:2px solid var(--d);text-align:center">
      <div style="font-size:48px">🚨</div><h4 style="color:var(--d)">急症警告 — 建议立即就医</h4>
    </div>`:`
    <div class="card anim-in" style="border-left:3px solid ${d.riskColor}">
      <div style="text-align:center"><span style="font-size:48px">${d.riskEmoji}</span></div>
      <p>VAS: ${d.vas}/10 · 红旗:${d.redCount} · 黄旗:${d.yellowCount}</p>
      <h4 style="color:${d.riskColor};margin-top:8px">风险: ${d.riskLevel==='low'?'🟢 可开始家庭康复':d.riskLevel==='moderate'?'🟡 建议咨询医生':'🔴 建议就医'}</h4>
      <h5 style="margin-top:10px">推荐运动</h5>
      ${(d.recommended||[]).slice(0,5).map(e=>`<p style="font-size:12px;padding:2px 0">🏃 ${e.name} <span class="badge badge-blue">L${e.level}</span></p>`).join('')}
    </div>`;
  out.style.display='block'; out.scrollIntoView({behavior:'smooth'});
}

// ═══ 方案 ═══
async function genPlan(){
  const cond=document.getElementById('plan-cond').value;
  const lvl=parseInt(document.getElementById('plan-level').value);
  const out=document.getElementById('plan-out'); out.innerHTML='<div class="card"><p>🤖 生成方案中...</p></div>';
  const r=await fetch('/api/plan',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({condition:cond,level:lvl,duration_weeks:4})});
  const d=await r.json();
  out.innerHTML=`<div class="card" style="background:var(--pl)"><h4>✅ ${d.totalDays}天方案已生成</h4>
    <p class="muted">${d.rules.map((r,i)=>`⚡ ${r}`).join(' · ')}</p></div>`
    +d.schedule.filter(day=>day.day<=7).map(day=>`
    <div class="plan-day anim-in">
      <div class="plan-day-num">📅 第${day.day}天 · W${day.week} · ${day.totalMin.toFixed(0)}min</div>
      ${day.items.map(it=>`<div class="plan-ex"><span>🏃 ${it.name}</span><span class="badge ${it.intensity?.includes('学习')?'badge-green':'badge-blue'}">${it.intensity||''}</span></div>`).join('')}
    </div>`).join('');
  out.scrollIntoView({behavior:'smooth'});
}

// ═══ 进展 ═══
async function logPain(){
  const vas=parseInt(document.getElementById('log-vas').value);
  if(isNaN(vas)||vas<0||vas>10) return;
  const note=document.getElementById('log-note').value;
  await fetch('/api/pain',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({user_id:1,vas,note})});
  document.getElementById('log-vas').value=''; document.getElementById('log-note').value='';
  drawChart(); loadHomeStats();
}
async function drawChart(){
  const r=await fetch('/api/pain/1?days=30'); const data=await r.json();
  const c=document.getElementById('pain-canvas'); if(!c) return;
  const ctx=c.getContext('2d'); const w=c.width,h=c.height;
  ctx.clearRect(0,0,w,h);
  if(data.length<2){ctx.fillStyle='#94a3b8';ctx.font='14px sans-serif';ctx.textAlign='center';ctx.fillText('记录数据后显示趋势',w/2,h/2);return}
  const pl=45,pr=25,pt=20,pb=35,pw=w-pl-pr,ph=h-pt-pb;
  // grid
  ctx.strokeStyle='#e2e8f0';ctx.lineWidth=.5;
  for(let i=0;i<=10;i++){const y=pt+ph-ph*i/10;ctx.beginPath();ctx.moveTo(pl,y);ctx.lineTo(w-pr,y);ctx.stroke()}
  // line
  ctx.strokeStyle='#6366f1';ctx.lineWidth=2.5;ctx.beginPath();
  data.forEach((d,i)=>{const x=pl+pw*i/(data.length-1);const y=pt+ph-ph*d.vas/10;i===0?ctx.moveTo(x,y):ctx.lineTo(x,y)});
  ctx.stroke();
  // gradient fill
  ctx.lineTo(pl+pw,pt+ph);ctx.lineTo(pl,pt+ph);ctx.closePath();
  const g=ctx.createLinearGradient(0,pt,0,pt+ph);g.addColorStop(0,'rgba(99,102,241,.15)');g.addColorStop(1,'rgba(99,102,241,.01)');
  ctx.fillStyle=g;ctx.fill();
  // dots
  data.forEach((d,i)=>{
    const x=pl+pw*i/(data.length-1);const y=pt+ph-ph*d.vas/10;
    ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);
    ctx.fillStyle=d.vas>=7?'#ef4444':d.vas>=4?'#f59e0b':'#10b981';ctx.fill();
    ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.stroke();
    ctx.fillStyle='#64748b';ctx.font='8px sans-serif';ctx.textAlign='center';ctx.fillText(d.date.slice(5),x,h-12);
    ctx.fillStyle='#0f172a';ctx.font='bold 9px sans-serif';ctx.fillText(d.vas,x,y-7);
  });
  ctx.fillStyle='#94a3b8';ctx.font='8px sans-serif';ctx.textAlign='right';
  [0,5,10].forEach(v=>{const y=pt+ph-ph*v/10;ctx.fillText(v,pl-6,y+3)});
}

async function loadAdherence(){
  try{const r=await fetch('/api/stats/1');const d=await r.json();
    document.getElementById('adherence-view').innerHTML=`
      <div class="week-stats">
        <div class="stat-item"><div class="stat-val">${d.weekly}</div><div class="stat-lbl">本周</div></div>
        <div class="stat-item"><div class="stat-val">${d.monthly}</div><div class="stat-lbl">本月</div></div>
        <div class="stat-item"><div class="stat-val">🔥${d.streak}</div><div class="stat-lbl">连续</div></div>
      </div>`;}catch(e){}
}

// ═══ 知识卡 ═══
async function loadLearnCards(filter){
  const out=document.getElementById('learn-content');
  try{
    const r=await fetch('/api/assess',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({vas:5,condition:filter==='all'?'clbp':filter,red_flags:[],yellow_flags:[]})});
    const d=await r.json();
    out.innerHTML=(d.educationCards||[]).map(c=>`
      <div class="knowledge-card anim-in">
        <div><span class="kc-id">${c.id}</span></div>
        <div class="kc-name">${c.mandatory?'⭐ ':''}${c.name}</div>
        <div class="kc-content">${(c.content||'').slice(0,250)}</div>
        ${c.mandatory?'<span class="badge badge-red">强制</span> ':''}
      </div>`).join('');
  }catch(e){}
}

// ═══ 疼痛弹窗 ═══
function quickLogPain(){
  document.getElementById('pain-modal').style.display='flex';
  document.querySelectorAll('#pain-modal .vas-btn').forEach(b=>b.classList.remove('selected'));
}
function closeModal(){document.getElementById('pain-modal').style.display='none'}
document.addEventListener('click',e=>{
  if(e.target.classList.contains('vas-btn')){
    document.querySelectorAll('#pain-modal .vas-btn').forEach(b=>b.classList.remove('selected'));
    e.target.classList.add('selected');
    quickPainVAS=parseInt(e.target.getAttribute('v'));
  }
});
async function saveQuickPain(){
  await fetch('/api/pain',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({user_id:1,vas:quickPainVAS})});
  closeModal(); loadHomeStats(); drawChart();
}
document.getElementById('pain-modal')?.addEventListener('click',e=>{if(e.target===e.currentTarget)closeModal()});

// ═══ 暗色模式 ═══
function toggleDark(){document.body.classList.toggle('dark');document.getElementById('dark-btn').textContent=document.body.classList.contains('dark')?'☀️':'🌙'}

// Init
loadAdherence();
