// 评估模块 — 疼痛+红旗+黄旗+功能

import React,{useState}from'react';import{getActivePatient}from'../../../services/storage'

const RED_FLAGS=[{id:'cauda',text:'会阴部/鞍区麻木？大小便失禁或潴留？',cond:'马尾综合征⚠️'},{id:'fracture',text:'近期有重大外伤史（摔倒/车祸）？',cond:'骨折⚠️'},{id:'tumor',text:'静息痛/夜间痛加重？不明原因体重下降？',cond:'肿瘤⚠️'},{id:'infection',text:'局部红肿热痛+发热？',cond:'感染⚠️'},{id:'inflammatory',text:'晨僵>30分钟+双侧对称性疼痛？',cond:'炎性关节炎'},{id:'vascular',text:'下肢肿胀+发绀/苍白+皮温变化？',cond:'血管问题⚠️'}]
const YELLOW_FLAGS='ABCDEF'.split('').map((l,i)=>({id:l,label:['对疼痛的灾难化信念','回避/恐惧行为','情绪低落/抑郁','对康复期望过低','工作/家庭压力','过度依赖被动治疗'][i]}))
const CONDITIONS=[{v:'clbp',l:'🦴 慢性下背痛(CLBP)'},{v:'np',l:'🔗 颈痛(NP)'},{v:'koa',l:'🦵 膝骨关节炎(KOA)'},{v:'sp',l:'💪 肩痛(SP)'},{v:'hip',l:'🦿 髋痛(Hip)'},{v:'fm',l:'⚡ 纤维肌痛(FM)'},{v:'ankle',l:'🦶 踝关节'},{v:'other',l:'📋 其他'}]

export const AssessmentScreen:React.FC=()=>{
  const patient=getActivePatient()
  const [vas,setVas]=useState(5);const[painSite,setPainSite]=useState('');const[painDesc,setPainDesc]=useState('')
  const[reds,setReds]=useState<string[]>([]);const[yellows,setYellows]=useState<string[]>([])
  const[condition,setCondition]=useState('clbp');const[result,setResult]=useState<any>(null)

  const redCount=reds.length;const yellowCount=yellows.length
  const riskLevel=redCount>=2?'high':redCount>=1||yellowCount>=3?'moderate':'low'

  if(result)return<div style={{padding:'16px',animation:'slideUp .3s ease'}}>
    <div style={{textAlign:'center',marginBottom:'16px'}}><div style={{fontSize:'48px'}}>{riskLevel==='high'?'🚩':riskLevel==='moderate'?'⚠️':'✅'}</div>
    <h2 style={{fontSize:'18px',fontWeight:700}}>{riskLevel==='high'?'建议就医评估':riskLevel==='moderate'?'建议咨询医生':'可开始家庭康复'}</h2></div>
    <div className="card"style={{marginBottom:'12px'}}><h3 className="section-title">📊 评估摘要</h3>
    <p style={{fontSize:'13px',lineHeight:2}}>疼痛VAS:{vas}/10 | 部位:{painSite||'未指定'} | 疑似:{CONDITIONS.find(c=>c.v===condition)?.l}</p>
    <p style={{fontSize:'13px'}}>红旗信号:{redCount}个 | 黄旗因素:{yellowCount}个</p></div>
    {reds.length>0&&<div className="card"style={{background:'#fef2f2',marginBottom:'12px'}}><h3 className="section-title"style={{color:'#dc2626'}}>🚩 红旗信号</h3>{reds.map(r=><p key={r}style={{fontSize:'12px',color:'#991b1b'}}>• {RED_FLAGS.find(f=>f.id===r)?.text}</p>)}</div>}
    <button onClick={()=>setResult(null)}className="btn-outline"style={{width:'100%'}}>重新评估</button>
    <p style={{fontSize:'10px',color:'var(--muted)',textAlign:'center',marginTop:'12px'}}>⚠ 本评估不能替代专业医疗诊断</p></div>

  return<div style={{height:'100%',display:'flex',flexDirection:'column'}}>
    <header style={{padding:'14px 16px',background:'var(--card)',borderBottom:'1px solid var(--border)'}}><h2 style={{fontSize:'16px',fontWeight:700}}>🔍 疼痛评估</h2></header>
    <div style={{flex:1,overflow:'auto',padding:'16px'}}>
      {!patient&&<div className="card"style={{marginBottom:'12px',background:'var(--warning-light)'}}><p style={{fontSize:'12px'}}>⚠ 请先在"设置"中填写基本信息</p></div>}

      {/* VAS */}
      <div className="card"style={{marginBottom:'12px'}}><h3 className="section-title">疼痛程度 (VAS 0-10)</h3>
      <input type="range"min="0"max="10"value={vas}onChange={e=>setVas(+e.target.value)}style={{width:'100%'}}/>
      <div style={{display:'flex',justifyContent:'space-between',fontSize:'12px',marginTop:'4px'}}><span>0 无痛</span><span style={{fontSize:'18px',fontWeight:700,color:vas>=7?'#dc2626':vas>=4?'#f59e0b':'#10b981'}}>{vas}</span><span>10 剧痛</span></div></div>

      {/* 疼痛部位 */}
      <div className="card"style={{marginBottom:'12px'}}><h3 className="section-title">疼痛部位</h3>
      <input type="text"value={painSite}onChange={e=>setPainSite(e.target.value)}placeholder="如：下腰部正中、右肩外侧..."style={{width:'100%',padding:'10px',border:'1.5px solid var(--border)',borderRadius:'8px',fontSize:'14px',fontFamily:'inherit'}}/></div>

      {/* 病种选择 */}
      <div className="card"style={{marginBottom:'12px'}}><h3 className="section-title">最符合的情况</h3>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'6px'}}>{CONDITIONS.map(c=><button key={c.v}onClick={()=>setCondition(c.v)}style={{padding:'10px',borderRadius:'8px',border:`1.5px solid ${condition===c.v?'var(--primary)':'var(--border)'}`,background:condition===c.v?'var(--primary-light)':'var(--card)',cursor:'pointer',fontFamily:'inherit',fontSize:'12px',textAlign:'left'}}>{c.l}</button>)}</div></div>

      {/* 红旗 */}
      <div className="card"style={{marginBottom:'12px',borderLeft:'4px solid #dc2626'}}><h3 className="section-title"style={{color:'#dc2626'}}>🚩 红旗筛查（必查）</h3>
      {RED_FLAGS.map(f=><button key={f.id}onClick={()=>setReds(p=>p.includes(f.id)?p.filter(x=>x!==f.id):[...p,f.id])}style={{display:'block',width:'100%',padding:'8px 12px',marginBottom:'4px',borderRadius:'8px',border:`1.5px solid ${reds.includes(f.id)?'#dc2626':'var(--border)'}`,background:reds.includes(f.id)?'#fee2e2':'var(--card)',cursor:'pointer',fontFamily:'inherit',fontSize:'12px',textAlign:'left'}}>{reds.includes(f.id)?'✅ ':''}{f.text}<br/><span style={{fontSize:'10px',color:'#dc2626'}}>{f.cond}</span></button>)}</div>

      {/* 黄旗 */}
      <div className="card"style={{marginBottom:'12px'}}><h3 className="section-title">🟡 心理社会因素（黄旗）</h3>
      {YELLOW_FLAGS.map(f=><button key={f.id}onClick={()=>setYellows(p=>p.includes(f.id)?p.filter(x=>x!==f.id):[...p,f.id])}style={{display:'block',width:'100%',padding:'8px 12px',marginBottom:'4px',borderRadius:'8px',border:`1.5px solid ${yellows.includes(f.id)?'#f59e0b':'var(--border)'}`,background:yellows.includes(f.id)?'var(--warning-light)':'var(--card)',cursor:'pointer',fontFamily:'inherit',fontSize:'12px',textAlign:'left'}}>{yellows.includes(f.id)?'✅ ':''}{f.label}</button>)}</div>

      {/* 功能量表 */}
      <div className="card"style={{marginBottom:'12px'}}><h3 className="section-title">📏 功能量表(选填)</h3>
      {condition==='clbp'&&<div>
        <p style={{fontSize:'11px',color:'var(--muted)',marginBottom:'4px'}}>ODI 下腰痛功能障碍指数 — 0-100%(越高越严重)</p>
        <input type="range"min="0"max="100"defaultValue={30}style={{width:'100%'}}/><div style={{display:'flex',justifyContent:'space-between',fontSize:'10px',color:'var(--muted)'}}><span>0% 无碍</span><span>30% 中度</span><span>60% 重度</span><span>100% 完全</span></div></div>}
      {condition==='np'&&<div>
        <p style={{fontSize:'11px',color:'var(--muted)',marginBottom:'4px'}}>NDI 颈椎功能障碍指数 — 0-50分(越高越严重)</p>
        <input type="range"min="0"max="50"defaultValue={15}style={{width:'100%'}}/><div style={{display:'flex',justifyContent:'space-between',fontSize:'10px',color:'var(--muted)'}}><span>0 无碍</span><span>15 中度</span><span>25 重度</span><span>50</span></div></div>}
      {condition==='koa'&&<div>
        <p style={{fontSize:'11px',color:'var(--muted)',marginBottom:'4px'}}>WOMAC 膝骨关节炎指数 — 0-96分(越高越严重)</p>
        <input type="range"min="0"max="96"defaultValue={30}style={{width:'100%'}}/><div style={{display:'flex',justifyContent:'space-between',fontSize:'10px',color:'var(--muted)'}}><span>0 无碍</span><span>30 轻度</span><span>50 中度</span><span>96 极重</span></div></div>}
      {condition==='sp'&&<div>
        <p style={{fontSize:'11px',color:'var(--muted)',marginBottom:'4px'}}>SPADI 肩痛功能障碍指数 — 0-100%(越高越严重)</p>
        <input type="range"min="0"max="100"defaultValue={30}style={{width:'100%'}}/><div style={{display:'flex',justifyContent:'space-between',fontSize:'10px',color:'var(--muted)'}}><span>0% 无碍</span><span>30% 轻度</span><span>60% 中度</span><span>100% 完全</span></div></div>}
      </div>

      {/* 疼痛描述 */}
      <div className="card"style={{marginBottom:'16px'}}><h3 className="section-title">疼痛描述</h3>
      <textarea value={painDesc}onChange={e=>setPainDesc(e.target.value)}rows={3}placeholder="什么动作会加重？什么能缓解？什么时候开始的？"style={{width:'100%',padding:'10px',border:'1.5px solid var(--border)',borderRadius:'8px',fontSize:'13px',fontFamily:'inherit',resize:'vertical'}}/></div>

      <button onClick={()=>setResult({vas,condition,redCount,yellowCount})}className="btn-primary"style={{width:'100%'}}>📊 查看评估结果</button></div></div>}