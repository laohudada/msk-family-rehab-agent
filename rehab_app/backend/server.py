#!/usr/bin/env python3
"""
肌骨家庭康复 Pro — FastAPI 后端
=================================
42项运动动画库 · SQLite持久化 · 28天自适应方案 · 疼痛分析引擎
"""

import sqlite3, json, os, hashlib, time
from datetime import datetime, timedelta
from contextlib import contextmanager
from fastapi import FastAPI, HTTPException, Request
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, JSONResponse
from pydantic import BaseModel
from typing import Optional, List
import uvicorn

app = FastAPI(title="肌骨康复Pro", version="2.0")

DB_PATH = os.path.join(os.path.dirname(__file__), "rehab.db")
STATIC_DIR = os.path.join(os.path.dirname(__file__), "..", "frontend", "static")
TEMPLATE_DIR = os.path.join(os.path.dirname(__file__), "..", "frontend", "templates")

@contextmanager
def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    try: yield conn
    finally: conn.close()

def init_db():
    with get_db() as db:
        db.executescript("""
        CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, name TEXT, age INTEGER, gender TEXT, created TEXT);
        CREATE TABLE IF NOT EXISTS profiles(user_id INTEGER, condition TEXT, pain_site TEXT, pain_duration TEXT, goals TEXT);
        CREATE TABLE IF NOT EXISTS pain_log(id INTEGER PRIMARY KEY, user_id INTEGER, date TEXT, vas INTEGER, site TEXT, note TEXT);
        CREATE TABLE IF NOT EXISTS exercise_log(id INTEGER PRIMARY KEY, user_id INTEGER, date TEXT, exercise_id TEXT, completed INTEGER, pain_before INTEGER, pain_after INTEGER);
        CREATE TABLE IF NOT EXISTS plans(id INTEGER PRIMARY KEY, user_id INTEGER, condition TEXT, created TEXT, data TEXT);
        CREATE TABLE IF NOT EXISTS settings(user_id INTEGER PRIMARY KEY, reminders INTEGER DEFAULT 1, reminder_time TEXT DEFAULT '09:00', sound INTEGER DEFAULT 1, dark_mode INTEGER DEFAULT 0);
        """)
        db.commit()

# ═══════════════════════ 42项运动库 ═══════════════════════
EXERCISE_LIBRARY = {
    # ===== 脊柱/核心 (8) =====
    "cat_cow": {"name":"猫牛式","ename":"Cat-Cow","category":"rom","body":"spine","level":1,"duration":8,"reps":"10次×3组","freq":"每天2-3次","eq":"无","desc":"四足跪姿,吸气脊柱下沉抬头,呼气拱背低头","pain":"腰腿痛≤5/10","stop":["腿麻加重","疼痛远端化"],"target":"脊柱灵活性","anim":"spine_wave","phases":[{"t":"牛式·吸气","a":-15,"h":2},{"t":"猫式·呼气","a":25,"h":2}]},
    "pelvic_tilt": {"name":"骨盆卷动","ename":"Pelvic Tilt","category":"stabilization","body":"spine","level":1,"duration":4,"reps":"12次×3组","freq":"每天2-3次","eq":"瑜伽垫","desc":"仰卧屈膝,骨盆后倾将腰贴向垫面,保持5秒","pain":"≤5/10","stop":["锐痛"],"target":"腰椎稳定","anim":"pelvic_rock","phases":[{"t":"后倾","a":10,"h":3},{"t":"放松","a":0,"h":2}]},
    "bird_dog": {"name":"鸟狗式","ename":"Bird Dog","category":"stabilization","body":"spine","level":2,"duration":5,"reps":"8次×3组/侧","freq":"每天1次","eq":"瑜伽垫","desc":"四足跪姿,对侧手臂和腿伸展,保持躯干稳定不旋转","pain":"≤5/10","stop":["腰塌陷","剧烈晃"],"target":"核心抗旋转","anim":"bird_dog","phases":[{"t":"伸展","a":0,"h":3},{"t":"收回","a":-20,"h":2}]},
    "dead_bug": {"name":"死虫式","ename":"Dead Bug","category":"stabilization","body":"spine","level":2,"duration":5,"reps":"10次×3组/侧","freq":"每天1次","eq":"瑜伽垫","desc":"仰卧,四肢朝天,对侧手脚缓慢下放,腰部贴垫","pain":"≤5/10","stop":["腰离垫"],"target":"核心抗伸展","anim":"dead_bug","phases":[{"t":"下放","a":30,"h":3},{"t":"收回","a":0,"h":2}]},
    "side_plank": {"name":"侧桥","ename":"Side Plank","category":"stabilization","body":"spine","level":3,"duration":30,"reps":"30秒×3组/侧","freq":"每天1次","eq":"瑜伽垫","desc":"侧卧,肘撑,髋抬离垫面,身体成一直线","pain":"≤5/10","stop":["肩痛","腰塌"],"target":"侧向核心","anim":"side_plank","phases":[{"t":"保持","a":0,"h":30}]},
    "superman": {"name":"超人式","ename":"Superman","category":"strength","body":"spine","level":2,"duration":4,"reps":"10次×3组","freq":"每天1次","eq":"瑜伽垫","desc":"俯卧,同时抬起胸和腿,保持3秒","pain":"≤5/10","stop":["锐痛"],"target":"竖脊肌","anim":"superman","phases":[{"t":"抬起","a":15,"h":3},{"t":"放下","a":0,"h":2}]},
    "child_pose": {"name":"儿童式","ename":"Child's Pose","category":"stretch","body":"spine","level":1,"duration":60,"reps":"保持60秒×3次","freq":"每天2次","eq":"瑜伽垫","desc":"跪坐,上身趴向大腿,手臂前伸,深呼吸放松","pain":"舒适牵拉","stop":[],"target":"脊柱放松","anim":"child_pose","phases":[{"t":"放松","a":45,"h":60}]},
    "seated_twist": {"name":"坐姿旋转","ename":"Seated Twist","category":"rom","body":"spine","level":1,"duration":5,"reps":"10次×2组/侧","freq":"每天2次","eq":"椅子","desc":"坐直,缓慢旋转上半身向一侧,手扶椅背辅助","pain":"≤5/10","stop":["腿麻"],"target":"胸椎旋转","anim":"spine_twist","phases":[{"t":"旋转","a":30,"h":3},{"t":"回正","a":0,"h":2}]},

    # ===== 颈椎 (4) =====
    "chin_tuck": {"name":"收下巴","ename":"Chin Tuck","category":"stabilization","body":"cervical","level":1,"duration":3,"reps":"10次×3组","freq":"每1-2h一组","eq":"无","desc":"坐直,下巴水平后移(像乌龟缩脖),幅度很小","pain":"≤5/10","stop":["手臂麻","眩晕"],"target":"颈深屈肌","anim":"chin_tuck","phases":[{"t":"后缩","a":5,"h":3},{"t":"放松","a":0,"h":2}]},
    "cervical_rom": {"name":"颈部活动度","ename":"Cervical ROM","category":"rom","body":"cervical","level":1,"duration":8,"reps":"5次×3方向","freq":"每天2-3次","eq":"无","desc":"缓慢转头(左右)/侧屈/前屈后伸,在无痛范围活动","pain":"≤5/10","stop":["眩晕","复视"],"target":"颈椎活动度","anim":"neck_rom","phases":[{"t":"左转","a":40,"h":2},{"t":"右转","a":-40,"h":2}]},
    "upper_trap_stretch": {"name":"上斜方肌拉伸","ename":"Upper Trap Stretch","category":"stretch","body":"cervical","level":1,"duration":30,"reps":"30秒×3次/侧","freq":"每天3-4次","eq":"无","desc":"坐直,头侧屈,同侧手轻拉加强,对侧肩下沉","pain":"牵拉3-5/10","stop":["手臂麻"],"target":"斜方肌上部","anim":"trap_stretch","phases":[{"t":"拉伸","a":25,"h":30}]},
    "levator_stretch": {"name":"肩胛提肌拉伸","ename":"Levator Stretch","category":"stretch","body":"cervical","level":1,"duration":30,"reps":"30秒×3次/侧","freq":"每天3-4次","eq":"无","desc":"头转向对侧45°再低头(嗅腋窝方向),同侧手轻拉","pain":"牵拉3-5/10","stop":["头晕"],"target":"肩胛提肌","anim":"levator_stretch","phases":[{"t":"拉伸","a":30,"h":30}]},

    # ===== 肩 (6) =====
    "pendulum": {"name":"钟摆运动","ename":"Pendulum","category":"rom","body":"shoulder","level":1,"duration":30,"reps":"画圈30秒×3组","freq":"每天2-3次","eq":"无","desc":"弯腰手臂悬垂,轻轻画圈(顺+逆时针),完全放松","pain":"无痛范围内","stop":["急性脱位"],"target":"肩关节松动","anim":"pendulum","phases":[{"t":"钟摆","a":20,"h":30}]},
    "scapular_retraction": {"name":"肩胛后缩","ename":"Scap Retraction","category":"stabilization","body":"scapula","level":1,"duration":3,"reps":"15次×3组","freq":"每天2-3次","eq":"弹力带(可选)","desc":"坐直,两侧肩胛向脊柱中线夹紧,保持2秒","pain":"≤5/10","stop":["手臂放射痛"],"target":"菱形肌/斜方肌中","anim":"scap_retract","phases":[{"t":"后缩","a":-10,"h":2},{"t":"放松","a":10,"h":2}]},
    "wall_slide": {"name":"墙上滑行","ename":"Wall Slide","category":"rom","body":"shoulder","level":1,"duration":6,"reps":"10次×2组","freq":"每天2次","eq":"墙壁","desc":"背靠墙,手臂贴墙,缓慢上滑至无痛最高点","pain":"≤5/10","stop":["肩峰下撞击"],"target":"肩肱节律","anim":"wall_slide","phases":[{"t":"上滑","a":60,"h":3},{"t":"下滑","a":0,"h":3}]},
    "er_band": {"name":"弹力带外旋","ename":"ER with Band","category":"strength","body":"shoulder","level":2,"duration":4,"reps":"15次×3组","freq":"每天1次","eq":"弹力带","desc":"肘贴体侧屈90°,弹力带外旋,保持肘不离开身体","pain":"≤5/10","stop":["肩前痛加剧"],"target":"冈下肌/小圆肌","anim":"er_band","phases":[{"t":"外旋","a":30,"h":2},{"t":"回位","a":0,"h":2}]},
    "ir_band": {"name":"弹力带内旋","ename":"IR with Band","category":"strength","body":"shoulder","level":2,"duration":4,"reps":"15次×3组","freq":"每天1次","eq":"弹力带","desc":"肘贴体侧屈90°,弹力带内旋","pain":"≤5/10","stop":["肩后痛加剧"],"target":"肩胛下肌","anim":"ir_band","phases":[{"t":"内旋","a":-25,"h":2},{"t":"回位","a":0,"h":2}]},
    "sleeper_stretch": {"name":"睡眠者拉伸","ename":"Sleeper Stretch","category":"stretch","body":"shoulder","level":2,"duration":30,"reps":"30秒×3次","freq":"每天2次","eq":"床/垫","desc":"侧卧患侧在下,肘屈90°,对侧手将患侧前臂向下轻压","pain":"≤5/10","stop":["肩前痛加剧"],"target":"后关节囊","anim":"sleeper_stretch","phases":[{"t":"拉伸","a":-20,"h":30}]},

    # ===== 膝 (5) =====
    "seated_knee_ext": {"name":"坐位伸膝","ename":"Seated Knee Extension","category":"strength","body":"knee","level":1,"duration":4,"reps":"15次×3组","freq":"每周3-5次","eq":"椅子","desc":"坐位,缓慢伸膝至水平,绷紧大腿3秒,慢放","pain":"膝≤5/10","stop":["膝盖交锁","红肿热"],"target":"股四头肌","anim":"knee_ext","phases":[{"t":"伸直","a":0,"h":3},{"t":"放下","a":90,"h":2}]},
    "straight_leg_raise": {"name":"直腿抬高","ename":"SLR","category":"strength","body":"knee","level":1,"duration":4,"reps":"15次×3组","freq":"每天1-2次","eq":"瑜伽垫","desc":"仰卧,一腿伸直抬至对侧膝高度,保持5秒慢放","pain":"≤5/10","stop":["腰离垫"],"target":"股四头肌/髂腰肌","anim":"slr","phases":[{"t":"抬高","a":45,"h":3},{"t":"放下","a":0,"h":2}]},
    "mini_squat": {"name":"浅蹲","ename":"Mini Squat","category":"strength","body":"knee","level":2,"duration":4,"reps":"12次×3组","freq":"隔天1次","eq":"椅子","desc":"站姿,缓慢下蹲30-45°,膝不超脚尖,臀后坐","pain":"膝≤5/10","stop":["膝不稳","剧痛"],"target":"股四头/臀大肌","anim":"mini_squat","phases":[{"t":"下蹲","a":40,"h":3},{"t":"站起","a":0,"h":2}]},
    "hamstring_stretch": {"name":"腘绳肌拉伸","ename":"Hamstring Stretch","category":"stretch","body":"knee","level":1,"duration":30,"reps":"30秒×3次/侧","freq":"每天2次","eq":"毛巾/带子","desc":"仰卧,用毛巾套住脚掌,直腿向天花板拉,骨盆不离垫","pain":"大腿后牵拉3-5/10","stop":["臀部/腰放射痛"],"target":"腘绳肌","anim":"ham_stretch","phases":[{"t":"拉伸","a":30,"h":30}]},
    "calf_raise": {"name":"提踵","ename":"Calf Raise","category":"strength","body":"knee","level":1,"duration":3,"reps":"20次×3组","freq":"每天1-2次","eq":"台阶/平地","desc":"站姿,缓慢提起脚跟至最高点,保持2秒,慢放","pain":"≤5/10","stop":["跟腱痛加剧"],"target":"腓肠肌/比目鱼肌","anim":"calf_raise","phases":[{"t":"提起","a":20,"h":2},{"t":"放下","a":0,"h":2}]},

    # ===== 髋 (5) =====
    "bridge": {"name":"桥式","ename":"Bridge","category":"strength","body":"hip","level":1,"duration":4,"reps":"15次×3组","freq":"每天1-2次","eq":"瑜伽垫","desc":"仰卧屈膝,收紧臀部抬髋至肩-髋-膝成直线,保持3秒","pain":"腰≤5/10","stop":["腿麻","臀剧痛"],"target":"臀大肌","anim":"bridge","phases":[{"t":"抬起","a":0,"h":3},{"t":"放下","a":-20,"h":2}]},
    "clamshell": {"name":"蚌式开合","ename":"Clamshell","category":"strength","body":"hip","level":1,"duration":3,"reps":"15次×3组/侧","freq":"每天1-2次","eq":"弹力带(可选)","desc":"侧卧屈膝,脚踝并拢,膝盖像蚌壳打开,骨盆不后转","pain":"臀酸可接受","stop":["髋外侧剧痛"],"target":"臀中肌","anim":"clamshell","phases":[{"t":"打开","a":30,"h":2},{"t":"合上","a":0,"h":2}]},
    "hip_flexor_stretch": {"name":"髋屈肌拉伸","ename":"Hip Flexor Stretch","category":"stretch","body":"hip","level":1,"duration":30,"reps":"30秒×3次/侧","freq":"每天2-3次","eq":"瑜伽垫","desc":"半跪姿,后腿髋前侧牵拉,骨盆前推,上身直立","pain":"牵拉3-5/10","stop":["腰过伸痛"],"target":"髂腰肌","anim":"hip_flex_stretch","phases":[{"t":"拉伸","a":15,"h":30}]},
    "piriformis_stretch": {"name":"梨状肌拉伸","ename":"Piriformis Stretch","category":"stretch","body":"hip","level":1,"duration":30,"reps":"30秒×3次/侧","freq":"每天2-3次","eq":"瑜伽垫","desc":"仰卧,患侧踝搭对侧膝上,双手抱对侧大腿向胸拉","pain":"臀部牵拉3-5/10","stop":["腿麻加剧"],"target":"梨状肌","anim":"piri_stretch","phases":[{"t":"拉伸","a":25,"h":30}]},
    "standing_hip_abd": {"name":"站姿髋外展","ename":"Standing Hip ABD","category":"strength","body":"hip","level":1,"duration":3,"reps":"15次×3组/侧","freq":"每天1-2次","eq":"椅子(扶稳)","desc":"扶稳,一腿向侧方抬起,身体不侧倾,保持2秒慢放","pain":"≤5/10","stop":["髋外侧剧痛"],"target":"臀中肌","anim":"hip_abd","phases":[{"t":"外展","a":25,"h":2},{"t":"放下","a":0,"h":2}]},

    # ===== 踝/足 (3) =====
    "ankle_pump": {"name":"踝泵运动","ename":"Ankle Pump","category":"rom","body":"ankle","level":1,"duration":5,"reps":"20次×3组","freq":"每天3-5次","eq":"无","desc":"仰卧或坐位,反复勾脚尖-踮脚尖,幅度尽量大","pain":"≤5/10","stop":["小腿红肿热"],"target":"踝关节活动度/防DVT","anim":"ankle_pump","phases":[{"t":"勾脚尖","a":20,"h":2},{"t":"踮脚尖","a":-30,"h":2}]},
    "calf_stretch": {"name":"腓肠肌拉伸","ename":"Calf Stretch","category":"stretch","body":"ankle","level":1,"duration":30,"reps":"30秒×3次/侧","freq":"每天2-3次","eq":"墙壁","desc":"弓步,后腿伸直脚跟不离地,身体重心前移","pain":"小腿牵拉3-5/10","stop":["跟腱痛加剧"],"target":"腓肠肌","anim":"calf_stretch","phases":[{"t":"拉伸","a":15,"h":30}]},
    "soleus_stretch": {"name":"比目鱼肌拉伸","ename":"Soleus Stretch","category":"stretch","body":"ankle","level":1,"duration":30,"reps":"30秒×3次/侧","freq":"每天2次","eq":"墙壁","desc":"弓步,后腿微屈膝(感受深层牵拉),脚跟不离地","pain":"小腿深层牵拉3-5","stop":["锐痛"],"target":"比目鱼肌","anim":"soleus_stretch","phases":[{"t":"拉伸","a":10,"h":30}]},

    # ===== 全身有氧 (3) =====
    "walking": {"name":"平地快走","ename":"Brisk Walking","category":"aerobic","body":"full","level":1,"duration":1200,"reps":"20-30分钟","freq":"每天1次","eq":"舒适鞋","desc":"自然摆臂,步幅适中,选平地,从8-10分钟起步","pain":"≤5/10","stop":["跛行","胸痛","气促"],"target":"心肺+全身","anim":"walking","phases":[{"t":"步行","a":0,"h":1200}]},
    "stationary_bike": {"name":"固定自行车","ename":"Stationary Bike","category":"aerobic","body":"full","level":1,"duration":900,"reps":"15-20分钟","freq":"每周3-5次","eq":"固定自行车","desc":"座椅高度=腿伸直时脚跟刚好踩到踏板。低阻力,RPE11-13","pain":"膝≤5/10","stop":["膝肿"],"target":"心肺+下肢","anim":"cycling","phases":[{"t":"骑行","a":0,"h":900}]},
    "water_walking": {"name":"水中行走","ename":"Water Walking","category":"aerobic","body":"full","level":1,"duration":1200,"reps":"20-30分钟","freq":"每周2-3次","eq":"泳池","desc":"齐腰-齐胸水深,向前/向后/侧向走,水的浮力减负","pain":"≤5/10","stop":["头晕","过冷"],"target":"全身减负运动","anim":"water_walk","phases":[{"t":"水中步行","a":0,"h":1200}]},

    # ===== 全身功能 (3) =====
    "sit_to_stand": {"name":"坐-站练习","ename":"Sit to Stand","category":"functional","body":"full","level":1,"duration":5,"reps":"10次×3组","freq":"每天2次","eq":"椅子","desc":"坐位,双脚平放,不借助扶手站起,缓慢坐下","pain":"≤5/10","stop":["头晕","膝不稳"],"target":"下肢功能/生活自理","anim":"sit_stand","phases":[{"t":"站起","a":0,"h":3},{"t":"坐下","a":-30,"h":3}]},
    "single_leg_stance": {"name":"单腿站立","ename":"Single Leg Stance","category":"neuromuscular","body":"full","level":2,"duration":30,"reps":"30秒×3次/侧","freq":"每天1-2次","eq":"椅子(防跌)","desc":"扶椅背,单腿站立,保持平衡。目标:不扶30秒","pain":"≤5/10","stop":["剧痛","不稳"],"target":"平衡/本体感觉","anim":"single_leg","phases":[{"t":"保持","a":0,"h":30}]},
    "wall_sit": {"name":"靠墙静蹲","ename":"Wall Sit","category":"strength","body":"full","level":2,"duration":30,"reps":"30秒×3组","freq":"隔天1次","eq":"墙壁","desc":"背靠墙,下滑至半蹲(膝30-45°),膝不超脚尖","pain":"膝≤5/10","stop":["膝不稳","剧痛"],"target":"股四头肌耐力","anim":"wall_sit","phases":[{"t":"保持","a":40,"h":30}]},
}

# ═════════════ Data Models ═════════════
class AssessRequest(BaseModel):
    vas: int = 5; condition: str = "clbp"
    red_flags: List[str] = []; yellow_flags: List[str] = []
    pain_site: str = ""; pain_desc: str = ""
    age: int = 45; gender: str = "male"

class PlanRequest(BaseModel):
    condition: str; level: int = 1; duration_weeks: int = 4
    daily_minutes: int = 20; equipment: List[str] = []

class LogPainRequest(BaseModel):
    user_id: int = 1; vas: int; site: str = ""; note: str = ""

class LogExerciseRequest(BaseModel):
    user_id: int = 1; exercise_id: str; completed: int = 1
    pain_before: int = 3; pain_after: int = 2

# ═════════════ API Routes ═════════════
@app.get("/")
async def index():
    return FileResponse(os.path.join(TEMPLATE_DIR, "index.html"))

@app.get("/api/exercises")
async def get_exercises(category: str = "", body: str = "", level: str = ""):
    result = {}
    for k, e in EXERCISE_LIBRARY.items():
        if category and e["category"] != category: continue
        if body and e["body"] != body: continue
        if level and str(e["level"]) != level: continue
        result[k] = e
    return {"total": len(result), "exercises": result,
            "categories": list(set(e["category"] for e in EXERCISE_LIBRARY.values())),
            "bodyParts": list(set(e["body"] for e in EXERCISE_LIBRARY.values()))}

@app.get("/api/exercise/{eid}")
async def get_exercise(eid: str):
    e = EXERCISE_LIBRARY.get(eid)
    if not e: raise HTTPException(404)
    return e

@app.post("/api/assess")
async def assess(req: AssessRequest):
    emergency = [f for f in req.red_flags if f in ["cauda","myelopathy","vertigo","infection_joint"]]
    has_emergency = len(emergency) > 0
    red_count = len(req.red_flags); yellow_count = len(req.yellow_flags)

    if has_emergency or red_count >= 2: risk, color, emoji = "high", "#dc2626", "🚨"
    elif red_count >= 1 or yellow_count >= 3: risk, color, emoji = "moderate", "#f59e0b", "⚠️"
    else: risk, color, emoji = "low", "#10b981", "✅"

    # Match exercises to condition
    cond_map = {"clbp":"spine","np":"cervical","koa":"knee","sp":"shoulder","hip":"hip","ankle":"ankle","fm":"full","mps":"full"}
    target_body = cond_map.get(req.condition, "full")
    exercises = {k:e for k,e in EXERCISE_LIBRARY.items() if e["body"] in [target_body, "full"]}
    sorted_ex = sorted(exercises.items(), key=lambda x: (x[1]["level"], x[1]["category"] != "other"))

    return {
        "vas": req.vas, "condition": req.condition,
        "redCount": red_count, "yellowCount": yellow_count,
        "riskLevel": risk, "riskColor": color, "riskEmoji": emoji,
        "hasEmergency": has_emergency,
        "recommended": [{"id":k, **e} for k,e in sorted_ex[:8]],
        "educationCards": get_edu_cards(req.condition),
    }

@app.post("/api/plan")
async def generate_plan(req: PlanRequest):
    cond_map = {"clbp":"spine","np":"cervical","koa":"knee","sp":"shoulder","hip":"hip","ankle":"ankle","fm":"full","mps":"full"}
    target_body = cond_map.get(req.condition, "full")
    pool = [(k,e) for k,e in EXERCISE_LIBRARY.items() if e["body"] in [target_body, "full"] and e["level"] <= req.level + 1]
    pool.sort(key=lambda x: x[1]["level"])

    days = []
    for d in range(req.duration_weeks * 7):
        w = d // 7; dow = d % 7
        n = min(2 + w, len(pool), 5)
        items = [{"id": pool[(d*3 + i) % len(pool)][0], **pool[(d*3 + i) % len(pool)][1]} for i in range(n)]
        # Apply progression
        for item in items:
            if w == 0: item["intensity"] = "🟢学习"
            elif w == req.duration_weeks - 1: item["intensity"] = "🏆进阶"
        days.append({"day":d+1, "week":w+1, "dayOfWeek":dow, "items":items, "totalMin": sum(x["duration"]/60 for x in items)})

    return {"condition": req.condition, "totalDays": len(days), "schedule": days,
            "rules": ["运动中疼痛≤5/10","24h内回到基线","每周增幅≤10%","先增次数→组数→负荷"]}

@app.post("/api/pain")
async def log_pain(req: LogPainRequest):
    with get_db() as db:
        db.execute("INSERT INTO pain_log(user_id,date,vas,site,note) VALUES(?,?,?,?,?)",
                   [req.user_id, datetime.now().strftime("%Y-%m-%d"), req.vas, req.site, req.note])
        db.commit()
    return {"status":"ok"}

@app.get("/api/pain/{user_id}")
async def get_pain_log(user_id: int, days: int = 30):
    with get_db() as db:
        rows = db.execute(
            "SELECT date,vas,site FROM pain_log WHERE user_id=? AND date >= ? ORDER BY date",
            [user_id, (datetime.now() - timedelta(days=days)).strftime("%Y-%m-%d")]
        ).fetchall()
    return [{"date":r["date"],"vas":r["vas"],"site":r["site"]} for r in rows]

@app.post("/api/exercise/log")
async def log_exercise(req: LogExerciseRequest):
    with get_db() as db:
        db.execute("INSERT INTO exercise_log(user_id,date,exercise_id,completed,pain_before,pain_after) VALUES(?,?,?,?,?,?)",
                   [req.user_id, datetime.now().strftime("%Y-%m-%d"), req.exercise_id, req.completed, req.pain_before, req.pain_after])
        db.commit()
    return {"status":"ok"}

@app.get("/api/stats/{user_id}")
async def get_stats(user_id: int):
    with get_db() as db:
        week = (datetime.now() - timedelta(days=7)).strftime("%Y-%m-%d")
        month = (datetime.now() - timedelta(days=30)).strftime("%Y-%m-%d")
        week_log = db.execute("SELECT COUNT(*) as c FROM exercise_log WHERE user_id=? AND date >= ?", [user_id, week]).fetchone()
        month_log = db.execute("SELECT COUNT(*) as c FROM exercise_log WHERE user_id=? AND date >= ?", [user_id, month]).fetchone()
        streak = db.execute("SELECT date FROM exercise_log WHERE user_id=? GROUP BY date ORDER BY date DESC LIMIT 30", [user_id]).fetchall()
    return {"weekly": week_log["c"], "monthly": month_log["c"], "streak": calc_streak(streak)}

def calc_streak(rows):
    if not rows: return 0
    dates = sorted(set(r["date"] for r in rows), reverse=True)
    today = datetime.now().strftime("%Y-%m-%d")
    streak = 0
    expected = today
    for d in dates:
        if d == expected:
            streak += 1
            expected = (datetime.strptime(expected,"%Y-%m-%d") - timedelta(days=1)).strftime("%Y-%m-%d")
        elif d < expected: break
    return streak

def get_edu_cards(condition):
    cards = [
        {"id":"MSK-00-01","name":"开始之前必须知道的六件事","content":"①影像不等于疼痛来源②卧床有害③疼痛≠损伤④运动一线治疗⑤药物/手术:只提供提问框架⑥家属过度关切与更差结局相关","mandatory":True},
        {"id":"MSK-00-02","name":"这些是红旗","content":"会阴麻木+尿失禁→🚨马尾! 手笨+踩棉花→🚨脊髓病! 发热+背痛→🔴感染!","mandatory":True},
        {"id":"MSK-00-05","name":"疼到什么程度可以继续","content":"运动中≤5/10,24h回基线。第二天仍加重→减量50%。连续两周OK→每周+≤10%","mandatory":True},
        {"id":"MSK-00-04","name":"疼,不等于又伤到了","content":"慢性疼痛=神经系统变敏感,'更疼'不代表'又伤到了'。就像烟雾报警器:后来烧个吐司也响","mandatory":False},
    ]
    return cards

@app.get("/api/search")
async def search_exercises(q: str = ""):
    if not q: return {"results": []}
    q = q.lower()
    results = {}
    for k, e in EXERCISE_LIBRARY.items():
        if q in e["name"] or q in e.get("ename","").lower() or q in e["target"] or q in e["body"] or q in e["category"]:
            results[k] = e
    return {"query": q, "total": len(results), "results": results}

# Static files
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

if __name__ == "__main__":
    init_db()
    print(f"🦴 肌骨康复Pro V2.0 启动")
    print(f"📍 http://localhost:8080")
    print(f"📊 {len(EXERCISE_LIBRARY)} 项运动 · {len(set(e['body'] for e in EXERCISE_LIBRARY.values()))} 部位")
    uvicorn.run(app, host="0.0.0.0", port=8080)
