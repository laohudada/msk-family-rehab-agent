// 肌骨康复Pro — 42项运动数据 (从API加载)
let AllExercises={}, AllCategories=[], AllBodyParts=[];

async function loadExercises(){
  try{
    const r=await fetch('/api/exercises'); const d=await r.json();
    AllExercises=d.exercises; AllCategories=d.categories; AllBodyParts=d.bodyParts;
  }catch(e){
    // 离线回退
    const d=JSON.parse(offlineAPI('/api/exercises'));
    AllExercises=d.exercises; AllCategories=d.categories; AllBodyParts=d.bodyParts;
  }
  renderExList(Object.entries(AllExercises));
}

function renderExList(entries){
  const el=document.getElementById('ex-list'); if(!el) return;
  el.innerHTML=entries.map(([k,e])=>`
    <div class="ex-item anim-in" onclick="selectExercise('${k}')">
      <span class="ex-icon">${catIcon(e.category)}</span>
      <div><div class="ex-name">${e.name}</div><div class="ex-meta-text">${e.target||''} · ${e.reps||''}</div></div>
      <span class="ex-badge">L${e.level||1}</span>
    </div>`).join('');
}

function catIcon(c){
  const m={rom:'🔄',stretch:'🧘',stabilization:'🎯',strength:'💪',aerobic:'🏃',functional:'🏠',neuromuscular:'🧠',other:'📖'};
  return m[c]||'🏃';
}

function filterEx(body,chip){
  document.querySelectorAll('.f-chip').forEach(c=>c.classList.remove('active'));
  if(chip) chip.classList.add('active');
  const entries=Object.entries(AllExercises).filter(([k,e])=>body==='all'||e.body===body);
  renderExList(entries);
}

function searchEx(){
  const q=document.getElementById('ex-search').value.toLowerCase().trim();
  if(!q){renderExList(Object.entries(AllExercises));return}
  const entries=Object.entries(AllExercises).filter(([k,e])=>
    e.name.includes(q)||(e.ename||'').toLowerCase().includes(q)||e.target?.includes(q)||e.body?.includes(q)||e.category?.includes(q)
  );
  renderExList(entries);
}

function selectExercise(eid){
  const e=AllExercises[eid]; if(!e) return;
  document.getElementById('train-active').style.display='block';
  document.getElementById('train-name').textContent='🏃 '+e.name;
  document.getElementById('train-desc').textContent=e.desc||'';
  document.getElementById('pain-rule-text').textContent=e.pain||'运动中≤5/10,24h回基线';
  if(!AnimEngine.el||!document.getElementById('svg-stage').children.length){
    AnimEngine.init('svg-stage');
  }
  AnimEngine.load(e);
  // Log exercise completion
  try{
    fetch('/api/exercise/log',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({user_id:1,exercise_id:eid,completed:1,pain_before:3,pain_after:2})});
  }catch(ex){}
  document.getElementById('train-active').scrollIntoView({behavior:'smooth'});
}

function toggleTrainPlay(){AnimEngine.toggle()}
function nextExPhase(){AnimEngine.nextPhase()}
function prevExPhase(){AnimEngine.prevPhase()}
function toggleSpeed(){AnimEngine.toggleSpeed()}
