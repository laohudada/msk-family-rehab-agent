# MSK疼痛 — 结构化问诊协议

> 用途: 系统化采集MSK疼痛患者信息，支持CAT自适应跳转
> 模式: A-系统问诊 / B-病历转译
> 关联: [[msk-adaptive-diagnostic-framework.md]] | [[../SKILL.md]]

---

## 一、采集领域 (10域)

| # | 领域 | 必采项 ⭐ | 跳转条件 |
|---|------|----------|----------|
| 1 | **主诉与疼痛特征** | 部位/VAS/性质/时间/加重缓解因素 | — |
| 2 | **🚩红旗筛查** | 马尾/感染/肿瘤/骨折/炎性/神经 | 任一阳性→停止→转诊 |
| 3 | **⚠️黄旗筛查** | FABQ-W/PCS/PHQ-9/TSK (慢性>3月必采) | 任一≥切点→标记高风险 |
| 4 | **病史与既往治疗** | 病程/既往发作/手术/影像 | — |
| 5 | **功能状态** | ODI/NDI/WOMAC/DASH + 工作状态 | — |
| 6 | **体格检查-初始** | 观察/AROM/PROM/终末端感觉 | → 决定下一步检查 |
| 7 | **体格检查-循证** | 基于部位选择Netter检查 | → CAT选择 |
| 8 | **Cyriax推理** | 惰性vs收缩性/关节囊模式 | → 诊断方向 |
| 9 | **治疗目标** | 患者期望/功能目标/RTW | — |
| 10 | **ICF编码** | b280痛觉/d活动/e环境 | — |

---

## 二、模式A：系统问诊 (CAT自适应)

### 2.1 提问规则

| 规则 | 说明 |
|------|------|
| **一次一问** | 每轮只问1-2个问题 |
| **闭合优先** | 先问闭合式(是/否/数值)→再开放式追问 |
| **正反验证** | "弯腰会痛吗？向后仰呢？" |
| **确认后记录** | 复述确认→结构化存储 |
| **允许跳过** | 说"稍后补充"→标记pending |

### 2.2 CAT入口: 疼痛定位

```
初诊患者
  ↓
Q: "疼痛主要在哪个部位？"
  ├─ 下背部/腰部 → 进入 CLBP路径
  ├─ 颈部 → 进入 NP路径
  ├─ 膝关节 → 进入 KOA路径
  ├─ 肩部 → 进入 SP路径
  ├─ 全身广泛 → 进入 FM路径
  ├─ 局部肌肉 → 进入 MPS路径
  └─ 髋/踝/肘/腕 → 进入 其他区域路径
```

### 2.3 CLBP路径示例

```
[部位确认: 下背部]
Q1: "疼痛有没有往腿上放射？"
  ├─ 是,放射到大腿/小腿 → Q1a: "具体到哪个位置？膝盖以上还是以下？"
  │   ├─ 膝盖以下+L5/S1皮节 → 神经根病评估
  │   └─ 臀部/大腿后侧 → SIJ评估
  └─ 否,就在腰部 → Q2
Q2: "有没有小便控制不好或者屁股周围麻木？" → 🚩马尾
Q3: "最近有没有不明原因体重下降/发烧/夜间痛醒？" → 🚩肿瘤/感染
Q4: "弯腰痛还是后仰痛？"(Cyriax初步定位)
  ├─ 弯腰痛 → Q4a: "痛的时候往腿上去还是只在腰上？"
  │   ├─ 往腿上去 → McKenzie评估(中心化?外周化?)
  │   └─ 只在腰上 → 惰性结构(椎间盘/韧带)
  └─ 后仰痛 → 小关节/狭窄 → Q4b: "走路走多远会痛？骑自行车痛吗？"
Q5: "做什么工作？疼痛影响上班吗？" → 黄旗(RTW)/ODI
Q6: "你觉得这个疼痛是怎么回事？最担心什么？" → 黄旗(灾难化/恐惧回避)
→ [CAT进入循证检查选择层]
```

---

## 三、模式B：病历转译

### 3.1 触发
医生粘贴自由文本→ `/intake --transcribe`

### 3.2 提取规则

| 类数据 | 模式 | 示例 |
|--------|------|------|
| 数值 | 数字+单位 | "VAS 7分"→pain_vas:7 |
| 诊断 | 诊断关键词 | "椎间盘突出"→diagnosis: LDH |
| 阴性 | 否定词+"无/没有" | "无下肢放射"→radicular:false |
| 影像 | CT/MRI/X线 | "CT示L4-5突出" |
| 不确定 | 可能/也许/? | →标记为低置信度 |

### 3.3 输出格式
逐域表格：字段 | 提取值 | 置信度(高/中/低) | 来源原文

---

## 四、问诊红旗

| 🚩 | 领域 | 行动 |
|----|------|------|
| 鞍区麻木+尿潴留+双侧痛 | 2 | 🚨停止问诊→紧急MRI |
| 发热+局部叩痛+静脉药物史 | 2 | 🚨血培养+MRI |
| 体重↓+夜间痛+癌症史 | 2 | 🚨肿瘤筛查 |
| 进行性肌力下降(足下垂等) | 6 | 🚨紧急神经科 |
| 创伤+老年人+突发剧痛 | 2 | 🚨X线排除骨折 |
| 晨僵>1h+对称性多关节痛 | 1/4 | 🚨风湿科转诊 |

---

## 五、问诊后衔接

```
/intake 完成 → 输出结构化数据
  ↓
/assess → 循证检查选择 + Cyriax推理 + 风险分层
  ↓
/plan → 九步法康复方案
  ↓
/report → 完整报告
```

---

## 六、输出数据结构

```yaml
case_id: CLBP-006
intake_date: 2026-06-29
domains:
  1_chief_complaint:
    location: [lower_back, right_buttock]
    vas: 7
    quality: dull_aching
    duration_weeks: 4
    aggravating: [sitting, bending]
    relieving: [walking, lying]
  2_red_flags:
    cauda_equina: false
    infection: false
    tumor: false
    fracture: false
    neuro_deficit_progressive: false
    status: cleared
  3_yellow_flags:
    fabq_w: 22
    pcs: 18
    phq9: 5
    risk: medium
  4_history: ...
  5_function:
    odi: 28
    work_status: modified_duty
  6_physical_exam_initial:
    arom_flexion: painful_limited
    arom_extension: full
    prom: ...
    end_feel: capsular
  7_physical_exam_evidence:
    tests: [SLR, McKenzie, SIJ_cluster]
    results: ...
  8_cyriax:
    structure_type: inert
    capsular_pattern: false
  9_goals: "return to work in 4 weeks"
  10_icf:
    b280: pain_moderate
    d410: bending_limited
    d850: work_modified
    e580: physiotherapy_referred
status: intake_complete
pending: []
```

---

⚠️ 本协议为AI辅助结构化问诊框架，需主诊医生核准。
