// 成人肌肉骨骼疼痛 家庭康复指导 母卡库 — 32张
// 来源: 成人肌肉骨骼疼痛_家庭康复指导母卡.docx

import type { ExerciseItem } from '../../../core/types'

export interface MSKMasterCard {
  id: string; name: string; condition: string; mandatory: boolean
  category: ExerciseItem['category']; user: 'patient' | 'family' | 'both'
  content: string; // 完整卡片内容(含怎么做+为什么+安全)
  painRule: string; setsReps: string; frequency: string
  redFlags: string[]
}

export const MSK_CARDS: MSKMasterCard[] = [

  // ═══════════════════════════════════════════════════════
  // 通用底盘 (7张,含4张强制) — 适用于所有肌骨疼痛
  // ═══════════════════════════════════════════════════════

  { id:'MSK-00-01',name:'开始之前必须知道的六件事',condition:'all',mandatory:true,category:'other',user:'patient',
    content:'①影像是这份方案里最大的伤害来源——无症状的人做磁共振也有很高比例查出"异常"。报告上那些字一旦被当作疼痛的原因,你会得出"我的脊柱坏了"的结论,而这个结论会导致恐动和失能。②卧床有害。保持活动是恢复的关键。③疼痛持续几个月后,神经系统本身会变得更敏感——"更疼"不代表"又伤到了"。④运动是一线治疗,但必须附疼痛规则:运动中疼痛≤5/10,运动后24小时内回到基线。⑤药物/注射/手术:本系统只提供"该问医生什么"。⑥家属的过度关切与更差的结局相关——反复问"疼不疼"、抢着帮忙、劝你"别动"是出于爱,但会加重失能。',
    painRule:'',setsReps:'',frequency:'',redFlags:[]},
  { id:'MSK-00-02',name:'这些是红旗',condition:'all',mandatory:true,category:'other',user:'patient',
    content:'以下信号需要立即就医,不要等:\n🚨会阴/肛周麻木、尿不出来或失禁、双腿进行性无力→马尾综合征,急症!\n🚨手变笨(扣扣子困难)、走路踩棉花→脊髓病,急症!\n🔴发热+剧烈背痛、癌症病史+新发持续背痛、明确外伤后痛→红旗,立即就医\n🔴45岁前起病+晨僵>30分钟+活动后减轻→炎性,就诊风湿免疫科\n🚨颈部外伤后疼痛/眩晕/复视→急症,制动并立即就医\n🔴关节红肿热痛+发热→急症\n🔴说出想死的话/自伤→立即就医',
    painRule:'',setsReps:'',frequency:'',redFlags:['会阴麻木','尿失禁','双腿无力','踩棉花','发热+背痛','癌症史+新发痛','外伤','晨僵>30min','关节红肿热','自杀意念']},
  { id:'MSK-00-04',name:'疼，不等于又伤到了',condition:'all',mandatory:false,category:'other',user:'patient',
    content:'急性期:疼痛大致对应组织损伤。但疼痛持续几个月后,神经系统本身会变得更敏感——同样的刺激产生更强的疼痛信号。这叫做中枢敏化。这意味着"更疼"并不代表"又伤到了"。就像烟雾报警器:一开始只在真的着火时响,后来烧个 toast 也响。不是警报器坏了,是它太敏感了。理解了这一点,"一动就疼"就不会被解读为"我的身体在告诉我不要动"——而是"我的神经系统需要重新训练"。',
    painRule:'',setsReps:'',frequency:'',redFlags:[]},
  { id:'MSK-00-05',name:'疼到什么程度可以继续',condition:'all',mandatory:true,category:'other',user:'patient',
    content:'运动疼痛可接受规则(铁律62,所有运动卡必须遵守):①运动过程中疼痛不超过5/10(0=不疼,10=最疼)②运动后24小时内疼痛回到运动前水平③如果运动后第二天疼痛仍然明显加重→下一组减量50%④如果连续两周可以完成当前剂量→每周增加不超过10%。这条规则不是为了让你少练——是为了让你能一直练下去。',
    painRule:'运动中≤5/10,24h内回基线',setsReps:'',frequency:'',redFlags:[]},
  { id:'MSK-00-06',name:'从多少开始，加多快',condition:'all',mandatory:false,category:'other',user:'patient',
    content:'从你目前能轻松完成的量开始,而不是从"应该做到"的量开始。起始剂量=当前最长能力的80%。每周增幅≤10%。例:现在能走10分钟→从8分钟开始→下周9分钟→下周10分钟。不要比进度快——要比昨天多坚持一天。进步不是直线——有些周持平,有些周退步,这都是正常的。',
    painRule:'',setsReps:'',frequency:'',redFlags:[]},
  { id:'MSK-00-07',name:'他不敢动',condition:'all',mandatory:false,category:'other',user:'patient',
    content:'恐动症:因为害怕疼痛或再次受伤而回避活动。越不动→越弱→越疼→越不敢动。打破这个循环的方法:不是等到不疼了再动,而是在可接受的疼痛范围内逐步恢复活动。分级暴露:把你害怕的动作切成小到不可怕的步骤。如:不敢弯腰→先坐着弯→再站着微弯→再弯多一点→再拿起轻东西。每一步都做到不恐惧了再进下一步。',
    painRule:'',setsReps:'',frequency:'',redFlags:[]},
  { id:'MSK-00-03',name:'影像:什么时候该拍,什么时候不该',condition:'all',mandatory:true,category:'other',user:'patient',
    content:'没有红旗信号时,常规影像学检查(特别是磁共振)不被推荐。因为:①没有疼痛的人磁共振也有很多"异常"②看到报告上的字眼会加重恐动③不会改变最初几周的治疗方案④额外的辐射暴露和花费。该拍的时候:出现红旗信号(见MSK-00-02)、症状持续6周以上且明显影响功能、或医生认为有必要。',
    painRule:'',setsReps:'',frequency:'',redFlags:[]},

  // ═══════════════════════════════════════════════════════
  // 腰背痛 LBP (8张,含2张强制)
  // ═══════════════════════════════════════════════════════

  { id:'LBP-01',name:'急性腰痛的头两周',condition:'clbp',mandatory:true,category:'pt',user:'patient',
    content:'急性腰痛的头两周:①不需要卧床——卧床超过1-2天会让恢复变慢。②在可耐受范围内保持活动——走动比躺着好。③大多数急性腰痛在2-6周内明显好转——不需要拍片、不需要特殊治疗。④可以做的事:平地慢走、温和的腰骨盆活动(如猫牛式)、避免长时间坐着不动。⑤暂时避免的事:大重量、快速扭转、长时间弯腰。这是自限性的——绝大多数急性腰痛在6周内好转,不管你做什么或不做什么。',
    painRule:'运动中腰腿痛≤5/10,24h回基线',setsReps:'按耐受程度活动',frequency:'能走就走,不躺着',redFlags:['马尾症状','双腿无力','会阴麻木']},
  { id:'LBP-02',name:'每天走路',condition:'clbp',mandatory:false,category:'aerobic',user:'patient',
    content:'走路是腰痛最安全、证据最充分的有氧运动。从你能轻松完成的时长开始(如8-10分钟),每周增加10%。目标:每天累计20-30分钟。走路时:①自然摆臂②步幅不要过大③如果走路加重腿麻→减少时间→仍然加重→告诉医生。疼痛在走路时轻微增加(1-3分)是正常的——神经系统在适应。走路不是"锻炼腰",是告诉大脑"动是安全的"。',
    painRule:'走路中疼痛≤5/10,24h回基线',setsReps:'20-30分钟/天',frequency:'每天1次',redFlags:['走路时腿麻加重','跛行']},
  { id:'LBP-03',name:'你需要的不是「练核心」',condition:'clbp',mandatory:false,category:'stabilization',user:'patient',
    content:'核心稳定训练有它的位置,但"核心无力→腰痛"这个单一解释过于简化。你的腰不是"松了"需要"收紧",更可能是"累了"需要"换姿势"。这条卡的意思是:如果你已经试过各种"练核心",腰痛并没有好,不要认为是自己练得不够多。尝试:换姿势(不要固定一种)、走起来、有时候什么也不做——让身体自己恢复。',
    painRule:'',setsReps:'',frequency:'',redFlags:[]},
  { id:'LBP-04',name:'找到你的方向',condition:'clbp',mandatory:false,category:'rom',user:'patient',
    content:'有些腰痛有"方向偏好":①弯腰更舒服→反复做温和的前屈(屈曲偏好)②后仰更舒服→反复做温和的后伸(伸展偏好,如俯卧撑起)③某个方向明显加重疼痛→先避开那个方向。你可以自己试:做10次温和的弯腰→站起走路感受变化。再做10次温和的后仰→走路感受。哪个方向让你感觉好一点——那个方向就是你现在需要的。如果没有偏好的方向→没关系,保持多方向活动就行。',
    painRule:'运动中腰腿痛≤5/10,24h回基线',setsReps:'10次×2-3组',frequency:'每天2-3次',redFlags:['腿麻加重','疼痛远端化']},
  { id:'LBP-05',name:'关于搬东西的实话',condition:'clbp',mandatory:false,category:'functional',user:'patient',
    content:'搬东西的正确方法不是"用腿不用腰"——这是一个被过度简化的建议。真正有效的:①靠近要搬的东西(缩短力臂)②保持脊柱在无痛的中立位③收紧腹部(像准备被轻轻打一拳)④用腿发力站起来⑤不要同时转身+搬(转身时脚下跟着转)。更重要的是:如果你已经很久没搬过重物→从很轻的开始→让身体有时间适应。不是"不敢搬",是"从轻的开始搬"。',
    painRule:'搬物时疼痛≤5/10',setsReps:'',frequency:'',redFlags:['搬物后腿麻','搬物后剧烈腰痛']},
  { id:'LBP-06',name:'久坐与回到工作',condition:'clbp',mandatory:false,category:'other',user:'patient',
    content:'能回到工作,就尽量回到工作——即使还疼。越久脱离工作,回去的难度越大。如果你需要久坐:①每30分钟站起来走1-2分钟②坐姿:屁股坐满椅子→腰有支撑→脚踩地③电脑屏幕与眼平齐④腰背的轻微不适不等于"坐姿有损"。与雇主沟通:可能需要临时调整(工间多休息/暂时减量/改变工作台),但目标是渐进回到正常。',
    painRule:'',setsReps:'',frequency:'',redFlags:[]},
  { id:'LBP-07',name:'腿麻了',condition:'clbp',mandatory:true,category:'other',user:'patient',
    content:'腿部放射痛/麻木(坐骨神经痛/神经根病):①大多数神经根病也是自限性的——6-12周内会好转②找到一个让腿不那么痛的姿势(通常向前屈一点)③避免长时间坐和弯腰④如果出现:会阴麻木/尿不出来/双腿进行性无力→那是马尾综合征——立即急诊,不要等。腿麻不等于腿要废了,但如果有进行性肌力下降→告诉医生。',
    painRule:'',setsReps:'',frequency:'',redFlags:['会阴麻木','尿失禁','双腿渐进性无力','肌力下降']},
  { id:'LBP-08',name:'它又犯了',condition:'clbp',mandatory:false,category:'other',user:'patient',
    content:'腰痛复发是常见的——不意味着"之前的方法都白费了"或"我的腰好不了"。复发时:①回想上次是怎么好的——那些方法这次大概率仍然有效②复发通常比第一次轻、恢复更快③每复发一次都是在学"我的腰需要什么"④把复发当作一个信号——"最近是不是压力大了/睡得少了/动得少了?"而非"我又失败了"。',
    painRule:'',setsReps:'',frequency:'',redFlags:[]},

  // ═══════════════════════════════════════════════════════
  // 颈肩痛 NECK+SHO (6张,含1张强制)
  // ═══════════════════════════════════════════════════════

  { id:'NECK-01',name:'脖子突然动不了',condition:'np',mandatory:false,category:'rom',user:'patient',
    content:'急性斜颈/落枕:通常是良性的,1-2周内自己好。①不需要带颈托——让脖子保持轻柔活动②温和地在无痛范围内转动脖子——每1-2小时做5-10次③可以热敷放松肌肉④睡觉枕头不要太高。暂时避免:长时间低头、突然转头。如果脖子动不了+手臂麻/手笨→见NECK-04。',
    painRule:'动作中≤5/10,24h回基线',setsReps:'5-10次/1-2小时',frequency:'急性期每1-2小时',redFlags:['手臂麻','手笨','走路不稳']},
  { id:'NECK-02',name:'关于「手机颈」的实话',condition:'np',mandatory:false,category:'other',user:'patient',
    content:'低头本身不是颈痛的唯一原因——大部分低头族没有颈痛。颈痛是多因素的:压力、睡眠、活动少、对疼痛的过度关注都比"低头角度"更重要。所以:①不要因为"怕伤脖子"而不敢低头——正常活动范围内的低头不会损伤颈椎②定期换姿势比一直"保持正确姿势"更重要③脖子最好的姿势=下一个姿势。',
    painRule:'',setsReps:'',frequency:'',redFlags:[]},
  { id:'NECK-03',name:'颈和肩胛的运动',condition:'np',mandatory:false,category:'rom',user:'patient',
    content:'颈痛有效的运动:①收下巴(颈深屈肌激活)——幅度很小,像乌龟缩脖子②肩胛骨后缩——坐着站着都可以做,把两侧肩胛向中间夹③上胸椎活动——坐位双手抱头轻轻后仰(不是脖子后仰,是上背)④转头:在无痛范围内缓慢左右转,到终点停留3秒。以上所有动作:动作慢、不痛、每1-2小时做一组。',
    painRule:'动作中≤5/10,24h回基线',setsReps:'10次×2-3组',frequency:'每天2-3次',redFlags:['动作中手臂麻','头晕','眩晕']},
  { id:'NECK-04',name:'手麻、手笨、走路不稳',condition:'np',mandatory:true,category:'other',user:'patient',
    content:'以下信号提示可能是脊髓型颈椎病——这不是"落枕",需要神经外科/骨科评估:\n🔴双手同时麻、笨拙(扣扣子/拿筷子困难)\n🔴走路踩棉花感、不稳\n🔴下肢僵硬\n🔴大小便异常\n如果有:需要MRI。如果不处理,可能会进展。这不是"可以观察一下"的情况。',
    painRule:'',setsReps:'',frequency:'',redFlags:['双手麻','手笨','走路不稳','踩棉花','下肢僵硬','大小便异常']},
  { id:'SHO-01',name:'肩膀抬不起来',condition:'sp',mandatory:false,category:'rom',user:'patient',
    content:'肩痛常见原因:肩峰下撞击(抬手60-120°痛)、冻结肩(进行性活动受限+夜间痛)、肩袖肌腱病(抗阻外展/外旋痛)。大多数肩痛不需要手术。最初几周:①在无痛的范围内保持活动②钟摆运动:弯腰手臂悬垂轻轻画圈③避免反复过顶动作④如果夜间痛明显→侧卧时患侧在上,下面垫枕头。如果疼痛超过6周且功能明显受限→就诊。',
    painRule:'动作中≤5/10,24h回基线',setsReps:'10次×3组',frequency:'每天2-3次',redFlags:['外伤后剧痛+活动受限','夜间痛持续加重']},
  { id:'SHO-02',name:'肩痛:该做和不该做',condition:'sp',mandatory:false,category:'strength',user:'patient',
    content:'该做:①在无痛范围保持肩关节活动(不活动→冻结)②肩胛骨后缩练习③弹力带内外旋(从最轻开始)④肩袖等长收缩(急性期)。不该做:①用暴力牵拉②在疼痛弧(60-120°)反复练习③大重量推举④长时间完全不活动。多数肩痛会随时间和恰当的渐进活动改善。如果持续不改善→就诊。',
    painRule:'动作中≤5/10,24h回基线',setsReps:'12-15次×2-3组',frequency:'每天1-2次',redFlags:['外伤后剧痛','夜间痛加重']},

  // ═══════════════════════════════════════════════════════
  // 膝骨关节炎 KOA (6张,含1张强制)
  // ═══════════════════════════════════════════════════════

  { id:'KOA-01',name:'关于膝盖，你被告知的三件错事',condition:'koa',mandatory:true,category:'other',user:'patient',
    content:'三件你被告知的可能不对的事:①"软骨磨没了，骨头碰骨头"——大多数KOA患者没有那么严重。软骨变薄不等于消失了。②"少动，省着用"——这是错的。适当的负重运动给软骨营养，完全不动的膝盖衰变更快。③"只有换关节一条路"——KOA是一个可以管理的慢性病。运动+减重+教育是一线治疗，而且有效。在严重到手术之前,有很长的时间可以做很多事情。',
    painRule:'',setsReps:'',frequency:'',redFlags:[]},
  { id:'KOA-02',name:'运动就是治疗',condition:'koa',mandatory:false,category:'strength',user:'patient',
    content:'对KOA有效的运动(选你愿意做的):①坐位伸膝(强化股四头肌)②直腿抬高③浅蹲(30-45°,膝盖不超过脚尖)④水中运动/游泳⑤平地骑车⑥快走。运动疼痛规则:运动中膝盖痛≤5/10,运动后24小时内回到基线。运动后轻微肿胀是正常的(关节液循环),但如果持续肿到第二天→减量。',
    painRule:'膝盖痛≤5/10,24h回基线',setsReps:'15次×2-3组',frequency:'每周3-5次',redFlags:['膝盖交锁','关节红肿热','外伤后剧痛']},
  { id:'KOA-03',name:'少五斤，膝盖轻很多',condition:'koa',mandatory:false,category:'other',user:'patient',
    content:'减重是KOA明确的治疗手段——每减1kg,膝盖承受的负荷减少约3-4kg(走路时)。不是"瘦下来膝盖才会好"——减5%的体重就能感受到差异。以功能为目标:能走多远、上下楼还疼不疼——而非体重秤上的数字。怎么减:饮食调整+运动。不要极端节食——营养不良会让肌肉流失,膝盖更不稳。',
    painRule:'',setsReps:'',frequency:'',redFlags:[]},
  { id:'KOA-04',name:'上下楼和家里的改造',condition:'koa',mandatory:false,category:'functional',user:'patient',
    content:'上下楼梯:好腿上,坏腿下(好上坏下)。扶手一定要用。家里改造:①马桶加高②淋浴椅③扶手(马桶旁、淋浴间)④移除地毯/电线(绊倒风险)。这些不是"认输"——是让你能继续在自己家里安全生活的工具。',
    painRule:'',setsReps:'',frequency:'',redFlags:[]},
  { id:'KOA-05',name:'什么时候该谈手术',condition:'koa',mandatory:false,category:'other',user:'patient',
    content:'考虑关节置换的时机:①已经充分尝试了运动+减重+教育,疼痛和功能仍然明显受限②疼痛每晚都影响睡眠③日常活动(走路/买菜/出家门)明显受限④不是"片子显示严重"就一定要手术——是"你觉得生活已经无法忍受"。该问医生的问题:不做手术会怎样?手术能改善什么(止痛/功能)?恢复期多长?手术的远期效果?',
    painRule:'',setsReps:'',frequency:'',redFlags:[]},
  { id:'KOA-06',name:'关节镜、打针、氨糖',condition:'koa',mandatory:false,category:'other',user:'patient',
    content:'①关节镜下清理术:现有证据不支持作为退变性膝关节病的常规治疗。这是铁律66的证据陈述,不做个人化建议。②注射(激素/玻璃酸钠):效果和持续时间证据不一致,与医生讨论你自己的情况。③氨糖/软骨素:不推荐不反对,如果你已经在吃且觉得有用可以继续,但证据不足以支持常规推荐。',
    painRule:'',setsReps:'',frequency:'',redFlags:[]},

  // ═══════════════════════════════════════════════════════
  // 广泛性疼痛 CWP (3张)
  // ═══════════════════════════════════════════════════════

  { id:'CWP-01',name:'到处都疼',condition:'fm',mandatory:false,category:'other',user:'patient',
    content:'如果你全身多处疼痛+长期疲劳+睡不好→可能是纤维肌痛。这不是"想出来的"——这是中枢神经系统对疼痛信号的处理出了问题。疼痛是真实的。诊断是临床的(没有特异检查),但治疗是存在的:分级运动(从非常少的量开始)、改善睡眠(CWP-02)、认知行为治疗、在需要时药物辅助。不要因为"查不出来"就否定自己的疼痛。',
    painRule:'从极少量开始,运动后不加重疲劳',setsReps:'从5分钟开始',frequency:'循序渐进',redFlags:[]},
  { id:'CWP-02',name:'睡眠是止痛药',condition:'fm',mandatory:false,category:'other',user:'patient',
    content:'慢性广泛性疼痛与睡眠障碍高度相关——睡不好→痛更敏感→更睡不好。打破循环:①固定入睡和起床时间(周末也一样)②睡前一小时关屏幕③不躺在床上刷手机④下午后不喝咖啡/浓茶⑤如果躺下30分钟睡不着→起来做安静的事情→困了再回去。改善睡眠本身就有止痛效果。',
    painRule:'',setsReps:'',frequency:'',redFlags:[]},
  { id:'CWP-03',name:'好天不要做更多——活动节奏',condition:'fm',mandatory:false,category:'other',user:'patient',
	  content:'活动节奏(Pacing)是纤维肌痛和慢性广泛性疼痛最重要的自我管理技能。核心原则:好天不要做更多,差天不要完全不做。①把一天的活动切成小块——做10分钟,休息5分钟,再做10分钟②不要等到"累了"才停——在累之前就停下来③设定每天的"基线"——不管感觉好不好都做差不多的量④好天做了平时的两倍→第二天可能起不来——这就是"Push-Crash"循环。避免的方法:当你感觉"今天真好,我能做更多"的时候——正是需要提醒自己"stop"的时候。每天做差不多的量,你的神经系统才能慢慢重新校准"什么量的活动是安全的"。',
	  painRule:'活动量稳定,不因感觉好而加倍',setsReps:'每次10-15分钟活动+5分钟休息',frequency:'每天分4-6个小段',redFlags:['活动后极度疲劳持续>24h','症状持续恶化']},


  // ═══════════════════════════════════════════════════════
  // 长期与照护者 F (2张,含1张强制)
  // ═══════════════════════════════════════════════════════

  { id:'F-01',name:'家属能做的和不能做的',condition:'all',mandatory:false,category:'other',user:'family',
    content:'家属该做的:①相信他的疼痛——不是说"我知道你疼",是把"你疼"当作事实接受②支持他保持活动——不是"帮他做",是陪他走③你自己也需要照顾自己——照护者的焦虑会传递。不该做的:①反复问"今天疼不疼"②抢着帮他拿东西③劝他"别动了躺着吧"④替他去跟医生"翻译"他的症状。这些出于爱的行为与更差的疼痛结局相关。',
    painRule:'',setsReps:'',frequency:'',redFlags:[]},
  { id:'F-02',name:'老年人的疼痛',condition:'all',mandatory:true,category:'other',user:'both',
    content:'老年人肌骨疼痛:①不需要"忍"——疼痛可以管理②运动仍然有效且安全——即使80岁开始③从坐着的运动开始——椅子操、坐位踏步、坐位伸膝④防跌倒是第一位——家里扶手、防滑垫、充足照明⑤多种药物同时使用时——请医生或药师检查相互作用。疼痛不是衰老的必然——你可以有疼痛,也可以有生活。',
    painRule:'',setsReps:'',frequency:'',redFlags:['跌倒后疼痛','无法负重','意识改变']},

  // ═══════════════════════════════════════════════════════
  // 肌筋膜疼痛综合征 MPS — 全身各部位 (新增)
  // ═══════════════════════════════════════════════════════

  { id:'MPS-NECK',name:'颈部肌筋膜:上斜方肌/肩胛提肌',condition:'mps',mandatory:false,category:'other',user:'patient',
    content:'颈部最常见的激痛点:①上斜方肌(颈肩交界处)—放射到太阳穴和耳后②肩胛提肌(脖子侧面连到肩胛骨上角)—脖子僵硬转不动③斜角肌—可能放射到手臂。自我处理:找到最痛的结节→用对侧手指或网球持续按压30-60秒→直到疼痛减轻或出现放射感(这是正常的"激痛点放射")。力度:以"舒适的疼痛"6-7/10为度。按压后→缓慢牵拉该肌肉20-30秒。每天2-3次。',
    painRule:'按压时放射痛正常,麻木/刺痛停止',setsReps:'每点按压30-60秒×3-5次',frequency:'每天2-3次',redFlags:['手臂麻木','头晕','眩晕']},
  { id:'MPS-SHOULDER',name:'肩部肌筋膜:三角肌/冈下肌/胸小肌',condition:'mps',mandatory:false,category:'other',user:'patient',
    content:'肩部常见激痛点:①三角肌(肩外侧)—抬手痛②冈下肌(肩胛骨背面)—肩前部和手臂放射痛(常被误认为肩关节本身的问题)③胸小肌(锁骨下)—手臂麻/凉。自我处理:冈下肌—仰卧,网球放在肩胛骨下方痛点→身体重量自然按压。胸小肌—用对侧手指在锁骨下方找到痛点→按压30秒→然后做扩胸牵拉。',
    painRule:'按压时放射到手臂正常,麻木则停止',setsReps:'每点30-60秒×3次',frequency:'每天2-3次',redFlags:['手臂持续麻木','肌力下降']},
  { id:'MPS-LOWBACK',name:'腰臀部肌筋膜:腰方肌/臀中肌/梨状肌',condition:'mps',mandatory:false,category:'other',user:'patient',
    content:'腰臀部激痛点:①腰方肌(腰部侧面深层)—一侧腰痛,可能放射到臀部②臀中肌(臀部外上侧)—走路时髋外侧痛,侧卧时痛③梨状肌(臀部深处)—臀部深处痛,可能放射到大腿后侧(类似坐骨神经痛)。自我处理:腰方肌—侧卧,网球放在腰部侧面(肋骨和骨盆之间)→身体重量自然按压。梨状肌—坐位,网球放在臀部最酸痛处→轻轻坐在上面。',
    painRule:'腿部放射痛正常,麻木或肌力下降就医',setsReps:'每点30-60秒×3-5次',frequency:'每天2-3次',redFlags:['会阴麻木','尿失禁','进行性腿无力']},
  { id:'MPS-HIP',name:'髋部肌筋膜:阔筋膜张肌/内收肌/髂腰肌',condition:'hip',mandatory:false,category:'other',user:'patient',
    content:'髋部常见激痛点:①阔筋膜张肌(髋外侧)→大腿外侧痛,可能放射到膝盖外侧②内收肌(大腿内侧)→腹股沟痛,腿分开困难③髂腰肌(髋前方深层)→下背痛+髋前侧痛,久坐加重。自我处理:阔筋膜张肌—侧卧,用泡沫轴或网球滚压髋外侧。内收肌—坐位,用肘部按压大腿内侧最酸痛处。髂腰肌—仰卧,手指在髋前侧(腹股沟上方)找到痛点→轻柔按压(此处有重要血管神经,力度要轻!)。',
    painRule:'髂腰肌按压要轻(有股神经血管)',setsReps:'每点30秒×3次',frequency:'每天2次',redFlags:['腹股沟肿块','下肢肿胀']},
  { id:'MPS-HEADACHE',name:'头面部肌筋膜:颞肌/咬肌/枕下肌',condition:'mps',mandatory:false,category:'other',user:'patient',
    content:'头面部激痛点常被忽视:①颞肌(太阳穴上方)—头痛、牙痛样疼痛②咬肌(脸颊侧面)—面部痛、耳朵痛、下颌紧张③枕下肌(后脑勺下方)—从后枕部放射到前额和眼部的头痛。自我处理:颞肌—用手指腹在太阳穴上方轻轻打圈按压。枕下肌—仰卧,在后脑勺和脖子交界处放两个网球(一边一个)→轻轻压住→保持1-2分钟,深呼吸。这个部位的放松对紧张性头痛非常有效。',
    painRule:'按压力度要轻(头部敏感)',setsReps:'每点1-2分钟',frequency:'每天2次',redFlags:['剧烈头痛','视力改变','恶心呕吐']},
  { id:'MPS-FOREARM',name:'前臂和手部肌筋膜:伸肌群/屈肌群',condition:'mps',mandatory:false,category:'other',user:'patient',
    content:'前臂激痛点:①伸肌群(前臂外侧)—网球肘样疼痛,手指伸指无力②屈肌群(前臂内侧)—高尔夫球肘样疼痛,握力减弱③大鱼际/小鱼际(手掌)—拇指侧或小指侧手掌痛。自我处理:伸肌群—对侧拇指按压前臂外侧最酸痛处(肘下方5-8cm),同时缓慢做手腕屈伸运动。屈肌群—同样方法按压前臂内侧。每次按压30秒→活动5次→重复3轮。',
    painRule:'按压时手麻停止',setsReps:'30秒按压+5次活动×3轮',frequency:'每天3-4次',redFlags:['手持续麻木','肌萎缩']},
  { id:'MPS-CALF',name:'小腿和足部肌筋膜:腓肠肌/比目鱼肌/足底筋膜',condition:'ankle',mandatory:false,category:'other',user:'patient',
    content:'小腿激痛点:①腓肠肌(小腿肚)—夜间小腿抽筋、跟腱上方痛②比目鱼肌(腓肠肌深层)—足跟痛、走路时小腿深层酸痛③足底筋膜(脚底)—早起第一步剧痛。自我处理:腓肠肌—坐位,用泡沫轴或双手滚压小腿肚。足底—坐位,脚踩网球,在足底滚压寻找痛点。每个痛点停15-20秒→滚到下一个。足底筋膜:早晨起床前先做脚踝泵运动(勾脚尖/踮脚尖)20次再下床。',
    painRule:'按压痛可接受,刺痛停',setsReps:'每点15-30秒',frequency:'每天2-3次',redFlags:['小腿红肿热','单侧小腿肿胀']},

  // ═══════════════════════════════════════════════════════
  // 其他常见部位筋膜 — 胸/腹/盆底
  // ═══════════════════════════════════════════════════════

  { id:'MPS-CHEST',name:'胸部肌筋膜:胸大肌/前锯肌/肋间肌',condition:'mps',mandatory:false,category:'other',user:'patient',
    content:'胸部激痛点:①胸大肌(胸前)—前胸痛,可放射到手臂内侧和肩前②前锯肌(腋下侧面)—侧面胸壁痛,深呼吸加重③肋间肌(肋骨之间)—沿肋骨走行的局部痛。自我处理:胸大肌—用对侧手指在胸前找到痛点→按压30秒→做扩胸运动。肋间肌—手指沿肋骨间隙轻轻按压寻找痛点→每个点按压15-20秒。注意:左侧胸痛+放射到左臂/下巴→可能是心脏,非肌筋膜!',
    painRule:'左侧胸痛+左臂放射→先排除心脏!',setsReps:'每点20-30秒',frequency:'每天2次',redFlags:['胸痛+呼吸困难','胸痛+左臂放射','胸痛+出汗恶心']},

]
// 按条件筛选
export function getMSKCards(condition: string): MSKMasterCard[] {
  const cards = MSK_CARDS.filter(c => c.condition === condition || c.condition === 'all')
  cards.sort((a, b) => (b.mandatory ? 1 : 0) - (a.mandatory ? 1 : 0))
  return cards
}

// 转TrainingItem
export function mskCardToItem(card: MSKMasterCard): ExerciseItem {
  return {
    id: card.id, name: card.name,
    category: card.category,
    method: card.content,
    setsReps: card.setsReps || (card.user === 'patient' ? '按耐受' : ''),
    frequency: card.frequency || '',
    duration: '',
    notes: `${card.user === 'family' ? '👨‍👩‍👧 家属卡' : '👤 患者卡'} | ⚠ ${card.painRule || '见MSK-00-05疼痛规则'}${card.redFlags.length > 0 ? ' | 🚩 红旗:' + card.redFlags.slice(0, 3).join(',') : ''}`,
    contraindications: '',
    phase: 'chronic',
  }
}
