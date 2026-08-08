// 基于Kisner治疗性运动 + FITT-VP循证参数的个性化运动处方库

export interface PrescribedExercise {
  id: string; name: string
  condition: string[]           // 适用病种
  impairment: string[]          // 针对的损伤(如'稳定性不足','活动度受限','力量不足')
  phase: string[]               // 适用阶段
  category: string              // 运动类别
  method: string                // 详细方法
  setsReps: string; frequency: string; duration: string
  progression: string           // 进阶标准
  precautions: string           // 注意事项
  aggravatingFactors: string[]  // 加重因素(有这些则不选此项)
  relievingFactors: string[]    // 缓解因素(有这些则优先选此项)
}

// ═══════════════════════════════════════════════════════════
// 脊柱 (Kisner Phase 4: Ch14-16) — CLBP
// ═══════════════════════════════════════════════════════════

const SPINE: PrescribedExercise[] = [
  {
    id:'sp_01',name:'腹横肌激活(四足位)',condition:['clbp'],impairment:['稳定性不足','核心无力','运动控制差'],phase:['acute','subacute'],category:'stabilization',
    method:'四足跪位。肚脐向脊柱方向收紧,保持正常呼吸。腰不塌不弓。先学会在四足位激活,再进阶到坐位、站位。',
    setsReps:'收紧10秒×10次',frequency:'每天3-4次',duration:'5-8分钟',
    progression:'四足位→坐位→站位→日常活动中维持',precautions:'不要憋气。不要用臀或腿代偿。收紧时腰痛加重→减小力度。',
    aggravatingFactors:[],relievingFactors:['卧位','支撑位','休息'],
  },
  {
    id:'sp_02',name:'猫牛式脊柱活动',condition:['clbp'],impairment:['活动度受限','僵硬','脊柱柔韧性差'],phase:['acute','subacute'],category:'rom',
    method:'四足跪位。吸气抬头塌腰(牛式)→呼气低头拱背(猫式)。慢速,在无痛范围移动。每个位置停留3秒。',
    setsReps:'10次×2-3组',frequency:'每天3-4次',duration:'5分钟',
    progression:'无痛范围逐步增大',precautions:'动作要慢!太快会诱发疼痛。只在无痛范围80%移动。',
    aggravatingFactors:['久坐加重','前屈加重'],relievingFactors:['活动后减轻','变换姿势减轻'],
  },
  {
    id:'sp_03',name:'鸟狗式',condition:['clbp'],impairment:['稳定性不足','运动控制差','核心无力'],phase:['subacute','chronic'],category:'stabilization',
    method:'四足跪位。同时抬起对侧手臂和腿,骨盆不旋转。保持5秒,缓慢放下,换对侧。背上放毛巾不能掉。',
    setsReps:'每侧8-12次×2-3组',frequency:'每天1次',duration:'8-10分钟',
    progression:'先单手→先单腿→同时→泡沫垫上',precautions:'不追求高度,追求稳定!骨盆绝对不能旋转。',
    aggravatingFactors:['站立加重'],relievingFactors:['四足位舒适'],
  },
  {
    id:'sp_04',name:'桥式(臀桥)',condition:['clbp'],impairment:['力量不足','臀肌无力'],phase:['subacute','chronic'],category:'strength',
    method:'仰卧屈膝。收紧臀部抬起至身体成直线。顶点夹臀保持3秒,缓慢放下(4秒)。关键:臀发力不是腰!',
    setsReps:'15次×3组',frequency:'每天1次',duration:'8分钟',
    progression:'双腿→单腿→脚踩泡沫轴→负重',precautions:'检查是否用腰代偿。手摸臀感受收紧。',
    aggravatingFactors:[],relievingFactors:['卧位舒适'],
  },
  {
    id:'sp_05',name:'McKenzie俯卧撑起',condition:['clbp'],impairment:['活动度受限','伸展方向偏好'],phase:['acute','subacute'],category:'rom',
    method:'俯卧,手在肩旁。撑起上半身,骨盆贴床。在无痛终点保持5秒。重复10次后站起走几步感受变化。',
    setsReps:'10次×2-3组',frequency:'每2小时1组',duration:'2分钟/组',
    progression:'无痛范围逐步增大→末端加小幅后仰',precautions:'骨盆必须贴床!只适用于伸展方向偏好者!',
    aggravatingFactors:['后伸加重','站立加重'],relievingFactors:['前屈减轻','俯卧减轻'],
  },
  {
    id:'sp_06',name:'双膝抱胸(屈曲)',condition:['clbp'],impairment:['活动度受限','屈曲方向偏好'],phase:['acute','subacute'],category:'rom',
    method:'仰卧。双手抱膝盖向胸口轻拉,感觉下背部轻微牵拉。保持20秒。先单膝→双膝。',
    setsReps:'每侧20秒×3次+双膝20秒×3次',frequency:'每天3-4次',duration:'5分钟',
    progression:'双膝抱胸→轻轻左右摇摆',precautions:'只适用于屈曲方向偏好!腿麻→立即停止。',
    aggravatingFactors:['前屈加重','坐位加重'],relievingFactors:['后伸减轻','卧位减轻'],
  },
  {
    id:'sp_07',name:'侧桥',condition:['clbp'],impairment:['稳定性不足','侧面核心弱'],phase:['chronic'],category:'stabilization',
    method:'侧卧,下方肘在肩正下方。髋抬离地面,身体成一直线。保持15-60秒。两侧必须都练。',
    setsReps:'每侧30-60秒×2-3组',frequency:'每天1次',duration:'5-8分钟',
    progression:'膝着地→直腿→上方腿抬起→负重',precautions:'身体不能前/后倒。肩痛→膝着地版。',
    aggravatingFactors:[],relievingFactors:[],
  },
  {
    id:'sp_08',name:'有氧快走',condition:['clbp'],impairment:['耐力不足','恐动症'],phase:['chronic','maintenance'],category:'aerobic',
    method:'先慢走3分钟热身。快走15-25分钟(能说话不能唱歌的强度)。最后3分钟慢走冷却。',
    setsReps:'20-30分钟',frequency:'每周3-5次',duration:'20-30分钟',
    progression:'5分钟起→每周+2-3分钟→北欧健走→慢跑',precautions:'走完拖脚/剪刀步→已超量。穿合适鞋,选平坦路面。',
    aggravatingFactors:['行走加重+腿麻'],relievingFactors:['行走减轻'],
  },
]

// ═══════════════════════════════════════════════════════════
// 下肢 (Kisner Phase 6: Ch20-23) — KOA/髋/踝
// ═══════════════════════════════════════════════════════════

const LOWER: PrescribedExercise[] = [
  {
    id:'le_01',name:'股四头肌等长收缩',condition:['koa'],impairment:['力量不足','疼痛限制活动'],phase:['acute'],category:'isometric',
    method:'坐位或仰卧伸膝。大腿前侧肌肉收紧,膝盖骨向大腿方向滑动。保持10秒→完全放松10秒。',
    setsReps:'15-20次×3-4组',frequency:'每天4-5次(分散全天)',duration:'8分钟',
    progression:'等长→脚踝挂沙袋→坐位伸膝(动态)',precautions:'不产生关节活动。区别肌肉酸vs关节痛。',
    aggravatingFactors:[],relievingFactors:['坐位舒适'],
  },
  {
    id:'le_02',name:'坐位伸膝(抗阻)',condition:['koa'],impairment:['力量不足','股四头肌弱'],phase:['subacute','chronic'],category:'strength',
    method:'坐椅子,腿下垂。缓慢伸膝至完全伸直。末位保持3秒,非常慢地放下(4秒)。控制回程!',
    setsReps:'15-20次×3组',frequency:'每天1次',duration:'10分钟',
    progression:'自重→脚踝0.5kg→1kg→2kg→弹力带',precautions:'放下比抬起慢!不用惯性。膝盖前侧痛→减小终末角度。',
    aggravatingFactors:['伸膝末位痛'],relievingFactors:['坐位无痛'],
  },
  {
    id:'le_03',name:'浅蹲(闭链)',condition:['koa'],impairment:['力量不足','功能受限'],phase:['chronic'],category:'strength',
    method:'双脚与肩同宽。缓慢下蹲30-45°,膝盖不超过脚尖。保持5秒,站起。可扶椅子确保安全。',
    setsReps:'10-15次×2-3组',frequency:'每天1次',duration:'8分钟',
    progression:'扶椅子→不扶→单腿→负重',precautions:'膝内翻>10°需医生评估。膝盖痛≤5/10。',
    aggravatingFactors:['下蹲痛','上楼痛'],relievingFactors:['坐位无痛'],
  },
  {
    id:'le_04',name:'直腿抬高',condition:['koa','hip'],impairment:['力量不足','无法负重训练'],phase:['subacute','chronic'],category:'strength',
    method:'仰卧,一侧膝伸直。抬腿至对侧膝盖高度(约30°)。缓慢放下。非负重训练。',
    setsReps:'12-15次×2-3组/每侧',frequency:'每天1次',duration:'8分钟',
    progression:'自重→脚踝沙袋0.5-2kg',precautions:'腰部不能离床。腰痛加重→减量。',
    aggravatingFactors:['仰卧不适'],relievingFactors:['卧位舒适'],
  },
  {
    id:'le_05',name:'蛤壳式(髋外旋)',condition:['hip'],impairment:['臀中肌弱','髋外旋力弱'],phase:['subacute','chronic'],category:'strength',
    method:'侧卧,双膝屈曲45°,脚跟并拢。上方膝盖像蛤壳一样打开,骨盆保持不动。缓慢收回。',
    setsReps:'15-20次×3组/每侧',frequency:'每天1次',duration:'8分钟',
    progression:'自重→弹力带→侧卧髋外展',precautions:'骨盆绝对不能旋转!感受臀中肌发力。',
    aggravatingFactors:['侧卧患侧痛'],relievingFactors:[],
  },
  {
    id:'le_06',name:'站姿髋外展',condition:['hip'],impairment:['臀中肌弱','髋外展力弱'],phase:['chronic'],category:'strength',
    method:'扶墙站立。患侧腿向外打开约30°,膝伸直,躯干不倾斜。缓慢收回。',
    setsReps:'15次×2-3组/每侧',frequency:'每天1次',duration:'6分钟',
    progression:'自重→弹力带→闭眼',precautions:'躯干不能倾斜代偿。',
    aggravatingFactors:['单腿站立痛'],relievingFactors:[],
  },
  {
    id:'le_07',name:'踝泵运动',condition:['ankle'],impairment:['活动度受限','踝僵'],phase:['acute','subacute'],category:'rom',
    method:'坐位或卧位。最大限度勾脚尖(背屈)→最大限度踮脚尖(跖屈)。在无痛终末保持3秒。',
    setsReps:'20-30次×3-4组',frequency:'每天4-5次',duration:'5分钟',
    progression:'无负重→弹力带抗阻→站立提踵',precautions:'急性期即可开始。踝骨折未愈合禁用。',
    aggravatingFactors:[],relievingFactors:['活动后减轻'],
  },
  {
    id:'le_08',name:'单腿站立(平衡)',condition:['ankle','koa'],impairment:['平衡能力差','本体感觉弱'],phase:['chronic'],category:'neuromuscular',
    method:'扶墙或椅子。患侧单腿站立。保持30秒。渐进:扶墙→不扶→闭眼→软垫上。',
    setsReps:'30秒×5次',frequency:'每天2次',duration:'8分钟',
    progression:'睁眼扶墙→睁眼不扶→闭眼→泡沫垫',precautions:'旁边必须有支撑物防摔!严重不稳需有人保护。',
    aggravatingFactors:['单腿站立剧痛'],relievingFactors:[],
  },
]

// ═══════════════════════════════════════════════════════════
// 上肢 (Kisner Phase 5: Ch17-19) — NP/SP
// ═══════════════════════════════════════════════════════════

const UPPER: PrescribedExercise[] = [
  {
    id:'ue_01',name:'颈深屈肌激活(收下巴)',condition:['np'],impairment:['稳定性不足','颈部深层肌肉弱'],phase:['acute','subacute'],category:'stabilization',
    method:'仰卧头下薄枕。轻收下巴向喉结方向,幅度仅2-3cm。后颈轻微牵拉感=做对了。保持10秒。',
    setsReps:'10-12次×2-3组',frequency:'每天3-4次',duration:'5分钟',
    progression:'仰卧→坐位→站位→日常维持',precautions:'幅度很小!不是抬头!手臂麻→立即停止。',
    aggravatingFactors:['仰卧颈痛加重'],relievingFactors:['支撑位舒适'],
  },
  {
    id:'ue_02',name:'肩胛骨后缩',condition:['np','sp'],impairment:['肩胛稳定性差','圆肩'],phase:['subacute','chronic'],category:'stabilization',
    method:'坐位或站位。先耸肩→再下沉放松→然后肩胛骨向后夹紧像夹一支笔。保持5秒。',
    setsReps:'15-20次×2-3组',frequency:'每天2-3次',duration:'5分钟',
    progression:'自重→弹力带划船→TRX划船',precautions:'不能耸肩!脖子放松。',
    aggravatingFactors:[],relievingFactors:[],
  },
  {
    id:'ue_03',name:'肩袖等长外旋',condition:['sp'],impairment:['力量不足','肩袖弱'],phase:['acute'],category:'isometric',
    method:'站或坐,患肘屈90°紧贴身体。手握拳外侧轻顶墙(墙不动)。感受肩后侧收紧。保持10秒。',
    setsReps:'10-12次×3组',frequency:'每天2-3次',duration:'5分钟',
    progression:'等长→弹力带外旋→哑铃外旋',precautions:'肘必须贴紧身体!力度30-50%即可。',
    aggravatingFactors:['外旋痛'],relievingFactors:['休息位舒适'],
  },
  {
    id:'ue_04',name:'靠墙滑行(肩)',condition:['sp'],impairment:['活动度受限','抬手困难'],phase:['subacute','chronic'],category:'rom',
    method:'背靠墙,手臂贴墙。缓慢向上滑行至无痛最高点,保持5秒,缓慢滑下。',
    setsReps:'8-10次×2组',frequency:'每天2次',duration:'5分钟',
    progression:'无痛范围逐步增大→负重',precautions:'只在无痛范围!肩峰下撞击疼痛加重→停止。',
    aggravatingFactors:['抬手60-120°痛'],relievingFactors:['手臂下垂舒适'],
  },
  {
    id:'ue_05',name:'颈部侧屈牵拉',condition:['np'],impairment:['活动度受限','肌肉紧张'],phase:['subacute','chronic'],category:'stretch',
    method:'坐位手扶椅子固定肩膀。头向对侧倾,耳朵靠向肩膀。颈侧牵拉感,保持20秒。',
    setsReps:'20秒×3次/每侧',frequency:'每天3-4次',duration:'5分钟',
    progression:'保持时间20→30→45秒',precautions:'牵拉感正常,疼痛停止。头晕→立即停。',
    aggravatingFactors:['侧屈痛'],relievingFactors:['牵拉后舒适'],
  },
]

// ═══════════════════════════════════════════════════════════
// 通用牵伸 (所有病种可用)
// ═══════════════════════════════════════════════════════════

const STRETCHES: PrescribedExercise[] = [
  {
    id:'st_01',name:'腘绳肌牵拉',condition:['clbp','koa','hip'],impairment:['柔韧性差','肌肉紧张'],phase:['subacute','chronic','maintenance'],category:'stretch',
    method:'坐位伸患腿,身体前倾,背挺直。大腿后侧牵拉感,保持30秒,不弹震。',
    setsReps:'30秒×3次',frequency:'每天2次',duration:'5分钟',
    progression:'保持时间30→45→60秒',precautions:'牵拉感正常,疼痛停止。腰不能弓。',
    aggravatingFactors:['坐位前倾腰痛'],relievingFactors:['牵拉后舒适'],
  },
  {
    id:'st_02',name:'股四头肌牵拉',condition:['koa','hip'],impairment:['柔韧性差','股四头肌紧张'],phase:['subacute','chronic','maintenance'],category:'stretch',
    method:'扶墙站,患侧屈膝手抓脚,拉向臀部。大腿前侧牵拉感,保持30秒。',
    setsReps:'30秒×3次/每侧',frequency:'每天2次',duration:'5分钟',
    progression:'保持时间30→45→60秒',precautions:'膝前痛→调整角度。不要弓背。',
    aggravatingFactors:['单腿站立不稳'],relievingFactors:['牵拉后舒适'],
  },
  {
    id:'st_03',name:'腓肠肌牵拉',condition:['ankle','koa'],impairment:['柔韧性差','小腿紧张'],phase:['subacute','chronic','maintenance'],category:'stretch',
    method:'面墙站,患腿在后伸直,脚跟不离地。身体前倾,小腿牵拉感,保持30秒。',
    setsReps:'30秒×3次',frequency:'每天2-3次',duration:'5分钟',
    progression:'保持时间30→45→60秒',precautions:'跟腱炎急性期慎用。',
    aggravatingFactors:['站立不稳'],relievingFactors:['牵拉后舒适'],
  },
  {
    id:'st_04',name:'梨状肌牵拉',condition:['clbp','hip'],impairment:['柔韧性差','臀部深处紧张'],phase:['subacute','chronic','maintenance'],category:'stretch',
    method:'坐位,患腿跷二郎腿。身体前倾,臀部深处牵拉感,保持30秒。',
    setsReps:'30秒×3次/每侧',frequency:'每天2次',duration:'5分钟',
    progression:'保持时间30→45→60秒',precautions:'牵拉感应在臀部深处,不在腰部。',
    aggravatingFactors:['坐位前倾腰痛'],relievingFactors:['牵拉后舒适'],
  },
]

// ═══════════════════════════════════════════════════════════
// 脊柱进阶 (Kisner Ch14-16 补充)
// ═══════════════════════════════════════════════════════════

const SPINE_ADVANCED: PrescribedExercise[] = [
  { id:'sp_09',name:'多裂肌激活(俯卧)',condition:['clbp'],impairment:['稳定性不足','节段控制差'],phase:['subacute','chronic'],category:'stabilization',
    method:'俯卧。治疗师或自己用手指轻触脊柱旁肌肉。尝试轻轻收紧深层肌肉,手指感受到肌肉微微隆起但不要产生可见的脊柱活动。保持10秒。',
    setsReps:'10次×2组',frequency:'每天2次',duration:'5分钟',progression:'俯卧→四足位→坐位→站位',precautions:'不是脊柱大幅度活动!是深层肌肉的微小收缩。',aggravatingFactors:[],relievingFactors:['俯卧舒适'] },
  { id:'sp_10',name:'膈肌呼吸训练',condition:['clbp'],impairment:['呼吸模式异常','核心稳定基础差'],phase:['acute','subacute'],category:'stabilization',
    method:'仰卧屈膝。一手放胸口,一手放腹部。吸气时腹部鼓起(胸口不动),呼气时腹部自然回落。建立腹式呼吸模式后再配合核心训练。',
    setsReps:'5-10次深呼吸×3组',frequency:'每天3-4次',duration:'5分钟',progression:'仰卧→坐位→站位→运动中维持',precautions:'先学会腹式呼吸再做核心训练。',aggravatingFactors:[],relievingFactors:['仰卧舒适'] },
  { id:'sp_11',name:'神经动力学—坐骨神经滑动',condition:['clbp'],impairment:['神经根症状','腿麻/放射痛'],phase:['subacute'],category:'neuromuscular',
    method:'坐位。缓慢伸膝至症状出现→退回10°→踝背屈→颈屈→逐个叠加至症状出现→退一步。反复5-10次。滑动神经,不是牵拉!',
    setsReps:'10次×2组',frequency:'每天2次',duration:'5分钟',progression:'无痛范围逐步增大',precautions:'症状加重→减范围→持续加重则暂停。不是所有人都适合!',aggravatingFactors:[],relievingFactors:[] },
  { id:'sp_12',name:'靠墙坐(椎管狭窄)',condition:['clbp'],impairment:['站立/行走耐力差','椎管狭窄'],phase:['chronic'],category:'functional',
    method:'背靠墙,脚离墙30cm。缓慢下滑至半蹲位(膝30-45°),保持30秒-2分钟。椎管狭窄患者屈曲位可增加椎管容积。',
    setsReps:'30秒-2分钟×3-5次',frequency:'每天1-2次',duration:'10分钟',progression:'保持时间逐步延长',precautions:'只适用于椎管狭窄(后伸加重,前屈缓解)。',aggravatingFactors:[],relievingFactors:['前屈位','坐位'] },
  { id:'sp_13',name:'死虫式(渐进)',condition:['clbp'],impairment:['运动控制差','核心协调弱'],phase:['chronic'],category:'stabilization',
    method:'仰卧,手臂上举朝天,双腿抬起90°屈膝。对侧手臂和腿同时缓慢放下,腰必须贴床。回到起始位,换另一侧。',
    setsReps:'每侧8-12次×2组',frequency:'每天1次',duration:'8分钟',progression:'腿放得更低→直腿→加负重',precautions:'腰必须贴床!一旦腰弓起→退回上一步。',aggravatingFactors:[],relievingFactors:['仰卧舒适'] },
]

// ═══════════════════════════════════════════════════════════
// 下肢进阶 (Kisner Ch20-23 补充)
// ═══════════════════════════════════════════════════════════

const LOWER_ADVANCED: PrescribedExercise[] = [
  { id:'le_09',name:'侧卧髋外展',condition:['hip'],impairment:['臀中肌弱','髋外展力弱'],phase:['subacute','chronic'],category:'strength',
    method:'侧卧,下方腿微屈。上方腿伸直,缓慢抬高至约30°,骨盆不后倒。保持2秒,缓慢放下。',
    setsReps:'15-20次×2-3组/每侧',frequency:'每天1次',duration:'8分钟',progression:'自重→踝沙袋→弹力带',precautions:'骨盆不能后倒!抬腿高度不重要,重要的是骨盆稳定。',aggravatingFactors:['侧卧不适'],relievingFactors:[] },
  { id:'le_10',name:'俯卧伸髋',condition:['hip','clbp'],impairment:['臀大肌弱','伸髋力弱'],phase:['chronic'],category:'strength',
    method:'俯卧。收紧臀大肌,缓慢抬腿离开床面约15-20cm(膝伸直)。保持2秒,缓慢放下。腰不代偿。',
    setsReps:'12-15次×2组/每侧',frequency:'每天1次',duration:'6分钟',progression:'自重→踝沙袋0.5-2kg',precautions:'不能用到腰!抬腿高度不重要。',aggravatingFactors:['俯卧不适'],relievingFactors:[] },
  { id:'le_11',name:'弹力带四向髋',condition:['hip'],impairment:['髋周力量弱','多方向稳定性差'],phase:['chronic'],category:'strength',
    method:'站姿,弹力带绕踝。分别做屈髋(前)、伸髋(后)、外展(侧)、内收(交叉)四个方向。每个方向10-15次。',
    setsReps:'四方向×10-15次×2组',frequency:'每天1次',duration:'10分钟',progression:'最轻弹力带→中级→强',precautions:'所有方向控制回程(离心)。',aggravatingFactors:['站立不稳'],relievingFactors:[] },
  { id:'le_12',name:'踝字母书写',condition:['ankle'],impairment:['踝活动度受限','踝僵'],phase:['acute','subacute'],category:'rom',
    method:'坐位伸膝。用脚拇趾在空中写A-Z全部26个字母。每个字母由踝关节完成,腿不动。',
    setsReps:'A-Z写一遍',frequency:'每天2-3次',duration:'5分钟',progression:'幅度从小到大',precautions:'急性期即可开始。无痛范围。',aggravatingFactors:[],relievingFactors:['活动后舒适'] },
  { id:'le_13',name:'台阶训练',condition:['koa','ankle'],impairment:['功能受限','上下楼困难'],phase:['chronic'],category:'functional',
    method:'面对10-15cm台阶。患腿先上→健腿跟上→患腿先下→健腿跟下。控制速度,扶手确保安全。',
    setsReps:'上下8-10次×2组',frequency:'每天1次',duration:'8分钟',progression:'台阶高度:10→15→20cm',precautions:'一定要扶扶手!好上坏下(上楼健腿先,下楼患腿先)。',aggravatingFactors:['上下楼剧痛'],relievingFactors:[] },
]

// ═══════════════════════════════════════════════════════════
// 上肢进阶 (Kisner Ch17-19 补充)
// ═══════════════════════════════════════════════════════════

const UPPER_ADVANCED: PrescribedExercise[] = [
  { id:'ue_06',name:'肩胛骨时钟',condition:['np','sp'],impairment:['肩胛控制差','肩胛稳定性不足'],phase:['subacute','chronic'],category:'stabilization',
    method:'坐位或站位。想象肩胛骨是一个时钟:向上(12点)→后缩(3点)→下沉(6点)→前伸(9点)。每个方向保持3秒,缓慢移动。',
    setsReps:'顺时针+逆时针×10次',frequency:'每天2-3次',duration:'5分钟',progression:'自重→手持轻物→弹力带',precautions:'动作要慢!脖子放松。',aggravatingFactors:[],relievingFactors:[] },
  { id:'ue_07',name:'门框胸部牵拉',condition:['sp','np'],impairment:['肌肉紧张','胸部紧张/圆肩'],phase:['subacute','chronic','maintenance'],category:'stretch',
    method:'站门框旁。手臂扶门框,肘略低于肩。身体缓慢前转,胸前和肩前牵拉感,保持30秒。',
    setsReps:'30秒×3次/每侧',frequency:'每天2次',duration:'5分钟',progression:'保持30→45→60秒',precautions:'牵拉感正常,疼痛停止。肩关节不稳者注意。',aggravatingFactors:['肩前痛'],relievingFactors:['牵拉后舒适'] },
  { id:'ue_08',name:'上肢神经滑动(正中神经)',condition:['np'],impairment:['神经根症状','手臂麻/痛'],phase:['subacute'],category:'neuromuscular',
    method:'坐位。患侧手张开→腕背伸→前臂旋后→肘伸直→肩外展→至症状出现→退回10°。反复5-10次。滑动神经!',
    setsReps:'10次×2组',frequency:'每天2-3次',duration:'5分钟',progression:'无痛范围逐步增大',precautions:'症状加重→减范围→持续加重则暂停。',aggravatingFactors:[],relievingFactors:[] },
  { id:'ue_09',name:'壁天使',condition:['np','sp'],impairment:['肩胛控制差','上交叉综合征'],phase:['subacute','chronic'],category:'rom',
    method:'背靠墙,脚离墙15cm。手臂贴墙成"W"形。缓慢上滑成"W"→"L"→尽量到"Y"(如无痛),再缓慢下滑回"W"。',
    setsReps:'8-10次×2组',frequency:'每天2次',duration:'5分钟',progression:'无痛范围逐步增大',precautions:'腰和头必须贴墙!只在无痛范围。',aggravatingFactors:['抬手痛'],relievingFactors:['手臂下垂舒适'] },
]

// ═══════════════════════════════════════════════════════════
// 肩部专项 (Kisner Ch17 补充 — SP核心)
// ═══════════════════════════════════════════════════════════

const SHOULDER: PrescribedExercise[] = [
  { id:'sh_01',name:'钟摆运动(Codman)',condition:['sp'],impairment:['疼痛限制活动','术后早期'],phase:['acute'],category:'rom',
    method:'弯腰,患侧手臂自然悬垂。利用身体晃动带动手臂做前后、左右、画圈摆动。幅度从小到大。每次2-3分钟。',
    setsReps:'前后+左右+画圈×各1-2分钟',frequency:'每天3-4次',duration:'5-8分钟',progression:'无痛范围逐步增大→手持轻物',precautions:'是被动摆动不是主动用力!肩关节放松。',aggravatingFactors:[],relievingFactors:['手臂下垂舒适'] },
  { id:'sh_02',name:'肩袖等长内旋',condition:['sp'],impairment:['力量不足','肩袖弱'],phase:['acute'],category:'isometric',
    method:'站姿,患肘屈90°贴身体。手握拳内侧轻顶门框(门框不动)。保持10秒,完全放松。',
    setsReps:'10次×3组',frequency:'每天2-3次',duration:'5分钟',progression:'等长→弹力带内旋',precautions:'力度30-50%。肘贴紧身体!',aggravatingFactors:[],relievingFactors:['休息位'] },
  { id:'sh_03',name:'弹力带肩外旋(进阶)',condition:['sp'],impairment:['肩袖力弱','外旋肌力不足'],phase:['subacute','chronic'],category:'strength',
    method:'站姿,肘屈90°贴身体,手持弹力带。缓慢向外旋转至无痛范围终点,控制回程(离心2-3秒)。身体不能旋转代偿。',
    setsReps:'12-15次×3组',frequency:'每天1次',duration:'8分钟',progression:'最轻→中→强弹力带',precautions:'控制离心阶段!身体不能转。肩峰撞击→避免疼痛弧。',aggravatingFactors:['外旋60-120°痛'],relievingFactors:[] },
  { id:'sh_04',name:'弹力带肩内旋',condition:['sp'],impairment:['肩袖力弱','内旋肌力不足'],phase:['subacute','chronic'],category:'strength',
    method:'站姿,患侧靠近门框。弹力带固定于门把。肘屈90°贴身体,缓慢向内旋转。',
    setsReps:'12-15次×3组',frequency:'每天1次',duration:'6分钟',progression:'最轻→中→强弹力带',precautions:'肘贴紧身体。控制回程。',aggravatingFactors:[],relievingFactors:[] },
  { id:'sh_05',name:'肩胛平面外展(Scaption)',condition:['sp'],impairment:['肩袖力弱','肩肱节律异常'],phase:['chronic'],category:'strength',
    method:'站姿,手臂在身体前方30°平面(肩胛平面)上举至肩高,拇指朝上(Full Can)。缓慢下降。不超过肩高!',
    setsReps:'12-15次×2-3组',frequency:'每天1次',duration:'8分钟',progression:'自重→哑铃0.5→1→2kg',precautions:'不超过90°(肩高)!避免疼痛弧。',aggravatingFactors:['抬手60-120°痛'],relievingFactors:[] },
  { id:'sh_06',name:'俯卧肩水平外展(T字)',condition:['sp'],impairment:['肩胛稳定肌弱','菱形肌/中斜方肌弱'],phase:['chronic'],category:'strength',
    method:'俯卧,手臂向两侧平伸成T字,拇指朝上。缓慢抬起手臂离开床面(挤压肩胛骨),保持2秒,缓慢放下。',
    setsReps:'12-15次×2组',frequency:'每天1次',duration:'5分钟',progression:'自重→手持轻物→弹力带',precautions:'头不能抬起!只用肩胛骨发力。',aggravatingFactors:['俯卧不适'],relievingFactors:[] },
  { id:'sh_07',name:'肩关节屈曲(滑轮/棍棒)',condition:['sp'],impairment:['活动度受限','抬手困难'],phase:['subacute'],category:'rom',
    method:'仰卧或坐位。健侧手帮助患侧手臂上举(用棍子或滑轮)。患侧完全放松。在无痛终点保持10秒,缓慢放下。',
    setsReps:'8-10次×2组',frequency:'每天2-3次',duration:'8分钟',progression:'无痛角度逐步增大',precautions:'患侧完全被动!健侧出力。只在无痛范围。',aggravatingFactors:[],relievingFactors:['辅助下舒适'] },
  { id:'sh_08',name:'睡眠姿势指导(肩)',condition:['sp'],impairment:['夜间痛','睡眠受影响'],phase:['acute','subacute'],category:'other',
    method:'侧卧时患侧在上,下方垫枕头支撑患侧手臂。仰卧时患侧手臂下垫薄枕。避免患侧在下睡觉。',
    setsReps:'每晚',frequency:'每晚',duration:'',progression:'',precautions:'夜间痛持续加重→就医。',aggravatingFactors:['夜间痛'],relievingFactors:['支撑位睡眠'] },
]

// ═══════════════════════════════════════════════════════════
// 颈部专项 (Kisner Ch16 补充 — NP核心)
// ═══════════════════════════════════════════════════════════

const NECK: PrescribedExercise[] = [
  { id:'nk_01',name:'颈深屈肌等长(压力生物反馈)',condition:['np'],impairment:['颈深屈肌弱','CCF控制差'],phase:['acute','subacute'],category:'stabilization',
    method:'仰卧。压力生物反馈垫置于颈下(或毛巾卷替代)。轻收下巴像说"是",目标是压力表从20mmHg升到22-30mmHg(或感受颈后轻牵拉)。保持10秒。',
    setsReps:'10次×2-3组',frequency:'每天3-4次',duration:'5分钟',progression:'保持10秒→20秒→坐位→站位',precautions:'幅度非常小!手臂麻→立即停止。',aggravatingFactors:['仰卧颈痛'],relievingFactors:['支撑位舒适'] },
  { id:'nk_02',name:'上胸椎活动度(毛巾卷)',condition:['np'],impairment:['胸椎活动受限','上交叉姿势'],phase:['subacute','chronic'],category:'rom',
    method:'仰卧,毛巾卷纵向置于胸椎下(肩胛骨之间)。手臂上举过头。保持2-5分钟,深呼吸。',
    setsReps:'2-5分钟×2次',frequency:'每天1-2次',duration:'5-10分钟',progression:'毛巾卷→泡沫轴',precautions:'不是颈部后仰!是胸椎伸展。',aggravatingFactors:['后伸头晕'],relievingFactors:['牵拉后舒适'] },
  { id:'nk_03',name:'颈部等长抗阻(四方向)',condition:['np'],impairment:['力量不足','颈部肌肉弱'],phase:['subacute','chronic'],category:'isometric',
    method:'坐位。手放在前额/后脑/左侧/右侧。头用力顶手,手提供相等阻力,头不移动。每个方向保持10秒。',
    setsReps:'四方向×10秒×3组',frequency:'每天2次',duration:'5分钟',progression:'10秒→15秒→坐位→站位',precautions:'力度30-50%!头不移动。',aggravatingFactors:['抗阻时手臂麻'],relievingFactors:[] },
]

// ═══════════════════════════════════════════════════════════
// 全身+特殊 (Kisner Ch24-25 + Gibbons)
// ═══════════════════════════════════════════════════════════

const SPECIAL: PrescribedExercise[] = [
  { id:'spc_01',name:'泡沫轴胸椎伸展',condition:['clbp','np'],impairment:['活动度受限','胸椎僵'],phase:['subacute','chronic'],category:'rom',
    method:'仰卧,泡沫轴置于上背(肩胛骨下缘)。双手抱头,缓慢做胸椎后伸。腰部保持稳定。',
    setsReps:'8-10次',frequency:'每天1次',duration:'5分钟',progression:'无痛范围逐步增大',precautions:'腰不能代偿!骨质疏松禁用。',aggravatingFactors:['后伸痛'],relievingFactors:['活动后舒适'] },
  { id:'spc_02',name:'臀肌自我筋膜放松',condition:['clbp','hip'],impairment:['肌肉紧张','激痛点'],phase:['subacute','chronic'],category:'stretch',
    method:'坐位,网球置于臀部最酸痛处。身体重量轻轻压在网球上,找到激痛点→保持按压30-60秒→疼痛减轻后再移动到下一个点。',
    setsReps:'每点30-60秒',frequency:'每天2-3次',duration:'8分钟',progression:'网球→曲棍球(更硬)',precautions:'不要按到骨头!坐骨神经区域避免重压。',aggravatingFactors:['按压后加重'],relievingFactors:['按压后舒适'] },
  { id:'spc_03',name:'水中行走/运动',condition:['clbp','koa','hip','fm'],impairment:['恐动症','疼痛限制负重','多关节受累'],phase:['subacute','chronic'],category:'aerobic',
    method:'在齐腰深温水中(32-34°C)向前、向后、侧向行走各3-5分钟。水浮力减负,温暖缓解僵硬。',
    setsReps:'15-20分钟',frequency:'每周3-5次',duration:'15-20分钟',progression:'行走→慢跑→游泳→水中操',precautions:'水温不过热。开放伤口/感染禁入。',aggravatingFactors:[],relievingFactors:['温水舒适','无负重舒适'] },
  { id:'spc_04',name:'分级暴露训练(恐动症)',condition:['clbp','koa','sp','fm'],impairment:['恐动症','害怕特定动作'],phase:['chronic'],category:'functional',
    method:'把你害怕的动作切成小到不可怕的步骤。如不敢弯腰→①坐着微弯②站着微弯③弯多一点④拿起轻物。每步做到不恐惧再进下一步。',
    setsReps:'按个体进度',frequency:'每天1次',duration:'10-15分钟',progression:'恐惧等级逐步上升',precautions:'关键是"不恐惧"不是"不疼"。疼痛≤5/10可接受。',aggravatingFactors:[],relievingFactors:['分级暴露后信心增加'] },
]

// 所有运动
export const ALL_KISNER_EXERCISES: PrescribedExercise[] = [...SPINE, ...SPINE_ADVANCED, ...LOWER, ...LOWER_ADVANCED, ...UPPER, ...UPPER_ADVANCED, ...SHOULDER, ...NECK, ...STRETCHES, ...SPECIAL]

// ═══════════════════════════════════════════════════════════
// 个性化运动处方引擎
// ═══════════════════════════════════════════════════════════

export interface PatientProfile {
  condition: string
  painLevel: number                // 0-10
  phase: string                    // acute/subacute/chronic/maintenance
  impairments: string[]            // 主要损伤
  aggravatingFactors: string[]     // 加重因素
  relievingFactors: string[]       // 缓解因素
  functionalLevel: string          // 功能水平描述
  goals: string                    // 康复目标
}

export function prescribeExercises(profile: PatientProfile): PrescribedExercise[] {
  const candidates = ALL_KISNER_EXERCISES.filter(ex => {
    // 通用运动(多病种)始终保留; 或匹配当前病种
    const isUniversal = ex.condition.length >= 3 // 多病种覆盖=通用
    const matchesCondition = ex.condition.includes(profile.condition)
    if (!isUniversal && !matchesCondition) return false
    // 阶段匹配(至少一个阶段匹配)
    const phaseMatch = ex.phase.some(p => p === profile.phase || p === 'subacute')
    if (!phaseMatch) return false
    // 避免加重因素(只有在明确匹配时才排除)
    if (profile.aggravatingFactors.some(af => ex.aggravatingFactors.includes(af)) && matchesCondition) return false
    return true
  })

  // 按损伤匹配度排序
  const scored = candidates.map(ex => {
    let score = 0
    // 损伤匹配加分
    for (const imp of profile.impairments) {
      if (ex.impairment.includes(imp)) score += 3
    }
    // 缓解因素匹配加分
    for (const rf of profile.relievingFactors) {
      if (ex.relievingFactors.includes(rf)) score += 2
    }
    // 阶段精确匹配加分
    if (ex.phase.includes(profile.phase)) score += 2
    return { ex, score }
  })

  scored.sort((a, b) => b.score - a.score)
  return scored.map(s => s.ex)
}
