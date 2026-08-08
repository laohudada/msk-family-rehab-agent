// 离线数据 — APK自包含，无需后端
const OFFLINE_EXERCISES = {
"cat_cow":{"name":"猫牛式","category":"rom","body":"spine","level":1,"duration":8,"reps":"10次×3组","freq":"每天2-3次","desc":"四足跪姿,吸气脊柱下沉抬头,呼气拱背低头","pain":"腰腿痛≤5/10","stop":["腿麻加重"],"target":"脊柱灵活性","anim":"spine_wave","phases":[{"t":"牛式·吸气","a":-15,"h":2,"description":"脊柱下沉,抬头,尾骨上翘"},{"t":"猫式·呼气","a":25,"h":2,"description":"脊柱拱起,低头,尾骨内收"}]},
"pelvic_tilt":{"name":"骨盆卷动","category":"stabilization","body":"spine","level":1,"duration":4,"reps":"12次×3组","freq":"每天2-3次","desc":"仰卧屈膝,骨盆后倾将腰贴向垫面","pain":"≤5/10","stop":["锐痛"],"target":"腰椎稳定","anim":"pelvic_rock","phases":[{"t":"后倾","a":10,"h":3,"description":"骨盆后倾,腰部贴垫"},{"t":"放松","a":0,"h":2,"description":"回到中立位"}]},
"bird_dog":{"name":"鸟狗式","category":"stabilization","body":"spine","level":2,"duration":5,"reps":"8次×3组/侧","freq":"每天1次","desc":"四足跪姿,对侧手臂和腿伸展","pain":"≤5/10","stop":["腰塌陷"],"target":"核心抗旋转","anim":"bird_dog","phases":[{"t":"伸展","a":0,"h":3,"description":"对侧手脚水平伸展"},{"t":"收回","a":-20,"h":2,"description":"缓慢收回"}]},
"chin_tuck":{"name":"收下巴","category":"stabilization","body":"cervical","level":1,"duration":3,"reps":"10次×3组","freq":"每1-2h一组","desc":"坐直,下巴水平后移(像乌龟缩脖)","pain":"≤5/10","stop":["手臂麻","眩晕"],"target":"颈深屈肌","anim":"chin_tuck","phases":[{"t":"后缩","a":5,"h":3,"description":"下巴水平向后平移"},{"t":"放松","a":0,"h":2,"description":"回到自然位"}]},
"cervical_rom":{"name":"颈部活动度","category":"rom","body":"cervical","level":1,"duration":8,"reps":"5次×3方向","freq":"每天2-3次","desc":"缓慢转头/侧屈/前屈后伸","pain":"≤5/10","stop":["眩晕","复视"],"target":"颈椎活动度","anim":"neck_rom","phases":[{"t":"左转","a":40,"h":2,"description":"缓慢向左转头"},{"t":"右转","a":-40,"h":2,"description":"缓慢向右转头"}]},
"pendulum":{"name":"钟摆运动","category":"rom","body":"shoulder","level":1,"duration":30,"reps":"画圈30秒×3组","freq":"每天2-3次","desc":"弯腰手臂悬垂,轻轻画圈","pain":"无痛范围内","stop":["急性脱位"],"target":"肩关节松动","anim":"pendulum","phases":[{"t":"钟摆","a":20,"h":30,"description":"手臂悬垂放松画圈"}]},
"scapular_retraction":{"name":"肩胛后缩","category":"stabilization","body":"scapula","level":1,"duration":3,"reps":"15次×3组","freq":"每天2-3次","desc":"肩胛向脊柱中线夹紧","pain":"≤5/10","stop":["手臂放射痛"],"target":"菱形肌","anim":"scap_retract","phases":[{"t":"后缩","a":-10,"h":2,"description":"肩胛向中间夹紧"},{"t":"放松","a":10,"h":2,"description":"缓慢松开"}]},
"er_band":{"name":"弹力带外旋","category":"strength","body":"shoulder","level":2,"duration":4,"reps":"15次×3组","freq":"每天1次","desc":"肘贴体侧,弹力带外旋","pain":"≤5/10","stop":["肩前痛加剧"],"target":"冈下肌/小圆肌","anim":"er_band","phases":[{"t":"外旋","a":30,"h":2,"description":"前臂向外旋转"},{"t":"回位","a":0,"h":2,"description":"缓慢回起始位"}]},
"seated_knee_ext":{"name":"坐位伸膝","category":"strength","body":"knee","level":1,"duration":4,"reps":"15次×3组","freq":"每周3-5次","desc":"坐位,缓慢伸膝至水平,绷紧大腿3秒","pain":"膝≤5/10","stop":["膝盖交锁","红肿热"],"target":"股四头肌","anim":"knee_ext","phases":[{"t":"伸直","a":0,"h":3,"description":"小腿伸直,绷紧大腿"},{"t":"放下","a":90,"h":2,"description":"缓慢放下"}]},
"mini_squat":{"name":"浅蹲","category":"strength","body":"knee","level":2,"duration":4,"reps":"12次×3组","freq":"隔天1次","desc":"缓慢下蹲30-45°,膝不超脚尖","pain":"膝≤5/10","stop":["膝不稳"],"target":"股四头/臀大肌","anim":"mini_squat","phases":[{"t":"下蹲","a":40,"h":3,"description":"臀后坐,膝30-45°"},{"t":"站起","a":0,"h":2,"description":"缓慢站起"}]},
"hamstring_stretch":{"name":"腘绳肌拉伸","category":"stretch","body":"knee","level":1,"duration":30,"reps":"30秒×3次/侧","freq":"每天2次","desc":"仰卧,毛巾套脚,直腿向上拉","pain":"牵拉3-5/10","stop":["腰放射痛"],"target":"腘绳肌","anim":"ham_stretch","phases":[{"t":"拉伸","a":30,"h":30,"description":"直腿向天花板拉"}]},
"bridge":{"name":"桥式","category":"strength","body":"hip","level":1,"duration":4,"reps":"15次×3组","freq":"每天1-2次","desc":"仰卧,收紧臀部抬髋至直线","pain":"腰≤5/10","stop":["腿麻"],"target":"臀大肌","anim":"bridge","phases":[{"t":"抬起","a":0,"h":3,"description":"抬髋至肩-髋-膝一线"},{"t":"放下","a":-20,"h":2,"description":"椎骨一节节放下"}]},
"clamshell":{"name":"蚌式开合","category":"strength","body":"hip","level":1,"duration":3,"reps":"15次×3组/侧","freq":"每天1-2次","desc":"侧卧,膝盖像蚌壳打开,脚踝并拢","pain":"臀酸可接受","stop":["髋外侧剧痛"],"target":"臀中肌","anim":"clamshell","phases":[{"t":"打开","a":30,"h":2,"description":"膝盖打开,骨盆不转"},{"t":"合上","a":0,"h":2,"description":"缓慢合上"}]},
"ankle_pump":{"name":"踝泵运动","category":"rom","body":"ankle","level":1,"duration":5,"reps":"20次×3组","freq":"每天3-5次","desc":"反复勾脚尖-踮脚尖","pain":"≤5/10","stop":["小腿红肿热"],"target":"踝活动度/防DVT","anim":"ankle_pump","phases":[{"t":"勾脚尖","a":20,"h":2,"description":"脚尖向自己勾"},{"t":"踮脚尖","a":-30,"h":2,"description":"脚尖向下踮"}]},
"calf_stretch":{"name":"腓肠肌拉伸","category":"stretch","body":"ankle","level":1,"duration":30,"reps":"30秒×3次/侧","freq":"每天2-3次","desc":"弓步,后腿伸直,脚跟不离地","pain":"牵拉3-5/10","stop":["跟腱痛加剧"],"target":"腓肠肌","anim":"calf_stretch","phases":[{"t":"拉伸","a":15,"h":30,"description":"身体重心前移"}]},
"walking":{"name":"平地快走","category":"aerobic","body":"full","level":1,"duration":1200,"reps":"20-30分钟","freq":"每天1次","desc":"自然摆臂,步幅适中,从8-10分钟起步","pain":"≤5/10","stop":["跛行","胸痛"],"target":"心肺+全身","anim":"walking","phases":[{"t":"步行","a":0,"h":1200,"description":"持续快走"}]},
"child_pose":{"name":"儿童式","category":"stretch","body":"spine","level":1,"duration":60,"reps":"保持60秒×3次","freq":"每天2次","desc":"跪坐,上身趴向大腿,手臂前伸","pain":"舒适牵拉","stop":[],"target":"脊柱放松","anim":"child_pose","phases":[{"t":"放松","a":45,"h":60,"description":"深呼吸放松"}]},
"sit_to_stand":{"name":"坐-站练习","category":"functional","body":"full","level":1,"duration":5,"reps":"10次×3组","freq":"每天2次","desc":"不扶扶手站起,缓慢坐下","pain":"≤5/10","stop":["头晕","膝不稳"],"target":"下肢功能","anim":"sit_stand","phases":[{"t":"站起","a":0,"h":3,"description":"不借力站起"},{"t":"坐下","a":-30,"h":3,"description":"缓慢坐下"}]},
"wall_sit":{"name":"靠墙静蹲","category":"strength","body":"full","level":2,"duration":30,"reps":"30秒×3组","freq":"隔天1次","desc":"背靠墙,下滑至半蹲,膝不超脚尖","pain":"膝≤5/10","stop":["膝不稳"],"target":"股四头肌耐力","anim":"wall_sit","phases":[{"t":"保持","a":40,"h":30,"description":"维持半蹲姿势"}]},
"dead_bug":{"name":"死虫式","category":"stabilization","body":"spine","level":2,"duration":5,"reps":"10次×3组/侧","freq":"每天1次","desc":"仰卧四肢朝天,对侧手脚缓慢下放","pain":"≤5/10","stop":["腰离垫"],"target":"核心抗伸展","anim":"dead_bug","phases":[{"t":"下放","a":30,"h":3,"description":"对侧手脚缓慢下放"},{"t":"收回","a":0,"h":2,"description":"收回起始位"}]},
"wall_slide":{"name":"墙上滑行","category":"rom","body":"shoulder","level":1,"duration":6,"reps":"10次×2组","freq":"每天2次","desc":"背靠墙,手臂贴墙上滑至无痛最高点","pain":"≤5/10","stop":["撞击痛"],"target":"肩肱节律","anim":"wall_slide","phases":[{"t":"上滑","a":60,"h":3,"description":"手臂贴墙上滑"},{"t":"下滑","a":0,"h":3,"description":"缓慢下滑"}]},
};

const OFFLINE_EDU_CARDS = [
  {"id":"MSK-00-01","name":"开始之前必须知道的六件事","content":"①影像不等于疼痛来源 — 很多无症状的人磁共振也有异常②卧床有害 — 保持活动是恢复关键③疼痛≠损伤 — 慢性疼痛=神经系统变敏感④运动是一线治疗但必须附疼痛规则⑤药物/注射/手术:本系统只提供提问框架⑥家属的过度关切与更差的结局相关","mandatory":true},
  {"id":"MSK-00-02","name":"这些是红旗","content":"🚨会阴麻木+尿失禁+双腿无力→马尾综合征(急症!)🔴手笨+踩棉花+双手麻→脊髓病🔴发热+剧烈背痛→感染🔴癌症史+新发痛→肿瘤🔴晨僵>30min→炎性关节病","mandatory":true},
  {"id":"MSK-00-03","name":"影像:什么时候该拍","content":"无红旗时常规MRI不被推荐。无症状者也有很多异常。报告上的字眼会加重恐动。该拍时:出现红旗信号/症状>6周且影响功能/医生认为有必要","mandatory":true},
  {"id":"MSK-00-04","name":"疼,不等于又伤到了","content":"急性期疼痛≈损伤。但疼痛>几个月→神经系统变敏感→更疼不代表又伤到了。就像烟雾报警器:后来烧个吐司也响。理解了这点,一动就疼不会被解读为不要动","mandatory":false},
  {"id":"MSK-00-05","name":"疼到什么程度可以继续","content":"运动中≤5/10,24h内回到基线。第二天仍加重→减量50%。连续两周OK→每周+≤10%。这规则不是为了让你少练——是为了让你能一直练下去","mandatory":true},
  {"id":"MSK-00-07","name":"他不敢动(分级暴露)","content":"恐动症:越不动→越弱→越疼→越不敢动。打破循环:不是等不疼了再动。把你怕的动作切成小到不可怕的步骤,每一步都做到不恐惧再进下一步","mandatory":false},
];

// 离线API模拟
function offlineAPI(path, method, body){
  if(path==='/api/exercises') return JSON.stringify({total:Object.keys(OFFLINE_EXERCISES).length,exercises:OFFLINE_EXERCISES,categories:['rom','stretch','stabilization','strength','aerobic','functional','neuromuscular','other'],bodyParts:['spine','cervical','shoulder','scapula','knee','hip','ankle','full']});
  if(path.startsWith('/api/exercise/')){
    const id=path.split('/').pop(); const e=OFFLINE_EXERCISES[id];
    return e?JSON.stringify(e):'{"error":"not found"}';
  }
  if(path==='/api/assess'){
    const b=JSON.parse(body||'{}'); const cond=b.condition||'clbp';
    const exs=Object.entries(OFFLINE_EXERCISES).filter(([k,e])=>e.body===cond||e.body==='full').slice(0,8);
    return JSON.stringify({vas:b.vas||5,condition:cond,redCount:b.red_flags?.length||0,yellowCount:b.yellow_flags?.length||0,riskLevel:'low',riskColor:'#10b981',riskEmoji:'✅',hasEmergency:false,recommended:exs.map(([k,e])=>({id:k,...e})),educationCards:OFFLINE_EDU_CARDS});
  }
  if(path==='/api/plan'){
    const b=JSON.parse(body||'{}'); const days=[];
    for(let d=0;d<28;d++){const w=Math.floor(d/7);const n=Math.min(2+w,4);
      days.push({day:d+1,week:w+1,dayOfWeek:d%7,totalMin:n*5,
        items:Object.entries(OFFLINE_EXERCISES).slice((d*3)%Object.keys(OFFLINE_EXERCISES).length,n).map(([k,e])=>({id:k,...e,intensity:w===0?'🟢学习':w===3?'🏆进阶':''}))});}
    return JSON.stringify({condition:b.condition||'clbp',totalDays:28,schedule:days,rules:['运动中疼痛≤5/10','24h内回到基线','每周增幅≤10%']});
  }
  if(path==='/api/stats/1') return JSON.stringify({weekly:12,monthly:48,streak:5});
  if(path==='/api/pain/1') return JSON.stringify([{date:'2026-07-10',vas:5},{date:'2026-07-11',vas:4},{date:'2026-07-12',vas:3}]);
  if(path==='/api/search'){
    const q=(new URLSearchParams(path.split('?')[1]||'')).get('q')||'';
    const results=Object.entries(OFFLINE_EXERCISES).filter(([k,e])=>e.name.includes(q)||e.target?.includes(q)).reduce((a,[k,e])=>({...a,[k]:e}),{});
    return JSON.stringify({query:q,total:Object.keys(results).length,results});
  }
  return JSON.stringify({error:'not found'});
}
