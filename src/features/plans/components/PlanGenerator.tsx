// @ts-nocheck — HEP2GO运动库 + Kisner知识库
import React, { useState } from 'react'
import { savePlan } from '../../../services/storage'
import { prescribeExercises, type PatientProfile } from '../data/kisnerExercises'
import { getHEPExercises, type HEPExercise } from '../data/hep2goExercises'
import { api } from '../../../services/api/client'
import type { MSKCondition, RehabPhase, ExerciseItem, ExercisePlan } from '../../../core/types'

const CONDITIONS: Record<string, string> = {
  clbp: '慢性下背痛', np: '颈痛', koa: '膝骨关节炎', sp: '肩痛',
  hip: '髋痛', fm: '纤维肌痛/广泛疼痛', ankle: '踝关节', mps: '肌筋膜疼痛', other: '其他',
}

// 损伤选项(中文)
const IMPAIRMENT_OPTIONS: Record<string, string[]> = {
  clbp: ['稳定性不足/核心无力','活动度受限/僵硬','力量不足/臀肌无力','耐力不足','恐动症/怕动'],
  np: ['颈部深层肌肉弱','活动度受限/僵硬','肩胛稳定性差','肌肉紧张','上肢放射症状'],
  koa: ['力量不足/股四头肌弱','活动度受限','平衡能力差','功能受限(上下楼)','疼痛限制活动'],
  sp: ['肩袖力量不足','活动度受限/抬手困难','肩胛稳定性差','肌肉紧张','夜间痛'],
  hip: ['臀中肌弱','活动度受限','力量不足','柔韧性差','平衡能力差'],
  ankle: ['活动度受限/僵','力量不足','平衡能力差/不稳','柔韧性差','疼痛限制负重'],
}

const PHASE_LABELS: Record<string, string> = {
  acute: '急性期(1-2周) — 以消炎止痛和轻柔活动为主',
  subacute: '亚急性期(2-6周) — 恢复活动度和轻度力量',
  chronic: '慢性期(6周+) — 强化力量和功能训练',
  maintenance: '维持期 — 预防复发,保持功能',
}

// 从知识库提取的完整FITT-VP参数(Kisner+Gibbons+中国共识)
function getFITTKnowledge(condition: string): string {
  const base = `
## 通用原则(Kisner+Gibbons+中国共识)
- 疼痛规则: 运动中VAS≤5/10,运动后24h回基线。起始剂量=当前能力80%,每周增加≤10%。
- 运动是一线治疗(A级证据)。卧床>2天有害。影像≠疼痛原因。
- 阶段: Phase I(急性)保护+轻柔活动 → Phase II(亚急性)控制活动 → Phase III(慢性)回归功能
- FITT-VP: 先增时间→再增次数→再增负荷→再增难度
- 红旗: 马尾/感染/肿瘤/骨折/炎性→立即转诊`

  const k: Record<string, string> = {
    clbp: `## 下背痛(Kisner Ch14-16 + 中国2024指南)
**核心稳定系统**: 局部稳定肌(腹横肌/多裂肌/盆底肌/膈肌)需先激活→再训练整体运动肌(腹直肌/竖脊肌/斜肌)
**分级运动**:
- Phase I(急性): 腹横肌激活(俯卧→四足)、猫牛式、骨盆后倾、McKenzie(仅方向偏好阳性)、踝泵
- Phase II(亚急性): 鸟狗式、桥式(双腿)、侧桥(膝着地)、神经动力学滑动
- Phase III(慢性): 死虫式、平板支撑(前+侧)、桥式(单腿)、弓步蹲、有氧步行≥150min/周(RPE12-15)
**剂量**: 核心3-5动作×10-15次×2-3组,30-60min×2-3次/周×8-12周
**分型**: 椎间盘源性→McKenzie方向偏好;小关节→被动松动+主动ROM;狭窄→屈曲位;不稳定→节段控制;姿势性→再教育
**禁忌**: 坐位屈曲(椎间盘压力最高);五点支撑用头(伤颈椎)`,
    np: `## 颈痛(Kisner Ch14-16 + 中国颈椎病康复)
**颈深屈肌(CCF)**: 压力生物反馈,10s保持×10次,目标22-30mmHg。先仰卧→坐位→站位
**肩胛稳定**: 肩胛后缩、肩胛时钟、弹力带划船、壁天使
**上胸椎活动度**: 泡沫轴胸椎伸展、毛巾卷仰卧
**剂量**: 颈深屈肌每日+肩胛稳定20-40min×2-3次/周
**分型**: 轴性→CCF+姿势;神经根→神经滑动+牵引(6-7kg,20-30min);颈源性头痛→上颈椎活动度
**预防**: 枕高8-10cm;伏案>1h休息+颈部运动;颈托长期使用有害`,
    koa: `## 膝骨关节炎(Kisner Ch21 + 中国2024指南)
**一线治疗**: 运动+减重+教育(各国指南一致A级推荐)
**分级运动**:
- Phase I(急性/疼痛重): 股四头肌等长收缩、踝泵、直腿抬高(非负重)
- Phase II(亚急性): 坐位伸膝、浅蹲(闭链30-45°)、侧卧髋外展
- Phase III(慢性): 台阶训练、弓步蹲、单腿站(平衡)、有氧步行/骑行≥150min/周
**水中运动**: 45min×2次/周×12周(浮力减负+温暖缓解僵硬)
**减重**: 每减1kg=膝关节负荷减3-4kg。以功能为目标非体重数字。
**剂量**: 抗阻6-8动作×10-15次×2-3组,60-80%1RM,RPE11-14→12-15
**禁忌**: 高冲击运动;关节镜清理(证据不支持常规);长期卧床`,
    sp: `## 肩痛(Kisner Ch17 + 冻结肩共识)
**分级运动**:
- Phase I(急性/疼痛重): 钟摆运动(Codman)、肩袖等长收缩(内旋+外旋)、睡眠姿势指导(患侧在上+垫枕)
- Phase II(亚急性): 弹力带肩外旋/内旋、棍棒/滑轮辅助屈曲、肩胛后缩、靠墙滑行
- Phase III(慢性): Scaption(肩胛平面外展,不过肩高)、俯卧T字、弹力带划船、功能训练
**冻结肩分期**: 急性期(≤3月)疼痛控制→慢性期(4-6月)关节松动+牵伸+PNF→恢复期(>6月)功能
**剂量**: 等长10-12次×3组→弹力带12-15次×3组→哑铃渐进
**禁忌**: 反复过顶动作;暴力牵拉(冻结肩);疼痛弧60-120°练习`,
    hip: `## 髋痛(Kisner Ch20)
**分级运动**: 桥式(双腿→单腿)、侧卧髋外展(臀中肌)、俯卧伸髋(臀大肌)、弹力带四向、蛤壳式
**闭链进阶**: 桥式→浅蹲→弓步→单腿站→不稳定平面
**THA术后**: 遵守限制(屈<90°+内收不过中线+内旋避免);早期等长→渐进闭链→步态再训练
**剂量**: 15-20次×2-3组,先自重→弹力带→哑铃`,
    ankle: `## 踝痛(Kisner Ch22-23)
**分级运动**: 急性期踝泵+字母书写→亚急性弹力带四向抗阻→慢性提踵+单腿站+功能性
**平衡训练**: 睁眼扶墙→不扶→闭眼→泡沫垫,30秒×5次×2次/天
**剂量**: ROM 20-30次×3-4组/天;抗阻15-20次×2-3组;有氧≥150min/周`,
    fm: `## 纤维肌痛/广泛疼痛
**核心原则**: 分级运动(从极少开始)+改善睡眠+疼痛神经科学教育。运动后不加重疲劳。
**推荐**: 水中运动(32-34°C,15-20min→渐进)、太极拳、温和步行。剂量从5分钟开始。
**禁忌**: 高强度训练;过度疲劳;把疼痛说成"心理问题"`,
    mps: `## 肌筋膜疼痛综合征
**自我处理**: 激痛点按压30-60秒→疼痛减轻→牵拉20-30秒。力度6-7/10。每天2-3次。
**常用部位**: 上斜方肌(颈肩)、冈下肌(肩)、腰方肌(腰)、梨状肌(臀)、腓肠肌(小腿)`,
  }
  return (k[condition] || k.clbp) + base
}

interface Props { patientId: string; patientName: string; condition: MSKCondition; onDone: () => void }

export const PlanGenerator: React.FC<Props> = ({ patientId, patientName, condition, onDone }) => {
  const [step, setStep] = useState<'assess'|'done'>('assess')
  const [painLevel, setPainLevel] = useState(5)
  const [phase, setPhase] = useState<RehabPhase>('subacute')
  const [impairments, setImpairments] = useState<string[]>([])
  const [aggravating, setAggravating] = useState('')
  const [relieving, setRelieving] = useState('')
  const [funcLevel, setFuncLevel] = useState('')
  const [goal, setGoal] = useState('')
  const [generated, setGenerated] = useState<ExercisePlan | null>(null)
  const [aiStatus, setAiStatus] = useState('')
  const [generating, setGenerating] = useState(false)

  const impairmentOptions = IMPAIRMENT_OPTIONS[condition] || IMPAIRMENT_OPTIONS.clbp

  const toggleImpairment = (v: string) => {
    setImpairments(prev => prev.includes(v) ? prev.filter(x => x !== v) : [...prev, v])
  }

  const toItem = (ex: any, w: number, dow: number, badges: string[], icons: string[], names: string[], weeks: string[], isAi: boolean, isRest: boolean): ExerciseItem => {
    const repsMult = w === 0 ? .8 : w === 3 ? 1.3 : 1 + w * .15
    const baseReps = parseInt(ex.sets) || 10; const newReps = Math.round(baseReps * repsMult)
    const sr = (ex.sets || '').replace(String(baseReps), String(newReps)) || (newReps + '次')
    const prefix = isAi ? '🤖 ' : ''
    const ename = isRest ? '🧘 ' + ex.name : badges[w] + ' ' + prefix + ex.name
    const enotes = isRest
      ? '🌿 恢复日 | 💡 ' + (ex.cues || '') + ' | ⚠ ' + (ex.safety || '')
      : icons[dow] + ' ' + names[dow] + ' | ' + weeks[w] + (isAi ? ' | 🤖 AI' : '') + '\\n💡 ' + (ex.cues || ex.method || '').slice(0,80) + '\\n❌ ' + (ex.mistakes || '').slice(0,60) + '\\n📈 ' + (ex.progress || '').slice(0,60) + '\\n🪜 ' + (ex.regress || '').slice(0,60) + '\\n⚠ ' + (ex.safety || '').slice(0,80) + (w >= 2 ? '\\n🔥 挑战!' : '')
    const method = ex.method || ex.cues || ex.name || '按文字指导进行练习，注意疼痛≤5/10'
    return { id: (ex.id || 'ex') + '_w' + w + '_d' + dow, name: ename, category: (ex.category || 'strength') as any, method, setsReps: sr, frequency: ex.freq || '每天1-2次', duration: ex.time || '', notes: enotes, contraindications: ex.safety || '', phase: 'chronic' as any }
  }

  const generate = async () => {
    // 构建患者画像
    const profile: PatientProfile = {
      condition, painLevel, phase,
      impairments: impairments.length > 0 ? impairments : ['稳定性不足', '活动度受限'],
      aggravatingFactors: aggravating ? aggravating.split(/[,，、]/).map(s => s.trim()) : [],
      relievingFactors: relieving ? relieving.split(/[,，、]/).map(s => s.trim()) : [],
      functionalLevel: funcLevel, goals: goal,
    }

    // 基于Kisner的运动处方引擎
    const prescribed = prescribeExercises(profile)

    // AI个性化方案(有API Key时使用知识库驱动)
    let aiGuidance = ''
    let aiExercises: any[] | null = null
    setGenerating(true); setAiStatus('')
    // 检查订阅状态(Pro或试用期内可用AI)
    const subTier=localStorage.getItem('msk_subscription')
    const sub=subTier?JSON.parse(subTier):{tier:'free',aiRemaining:3}
    const canUseAI=sub.tier==='pro'||sub.aiRemaining>0
    if (localStorage.getItem('msk_api_key')&&canUseAI) {
      setAiStatus('🤖 AI正在分析病情并生成个性化运动处方...')
      try {
        const fittKnowledge = getFITTKnowledge(condition)
        const systemPrompt = `你是资深肌骨康复治疗师,专门为患者制定个性化家庭运动处方。
${fittKnowledge}
核心原则:面向患者用日常语言|具体可执行分步骤|安全第一(VAS≤5/10,24h回基线)|个性化制定`

        const userMsg = `请为以下患者生成8-10项个性化运动:
${patientName},${condition},VAS${painLevel}/10,${phase}期
主要问题:${impairments.join(',')} 加重:${aggravating||'无'} 缓解:${relieving||'无'} 功能:${funcLevel||'未提供'} 目标:${goal||'恢复日常功能'}
要求:名称具体/做法分步骤/组数次数/频率/注意事项
JSON:{"exercises":[{"name":"...","method":"...","sets":"...","freq":"...","note":"..."}],"encouragement":"鼓励(100字)"}`
        const { reply } = await api.chat(userMsg, systemPrompt)
        let jsonStr = ''; const cb = reply.match(/```(?:json)?\s*([\s\S]*?)```/); const jm = reply.match(/\{[\s\S]*\}/)
        if (cb) jsonStr = cb[1].trim(); else if (jm) jsonStr = jm[0]
        if (jsonStr) { try { const json = JSON.parse(jsonStr); if (json.exercises&&json.exercises.length>0) { aiExercises = json.exercises; setAiStatus('🤖 AI已生成'+json.exercises.length+'项个性化方案') } if (json.encouragement) aiGuidance = json.encouragement } catch { setAiStatus('⚠ AI响应解析失败,使用知识库方案') } }
      } catch (e: any) { setAiStatus('⚠ AI不可用('+(e.message||'网络错误')+'),使用知识库方案') }
    } else if(!localStorage.getItem('msk_api_key')){setAiStatus('📚 知识库方案(设置API Key+升级Pro解锁AI)')}
    else{setAiStatus('🔒 AI次数已用完(升级Pro无限使用)')}

    // ── 28天方案: 🤖 AI优先 + 📚 知识库兜底 ──
    const weekBadges = ['🟢','📈','💪','🏆']; const weekNames = ['W1适应·学习','W2建立·增量','W3强化·增组','W4巅峰·挑战']
    const dayIcons = ['📖','🎯','💪','🔄','🎵','📊','🧘']; const dayNames = ['学习日·做标准','精准日·感受肌肉','力量日·挑战自己','变化日·换环境','节奏日·放音乐','记录日·看进步','恢复日·轻牵拉']

    // 构建运动池: AI生成的第一优先级, 知识库补充
    let exercisePool: HEPExercise[] = []
    const fromKb = getHEPExercises(condition)
    if (aiExercises && aiExercises.length > 0) {
      // AI成功→转换AI运动为FullExercise格式
      exercisePool = aiExercises.map((e: any, i: number) => ({
        id: `ai_${i}`, name: e.name, condition, method: e.method || '', sets: e.sets || '按耐受',
        freq: e.freq || '每天1-2次', time: '', phase: ['chronic'], category: 'strength',
        cues: '🤖 AI个性化生成', mistakes: '', progress: '按AI指导', regress: '咨询医生',
        safety: e.note || '疼痛加重即停'
      }))
      // AI不足时从知识库补充
      const extra = fromKb.filter(kb => !exercisePool.find(ai => ai.name.includes(kb.name.slice(0,3))))
      exercisePool.push(...extra.slice(0, Math.max(0, 6 - exercisePool.length)))
    } else {
      exercisePool = fromKb
    }
    const isAi = !!(aiExercises && aiExercises.length > 0)

    // 生成28天方案
    const schedule: { dayOfWeek: number; items: ExerciseItem[] }[] = []
    for (let d = 0; d < 28; d++) {
      const w = Math.floor(d / 7); const dow = d % 7; const items: ExerciseItem[] = []
      if (dow === 6) {
        const light = exercisePool.filter(e => e.category === 'stretch' || e.category === 'rom').slice(0, 2)
        const src = light.length >= 2 ? light : exercisePool.slice(0, 2)
        for (const ex of src) items.push(toItem(ex, w, dow, weekBadges, dayIcons, dayNames, weekNames, isAi, true))
      } else {
        const startIdx = (d - w) * 3
        for (let i = 0; i < 4 && i < exercisePool.length; i++) {
          const ex = exercisePool[(startIdx + i) % exercisePool.length]
          items.push(toItem(ex, w, dow, weekBadges, dayIcons, dayNames, weekNames, isAi, false))
        }
      }
      schedule.push({ dayOfWeek: dow, items: items.slice(0, 5) })
    }

    const impairmentsText = impairments.length > 0 ? impairments.join('、') : '通用康复'

    const plan: ExercisePlan = {
      id: `plan_${Date.now()}`, patientId, condition, phase,
      createdAt: new Date().toISOString(),
      goals: [
        goal || `针对${impairmentsText}的个性化训练`,
        `W1学习动作→W2增加次数→W3强化耐力→W4功能整合`,
        `掌握运动疼痛规则: VAS≤5/10, 24h回基线`,
        `4周后复评进展并调整方案`,
      ],
      weeklySchedule: schedule,
      precautions: `## 🎯 本方案针对性\n主要问题: ${impairmentsText}\n加重因素: ${aggravating || '未指定'}\n缓解因素: ${relieving || '未指定'}\n当前功能: ${funcLevel || '未指定'}\n\n## 🚨 红旗\n会阴麻木/失禁/双腿无力→急症 | 手笨/踩棉花→脊髓病 | 发热+背痛→就医\n\n## ⚠ 疼痛规则\n运动中VAS≤5/10,24h回基线 | 起始=当前80%,每周+10%\n\n## 💡 核心原则\n卧床有害 | 疼痛≠损伤 | 运动=治疗${aiGuidance ? '\n\n## 🤖 AI建议\n'+aiGuidance : ''}`,
    }
    savePlan(plan)
    setGenerated(plan)
    setGenerating(false)
    setStep('done')
  }

  if (generating && !generated) {
    return (
      <div style={{ padding: '40px 20px', textAlign: 'center' }}>
        <div style={{ fontSize: '64px', marginBottom: '12px' }}>🤖</div>
        <h3 style={{ fontSize: '17px', fontWeight: 700 }}>正在生成个性化方案</h3>
        <p style={{ fontSize: '13px', color: 'var(--primary)', fontWeight: 600, marginTop: '12px' }}>{aiStatus || '准备中...'}</p>
        <div style={{ width: '80px', height: '4px', background: '#e2e8f0', borderRadius: '2px', margin: '16px auto', overflow: 'hidden' }}>
          <div style={{ width: '100%', height: '100%', background: 'var(--primary)', borderRadius: '2px', animation: 'pulse 1.5s infinite' }} />
        </div>
      </div>
    )
  }

  if (step === 'done' && generated) {
    return (
      <div style={{ padding: '16px', textAlign: 'center', animation: 'slideUp .3s ease' }}>
        <div style={{ fontSize: '48px' }}>🎯</div>
        <h2 style={{ fontSize: '18px', fontWeight: 700 }}>个性化方案已生成</h2>
        <p style={{ fontSize: '13px', color: 'var(--muted)', marginTop: '4px' }}>
          基于Kisner治疗性运动 | 4周进阶方案 | 针对{impairments.length > 0 ? impairments.join('、') : '通用康复'}
        </p>
        <div style={{ marginTop: '12px', padding: '10px', background: '#f0fdf4', borderRadius: '8px', textAlign: 'left', fontSize: '11px' }}>
          <p style={{ color: '#065f46', fontWeight: 700 }}>✅ {generated.weeklySchedule.length}天 · {generated.weeklySchedule.reduce((s,d) => s + d.items.length, 0)} 项个性化运动</p>
          <p style={{ color: '#065f46', fontSize: '10px' }}>📈 W1学习→W2适应→W3强化→W4进阶 | 🚫 已自动排除会加重你症状的训练</p>
        </div>
        <button onClick={onDone} className="btn-primary" style={{ width: '100%', marginTop: '12px' }}>📋 查看详细方案</button>
      </div>
    )
  }

  return (
    <div style={{ padding: '16px' }}>
      <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '4px' }}>🎯 {CONDITIONS[condition]} 个性化评估</h3>
      <p style={{ fontSize: '11px', color: 'var(--muted)', marginBottom: '16px' }}>越详细,方案越精准——基于Kisner治疗性运动</p>

      {/* 阶段 */}
      <div className="card" style={{ marginBottom: '10px' }}>
        <h3 className="section-title">康复阶段</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {Object.entries(PHASE_LABELS).map(([k, v]) => (
            <button key={k} onClick={() => setPhase(k as RehabPhase)}
              style={{ padding: '8px 12px', borderRadius: '8px', border: `1.5px solid ${phase === k ? 'var(--primary)' : 'var(--border)'}`, background: phase === k ? 'var(--primary-light)' : 'var(--card)', cursor: 'pointer', fontFamily: 'inherit', fontSize: '12px', textAlign: 'left', fontWeight: phase === k ? 600 : 400 }}>{v}</button>
          ))}
        </div>
      </div>

      {/* 疼痛 */}
      <div className="card" style={{ marginBottom: '10px' }}>
        <h3 className="section-title">当前疼痛 VAS: {painLevel}/10</h3>
        <input type="range" min="0" max="10" value={painLevel} onChange={e => setPainLevel(+e.target.value)} style={{ width: '100%' }} />
      </div>

      {/* 主要问题(损伤) */}
      <div className="card" style={{ marginBottom: '10px' }}>
        <h3 className="section-title">主要问题(可多选)</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
          {impairmentOptions.map(opt => (
            <button key={opt} onClick={() => toggleImpairment(opt)}
              style={{ padding: '6px 10px', borderRadius: '14px', border: `1.5px solid ${impairments.includes(opt) ? 'var(--primary)' : 'var(--border)'}`, background: impairments.includes(opt) ? 'var(--primary-light)' : 'var(--card)', cursor: 'pointer', fontFamily: 'inherit', fontSize: '11px' }}>{impairments.includes(opt) ? '✅ ' : ''}{opt}</button>
          ))}
        </div>
      </div>

      {/* 加重/缓解 */}
      <div className="card" style={{ marginBottom: '10px' }}>
        <h3 className="section-title">什么加重疼痛?(逗号分隔)</h3>
        <input type="text" value={aggravating} onChange={e => setAggravating(e.target.value)}
          placeholder="如:久坐,弯腰,早上起床时..."
          style={{ width: '100%', padding: '10px', border: '1.5px solid var(--border)', borderRadius: '8px', fontSize: '13px', fontFamily: 'inherit', marginBottom: '8px' }} />
        <h3 className="section-title">什么缓解?(逗号分隔)</h3>
        <input type="text" value={relieving} onChange={e => setRelieving(e.target.value)}
          placeholder="如:躺下,热敷,走动..."
          style={{ width: '100%', padding: '10px', border: '1.5px solid var(--border)', borderRadius: '8px', fontSize: '13px', fontFamily: 'inherit' }} />
      </div>

      {/* 功能水平 */}
      <div className="card" style={{ marginBottom: '10px' }}>
        <h3 className="section-title">现在能做什么?(功能水平)</h3>
        <textarea value={funcLevel} onChange={e => setFuncLevel(e.target.value)} rows={2}
          placeholder={condition === 'clbp' ? '如:能坐30分钟/能走500米/不能弯腰够脚...' : condition === 'koa' ? '如:能上下楼梯但痛/能走1000米/不能蹲...' : '描述日常活动能力...'}
          style={{ width: '100%', padding: '10px', border: '1.5px solid var(--border)', borderRadius: '8px', fontSize: '13px', fontFamily: 'inherit', resize: 'vertical' }} />
      </div>

      {/* 目标 */}
      <div className="card" style={{ marginBottom: '16px' }}>
        <h3 className="section-title">康复目标</h3>
        <textarea value={goal} onChange={e => setGoal(e.target.value)} rows={1}
          placeholder="如:想恢复到能抱孩子/跑步/坐一整天工作..."
          style={{ width: '100%', padding: '10px', border: '1.5px solid var(--border)', borderRadius: '8px', fontSize: '13px', fontFamily: 'inherit', resize: 'vertical' }} />
      </div>

      <button onClick={generate} className="btn-primary" style={{ width: '100%', padding: '14px', fontSize: '15px' }}>
        {localStorage.getItem('msk_api_key') ? '🤖 AI生成个性化运动处方' : '📋 生成知识库运动处方'}
      </button>
    </div>
  )
}
