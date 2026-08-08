"""
肌骨家庭康复 AI 方案生成系统
=============================
基于163个循证知识文件 + DeepSeek/GPT API
输入: 患者评估数据
输出: 完整康复方案 (含循证引用)
"""

import os, json, re, sqlite3
from datetime import datetime, timedelta
from flask import Flask, request, jsonify, render_template_string

app = Flask(__name__)
KB = os.path.join(os.path.dirname(__file__), 'references', 'knowledge')
API_KEY = os.environ.get('DEEPSEEK_KEY', '')

# ═══════════════════ 加载知识库 ═══════════════════
def load_kb(*paths):
    """加载知识文件，返回拼接文本"""
    result = []
    for p in paths:
        full = os.path.join(KB, p) if not os.path.isabs(p) else p
        if os.path.exists(full):
            with open(full, 'r', encoding='utf-8') as f:
                content = f.read()
                # 只取前3000字符，避免token超限
                result.append(f"\n### {p}\n{content[:3000]}")
    return '\n'.join(result)

# 核心知识上下文（控制token用量）
CORE_KB = load_kb(
    'clinical-decision-guide.md',
    'exercise-therapy-evidence.md',
    'nice-ng59-low-back-pain.md',
    'osteoarthritis-management.md',
    'frozen-shoulder-guide.md',
    'china-msk-pain-consensus.md',
    'red-flags-screening.md',
    'yellow-flags-screening.md',
    'pain-differential-diagnosis.md',
    'fear-avoidance-model.md',
    'biopsychosocial-model.md',
)

SYSTEM_PROMPT = f"""你是资深肌骨康复物理治疗师，专门为患者制定个体化家庭康复方案。

## 必须遵守的铁律
1. 运动处方必须包含FITT-VP六要素（频率/强度/时间/类型/总量/进展）
2. 任何运动必须附疼痛可接受规则：运动中≤5/10，24h回基线
3. 禁止建议卧床休息作为治疗。导向"保持活动"
4. 禁止从影像学发现推断疼痛来源（铁律59）
5. 不推荐/不反对药物和手术，只提供"该问医生什么"（铁律63）
6. 慢性疼痛≠心理问题，疼痛是真实的（铁律64）
7. 减重以功能为目标（铁律65）
8. 输出必须有循证引用标注 [来源文件名]
9. 不下诊断，用"符合/提示/需进一步评估"

## 循证知识库
{CORE_KB[:8000]}

## 输出格式要求
生成完整康复方案，必须包含：
1. 🚩 红旗状态 + 🟡 黄旗摘要
2. 🎯 功能诊断 + ICF编码
3. 🏃 FITT-VP运动处方（分W1-W4四阶段）
4. 📖 患者教育要点（PNE框架）
5. 🏠 家庭自我管理
6. 📅 随访计划 + SMART目标
7. 📚 循证引用列表
"""

# ═══════════════════ LLM 调用 ═══════════════════
def call_llm(user_msg, api_key=None):
    """调用DeepSeek API生成方案"""
    key = api_key or API_KEY
    if not key:
        return None, "请配置DeepSeek API Key"

    import requests
    try:
        resp = requests.post(
            "https://api.deepseek.com/v1/chat/completions",
            headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"},
            json={
                "model": "deepseek-chat",
                "messages": [
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": user_msg}
                ],
                "temperature": 0.3,
                "max_tokens": 4000,
            },
            timeout=60
        )
        if resp.status_code == 200:
            return resp.json()['choices'][0]['message']['content'], None
        return None, f"API错误 {resp.status_code}: {resp.text[:200]}"
    except Exception as e:
        return None, str(e)

# ═══════════════════ 知识库方案生成（无API时的备用） ═══════════════════
def kb_fallback(condition, vas, site, duration, reds, yellows):
    """纯知识库方案生成——不依赖LLM"""
    plans = {
        'clbp': {
            'goals': ['VAS降至≤3/10', 'ODI降至<20%', '恢复日常活动无限制', '建立长期自我管理策略'],
            'w1': [
                {'ex':'猫牛式','freq':'每天2-3次','sets':'10次×2组','intensity':'无痛范围','note':'四足跪姿,吸气下沉抬头,呼气拱背低头'},
                {'ex':'骨盆卷动','freq':'每天2-3次','sets':'12次×3组','intensity':'轻度','note':'仰卧屈膝,骨盆后倾腰贴垫'},
                {'ex':'腹横肌激活','freq':'每天3-4次','sets':'10次×10秒','intensity':'等长收缩','note':'仰卧,肚脐向脊柱方向内收,保持呼吸'},
            ],
            'w2': "W2: 增加次数至15次×3组,加入鸟狗式、死虫式",
            'w3': "W3: 加入桥式、侧桥(膝撑),核心稳定进阶",
            'w4': "W4: 加入浅蹲、坐-站练习,功能训练,步行20-30min/天",
            'edu': "PNE: ①影像退变=头发变白,正常老化②卧床>2天有害③'更疼'≠'又伤到了'④保持活动,避免恐惧回避",
            'source': ['clinical-decision-guide.md','exercise-therapy-evidence.md','nice-ng59-low-back-pain.md','fear-avoidance-model.md']
        },
        'np': {
            'goals': ['VAS降至≤2/10','NDI降至<15%','恢复颈部全范围无痛活动','纠正姿势习惯'],
            'w1': [{'ex':'收下巴','freq':'每1-2h做一组','sets':'10次×3组','intensity':'无痛','note':'坐直,下巴水平后移,幅度很小'},{'ex':'肩胛后缩','freq':'每天2-3次','sets':'15次×2组','intensity':'轻度','note':'两侧肩胛向脊柱中线夹紧'},{'ex':'上斜方肌拉伸','freq':'每天3-4次','sets':'30秒×3次/侧','intensity':'牵拉3-5/10','note':'头侧屈,对侧肩下沉'}],
            'w2':'W2: 加入颈深屈肌耐力训练(压力生物反馈20-30mmHg),增加肩胛稳定',
            'w3':'W3: 加入弹力带划船、墙上滑行,肩胛控制进阶',
            'w4':'W4: 姿势纠正整合,工作站位/坐位人体工学,维持期自我管理',
            'edu':'PNE: ①低头≠颈痛唯一原因②定期换姿势>一直保持"正确姿势"③脖子最好的姿势=下一个姿势',
            'source':['clinical-decision-guide.md','exercise-therapy-evidence.md','frozen-shoulder-guide.md']
        },
        'koa': {
            'goals': ['VAS降至≤3/10','WOMAC改善≥30%','恢复独立上下楼','延迟/避免关节置换'],
            'w1': [{'ex':'坐位伸膝','freq':'每天1-2次','sets':'15次×3组','intensity':'无痛','note':'缓慢伸膝至水平,绷紧大腿3秒'},{'ex':'直腿抬高','freq':'每天1-2次','sets':'15次×3组','intensity':'轻度','note':'仰卧,一腿伸直抬至对侧膝高度'},{'ex':'腘绳肌拉伸','freq':'每天2次','sets':'30秒×3次/侧','intensity':'牵拉3-5/10','note':'仰卧毛巾套脚,直腿向天花板拉'}],
            'w2':'W2: 加入浅蹲30-45°、靠墙静蹲,增加股四头肌耐力',
            'w3':'W3: 加入蚌式开合、桥式,臀肌强化;步行15-20min',
            'w4':'W4: 固定自行车/水中运动,神经肌肉训练(W4:平衡板/单腿站立)',
            'edu':'PNE: ①"软骨磨没了"—大多数人没那么严重②"少动省着用"—错!运动给软骨营养③运动+减重+教育=一线治疗。每减1kg膝负荷减3-4kg',
            'source':['osteoarthritis-management.md','exercise-therapy-evidence.md','clinical-decision-guide.md']
        },
        'sp': {
            'goals': ['VAS降至≤2/10','DASH降至<20%','恢复肩关节全范围活动','恢复日常过顶活动'],
            'w1':[{'ex':'钟摆运动','freq':'每天2-3次','sets':'30秒×3组','intensity':'无痛','note':'弯腰手臂悬垂轻轻画圈'},{'ex':'肩胛后缩','freq':'每天2-3次','sets':'15次×3组','intensity':'轻度','note':'两侧肩胛向中线夹紧'},{'ex':'墙上滑行','freq':'每天2次','sets':'10次×2组','intensity':'无痛最高点','note':'背靠墙手臂贴墙上滑'}],
            'w2':'W2: 加入弹力带外旋/内旋、等长肩袖收缩',
            'w3':'W3: 加入睡眠者拉伸、肩胛稳定进阶',
            'w4':'W4: 功能训练,弹力带划船,渐进回到日常活动',
            'edu':'PNE: ①大多数肩痛不需要手术②冻结肩:急性期疼痛管理,冻结期渐进ROM,恢复期强化③不要完全不活动→不活动=冻结',
            'source':['frozen-shoulder-guide.md','exercise-therapy-evidence.md','clinical-decision-guide.md']
        },
    }
    base = plans.get(condition, plans['clbp'])
    red_flags_text = ", ".join(reds) if reds else "无"
    yellow_flags_text = ", ".join(yellows) if yellows else "无"

    return f"""# 🦴 肌骨家庭康复方案（知识库生成）

## 🚩 红旗状态
已排查: {red_flags_text}
状态: {'🚨 检测到红旗信号，建议就医评估' if reds else '✅ 未检测到红旗'}

## 🟡 黄旗摘要
已排查: {yellow_flags_text}
{'⚠️ ≥2项黄旗阳性，方案纳入PNE+CBT原则' if len(yellows)>=2 else '风险可控'}

## 📊 评估摘要
- VAS: {vas}/10 | 部位: {site} | 病程: {duration}
- 条件: {condition}

## 🎯 SMART目标
{chr(10).join(f'{i+1}. {g}' for i,g in enumerate(base['goals']))}

## 🏃 FITT-VP运动处方

### W1 (第1-7天): 学习+适应
| 运动 | 频次 | 剂量 | 强度 | 要点 |
|------|------|------|------|------|
{chr(10).join(f"| {e['ex']} | {e['freq']} | {e['sets']} | {e['intensity']} | {e['note']} |" for e in base['w1'])}

⚡ 疼痛规则: 运动中VAS≤5/10,24h内回到基线。第二天仍加重→减量50%

### {base['w2']}
### {base['w3']}
### {base['w4']}

## 📖 患者教育 (PNE框架)
{base['edu']}

## 🏠 家庭自我管理
- 冷/热敷: 急性期冷敷15min,亚急性/慢性可热敷15min
- 记录: 每日记录VAS+完成运动项数
- 红旗: 出现MSK-00-02中任何红旗→立即就医

## 📅 随访
- W1末: 评估疼痛变化+运动耐受
- W4末: 复评VAS+功能量表
- 如4周无改善: 复评+考虑升级

## 📚 循证引用
{chr(10).join(f'- {s}' for s in base['source'])}

---
⚠️ 本方案为AI+知识库辅助生成，需主诊医生核准后使用
📌 如需AI个性化方案（更精准），请配置DeepSeek API Key
"""

# ═══════════════════ 数据库 ═══════════════════
DB = os.path.join(os.path.dirname(__file__), 'ai_rehab.db')
def init_db():
    with sqlite3.connect(DB) as c:
        c.executescript("""
        CREATE TABLE IF NOT EXISTS patients(id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, age INT, gender TEXT, condition TEXT, site TEXT, created TEXT);
        CREATE TABLE IF NOT EXISTS assessments(id INTEGER PRIMARY KEY AUTOINCREMENT, patient_id INT, vas INT, condition TEXT, site TEXT, duration TEXT, reds TEXT, yellows TEXT, notes TEXT, created TEXT);
        CREATE TABLE IF NOT EXISTS plans(id INTEGER PRIMARY KEY AUTOINCREMENT, patient_id INT, assessment_id INT, content TEXT, source TEXT, created TEXT);
        CREATE TABLE IF NOT EXISTS pain_log(id INTEGER PRIMARY KEY AUTOINCREMENT, patient_id INT, date TEXT, vas INT, note TEXT);
        """)
        c.commit()
init_db()

# ═══════════════════ API ═══════════════════
@app.route('/')
def index():
    return render_template_string(HTML)

@app.route('/api/assess', methods=['POST'])
def assess():
    data = request.json
    vas = data.get('vas', 5)
    condition = data.get('condition', 'clbp')
    site = data.get('site', '')
    duration = data.get('duration', '')
    reds = data.get('reds', [])
    yellows = data.get('yellows', [])
    notes = data.get('notes', '')

    # 存储评估
    with sqlite3.connect(DB) as c:
        c.execute("INSERT INTO assessments(patient_id,vas,condition,site,duration,reds,yellows,notes,created) VALUES(?,?,?,?,?,?,?,?,?)",
                  [1, vas, condition, site, duration, json.dumps(reds), json.dumps(yellows), notes, datetime.now().isoformat()])
        c.commit()

    has_emergency = any(r in ['cauda','myelopathy','vertigo','joint_infection'] for r in reds)
    risk = 'high' if has_emergency or len(reds)>=2 else 'moderate' if len(reds)>=1 or len(yellows)>=3 else 'low'

    return jsonify({'risk': risk, 'has_emergency': has_emergency, 'status': 'ok'})

@app.route('/api/plan', methods=['POST'])
def generate_plan():
    data = request.json
    condition = data.get('condition', 'clbp')
    vas = data.get('vas', 5)
    site = data.get('site', '')
    duration = data.get('duration', '未知')
    reds = data.get('reds', [])
    yellows = data.get('yellows', [])
    api_key = data.get('api_key', '')
    use_ai = data.get('use_ai', False)

    # 构建用户提示
    user_msg = f"""请为以下患者生成完整家庭康复方案:

患者信息:
- 主要问题: {condition}
- VAS疼痛评分: {vas}/10
- 疼痛部位: {site}
- 持续时间: {duration}
- 红旗信号: {', '.join(reds) if reds else '无'}
- 黄旗因素: {', '.join(yellows) if yellows else '无'}
- 备注: {data.get('notes', '')}

请按系统提示词格式输出完整方案。"""

    plan_text = None
    source = 'knowledge_base'

    # 尝试AI生成
    if use_ai and api_key:
        plan_text, error = call_llm(user_msg, api_key)
        if plan_text:
            source = 'deepseek_ai'
        else:
            plan_text = kb_fallback(condition, vas, site, duration, reds, yellows)
            plan_text = f"⚠️ AI调用失败({error})\n\n{plan_text}"
    else:
        plan_text = kb_fallback(condition, vas, site, duration, reds, yellows)

    # 存储方案
    with sqlite3.connect(DB) as c:
        c.execute("INSERT INTO plans(patient_id,assessment_id,content,source,created) VALUES(?,?,?,?,?)",
                  [1, 0, plan_text, source, datetime.now().isoformat()])
        c.commit()

    return jsonify({'plan': plan_text, 'source': source})

@app.route('/api/search_kb', methods=['POST'])
def search_kb():
    """搜索知识库"""
    data = request.json
    query = data.get('q', '').lower()
    results = []
    for root, dirs, files in os.walk(KB):
        for f in files:
            if f.endswith('.md'):
                path = os.path.join(root, f)
                try:
                    with open(path, 'r', encoding='utf-8') as fh:
                        content = fh.read()
                        if query in content.lower():
                            # 找匹配行上下文
                            lines = content.split('\n')
                            for i, line in enumerate(lines):
                                if query in line.lower():
                                    ctx = '\n'.join(lines[max(0,i-2):i+3])
                                    results.append({'file': f, 'context': ctx[:500]})
                                    break
                except: pass
    return jsonify({'query': query, 'count': len(results), 'results': results[:10]})

@app.route('/api/history')
def history():
    with sqlite3.connect(DB) as c:
        plans = c.execute("SELECT content,source,created FROM plans ORDER BY created DESC LIMIT 5").fetchall()
        pains = c.execute("SELECT date,vas,note FROM pain_log ORDER BY date DESC LIMIT 30").fetchall()
    return jsonify({
        'plans': [{'content': p[0][:500], 'source': p[1], 'created': p[2]} for p in plans],
        'pains': [{'date': p[0], 'vas': p[1], 'note': p[2]} for p in pains]
    })

@app.route('/api/pain', methods=['POST'])
def log_pain():
    data = request.json
    with sqlite3.connect(DB) as c:
        c.execute("INSERT INTO pain_log(patient_id,date,vas,note) VALUES(?,?,?,?)",
                  [1, datetime.now().strftime('%Y-%m-%d'), data['vas'], data.get('note','')])
        c.commit()
    return jsonify({'status': 'ok'})

# ═══════════════════ 前端 ═══════════════════
HTML = r'''<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>肌骨家庭康复 · AI方案生成</title>
<style>
:root{--p:#6366f1;--pl:#eef2ff;--d:#ef4444;--dl:#fef2f2;--w:#f59e0b;--s:#10b981;--bg:#f1f5f9;--c:#fff;--b:#e2e8f0;--t:#0f172a;--t2:#64748b;--r:10px}
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Microsoft YaHei',sans-serif;background:var(--bg);color:var(--t);line-height:1.7;max-width:800px;margin:0 auto;padding:16px}
h1{font-size:22px;text-align:center;margin:12px 0;color:var(--p)}
h2{font-size:16px;margin:16px 0 8px}
.card{background:var(--c);border-radius:var(--r);padding:16px;margin-bottom:12px;border:1px solid var(--b);box-shadow:0 1px 3px rgba(0,0,0,.04)}
label{display:block;font-size:13px;font-weight:600;margin:8px 0 4px;color:var(--t2)}
select,input[type=text],input[type=number],textarea{width:100%;padding:10px 12px;border:1.5px solid var(--b);border-radius:var(--r);font-size:14px;font-family:inherit;outline:0;background:var(--bg)}
select:focus,input:focus,textarea:focus{border-color:var(--p)}
.row{display:flex;gap:12px}.row>*{flex:1}
.chip{display:inline-flex;align-items:center;gap:4px;padding:6px 14px;margin:3px;border-radius:20px;border:1.5px solid var(--b);font-size:12px;cursor:pointer;transition:.2s;background:var(--c)}
.chip.on{border-color:var(--d);background:var(--dl);color:var(--d)}
.chip.on-y{border-color:var(--w);background:#fffbeb;color:#92400e}
.btn{display:block;width:100%;padding:14px;border:0;border-radius:var(--r);font-size:16px;font-weight:700;cursor:pointer;font-family:inherit;transition:.2s}
.btn-p{background:var(--p);color:#fff}.btn-p:hover{opacity:.9}
.btn-o{background:var(--c);border:2px solid var(--p);color:var(--p);margin-top:8px}
.btn-s{background:var(--s);color:#fff} .btn-s:hover{opacity:.9}
.plan-output{background:var(--c);border-radius:var(--r);padding:24px;margin-top:16px;border:1px solid var(--b);white-space:pre-wrap;font-size:14px;line-height:1.9;max-height:70vh;overflow-y:auto}
.plan-output h1{font-size:20px;color:var(--t);text-align:left;margin:8px 0}
.plan-output h2{font-size:17px;color:var(--p);margin:16px 0 8px;border-bottom:2px solid var(--pl);padding-bottom:4px}
.plan-output h3{font-size:14px;color:var(--t2);margin:12px 0 4px}
.plan-output table{width:100%;border-collapse:collapse;margin:8px 0;font-size:13px}
.plan-output th{background:var(--pl);padding:8px;text-align:left;font-size:12px}
.plan-output td{padding:8px;border-bottom:1px solid var(--b)}
.key-hint{font-size:11px;color:var(--t2);text-align:center;margin:8px 0}
.api-section{padding:12px;background:var(--pl);border-radius:var(--r);margin:8px 0}
.loading{text-align:center;padding:40px;color:var(--p);font-size:18px;font-weight:700}
.loading::after{content:'...';animation:dots 1.5s infinite}
@keyframes dots{0%,20%{content:'.'}40%{content:'..'}60%,100%{content:'...'}}
.source-tag{display:inline-block;padding:2px 10px;border-radius:10px;font-size:11px;font-weight:600;margin:4px}
.source-ai{background:var(--pl);color:var(--p)}
.source-kb{background:#f0fdf4;color:#166534}
pre{background:#1e293b;color:#e2e8f0;padding:12px;border-radius:8px;overflow-x:auto;font-size:12px}
</style>
</head>
<body>
<h1>🦴 肌骨家庭康复 · AI方案生成</h1>
<p style="text-align:center;color:var(--t2);font-size:13px;margin-bottom:16px">
基于163个循证知识文件 + DeepSeek AI · FITT-VP运动处方 · PDEI闭环</p>

<!-- 评估表单 -->
<div class="card" id="assess-card">
  <h2>📋 患者评估</h2>
  <div class="row">
    <div><label>疼痛程度 VAS</label><input type="range" min="0" max="10" value="5" id="vas" oninput="document.getElementById('vas-val').textContent=this.value" style="width:100%"><div style="text-align:center;font-size:28px;font-weight:800;color:var(--w)" id="vas-val">5</div></div>
    <div><label>疼痛部位</label><input type="text" id="site" placeholder="如:下腰部正中、右膝内侧" value="下腰部"></div>
  </div>
  <div class="row">
    <div><label>主要问题</label><select id="condition">
      <option value="clbp">🦴 慢性下背痛 (CLBP)</option><option value="np">🔗 颈痛 (NP)</option>
      <option value="koa">🦵 膝骨关节炎 (KOA)</option><option value="sp">💪 肩痛 (SP)</option>
      <option value="hip">🦿 髋痛</option><option value="ankle">🦶 踝关节</option>
      <option value="fm">⚡ 广泛性疼痛/纤维肌痛</option>
      <option value="mps">🎯 肌筋膜疼痛</option>
    </select></div>
    <div><label>持续时间</label><select id="duration">
      <option value="急性<6周">急性 (&lt;6周)</option><option value="亚急性6-12周">亚急性 (6-12周)</option>
      <option value="慢性>12周" selected>慢性 (&gt;12周)</option><option value="反复发作多年">反复发作多年</option>
    </select></div>
  </div>

  <label>🚩 红旗筛查（必查·可多选）</label>
  <div id="red-chips"></div>

  <label>🟡 黄旗因素（可多选）</label>
  <div id="yellow-chips"></div>

  <label>补充说明（选填）</label>
  <textarea id="notes" rows="2" placeholder="如:既往治疗史、影像学发现、特殊需求..."></textarea>

  <div class="api-section" id="api-section">
    <label>🔑 DeepSeek API Key（可选）</label>
    <input type="password" id="api-key" placeholder="sk-... 填入后启用AI个性化方案" style="font-family:monospace">
    <p class="key-hint">不填=使用知识库方案 | 填了=AI+知识库深度融合生成个性化方案</p>
  </div>

  <button class="btn btn-p" onclick="genPlan(false)">📚 知识库生成方案（即时）</button>
  <button class="btn btn-s" onclick="genPlan(true)" style="margin-top:8px">🤖 AI+知识库深度融合生成方案</button>
</div>

<!-- 方案输出区 -->
<div id="output"></div>

<script>
const RED_FLAGS=[
  {id:'cauda',t:'会阴麻木/尿失禁/双腿无力?',c:'🚨马尾综合征'},{id:'myelopathy',t:'手笨+踩棉花+双手麻?',c:'🚨脊髓病'},
  {id:'fracture',t:'外伤后疼痛?',c:'⚠骨折'},{id:'tumor',t:'静息/夜间痛+体重↓?',c:'⚠肿瘤'},
  {id:'infection',t:'发热+背痛?',c:'⚠感染'},{id:'inflammatory',t:'晨僵>30min+对称性?',c:'炎性关节病'},
  {id:'vertigo',t:'颈部外伤后眩晕/复视?',c:'🚨椎动脉'},{id:'suicide',t:'说想死/自伤?',c:'🔴立即就医'},
];
const YELLOW_FLAGS=[
  {id:'A',t:'灾难化信念'},{id:'B',t:'恐惧回避行为'},{id:'C',t:'情绪低落/抑郁'},
  {id:'D',t:'对康复期望过低'},{id:'E',t:'工作/家庭压力'},{id:'F',t:'过度依赖被动治疗'},
];

let selReds=[], selYellows=[];

function renderChips(){
  document.getElementById('red-chips').innerHTML=RED_FLAGS.map(f=>
    `<span class="chip${selReds.includes(f.id)?' on':''}" onclick="toggleChip('red','${f.id}',this)">${selReds.includes(f.id)?'✅':''} ${f.t}<br><small>${f.c}</small></span>`
  ).join('');
  document.getElementById('yellow-chips').innerHTML=YELLOW_FLAGS.map(f=>
    `<span class="chip${selYellows.includes(f.id)?' on-y':''}" onclick="toggleChip('yellow','${f.id}',this)">${selYellows.includes(f.id)?'✅':''} ${f.t}</span>`
  ).join('');
}
function toggleChip(type,id,el){
  const arr=type==='red'?selReds:selYellows;
  const i=arr.indexOf(id); i>=0?arr.splice(i,1):arr.push(id);
  el.classList.toggle(type==='red'?'on':'on-y');
}
renderChips();

async function genPlan(useAI){
  const apiKey=document.getElementById('api-key').value.trim();
  if(useAI && !apiKey){alert('请先填入DeepSeek API Key');return}

  document.getElementById('assess-card').style.display='none';
  document.getElementById('output').innerHTML='<div class="loading">AI正在分析病情并生成个性化方案</div>';

  const data={
    condition:document.getElementById('condition').value,
    vas:parseInt(document.getElementById('vas').value),
    site:document.getElementById('site').value,
    duration:document.getElementById('duration').value,
    reds:selReds, yellows:selYellows,
    notes:document.getElementById('notes').value,
    use_ai:useAI, api_key:apiKey,
  };

  try{
    const r=await fetch('/api/plan',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
    const d=await r.json();

    let html=`<div class="plan-output">`;
    // Markdown渲染
    let md=d.plan;
    md=md.replace(/^# (.+)/gm,'<h1>$1</h1>');
    md=md.replace(/^## (.+)/gm,'<h2>$1</h2>');
    md=md.replace(/^### (.+)/gm,'<h3>$1</h3>');
    md=md.replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
    md=md.replace(/^- (.+)/gm,'<li>$1</li>');
    md=md.replace(/(<li>.*<\/li>\n?)+/g,'<ul>$&</ul>');
    md=md.replace(/\|(.+)\|/g,function(m){
      if(!m.includes('---')) return m;
      const cells=m.split('|').filter(c=>c.trim()).map(c=>`<td>${c.trim()}</td>`).join('');
      return `<tr>${cells}</tr>`;
    });
    md=md.replace(/\n\n/g,'<br><br>');
    html+=md;
    html+=`</div>`;

    html+=`<div style="text-align:center;margin:12px 0">
      <span class="source-tag ${d.source==='deepseek_ai'?'source-ai':'source-kb'}">${d.source==='deepseek_ai'?'🤖 DeepSeek AI 生成':'📚 知识库生成'}</span>
      <button class="btn btn-o" onclick="genNew()" style="display:inline-block;width:auto;padding:8px 20px;margin:8px">🔄 生成新方案</button>
    </div>`;

    document.getElementById('output').innerHTML=html;
  }catch(e){
    document.getElementById('output').innerHTML=`<div class="card" style="text-align:center;color:var(--d)">❌ 错误: ${e.message}</div>`;
  }
}

function genNew(){
  document.getElementById('output').innerHTML='';
  document.getElementById('assess-card').style.display='block';
}
</script>
</body>
</html>'''

if __name__ == '__main__':
    print(f"🦴 肌骨家庭康复 AI方案生成系统")
    print(f"📍 http://localhost:5000")
    print(f"📚 知识库: 35核心文件 + 128子目录文件")
    print(f"🤖 AI: DeepSeek (需API Key) | 📚 知识库备用方案: 已就绪")
    app.run(debug=False, host='0.0.0.0', port=5050)
