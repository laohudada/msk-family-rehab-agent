/**
 * 肌骨家庭康复指导 — 主应用逻辑
 * ==================================
 * 评估 → 方案 → 训练(动画) → 进展 → 学习(母卡)
 */

// ═══════════════════════════════
// 全局状态
// ═══════════════════════════════
const AppState = {
  selectedCondition: 'clbp',
  selectedRedFlags: [],
  selectedYellowFlags: [],
  currentVAS: 5,
  assessResult: null,
  currentPlan: null,
  painLog: JSON.parse(localStorage.getItem('msk_pain_log') || '[]'),
  completedExercises: JSON.parse(localStorage.getItem('msk_completed') || '[]'),
};

// ═══════════════════════════════
// 初始化
// ═══════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
  initTabs();
  initAssessment();
  initExerciseSelector();
  updateVASDisplay();
  drawPainChart();
  updateAdherence();
});

// ═══════════════════════════════
// Tab切换
// ═══════════════════════════════
function initTabs() {
  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      tab.classList.add('active');
      const target = document.getElementById(`tab-${tab.dataset.tab}`);
      if (target) {
        target.classList.add('active');
        // 切换到训练Tab时初始化动画
        if (tab.dataset.tab === 'train') initAnimation();
      }
    });
  });
}

function switchTab(name) {
  const tab = document.querySelector(`.tab[data-tab="${name}"]`);
  if (tab) tab.click();
}

// ═══════════════════════════════
// Tab 1: 评估
// ═══════════════════════════════
async function initAssessment() {
  // VAS
  document.getElementById('vas-slider').addEventListener('input', (e) => {
    AppState.currentVAS = parseInt(e.target.value);
    updateVASDisplay();
  });

  // 病种
  try {
    const resp = await fetch('/api/conditions');
    const data = await resp.json();
    const grid = document.getElementById('condition-grid');
    grid.innerHTML = data.conditions.map(c => `
      <button class="condition-btn ${c.v === AppState.selectedCondition ? 'selected' : ''}"
              data-cond="${c.v}" title="${c.desc || ''}">${c.l}</button>
    `).join('');
    grid.querySelectorAll('.condition-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        grid.querySelectorAll('.condition-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        AppState.selectedCondition = btn.dataset.cond;
      });
    });
  } catch(e) { console.error(e); }

  // 红旗
  try {
    const resp = await fetch('/api/redflags');
    const data = await resp.json();
    document.getElementById('red-flags-list').innerHTML = data.flags.map(f => `
      <button class="flag-btn ${AppState.selectedRedFlags.includes(f.id) ? 'checked red' : ''}"
              data-id="${f.id}" onclick="toggleFlag('red','${f.id}')">
        ${AppState.selectedRedFlags.includes(f.id) ? '✅ ' : ''}${f.text}
        <br><span class="flag-cond">${f.cond}</span>
      </button>
    `).join('');
  } catch(e) { console.error(e); }

  // 黄旗
  try {
    const resp = await fetch('/api/yellowflags');
    const data = await resp.json();
    document.getElementById('yellow-flags-list').innerHTML = data.flags.map(f => `
      <button class="flag-btn ${AppState.selectedYellowFlags.includes(f.id) ? 'checked yellow' : ''}"
              data-id="${f.id}" onclick="toggleFlag('yellow','${f.id}')">
        ${AppState.selectedYellowFlags.includes(f.id) ? '✅ ' : ''}${f.label}
      </button>
    `).join('');
  } catch(e) { console.error(e); }
}

function toggleFlag(type, id) {
  const arr = type === 'red' ? 'selectedRedFlags' : 'selectedYellowFlags';
  const idx = AppState[arr].indexOf(id);
  if (idx >= 0) AppState[arr].splice(idx, 1);
  else AppState[arr].push(id);
  initAssessment();
}

function updateVASDisplay() {
  const val = AppState.currentVAS;
  const el = document.getElementById('vas-value');
  el.textContent = val;
  el.style.color = val >= 7 ? '#dc2626' : val >= 4 ? '#f59e0b' : '#10b981';
}

async function doAssess() {
  AppState.currentVAS = parseInt(document.getElementById('vas-slider').value);
  AppState.selectedCondition = document.querySelector('.condition-btn.selected')?.dataset.cond || 'clbp';

  const resp = await fetch('/api/assess', {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify({
      vas: AppState.currentVAS,
      condition: AppState.selectedCondition,
      redFlags: AppState.selectedRedFlags,
      yellowFlags: AppState.selectedYellowFlags,
      painSite: document.getElementById('pain-site').value,
    }),
  });
  const result = await resp.json();
  AppState.assessResult = result;

  // 急诊?
  if (result.hasEmergency) {
    document.getElementById('emergency-banner').style.display = 'block';
    document.getElementById('emergency-msg').innerHTML =
      `<h2>${result.riskEmoji} 急症警告</h2><p>${result.emergencyMessage}</p>`;
  } else {
    document.getElementById('emergency-banner').style.display = 'none';
  }

  // 显示结果
  const out = document.getElementById('assess-result');
  out.style.display = 'block';
  out.style.borderLeft = `4px solid ${result.riskColor}`;
  out.innerHTML = `
    <div style="text-align:center;margin-bottom:12px">
      <div style="font-size:48px">${result.riskEmoji}</div>
      <h2 style="color:${result.riskColor}">${result.riskLevel === 'low' ? '可以开始家庭康复' : result.riskLevel === 'moderate' ? '建议咨询医生后开始' : '建议立即就医评估'}</h2>
    </div>
    <p style="font-size:13px;line-height:2"><b>疼痛:</b> VAS ${result.vas}/10 | <b>部位:</b> ${result.painSite || '未指定'}</p>
    <p style="font-size:13px"><b>红旗:</b> ${result.redCount}个 | <b>黄旗:</b> ${result.yellowCount}个</p>
    <p style="font-size:13px;margin-top:8px;color:${result.riskColor};font-weight:600">${result.recommendation}</p>
    ${!result.hasEmergency ? `
    <div style="margin-top:12px">
      <h4 style="font-size:13px;font-weight:700">📋 推荐必读卡片</h4>
      ${(result.mandatoryCards||[]).map(c => `<p style="font-size:12px;padding:4px 0">⭐ ${c.name}</p>`).join('')}
      <button class="btn btn-primary" style="width:100%;margin-top:8px" onclick="switchTab('plan')">
        📋 生成我的28天康复方案 →
      </button>
    </div>` : ''}
  `;
  out.scrollIntoView({behavior:'smooth'});
}

// ═══════════════════════════════
// Tab 2: 方案
// ═══════════════════════════════
async function generatePlan() {
  if (!AppState.assessResult) {
    alert('请先在"评估"页完成评估');
    switchTab('assess');
    return;
  }

  const out = document.getElementById('plan-output');
  out.innerHTML = '<div class="card" style="text-align:center"><p>🤖 AI正在为你生成28天渐进方案...</p></div>';

  const resp = await fetch('/api/plan', {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify({ condition: AppState.assessResult.condition }),
  });
  const plan = await resp.json();
  AppState.currentPlan = plan;

  out.innerHTML = `
    <div class="card" style="background:var(--primary-light)">
      <h3>✅ 方案已生成</h3>
      <p style="font-size:12px;color:var(--muted)">${plan.totalCards}张卡片 · 28天渐进</p>
      <p style="font-size:11px;color:var(--warning);margin-top:4px">⚡ ${plan.rule}</p>
    </div>
    ${plan.schedule.filter(d => d.dayOfWeek === new Date().getDay() || d.day === 1).slice(0,7).map(day => `
    <div class="plan-day animate-in">
      <div class="plan-day-header">
        <span class="plan-day-num">📅 第${day.day}天 (W${day.week})</span>
        ${day.day === 1 ? '<span class="intensity-tag" style="background:var(--success-light);color:var(--success)">🟢 起始</span>' :
          day.week === 4 ? '<span class="intensity-tag" style="background:var(--primary-light);color:var(--primary)">🏆 进阶</span>' : ''}
      </div>
      ${day.items.map(it => `
      <div class="plan-item">
        <b>${it.name}</b> · ${it.setsReps || '按耐受'}
        ${it.intensity ? `<span class="intensity-tag" style="font-size:10px">${it.intensity}</span>` : ''}
      </div>`).join('')}
      ${day.education ? `<div class="plan-item" style="color:var(--primary)">📖 ${day.education.name}</div>` : ''}
    </div>`).join('')}
    <div class="card" style="text-align:center">
      <p style="font-size:12px;color:var(--muted)">显示首周方案 · 完整28天方案已存储</p>
      <button class="btn btn-primary" onclick="switchTab('train')">🏃 开始今日训练 →</button>
    </div>
  `;
  out.scrollIntoView({behavior:'smooth'});
}

// ═══════════════════════════════
// Tab 3: 训练 (SVG动画)
// ═══════════════════════════════
async function initExerciseSelector() {
  try {
    const resp = await fetch('/api/exercises');
    const data = await resp.json();
    const sel = document.getElementById('exercise-select');
    sel.innerHTML = '<option value="">-- 选择运动 --</option>' +
      data.exercises.map(e => `<option value="${e.id}">🏃 ${e.name}</option>`).join('');
  } catch(e) { console.error(e); }
}

function initAnimation() {
  if (!SVGAnimationEngine.container || !document.getElementById('animation-stage').children.length) {
    SVGAnimationEngine.init('animation-stage');
  }
}

async function loadExerciseDemo() {
  const id = document.getElementById('exercise-select').value;
  if (!id) return;

  initAnimation();
  const ex = await SVGAnimationEngine.loadExercise(id);
  if (!ex) return;

  document.getElementById('exercise-info').style.display = 'block';
  document.getElementById('ex-name').textContent = '🏃 ' + ex.name;
  document.getElementById('ex-category').textContent = ex.category;
  document.getElementById('ex-bodypart').textContent = ex.bodyPart;
  document.getElementById('ex-dose').textContent = ex.setsReps;
  document.getElementById('ex-freq').textContent = ex.frequency;
  document.getElementById('ex-painrule').textContent = ex.painRule;

  if (ex.redFlags?.length) {
    document.getElementById('ex-redflags-container').style.display = 'block';
    document.getElementById('ex-redflags').textContent = ex.redFlags.join(' · ');
  } else {
    document.getElementById('ex-redflags-container').style.display = 'none';
  }

  // 记录完成
  AppState.completedExercises.push({ id, date: new Date().toISOString() });
  localStorage.setItem('msk_completed', JSON.stringify(AppState.completedExercises));
  updateAdherence();

  SVGAnimationEngine.play();
}

// ═══════════════════════════════
// Tab 4: 进展
// ═══════════════════════════════
function logPain() {
  const vas = prompt('今日疼痛VAS (0-10):', String(AppState.currentVAS));
  if (vas === null) return;
  const score = parseInt(vas);
  if (isNaN(score) || score < 0 || score > 10) return;

  AppState.painLog.push({ date: new Date().toISOString().slice(0,10), vas: score });
  localStorage.setItem('msk_pain_log', JSON.stringify(AppState.painLog));
  document.getElementById('today-vas').textContent = score;
  document.getElementById('today-vas').style.color =
    score >= 7 ? '#dc2626' : score >= 4 ? '#f59e0b' : '#10b981';
  drawPainChart();
}

function drawPainChart() {
  const canvas = document.getElementById('pain-chart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  const log = AppState.painLog.slice(-7);

  ctx.clearRect(0, 0, w, h);

  // 背景网格
  ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 0.5;
  for (let i = 0; i <= 10; i++) {
    const y = 20 + (h - 40) * i / 10;
    ctx.beginPath(); ctx.moveTo(30, y); ctx.lineTo(w - 20, y); ctx.stroke();
  }

  if (log.length < 2) {
    ctx.fillStyle = '#94a3b8'; ctx.font = '13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('记录两天以上可以看到趋势', w/2, h/2);
    return;
  }

  // 数据点
  const padL = 40, padR = 30, padT = 25, padB = 30;
  const plotW = w - padL - padR, plotH = h - padT - padB;

  // 连线
  ctx.strokeStyle = '#4f46e5'; ctx.lineWidth = 2.5;
  ctx.beginPath();
  log.forEach((d, i) => {
    const x = padL + (plotW * i / (log.length - 1 || 1));
    const y = padT + plotH - (plotH * d.vas / 10);
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });
  ctx.stroke();

  // 渐变填充
  ctx.lineTo(padL + plotW * (log.length - 1) / (log.length - 1 || 1), padT + plotH);
  ctx.lineTo(padL, padT + plotH);
  ctx.closePath();
  const grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
  grad.addColorStop(0, 'rgba(79,70,229,.2)'); grad.addColorStop(1, 'rgba(79,70,229,.02)');
  ctx.fillStyle = grad; ctx.fill();

  // 数据点
  log.forEach((d, i) => {
    const x = padL + (plotW * i / (log.length - 1 || 1));
    const y = padT + plotH - (plotH * d.vas / 10);
    ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fillStyle = d.vas >= 7 ? '#dc2626' : d.vas >= 4 ? '#f59e0b' : '#10b981';
    ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();

    // 日期标签
    ctx.fillStyle = '#64748b'; ctx.font = '9px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(d.date.slice(5), x, h - 8);

    // VAS值
    ctx.fillStyle = '#1e293b'; ctx.font = 'bold 10px sans-serif';
    ctx.fillText(d.vas, x, y - 10);
  });

  // Y轴标签
  ctx.fillStyle = '#94a3b8'; ctx.font = '9px sans-serif'; ctx.textAlign = 'right';
  [0,5,10].forEach(v => {
    const y = padT + plotH - (plotH * v / 10);
    ctx.fillText(v, padL - 8, y + 3);
  });
}

function updateAdherence() {
  const comp = AppState.completedExercises;
  const today = new Date().toISOString().slice(0, 10);
  const todayCount = comp.filter(e => e.date?.startsWith(today)).length;
  const weekCount = comp.filter(e => {
    const d = new Date(e.date); const now = new Date();
    return (now - d) < 7 * 86400000;
  }).length;

  document.getElementById('adherence-stats').innerHTML = `
    <div style="display:flex;justify-content:space-around;text-align:center">
      <div><div style="font-size:32px;font-weight:800;color:var(--primary)">${todayCount}</div>
        <div style="font-size:11px;color:var(--muted)">今日完成</div></div>
      <div><div style="font-size:32px;font-weight:800;color:var(--success)">${weekCount}</div>
        <div style="font-size:11px;color:var(--muted)">本周累计</div></div>
      <div><div style="font-size:32px;font-weight:800;color:var(--warning)">${comp.length}</div>
        <div style="font-size:11px;color:var(--muted)">总计</div></div>
    </div>
  `;
}

// ═══════════════════════════════
// Tab 5: 学习 (母卡)
// ═══════════════════════════════
async function filterCards(condition) {
  document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
  document.querySelector(`.chip[onclick*="${condition}"]`)?.classList.add('active');

  const out = document.getElementById('cards-output');
  out.innerHTML = '<p style="text-align:center;color:var(--muted);padding:20px">加载中...</p>';

  // 使用评估API获取卡片
  try {
    const resp = await fetch('/api/assess', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({
        vas: 5,
        condition: condition === 'all' ? AppState.selectedCondition : condition,
        redFlags: [], yellowFlags: [],
      }),
    });
    const data = await resp.json();
    const allCards = data.cards || [];

    out.innerHTML = allCards.map(c => `
      <div class="knowledge-card ${c.mandatory ? 'mandatory' : ''} animate-in">
        <div class="card-header">
          <span class="card-id">${c.id}</span>
          <span class="card-name">${c.mandatory ? '⭐ ' : ''}${c.name}</span>
          <div>
            ${c.mandatory ? '<span class="badge badge-mandatory">强制</span> ' : ''}
            <span class="badge ${c.user === 'family' ? 'badge-family' : 'badge-patient'}">${c.user === 'family' ? '👨‍👩‍👧 家属' : c.user === 'both' ? '👤👨‍👩‍👧 通用' : '👤 患者'}</span>
          </div>
        </div>
        <p class="card-content">${c.content?.slice(0, 200)}${c.content?.length > 200 ? '...' : ''}</p>
        ${c.painRule ? `<p style="font-size:11px;color:var(--warning);margin-top:4px">⚡ ${c.painRule}</p>` : ''}
      </div>
    `).join('');

  } catch(e) {
    out.innerHTML = '<p style="text-align:center;color:var(--muted)">加载失败</p>';
  }
}

// 初始加载默认卡片
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => filterCards('all'), 500);
});
