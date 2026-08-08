import React,{useState}from'react';import{getActivePatient,getPatients,savePatient}from'../../../services/storage';import{isAIAvailable}from'../../../services/api/client';import{useSubscription}from'../../../core/providers/SubscriptionProvider';import{ProUpgrade}from'../components/ProUpgrade';import{AboutLegal}from'../components/AboutLegal';import{exportToJSON,exportAsBackupCode,importFromBackupCode,getDataStats,generateAnalysisReport}from'../../../services/cloud/syncService';import type{MSKCondition}from'../../../core/types'

const CONDITIONS=[{v:'clbp',l:'下背痛'},{v:'np',l:'颈痛'},{v:'koa',l:'膝骨关节炎'},{v:'sp',l:'肩痛'},{v:'hip',l:'髋痛'},{v:'fm',l:'纤维肌痛'},{v:'ankle',l:'踝关节'},{v:'other',l:'其他'}]

export const SettingsScreen:React.FC=()=>{
  const patient=getActivePatient();const[tier,setTier]=useState<'free'|'pro'>('pro')
  const[apiKey,setApiKey]=useState(localStorage.getItem('msk_api_key')||'')
  const[name,setName]=useState(patient?.name||'');const[age,setAge]=useState(patient?.age||40)
  const[condition,setCondition]=useState<MSKCondition>(patient?.condition||'clbp');const[painSite,setPainSite]=useState(patient?.painSite||'')
  const[saved,setSaved]=useState(false);const[showPro,setShowPro]=useState(false)
  const sub=useSubscription()
  const[showLegal,setShowLegal]=useState(false)
  if(showPro)return<ProUpgrade onClose={()=>setShowPro(false)}/>
  if(showLegal)return<AboutLegal onClose={()=>setShowLegal(false)}/>

  const save=()=>{localStorage.setItem('msk_api_key',apiKey);const id=patient?.id||'p_'+Date.now();savePatient({id,name,age,gender:'male',condition,painSite,painDuration:'',notes:'',createdAt:patient?.createdAt||new Date().toISOString()});setSaved(true);setTimeout(()=>setSaved(false),2000)}

  return<div style={{height:'100%',display:'flex',flexDirection:'column'}}>
    <header style={{padding:'14px 16px',background:'var(--card)',borderBottom:'1px solid var(--border)'}}><h2 style={{fontSize:'16px',fontWeight:700}}>⚙️ 设置</h2></header>
    <div style={{flex:1,overflow:'auto',padding:'16px'}}>

      {/* 订阅状态 */}
      <div className="card"style={{marginBottom:'12px',border:`2px solid ${sub.tier==='pro'?'#4f46e5':'#f59e0b'}`,background:sub.tier==='pro'?'#ede9fe':'#fef3c7'}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
          <div>
            <h3 style={{fontSize:'14px',fontWeight:700,color:sub.tier==='pro'?'#4f46e5':'#92400e'}}>{sub.tier==='pro'?'👑 Pro 会员':'🆓 Free 版'}</h3>
            <p style={{fontSize:'11px',color:sub.tier==='pro'?'#7c3aed':'#92400e',marginTop:'2px'}}>
              {sub.tier==='pro'?'无限AI+全部功能+云端同步':'AI剩余'+sub.aiRemaining+'次 · '+sub.trialDays+'天试用'}
            </p>
          </div>
          {sub.tier!=='pro'&&<button onClick={()=>setShowPro(true)}style={{padding:'8px 16px',borderRadius:'20px',background:'#4f46e5',color:'#fff',border:'none',fontWeight:700,fontSize:'12px',fontFamily:'inherit',cursor:'pointer'}}>升级Pro</button>}
        </div>
        {sub.tier!=='pro'&&<div style={{marginTop:'8px',fontSize:'10px',color:'#92400e'}}>💡 Pro版: 🤖无限AI生成+📊高级分析+☁云端同步 · ¥29/月</div>}
      </div>

      {/* API Key */}
      <div className="card"style={{marginBottom:'12px'}}><h3 className="section-title">🔑 API Key (Pro用户可配置)</h3>
        <p style={{fontSize:'11px',color:'var(--muted)',marginBottom:'6px'}}>DeepSeek API Key(sk-...) 解锁AI个性化方案生成</p>
        <input type="password"value={apiKey}onChange={e=>setApiKey(e.target.value)}placeholder="sk-..."style={{width:'100%',padding:'10px',border:'1.5px solid var(--border)',borderRadius:'8px',fontSize:'12px',fontFamily:'monospace'}}/>
        <p style={{fontSize:'10px',color:isAIAvailable()?'#10b981':'var(--muted)',marginTop:'4px'}}>{isAIAvailable()?'✅ AI已就绪':'⚠ 未配置(Pro用户建议配置)'}</p></div>

      {/* 个人信息 */}
      <div className="card"style={{marginBottom:'12px'}}><h3 className="section-title">👤 个人信息</h3>
        <div style={{marginBottom:'10px'}}><label style={{fontSize:'11px',fontWeight:600,display:'block'}}>姓名/昵称</label><input type="text"value={name}onChange={e=>setName(e.target.value)}style={{width:'100%',padding:'10px',border:'1.5px solid var(--border)',borderRadius:'8px',fontSize:'14px',fontFamily:'inherit'}}/></div>
        <div style={{marginBottom:'10px'}}><label style={{fontSize:'11px',fontWeight:600,display:'block'}}>年龄</label><input type="number"value={age}onChange={e=>setAge(+e.target.value)}style={{width:'100%',padding:'10px',border:'1.5px solid var(--border)',borderRadius:'8px',fontSize:'14px',fontFamily:'inherit'}}/></div>
        <div style={{marginBottom:'10px'}}><label style={{fontSize:'11px',fontWeight:600,display:'block'}}>主要问题</label><div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'4px',marginTop:'4px'}}>{CONDITIONS.map(c=><button key={c.v}onClick={()=>setCondition(c.v as MSKCondition)}style={{padding:'8px',borderRadius:'6px',border:`1.5px solid ${condition===c.v?'var(--primary)':'var(--border)'}`,background:condition===c.v?'var(--primary-light)':'var(--card)',cursor:'pointer',fontFamily:'inherit',fontSize:'11px'}}>{c.l}</button>)}</div></div>
        <div style={{marginBottom:'10px'}}><label style={{fontSize:'11px',fontWeight:600,display:'block'}}>疼痛部位</label><input type="text"value={painSite}onChange={e=>setPainSite(e.target.value)}placeholder="如:下腰部、右膝..."style={{width:'100%',padding:'10px',border:'1.5px solid var(--border)',borderRadius:'8px',fontSize:'14px',fontFamily:'inherit'}}/></div></div>
      <button onClick={save}className="btn-primary"style={{width:'100%'}}>{saved?'✅ 已保存':'💾 保存'}</button>

      {/* 关于 */}
      {/* 数据管理 */}
      {sub.tier==='pro'&&<div className="card"style={{marginTop:'12px',marginBottom:'12px'}}><h3 className="section-title">☁ 数据管理 (Pro)</h3>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'8px'}}>
          <button onClick={()=>{const b=exportAsBackupCode();navigator.clipboard?.writeText(b);alert('备份码已复制!可粘贴到其他设备恢复')}}style={{padding:'10px',border:'1.5px solid #4f46e5',borderRadius:'8px',background:'#ede9fe',cursor:'pointer',fontFamily:'inherit',fontSize:'12px',color:'#4f46e5',fontWeight:600}}>📋 导出备份码</button>
          <button onClick={()=>{const c=prompt('粘贴备份码:');if(c){if(importFromBackupCode(c))alert('✅ 数据恢复成功!');else alert('❌ 备份码无效')}}}style={{padding:'10px',border:'1.5px solid var(--border)',borderRadius:'8px',background:'var(--card)',cursor:'pointer',fontFamily:'inherit',fontSize:'12px'}}>📥 导入备份码</button>
          <button onClick={()=>{const j=exportToJSON();const b=new Blob([j],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='msk-rehab-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click()}}style={{padding:'10px',border:'1.5px solid var(--border)',borderRadius:'8px',background:'var(--card)',cursor:'pointer',fontFamily:'inherit',fontSize:'12px'}}>💾 导出JSON</button>
          <button onClick={()=>{const r=generateAnalysisReport();alert(r)}}style={{padding:'10px',border:'1.5px solid var(--border)',borderRadius:'8px',background:'var(--card)',cursor:'pointer',fontFamily:'inherit',fontSize:'12px'}}>📊 生成报告</button>
        </div>
        <div style={{marginTop:'8px',fontSize:'10px',color:'var(--muted)'}}>📊 {(()=>{const s=getDataStats();return`${s.uniqueDays}天训练 · ${s.totalTrainings}次 · 依从${s.adherence}% · VAS${s.avgPain}`})()}</div>
      </div>}

      <div className="card"style={{marginTop:'16px'}}><h3 className="section-title">ℹ️ 关于肌骨康复Pro</h3>
        <p style={{fontSize:'12px',color:'var(--muted)',lineHeight:1.8}}>版本 1.0 Pro<br/>基于163个循证知识文件+Kisner治疗性运动<br/>AI驱动的个性化运动处方生成<br/>⚠️本应用不能替代专业医疗诊断<br/>© 2025 肌骨康复Pro</p></div>
    </div></div>}