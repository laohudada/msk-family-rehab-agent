// 专业版升级页面 — 付费墙UI

import React,{useState}from'react';import{useSubscription}from'../../../core/providers/SubscriptionProvider'

export const ProUpgrade:React.FC<{onClose:()=>void}>=({onClose})=>{
  const sub=useSubscription();const[selected,setSelected]=useState<'monthly'|'yearly'>('monthly')

  return<div style={{padding:'16px',animation:'slideUp .3s ease'}}>
    <div style={{textAlign:'center',marginBottom:'20px'}}>
      <div style={{fontSize:'48px'}}>👑</div>
      <h2 style={{fontSize:'20px',fontWeight:700,marginTop:'8px'}}>升级肌骨康复 Pro</h2>
      <p style={{fontSize:'13px',color:'var(--muted)'}}>解锁全部AI功能，获得更好的康复体验</p>
    </div>

    {/* 套餐选择 */}
    <div style={{display:'flex',gap:'8px',marginBottom:'20px'}}>
      <button onClick={()=>setSelected('monthly')}style={{flex:1,padding:'10px',borderRadius:'10px',border:`2px solid ${selected==='monthly'?'#4f46e5':'var(--border)'}`,background:selected==='monthly'?'#ede9fe':'var(--card)',cursor:'pointer',fontFamily:'inherit'}}>
        <div style={{fontSize:'20px',fontWeight:700,color:'#4f46e5'}}>¥29<small style={{fontSize:'11px'}}>/月</small></div>
        <div style={{fontSize:'10px',color:'var(--muted)'}}>月度订阅</div>
      </button>
      <button onClick={()=>setSelected('yearly')}style={{flex:1,padding:'10px',borderRadius:'10px',border:`2px solid ${selected==='yearly'?'#4f46e5':'var(--border)'}`,background:selected==='yearly'?'#ede9fe':'var(--card)',cursor:'pointer',fontFamily:'inherit'}}>
        <div style={{fontSize:'20px',fontWeight:700,color:'#4f46e5'}}>¥199<small style={{fontSize:'11px'}}>/年</small></div>
        <div style={{fontSize:'10px',color:'#10b981'}}>省¥149 (43%OFF)</div>
      </button>
    </div>

    {/* 功能对比 */}
    <div className="card"style={{marginBottom:'16px'}}>
      <h3 style={{fontSize:'13px',fontWeight:700,marginBottom:'10px'}}>套餐对比</h3>
      {[
        {f:'🤖 AI个性化方案',free:'3次试用',pro:'无限使用'},
        {f:'📚 42项循证运动库',free:'✅ 全部可用',pro:'✅ 全部可用'},
        {f:'📊 FITT-VP运动处方',free:'✅ 基础版',pro:'✅ AI增强版'},
        {f:'🎬 3D运动演示',free:'基础动画',pro:'专业3D演示'},
        {f:'☁ 云端数据同步',free:'❌',pro:'✅'},
        {f:'📈 高级分析报告',free:'❌',pro:'✅'},
        {f:'💬 AI康复咨询',free:'3次',pro:'无限'},
        {f:'🎯 个性化进度追踪',free:'基础',pro:'AI驱动'},
      ].map((row,i)=><div key={i}style={{display:'flex',padding:'6px 0',borderBottom:i<7?'1px solid var(--divider)':'none',fontSize:'11px'}}>
        <span style={{flex:1}}>{row.f}</span>
        <span style={{width:'80px',textAlign:'center',color:row.free.includes('❌')?'#ef4444':'#10b981'}}>{row.free}</span>
        <span style={{width:'80px',textAlign:'center',color:'#4f46e5',fontWeight:600}}>{row.pro}</span>
      </div>)}
    </div>

    <button onClick={()=>{sub.upgradeToPro();onClose()}}style={{width:'100%',padding:'14px',borderRadius:'10px',background:'linear-gradient(135deg,#4f46e5,#7c3aed)',color:'#fff',border:'none',fontSize:'15px',fontWeight:700,cursor:'pointer',fontFamily:'inherit'}}>
      🚀 立即开通 Pro ({selected==='monthly'?'¥29/月':'¥199/年'})
    </button>
    <p style={{fontSize:'10px',color:'var(--muted)',textAlign:'center',marginTop:'8px'}}>付款由微信/支付宝安全处理 · 可随时取消</p>
    <button onClick={onClose}style={{width:'100%',padding:'10px',marginTop:'4px',background:'transparent',border:'none',color:'var(--muted)',cursor:'pointer',fontFamily:'inherit',fontSize:'13px'}}>暂不升级,使用Free版</button>
  </div>}