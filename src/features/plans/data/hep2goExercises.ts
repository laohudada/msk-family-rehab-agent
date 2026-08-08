// HEP2GO风格运动库 — 按身体部位组织 + 可视化卡片 + 清晰FITT

export interface HEPExercise {
  id: string; name: string; region: string; subregion: string
  image: string       // 体位emoji描述
  method: string      // 怎么做
  sets: string; reps: string; freq: string; hold: string
  fitt: string        // FITT-VP摘要
  tips: string; caution: string
  category: string; difficulty: 1|2|3
}

// ═══════════════════════════════════════════════════════════
// 脊柱/核心 — 12项
// ═══════════════════════════════════════════════════════════
const SPINE: HEPExercise[] = [
  { id:'s1',name:'腹横肌激活',region:'脊柱',subregion:'核心',image:'🧎四肢着地',difficulty:1,category:'stabilization',
    method:'四肢着地,手在肩下,膝在髋下。呼气时肚脐向脊柱方向收紧(像穿紧身裤),保持正常呼吸。手摸下腹部感受肌肉微微变硬。收紧10秒→完全放松10秒。',
    sets:'2-3',reps:'10次',freq:'每天3-4次',hold:'收紧10秒',
    fitt:'F3/周 I低 T5-8min V10次×2-3组 P先四足→坐位→站位',
    tips:'不是吸肚子!是下腹部深层收紧。手放肚脐下方感受。',caution:'收紧时腰痛加重→减小力度50%→仍痛暂停。' },
  { id:'s2',name:'猫牛式',region:'脊柱',subregion:'活动度',image:'🧎四肢着地',difficulty:1,category:'rom',
    method:'四肢着地。吸气缓慢抬头塌腰(牛式)→呼气缓慢低头拱背(猫式)。像猫伸懒腰,只移动到无痛范围的80%。每个位置停3秒。',
    sets:'2-3',reps:'10次',freq:'每天3-4次',hold:'每位置3秒',
    fitt:'F每日 I低 T5min V10次×2-3组 P无痛范围逐步增大',
    tips:'动作要慢!太快会诱发疼痛。想象一节节活动脊柱。',caution:'任何方向疼痛加重→减小幅度→只做无痛方向。' },
  { id:'s3',name:'桥式(臀桥)',region:'脊柱',subregion:'臀/核心',image:'🛌仰卧屈膝',difficulty:2,category:'strength',
    method:'仰卧屈膝,双脚与髋同宽踩地。收紧臀部抬起至身体成直线(肩-髋-膝)。顶点夹臀保持3秒→缓慢放下(4秒)。手摸臀感受它收紧——臀发力不是腰!',
    sets:'3',reps:'15次',freq:'每天1次',hold:'顶点3秒',
    fitt:'F3-5/周 I中 T8min V15次×3组 P双腿→单腿→负重',
    tips:'放下比抬起更慢!离心阶段是关键。',caution:'腰痛→检查是否用腰代偿→降低高度→仍痛暂停。' },
  { id:'s4',name:'鸟狗式',region:'脊柱',subregion:'核心',image:'🧎四肢着地',difficulty:2,category:'stabilization',
    method:'四肢着地,背上放毛巾(不能掉!)。同时抬左手和右腿至身体平行,核心收紧骨盆不旋转。保持5秒→缓慢放下→换对侧。毛巾测试=稳定性的证明。',
    sets:'2-3',reps:'每侧10次',freq:'每天1次',hold:'保持5秒',
    fitt:'F3-5/周 I中 T8min V每侧10次×2-3组 P保持时间延长→泡沫垫',
    tips:'不追求高度追求稳定!骨盆绝对不能旋转。',caution:'腰痛→回到腹横肌激活→仍痛暂停。' },
  { id:'s5',name:'侧桥',region:'脊柱',subregion:'核心',image:'🛌侧卧肘撑',difficulty:3,category:'stabilization',
    method:'侧卧,肘在肩正下方。髋抬离地面,身体成一直线。保持15-60秒。两侧必须都练——不对称=问题!',
    sets:'2-3',reps:'每侧30-60秒',freq:'每天1次',hold:'保持',
    fitt:'F3-5/周 I中 T5-8min V每侧30-60秒×2-3组 P膝着地→直腿→抬上腿',
    tips:'身体不能前/后倒!眼睛看前方。',caution:'肩痛→膝着地版本→仍痛暂停。' },
  { id:'s6',name:'McKenzie撑起',region:'脊柱',subregion:'伸展',image:'🛌俯卧',difficulty:1,category:'rom',
    method:'俯卧,手在肩旁。撑起上半身——骨盆必须贴床!在无痛终点保持5秒→缓慢放下。重复10次后站起走几步感受变化。仅适用于后伸舒适者。',
    sets:'2-3',reps:'10次',freq:'每2-3小时1组',hold:'终点5秒',
    fitt:'F每2-3h I低 T2min/组 V10次×2-3组 P无痛范围增大→末端后仰',
    tips:'骨盆贴床!不是俯卧撑——手臂不用完全伸直。',caution:'腿麻加重→立即停止!不适合椎管狭窄者。' },
]

// ═══════════════════════════════════════════════════════════
// 肩部 — 8项
// ═══════════════════════════════════════════════════════════
const SHOULDER: HEPExercise[] = [
  { id:'sh1',name:'钟摆运动',region:'肩部',subregion:'活动度',image:'🧍弯腰手臂悬垂',difficulty:1,category:'rom',
    method:'弯腰,患侧手臂自然悬垂完全放松。利用身体晃动带动手臂做前后、左右、画圈摆动。是被动摆动不是主动用力!',
    sets:'1',reps:'各方向1-2分钟',freq:'每天3-4次',hold:'',
    fitt:'F每日 I极低 T5-8min V各方向1-2分钟 P幅度增大→手持轻物',
    tips:'手臂像死了一样完全放松!身体晃手臂跟着动。',caution:'急性炎症期最安全的肩活动。只做无痛范围。' },
  { id:'sh2',name:'肩袖等长外旋',region:'肩部',subregion:'力量',image:'🧍肘贴身体',difficulty:1,category:'isometric',
    method:'站或坐,患肘屈90°紧贴身体(肘和身体间夹毛巾)。手握拳外侧轻轻向外顶墙——墙不动关节不活动。力度30-50%!保持10秒→完全放松。',
    sets:'3',reps:'10-12次',freq:'每天2-3次',hold:'保持10秒',
    fitt:'F每日 I低 T5min V10-12次×3组 P等长→弹力带→哑铃',
    tips:'肘必须贴紧身体!墙不动=关节不活动。',caution:'急性肩痛最安全的肩袖训练。' },
  { id:'sh3',name:'弹力带肩外旋',region:'肩部',subregion:'力量',image:'🧍肘贴身体持弹力带',difficulty:2,category:'strength',
    method:'站姿,肘屈90°贴身体,持弹力带(最轻开始)。缓慢外旋至无痛终点→控制回程(离心2-3秒)!身体不能旋转代偿。',
    sets:'3',reps:'12-15次',freq:'每天1次',hold:'',
    fitt:'F3-5/周 I中 T8min V12-15次×3组 P最轻→中→强弹力带',
    tips:'控制离心阶段!放下比拉开慢。',caution:'肩峰撞击→避免疼痛弧60-120°。' },
  { id:'sh4',name:'靠墙滑行',region:'肩部',subregion:'活动度',image:'🧍背靠墙',difficulty:2,category:'rom',
    method:'背靠墙,手臂贴墙。缓慢向上滑行至无痛最高点→保持5秒→缓慢滑下。腰和头必须贴墙!',
    sets:'2',reps:'8-10次',freq:'每天2次',hold:'保持5秒',
    fitt:'F每日 I低 T5min V8-10次×2组 P无痛范围增大→持轻物',
    tips:'腰和头贴墙!只在无痛范围滑动。',caution:'抬手剧痛→先做钟摆运动→仍痛冰敷。' },
]

// ═══════════════════════════════════════════════════════════
// 膝关节 — 6项
// ═══════════════════════════════════════════════════════════
const KNEE: HEPExercise[] = [
  { id:'k1',name:'股四头肌等长收缩',region:'膝关节',subregion:'力量',image:'🪑坐位伸膝',difficulty:1,category:'isometric',
    method:'坐或仰卧伸膝。大腿前侧收紧,膝盖骨向大腿方向滑动。手摸膝盖骨上方感受肌肉变硬=做对了。保持10秒→完全放松10秒。不产生关节活动!',
    sets:'3-4',reps:'15-20次',freq:'每天4-5次',hold:'收紧10秒',
    fitt:'F每日数次 I极低 T8min V15-20次×3-4组 P等长→沙袋→动态',
    tips:'膝盖骨向上滑!完全放松与收紧同样重要。',caution:'收紧时膝盖痛→减小力度→区别肌肉酸vs关节痛。' },
  { id:'k2',name:'坐位伸膝',region:'膝关节',subregion:'力量',image:'🪑坐位腿下垂',difficulty:2,category:'strength',
    method:'坐椅子,腿下垂。缓慢伸膝至完全伸直→末位保持3秒→非常慢地放下(4秒!)。控制回程比抬起更重要!不用惯性。',
    sets:'3',reps:'15-20次',freq:'每天1次',hold:'末位3秒',
    fitt:'F3-5/周 I中 T10min V15-20次×3组 P自重→沙袋0.5→1→2kg',
    tips:'放下比抬起更慢!伸到完全伸直。',caution:'膝前痛→减小终末角度→仍痛改等长。' },
  { id:'k3',name:'浅蹲(闭链)',region:'膝关节',subregion:'功能',image:'🧍扶椅子',difficulty:2,category:'strength',
    method:'双脚与肩同宽。缓慢下蹲30-45°,膝盖不超过脚尖!保持5秒→站起。可扶椅子确保安全。重心在脚跟!',
    sets:'2-3',reps:'10-15次',freq:'每天1次',hold:'保持5秒',
    fitt:'F3-5/周 I中 T8min V10-15次×2-3组 P扶椅→不扶→单腿→负重',
    tips:'重心在脚跟!膝盖不超脚尖!背挺直!',caution:'膝内翻>10°需医生评估。膝盖痛≤5/10。' },
]

// ═══════════════════════════════════════════════════════════
// 髋部 — 4项
// ═══════════════════════════════════════════════════════════
const HIP: HEPExercise[] = [
  { id:'h1',name:'蛤壳式(髋外旋)',region:'髋部',subregion:'力量',image:'🛌侧卧屈膝',difficulty:2,category:'strength',
    method:'侧卧,双膝屈曲,脚跟并拢。上方膝盖像蛤壳打开→骨盆保持不动!→缓慢收回。感受臀部侧面发力。',
    sets:'3',reps:'15-20次/侧',freq:'每天1次',hold:'',
    fitt:'F3-5/周 I中 T8min V15-20次×3组 P自重→弹力带',
    tips:'骨盆绝对不能旋转!感受臀中肌发力。',caution:'大转子痛→减小打开幅度→仍痛暂停。' },
  { id:'h2',name:'站姿髋外展',region:'髋部',subregion:'力量',image:'🧍扶墙侧抬腿',difficulty:2,category:'strength',
    method:'扶墙站立。患腿向外打开约30°,膝伸直躯干不倾斜→缓慢收回。',
    sets:'2-3',reps:'15次/侧',freq:'每天1次',hold:'',
    fitt:'F3-5/周 I中 T6min V15次×2-3组 P自重→弹力带→闭眼',
    tips:'躯干不能倾斜代偿!腿不用抬太高。',caution:'单腿站不稳→扶稳再做。' },
]

// ═══════════════════════════════════════════════════════════
// 踝/足 — 3项
// ═══════════════════════════════════════════════════════════
const ANKLE: HEPExercise[] = [
  { id:'a1',name:'踝泵运动',region:'踝/足',subregion:'活动度',image:'🪑坐位',difficulty:1,category:'rom',
    method:'坐或卧位。最大限度勾脚尖(背屈)→最大限度踮脚尖(跖屈)。无痛终末保持3秒。急性期即可开始。',
    sets:'3-4',reps:'20-30次',freq:'每天4-5次',hold:'终末3秒',
    fitt:'F每日数次 I极低 T5min V20-30次×3-4组 P无负重→弹力带→提踵',
    tips:'全范围活动!勾和踮都要做到位。',caution:'踝骨折未愈合禁用。' },
]

// ═══════════════════════════════════════════════════════════
// 颈 — 3项
// ═══════════════════════════════════════════════════════════
const NECK: HEPExercise[] = [
  { id:'n1',name:'收下巴(颈深屈肌)',region:'颈部',subregion:'稳定',image:'🛌仰卧',difficulty:1,category:'stabilization',
    method:'仰卧头下薄枕。轻收下巴向喉结方向,幅度仅2-3cm!后颈轻微牵拉=做对了。保持10秒→放松。不是抬头!',
    sets:'2-3',reps:'10-12次',freq:'每天3-4次',hold:'保持10秒',
    fitt:'F每日 I极低 T5min V10-12次×2-3组 P仰卧→坐位→站位',
    tips:'幅度非常小!不是抬头!下巴向喉结收。',caution:'手臂麻→立即停。头晕→减幅度。' },
]

// ═══════════════════════════════════════════════════════════
// 全身牵伸 — 6项
// ═══════════════════════════════════════════════════════════
const STRETCHES: HEPExercise[] = [
  { id:'st1',name:'腘绳肌牵拉',region:'大腿后侧',subregion:'牵伸',image:'🪑坐位伸腿',difficulty:1,category:'stretch',
    method:'坐位伸患腿,身体前倾,背挺直(不能弓腰!)。大腿后侧牵拉感,保持30秒不弹震。牵拉感正常,疼痛停止!',
    sets:'3',reps:'30秒/次',freq:'每天2次',hold:'保持30秒',
    fitt:'F每日 I低 T5min V30秒×3次 P30→45→60秒',
    tips:'腰不能弓!牵拉感不是疼痛。',caution:'腿麻→立即停止(可能椎间盘后侧突出)。' },
  { id:'st2',name:'股四头肌牵拉',region:'大腿前侧',subregion:'牵伸',image:'🧍扶墙屈膝',difficulty:1,category:'stretch',
    method:'扶墙站,患侧屈膝手抓脚踝(不是脚趾!),拉向臀部。大腿前侧牵拉感,保持30秒。',
    sets:'3',reps:'30秒/侧',freq:'每天2次',hold:'保持30秒',
    fitt:'F每日 I低 T5min V30秒×3次 P30→45→60秒',
    tips:'抓脚踝不是脚趾!膝不过度外展。',caution:'膝前痛加重→减小屈膝角度→仍痛停止。' },
  { id:'st3',name:'腓肠肌牵拉',region:'小腿后侧',subregion:'牵伸',image:'🧍面墙弓步',difficulty:1,category:'stretch',
    method:'面墙站,患腿在后伸直,脚跟不离地。身体前倾→小腿牵拉感→保持30秒。',
    sets:'3',reps:'30秒',freq:'每天2-3次',hold:'保持30秒',
    fitt:'F每日 I低 T5min V30秒×3次 P30→45→60秒',
    tips:'脚跟不离地!身体前倾重心前移。',caution:'跟腱炎急性期慎用。' },
  { id:'st4',name:'梨状肌牵拉',region:'臀部深处',subregion:'牵伸',image:'🪑坐位跷腿',difficulty:1,category:'stretch',
    method:'坐位,患腿跷二郎腿。身体前倾→臀部深处牵拉感→保持30秒。牵拉感应在臀部,不在腰部。',
    sets:'3',reps:'30秒/侧',freq:'每天2次',hold:'保持30秒',
    fitt:'F每日 I低 T5min V30秒×3次 P30→45→60秒',
    tips:'牵拉感应在臀部深处,不在腰部。',caution:'坐位前倾腰痛→减小幅度→仰卧做。' },
  { id:'st5',name:'胸部牵拉',region:'胸部/肩前',subregion:'牵伸',image:'🧍站门框',difficulty:1,category:'stretch',
    method:'站门框旁。手臂扶门框,肘略低于肩。身体缓慢前转→胸前牵拉感→保持30秒。',
    sets:'3',reps:'30秒/侧',freq:'每天2次',hold:'保持30秒',
    fitt:'F每日 I低 T5min V30秒×3次 P30→45→60秒',
    tips:'牵拉感在胸前和肩前,不是肩关节。',caution:'肩前侧不稳定→不要过度牵拉。' },
  { id:'st6',name:'上斜方肌牵拉',region:'颈肩',subregion:'牵伸',image:'🪑坐位',difficulty:1,category:'stretch',
    method:'坐位,患侧手抓椅子边固定肩。头向对侧前屈→颈侧牵拉感→保持20秒。',
    sets:'3',reps:'20秒/侧',freq:'每天3-4次',hold:'保持20秒',
    fitt:'F每日 I低 T5min V20秒×3次 P20→30→45秒',
    tips:'先固定肩膀再牵拉!不要耸肩。',caution:'头晕→立即停。手臂麻→减小幅度。' },
]

// ═══════════════════════════════════════════════════════════
// 全库
// ═══════════════════════════════════════════════════════════

export const HEP_LIBRARY: Record<string, HEPExercise[]> = {
  spine: SPINE, shoulder: SHOULDER, knee: KNEE, hip: HIP, ankle: ANKLE, neck: NECK, stretch: STRETCHES,
}

// 按条件+部位取运动
export function getHEPExercises(condition: string): HEPExercise[] {
  const map: Record<string, string[]> = {
    clbp: ['spine','stretch'], np: ['neck','shoulder','stretch'],
    koa: ['knee','hip','stretch'], sp: ['shoulder','neck','stretch'],
    hip: ['hip','knee','stretch'], ankle: ['ankle','stretch'],
    fm: ['spine','stretch'], mps: ['spine','shoulder','neck','stretch'],
  }
  const regions = map[condition] || ['spine','stretch']
  const result: HEPExercise[] = []
  for (const r of regions) { if (HEP_LIBRARY[r]) result.push(...HEP_LIBRARY[r]) }
  return result
}
