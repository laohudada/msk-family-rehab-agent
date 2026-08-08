import React,{useState}from'react'

const steps=[{
  icon:'🏥',title:'欢迎使用肌骨康复Pro',
  desc:'基于163个循证知识文件的AI个性化运动处方系统。让专业康复指导触手可及。',
  tip:'Kisner治疗性运动+中国肌骨疼痛指南'
},{icon:'🤖',title:'AI智能方案生成',
  desc:'填写评估问卷后,AI会基于您的症状、功能水平和目标,生成专属28天运动方案。Pro用户无限使用。',
  tip:'Free版含3次AI试用'
},{icon:'📅',title:'每天坚持,看到改变',
  desc:'28天轮换方案,每天不同运动组合。专业动画指导每个动作。记录疼痛变化,追踪康复进展。',
  tip:'坚持28天,大多数用户疼痛改善2-4分'
}]

export const OnboardingWizard:React.FC<{onDone:()=>void}>=({onDone})=>{
  const[step,setStep]=useState(0)
  const s=steps[step]
  return<div style={{height:'100%',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'40px 24px',textAlign:'center',background:'linear-gradient(180deg,#eef2ff 0%,#f8fafc 50%,#f0fdf4 100%)'}}>
    <div style={{fontSize:'72px',marginBottom:'20px',animation:'fadeIn .5s'}}>{s.icon}</div>
    <h2 style={{fontSize:'20px',fontWeight:700,marginBottom:'8px',color:'#1e293b'}}>{s.title}</h2>
    <p style={{fontSize:'14px',color:'#64748b',lineHeight:1.8,maxWidth:'300px'}}>{s.desc}</p>
    <p style={{fontSize:'11px',color:'#4f46e5',marginTop:'12px',fontWeight:600}}>💡 {s.tip}</p>
    <div style={{display:'flex',gap:'4px',marginTop:'32px'}}>
      {steps.map((_,i)=><div key={i}style={{width:i===step?24:8,height:8,borderRadius:4,background:i===step?'#4f46e5':'#e2e8f0',transition:'all .3s'}}/>)}
    </div>
    <button onClick={()=>step<2?setStep(step+1):onDone()}style={{marginTop:'32px',padding:'14px 48px',borderRadius:'12px',background:'#4f46e5',color:'#fff',border:'none',fontSize:'15px',fontWeight:700,cursor:'pointer',fontFamily:'inherit'}}>
      {step<2?'下一步':'开始使用'}
    </button>
    <button onClick={onDone}style={{marginTop:'12px',padding:'8px',background:'transparent',border:'none',color:'#94a3b8',cursor:'pointer',fontFamily:'inherit',fontSize:'13px'}}>跳过</button>
  </div>}