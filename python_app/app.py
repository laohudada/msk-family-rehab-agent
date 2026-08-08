#!/usr/bin/env python3
"""
肌骨家庭康复指导 — Python Web 应用
====================================
Flask 后端: 评估API + 母卡匹配 + 28天方案生成 + 疼痛趋势
含SVG动画演示的运动库
"""

from flask import Flask, render_template, jsonify, request, send_from_directory
import json, os, random
from datetime import datetime, timedelta

app = Flask(__name__, template_folder='templates', static_folder='static')

# ═══════════════════════════════════════
# 数据 — 从现有TS文件移植
# ═══════════════════════════════════════

RED_FLAGS = [
    {"id":"cauda","text":"会阴部/鞍区麻木？大小便失禁或潴留？","cond":"马尾综合征⚠️ 急症!"},
    {"id":"fracture","text":"近期有重大外伤史（摔倒/车祸）？","cond":"骨折⚠️"},
    {"id":"tumor","text":"静息痛/夜间痛加重？不明原因体重下降？","cond":"肿瘤⚠️"},
    {"id":"infection","text":"局部红肿热痛+发热？","cond":"感染⚠️"},
    {"id":"inflammatory","text":"晨僵>30分钟+双侧对称性疼痛？","cond":"炎性关节炎"},
    {"id":"vascular","text":"下肢肿胀+发绀/苍白+皮温变化？","cond":"血管问题⚠️"},
    {"id":"myelopathy","text":"手变笨(扣扣子困难)+走路踩棉花？","cond":"脊髓病⚠️ 急症!"},
    {"id":"vertigo","text":"颈部外伤后眩晕/复视/吞咽困难？","cond":"椎动脉⚠️ 急症!"},
]

YELLOW_FLAGS = [
    {"id":"A","label":"对疼痛的灾难化信念（总觉得会越来越糟）"},
    {"id":"B","label":"回避/恐惧行为（因为怕疼不敢动）"},
    {"id":"C","label":"情绪低落/抑郁"},
    {"id":"D","label":"对康复期望过低（觉得做什么都没用）"},
    {"id":"E","label":"工作/家庭压力大"},
    {"id":"F","label":"过度依赖被动治疗（按摩/理疗）"},
]

CONDITIONS = [
    {"v":"clbp","l":"🦴 慢性下背痛","desc":"腰骶部疼痛>3月,可伴下肢放射"},
    {"v":"np","l":"🔗 颈痛","desc":"颈部疼痛/僵硬,可伴上肢放射/头痛"},
    {"v":"koa","l":"🦵 膝骨关节炎","desc":"膝痛+晨僵<30min+骨擦音+年龄>50"},
    {"v":"sp","l":"💪 肩痛","desc":"肩关节疼痛/活动受限,夜间痛常见"},
    {"v":"hip","l":"🦿 髋痛","desc":"腹股沟/大转子区痛,内旋受限"},
    {"v":"fm","l":"⚡ 广泛性疼痛/纤维肌痛","desc":"全身多处痛+疲劳+睡眠障碍>3月"},
    {"v":"ankle","l":"🦶 踝关节","desc":"踝痛/不稳/跟腱病/足底筋膜炎"},
    {"v":"mps","l":"🎯 肌筋膜疼痛","desc":"局部肌肉激痛点+牵涉痛模式"},
    {"v":"other","l":"📋 其他","desc":"其他肌骨疼痛"},
]

# ═══════════════════════════════════════
# 运动动画数据 — SVG路径 + 动画描述
# ═══════════════════════════════════════

EXERCISE_ANIMATIONS = {
    "cat_cow": {
        "name": "猫牛式 (Cat-Cow)", "category": "rom", "bodyPart": "spine",
        "duration": 8, "setsReps": "10次×2-3组", "frequency": "每天2-3次",
        "painRule": "运动中腰腿痛≤5/10,24h回基线",
        "redFlags": ["腿麻加重","疼痛远端化"],
        "phases": [
            {"name": "牛式(伸展)", "angle": -15, "hold": 2, "description": "吸气,脊柱下沉,抬头,尾骨上翘"},
            {"name": "猫式(屈曲)", "angle": 25, "hold": 2, "description": "呼气,脊柱拱起,低头,尾骨内收"},
        ],
        "svgKey": "spine_flexion"
    },
    "child_pose": {
        "name": "儿童式 (Child's Pose)", "category": "stretch", "bodyPart": "spine",
        "duration": 30, "setsReps": "保持30秒×3次", "frequency": "每天2次",
        "painRule": "保持舒适牵拉感,不痛", "redFlags": [],
        "phases": [{"name": "放松", "angle": 45, "hold": 30, "description": "跪坐,上身趴向大腿,手臂前伸或放体侧"}],
        "svgKey": "forward_fold"
    },
    "chin_tuck": {
        "name": "收下巴 (颈深屈肌激活)", "category": "stabilization", "bodyPart": "cervical",
        "duration": 3, "setsReps": "10次×2-3组", "frequency": "每1-2小时做一组",
        "painRule": "动作中≤5/10", "redFlags": ["手臂麻","眩晕"],
        "phases": [{"name": "收下巴", "angle": 5, "hold": 3, "description": "像乌龟缩脖子,幅度很小,后脑勺轻轻向后平移"}],
        "svgKey": "cervical_retraction"
    },
    "scapular_retraction": {
        "name": "肩胛骨后缩", "category": "stabilization", "bodyPart": "scapula",
        "duration": 3, "setsReps": "12-15次×2-3组", "frequency": "每天2-3次",
        "painRule": "动作中≤5/10", "redFlags": ["手臂放射痛"],
        "phases": [
            {"name": "后缩", "angle": -10, "hold": 2, "description": "两侧肩胛骨向脊柱中间夹紧"},
            {"name": "放松", "angle": 10, "hold": 2, "description": "缓慢回到起始位"},
        ],
        "svgKey": "scapula_retraction"
    },
    "seated_knee_extension": {
        "name": "坐位伸膝 (股四头肌强化)", "category": "strength", "bodyPart": "knee",
        "duration": 4, "setsReps": "15次×2-3组", "frequency": "每周3-5次",
        "painRule": "膝盖痛≤5/10,24h回基线", "redFlags": ["膝盖交锁","关节红肿"],
        "phases": [
            {"name": "伸直", "angle": 0, "hold": 2, "description": "缓慢将小腿伸直,绷紧大腿前侧"},
            {"name": "放下", "angle": 90, "hold": 2, "description": "缓慢放下,不完全放松"},
        ],
        "svgKey": "knee_extension"
    },
    "pendulum": {
        "name": "钟摆运动 (肩关节)", "category": "rom", "bodyPart": "shoulder",
        "duration": 30, "setsReps": "画圈30秒×3组", "frequency": "每天2-3次",
        "painRule": "在无痛范围内活动", "redFlags": ["急性脱位","外伤后剧痛"],
        "phases": [{"name": "钟摆", "angle": 20, "hold": 30, "description": "弯腰,手臂悬垂,轻轻画圈(顺时针+逆时针)"}],
        "svgKey": "pendulum"
    },
    "bridge": {
        "name": "桥式运动 (臀肌+核心)", "category": "strength", "bodyPart": "hip",
        "duration": 4, "setsReps": "12-15次×2-3组", "frequency": "每天1-2次",
        "painRule": "运动中腰≤5/10", "redFlags": ["腿麻","臀区剧痛"],
        "phases": [
            {"name": "抬起", "angle": 0, "hold": 3, "description": "收紧臀部,将骨盆抬离床面,身体成一直线"},
            {"name": "放下", "angle": -20, "hold": 2, "description": "缓慢放下,椎骨一节节着地"},
        ],
        "svgKey": "bridge"
    },
    "clamshell": {
        "name": "蚌式开合 (臀中肌)", "category": "strength", "bodyPart": "hip",
        "duration": 3, "setsReps": "15次×2组/侧", "frequency": "每天1-2次",
        "painRule": "臀部酸胀可接受,髋外侧锐痛停止", "redFlags": ["髋外侧剧痛"],
        "phases": [
            {"name": "打开", "angle": 30, "hold": 2, "description": "侧卧,膝盖打开像蚌壳,脚踝并拢不动"},
            {"name": "合上", "angle": 0, "hold": 2, "description": "缓慢回到起始位"},
        ],
        "svgKey": "clamshell"
    },
    "walking": {
        "name": "平地快走", "category": "aerobic", "bodyPart": "full_body",
        "duration": 1200, "setsReps": "20-30分钟/天", "frequency": "每天1次",
        "painRule": "走路中疼痛≤5/10", "redFlags": ["跛行","腿麻加重"],
        "phases": [{"name": "步行", "angle": 0, "hold": 1200, "description": "自然摆臂,步幅适中,选平地"}],
        "svgKey": "walking"
    },
    "calf_stretch": {
        "name": "腓肠肌拉伸", "category": "stretch", "bodyPart": "ankle",
        "duration": 30, "setsReps": "30秒×3次/侧", "frequency": "每天2-3次",
        "painRule": "牵拉感3-5/10", "redFlags": ["小腿红肿热","单侧肿胀"],
        "phases": [{"name": "拉伸", "angle": 15, "hold": 30, "description": "弓步,后腿伸直,脚跟不离地,身体前倾"}],
        "svgKey": "calf_stretch"
    },
}

# ═══════════════════════════════════════
# API 路由
# ═══════════════════════════════════════

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/assess', methods=['POST'])
def assess():
    """疼痛评估API"""
    data = request.json
    vas = int(data.get('vas', 5))
    condition = data.get('condition', 'clbp')
    red_flags_selected = data.get('redFlags', [])
    yellow_flags_selected = data.get('yellowFlags', [])
    pain_site = data.get('painSite', '')
    pain_desc = data.get('painDesc', '')

    red_count = len(red_flags_selected)
    yellow_count = len(yellow_flags_selected)

    # 急症判定
    emergency_flags = ['cauda','myelopathy','vertigo']
    has_emergency = any(r in emergency_flags for r in red_flags_selected)

    # 风险分层
    if has_emergency or red_count >= 2:
        risk_level, risk_color, risk_emoji = 'high', '#dc2626', '🚨'
        recommendation = '建议立即就医评估，暂不开始家庭康复'
    elif red_count >= 1 or yellow_count >= 3:
        risk_level, risk_color, risk_emoji = 'moderate', '#f59e0b', '⚠️'
        recommendation = '建议咨询医生后再开始家庭康复'
    else:
        risk_level, risk_color, risk_emoji = 'low', '#10b981', '✅'
        recommendation = '可以开始家庭康复，请遵循疼痛可接受规则'

    # 匹配母卡
    cards = get_cards_for_condition(condition)

    return jsonify({
        'vas': vas, 'condition': condition, 'painSite': pain_site,
        'redCount': red_count, 'yellowCount': yellow_count,
        'riskLevel': risk_level, 'riskColor': risk_color, 'riskEmoji': risk_emoji,
        'recommendation': recommendation,
        'hasEmergency': has_emergency,
        'emergencyMessage': get_emergency_message(red_flags_selected) if has_emergency else '',
        'cards': cards[:6],  # Top 6 recommended cards
        'mandatoryCards': [c for c in cards if c.get('mandatory')],
    })

@app.route('/api/plan', methods=['POST'])
def generate_plan():
    """生成28天渐进方案"""
    data = request.json
    condition = data.get('condition', 'clbp')
    cards = get_cards_for_condition(condition)
    exercise_cards = [c for c in cards if c.get('category') in
        ['rom','stretch','stabilization','strength','aerobic','functional','neuromuscular']]
    edu_cards = [c for c in cards if c.get('category') == 'other']

    # 28天编排
    schedule = []
    for day in range(28):
        week = day // 7
        day_of_week = day % 7
        num_exercises = min(2 + week, len(exercise_cards))  # W1:2→W4:5
        day_items = []
        for i in range(min(num_exercises, 4)):
            idx = (day * 3 + i) % len(exercise_cards) if exercise_cards else 0
            item = dict(exercise_cards[idx])
            # 渐进调整
            if week == 0:
                item['intensity'] = '🟢 起始·学习动作'
            elif week == 3:
                item['intensity'] = '🏆 进阶·增加难度'
            day_items.append(item)
        schedule.append({
            'day': day + 1, 'week': week + 1, 'dayOfWeek': day_of_week,
            'items': day_items,
            'education': edu_cards[day % len(edu_cards)] if edu_cards else None,
        })

    return jsonify({
        'condition': condition, 'schedule': schedule,
        'totalDays': 28, 'totalCards': len(cards),
        'rule': '运动中疼痛≤5/10,24h回基线; 每周增幅≤10%',
    })

@app.route('/api/exercises')
def list_exercises():
    """获取所有运动动画"""
    exercises = []
    for key, ex in EXERCISE_ANIMATIONS.items():
        exercises.append({
            'id': key, 'name': ex['name'], 'category': ex['category'],
            'bodyPart': ex['bodyPart'], 'duration': ex['duration'],
            'setsReps': ex['setsReps'], 'frequency': ex['frequency'],
            'painRule': ex['painRule'], 'redFlags': ex['redFlags'],
            'phases': ex['phases'], 'svgKey': ex['svgKey'],
        })
    return jsonify({'exercises': exercises, 'total': len(exercises)})

@app.route('/api/exercise/<exercise_id>')
def get_exercise(exercise_id):
    """获取单个运动详情+动画参数"""
    ex = EXERCISE_ANIMATIONS.get(exercise_id)
    if not ex:
        return jsonify({'error': 'Exercise not found'}), 404
    return jsonify({
        'id': exercise_id, 'name': ex['name'], 'category': ex['category'],
        'bodyPart': ex['bodyPart'], 'duration': ex['duration'],
        'setsReps': ex['setsReps'], 'frequency': ex['frequency'],
        'painRule': ex['painRule'], 'redFlags': ex['redFlags'],
        'phases': ex['phases'], 'svgKey': ex['svgKey'],
    })

@app.route('/api/redflags')
def get_redflags():
    return jsonify({'flags': RED_FLAGS})

@app.route('/api/yellowflags')
def get_yellowflags():
    return jsonify({'flags': YELLOW_FLAGS})

@app.route('/api/conditions')
def get_conditions():
    return jsonify({'conditions': CONDITIONS})

# ═══════════════════════════════════════
# 帮助函数
# ═══════════════════════════════════════

def get_cards_for_condition(condition):
    """从母卡库筛选卡片"""
    # 简化版母卡数据（完整版在 mskMasterCards.ts）
    all_cards = [
        # 通用底盘 (7)
        {"id":"MSK-00-01","name":"开始之前必须知道的六件事","condition":"all","mandatory":True,"category":"other","user":"patient","content":"①影像是这份方案里最大的伤害来源②卧床有害③疼痛≠损伤④运动是一线治疗但必须附疼痛规则⑤药物/注射/手术只提供提问框架⑥家属的过度关切与更差的结局相关"},
        {"id":"MSK-00-02","name":"这些是红旗","condition":"all","mandatory":True,"category":"other","user":"patient","content":"🚨会阴麻木+尿失禁→马尾急症! 🔴发热+背痛→感染 🔴癌症史+新发痛→肿瘤 🔴晨僵>30min→炎性 🚨颈部外伤+眩晕→椎动脉急症"},
        {"id":"MSK-00-03","name":"影像:什么时候该拍","condition":"all","mandatory":True,"category":"other","user":"patient","content":"无红旗时常规MRI不被推荐。无症状者也有很多'异常'。报告上的字眼会加重恐动。该拍时:出现红旗/症状>6周且影响功能/医生认为有必要"},
        {"id":"MSK-00-04","name":"疼，不等于又伤到了","condition":"all","mandatory":False,"category":"other","user":"patient","content":"急性期:疼痛≈损伤。但疼痛>几个月→神经系统变敏感→'更疼'不代表'又伤到了'。就像烟雾报警器:后来烧个吐司也响。理解了这点,'一动就疼'不会被解读为'不要动'——而是'神经系统需要重新训练'"},
        {"id":"MSK-00-05","name":"疼到什么程度可以继续","condition":"all","mandatory":True,"category":"other","user":"patient","content":"运动疼痛可接受规则:①运动中≤5/10②24h内回基线③第二天仍加重→减量50%④连续两周OK→每周+≤10%。这规则不是让你少练——是让你能一直练下去"},
        {"id":"MSK-00-06","name":"从多少开始，加多快","condition":"all","mandatory":False,"category":"other","user":"patient","content":"起始=当前能力的80%。每周增幅≤10%。不要比进度快——要比昨天多坚持一天。进步不是直线——有些周持平,有些退步,都正常"},
        {"id":"MSK-00-07","name":"他不敢动(分级暴露)","condition":"all","mandatory":False,"category":"other","user":"patient","content":"恐动症:越不动→越弱→越疼→越不敢动。打破循环:不是等不疼了再动,而是在可接受疼痛内逐步恢复。分级暴露:把怕的动作切成小到不可怕的步骤"},
        # 腰背痛 (8)
        {"id":"LBP-01","name":"急性腰痛的头两周","condition":"clbp","mandatory":True,"category":"pt","user":"patient","content":"不需要卧床——卧床>1-2天会让恢复变慢。在可耐受范围内保持活动。大多数急性腰痛在2-6周内明显好转。可以做:平地慢走、猫牛式。暂时避免:大重量、快速扭转"},
        {"id":"LBP-02","name":"每天走路","condition":"clbp","mandatory":False,"category":"aerobic","user":"patient","content":"走路是腰痛最安全、证据最充分的有氧运动。从8-10分钟开始,每周+10%。目标:每天20-30分钟。疼痛轻微增加(1-3分)是正常的——神经系统在适应"},
        {"id":"LBP-04","name":"找到你的方向(方向偏好)","condition":"clbp","mandatory":False,"category":"rom","user":"patient","content":"做10次温和弯腰→走路感受。再做10次温和后仰→走路感受。哪个让你感觉好一点——那个就是你现在需要的方向"},
        {"id":"LBP-07","name":"腿麻了","condition":"clbp","mandatory":True,"category":"other","user":"patient","content":"大多数神经根病也是自限性的——6-12周会好转。找到让腿不那么痛的姿势。如果出现:会阴麻木/尿不出来/双腿进行性无力→那是马尾——立即急诊!"},  # Fixed: removed extra }
        # 颈肩 (4)
        {"id":"NECK-03","name":"颈和肩胛的运动","condition":"np","mandatory":False,"category":"rom","user":"patient","content":"收下巴(CcF)、肩胛后缩、上胸椎后仰、缓慢转头。所有动作:慢、不痛、每1-2小时做一组"},
        {"id":"NECK-04","name":"手麻、手笨、走路不稳","condition":"np","mandatory":True,"category":"other","user":"patient","content":"🔴双手麻+扣扣子困难+走路踩棉花→可能是脊髓型颈椎病——不是'落枕',需要MRI。这不是可以观察一下的情况"},
        {"id":"SHO-01","name":"肩膀抬不起来","condition":"sp","mandatory":False,"category":"rom","user":"patient","content":"大多数肩痛不需要手术。钟摆运动、在无痛范围保持活动。如果>6周且功能明显受限→就诊"},
        {"id":"SHO-02","name":"肩痛:该做和不该做","condition":"sp","mandatory":False,"category":"strength","user":"patient","content":"该做:无痛范围活动+肩胛后缩+弹力带+等长收缩。不该做:暴力牵拉+疼痛弧反复练+大重量推举+完全不活动"},
        # 膝 (4)
        {"id":"KOA-01","name":"关于膝盖，你被告知的三件错事","condition":"koa","mandatory":True,"category":"other","user":"patient","content":"①'软骨磨没了'——大多数人没那么严重②'少动省着用'——错!适当负重给软骨营养③'只有换关节'——运动+减重+教育是一线治疗且有效"},
        {"id":"KOA-02","name":"运动就是治疗","condition":"koa","mandatory":False,"category":"strength","user":"patient","content":"坐位伸膝+直腿抬高+浅蹲30-45°+水中运动+平地骑车+快走。运动后轻微肿胀正常,持续肿到第二天→减量"},
        {"id":"KOA-03","name":"少五斤，膝盖轻很多","condition":"koa","mandatory":False,"category":"other","user":"patient","content":"每减1kg=膝盖负荷减3-4kg。减5%体重就能感受差异。以功能为目标——能走多远、上下楼疼不疼——非体重秤数字"},
        # 广泛性疼痛 (2)
        {"id":"CWP-01","name":"到处都疼","condition":"fm","mandatory":False,"category":"other","user":"patient","content":"全身多处痛+疲劳+睡不好→可能是纤维肌痛。不是'想出来的'——是中枢神经系统处理疼痛信号出了问题。治疗存在:分级运动(极少开始)、改善睡眠、CBT"},
        {"id":"CWP-02","name":"睡眠是止痛药","condition":"fm","mandatory":False,"category":"other","user":"patient","content":"固定入睡起床时间+睡前1h关屏幕+下午后不喝咖啡+躺下30min睡不着起来做安静的事。改善睡眠本身就有止痛效果"},
        # 照护 (2)
        {"id":"F-01","name":"家属能做的和不能做的","condition":"all","mandatory":False,"category":"other","user":"family","content":"该做:相信他的疼痛+支持他保持活动+照顾自己。不该做:反复问'疼不疼'+抢着帮忙+劝他'别动'+替他翻译症状——这些出于爱的行为与更差的结局相关"},
        {"id":"F-02","name":"老年人的疼痛","condition":"all","mandatory":True,"category":"other","user":"both","content":"不需要'忍'——疼痛可以管理。运动仍有效且安全——即使80岁开始。从坐着的运动开始。防跌倒是第一位"},
    ]

    matching = [c for c in all_cards if c['condition'] in [condition, 'all']]
    matching.sort(key=lambda c: (not c['mandatory'], c['id']))
    return matching

def get_emergency_message(red_flags):
    """获取急症信息"""
    msgs = {
        'cauda': '🚨 马尾综合征疑似 — 这是以小时计的手术窗口，请立即前往急诊！',
        'myelopathy': '🚨 脊髓型颈椎病疑似 — 需要立即就医评估，可能需要MRI和脊柱外科会诊',
        'vertigo': '🚨 椎动脉问题疑似 — 请制动颈部并立即就医，禁止自行活动颈部',
    }
    for f in red_flags:
        if f in msgs:
            return msgs[f]
    return '🔴 检测到红旗信号，建议立即就医评估'

# ═══════════════════════════════════════
# 短视频生成 API
# ═══════════════════════════════════════

import sys
REHAB_VIDEO_SCRIPTS = os.path.join(
    os.path.dirname(__file__), '..', '..', '.agents', 'skills', 'rehab-video', 'scripts'
)
if os.path.exists(REHAB_VIDEO_SCRIPTS):
    sys.path.insert(0, REHAB_VIDEO_SCRIPTS)

# 视频输出根目录
VIDEO_OUTPUT_DIR = os.path.join(os.path.dirname(__file__), 'static', 'videos')
os.makedirs(VIDEO_OUTPUT_DIR, exist_ok=True)


@app.route('/api/cards/<card_id>/video-script')
def get_card_video_script(card_id):
    """获取指定母卡的视频脚本 JSON（分镜+旁白+字幕）"""
    try:
        from card_to_video import card_to_video_script, script_to_dict

        # 从母卡库查找卡片
        card = None
        for c in get_cards_for_condition('all'):
            if c['id'] == card_id:
                card = c
                break
        if not card:
            # 也搜索特定condition
            for cond in ['clbp', 'np', 'koa', 'sp', 'fm']:
                for c in get_cards_for_condition(cond):
                    if c['id'] == card_id:
                        card = c
                        break
                if card:
                    break

        if not card:
            return jsonify({"error": f"卡片 {card_id} 未找到"}), 404

        aspect = request.args.get('aspect', '16:9')
        script = card_to_video_script(card, aspect_ratio=aspect)
        return jsonify(script_to_dict(script))

    except ImportError as e:
        return jsonify({"error": f"视频模块未安装: {e}"}), 500
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/cards/<card_id>/video')
def get_card_video(card_id):
    """获取已渲染的最终视频文件"""
    card_dir = os.path.join(VIDEO_OUTPUT_DIR, card_id)
    final_path = os.path.join(card_dir, 'output_final.mp4')

    if os.path.exists(final_path):
        return send_from_directory(card_dir, 'output_final.mp4',
                                   mimetype='video/mp4',
                                   as_attachment=False)
    return jsonify({
        "error": f"视频尚未生成: {card_id}",
        "hint": "请先调用 POST /api/cards/{card_id}/render 生成视频"
    }), 404


@app.route('/api/cards/<card_id>/preview')
def get_card_video_preview(card_id):
    """获取视频的 HTML 播放器"""
    card_dir = os.path.join(VIDEO_OUTPUT_DIR, card_id)
    html_path = os.path.join(card_dir, 'player.html')

    if os.path.exists(html_path):
        return send_from_directory(card_dir, 'player.html')
    return jsonify({"error": f"视频预览尚未生成: {card_id}"}), 404


@app.route('/api/videos')
def list_videos():
    """列出所有已渲染的视频"""
    videos = []
    if os.path.exists(VIDEO_OUTPUT_DIR):
        for card_id in os.listdir(VIDEO_OUTPUT_DIR):
            card_dir = os.path.join(VIDEO_OUTPUT_DIR, card_id)
            if not os.path.isdir(card_dir):
                continue
            final_path = os.path.join(card_dir, 'output_final.mp4')
            script_path = os.path.join(card_dir, 'video_script.json')

            video_info = {"id": card_id, "ready": os.path.exists(final_path)}
            if os.path.exists(script_path):
                try:
                    with open(script_path, 'r', encoding='utf-8') as f:
                        script = json.load(f)
                    video_info["title"] = script.get("title", card_id)
                    video_info["duration_sec"] = script.get("total_duration_sec", 0)
                    video_info["scenes"] = len(script.get("scenes", []))
                except Exception:
                    video_info["title"] = card_id

            if os.path.exists(final_path):
                video_info["size_mb"] = round(os.path.getsize(final_path) / (1024 * 1024), 1)
                video_info["url"] = f"/api/cards/{card_id}/video"
                video_info["preview_url"] = f"/api/cards/{card_id}/preview"

            videos.append(video_info)

    videos.sort(key=lambda v: v["id"])
    return jsonify({"videos": videos, "count": len(videos), "total_ready": sum(1 for v in videos if v["ready"])})


@app.route('/api/cards/<card_id>/render', methods=['POST'])
def render_card_video(card_id):
    """触发视频渲染（同步，约30-60秒）"""
    try:
        from card_to_video import card_to_video_script

        # 查找卡片
        card = None
        for c in get_cards_for_condition('all'):
            if c['id'] == card_id:
                card = c
                break
        if not card:
            for cond in ['clbp', 'np', 'koa', 'sp', 'fm']:
                for c in get_cards_for_condition(cond):
                    if c['id'] == card_id:
                        card = c
                        break
                if card:
                    break

        if not card:
            return jsonify({"error": f"卡片 {card_id} 未找到"}), 404

        # 将卡片写入临时 JSON
        import tempfile
        card_dir = os.path.join(VIDEO_OUTPUT_DIR, card_id)
        os.makedirs(card_dir, exist_ok=True)
        card_json_path = os.path.join(card_dir, f"{card_id}.json")
        with open(card_json_path, 'w', encoding='utf-8') as f:
            json.dump(card, f, ensure_ascii=False)

        # 调用渲染脚本
        render_script = os.path.join(REHAB_VIDEO_SCRIPTS, 'render_video.py')
        if not os.path.exists(render_script):
            return jsonify({"error": "渲染脚本未找到"}), 500

        aspect = request.json.get('aspect', '16:9') if request.is_json else '16:9'

        result = __import__('subprocess').run(
            [sys.executable, render_script, card_json_path,
             '--output-dir', card_dir, '--aspect', aspect],
            capture_output=True, text=True, timeout=300
        )

        final_path = os.path.join(card_dir, 'output_final.mp4')
        if os.path.exists(final_path):
            return jsonify({
                "id": card_id,
                "name": card['name'],
                "status": "rendered",
                "video_url": f"/api/cards/{card_id}/video",
                "preview_url": f"/api/cards/{card_id}/preview",
                "size_mb": round(os.path.getsize(final_path) / (1024 * 1024), 1),
            })
        else:
            return jsonify({
                "id": card_id,
                "status": "failed",
                "output": result.stdout[-500:] if result.stdout else '',
                "error": result.stderr[-500:] if result.stderr else '',
            }), 500

    except __import__('subprocess').TimeoutExpired:
        return jsonify({"error": "渲染超时（超过5分钟）"}), 504
    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == '__main__':
    print("🦴 肌骨家庭康复指导应用启动中...")
    print("📍 访问: http://localhost:5000")
    print("🎬 视频API: /api/videos | /api/cards/<id>/video")
    app.run(debug=True, host='0.0.0.0', port=5000)
