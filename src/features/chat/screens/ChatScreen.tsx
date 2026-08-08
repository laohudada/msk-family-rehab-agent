import React,{useState,useRef,useEffect}from'react';import{api,isAIAvailable}from'../../../services/api/client';import{getActivePatient}from'../../../services/storage'
interface Msg{id:string;role:'user'|'assistant';content:string;ts:number}
export const ChatScreen:React.FC=()=>{
  const[msgs,setMsgs]=useState<Msg[]>([]);const[input,setInput]=useState('');const[loading,setLoading]=useState(false);const scRef=useRef<HTMLDivElement>(null);const patient=getActivePatient()
  useEffect(()=>{scRef.current?.scrollTo({top:scRef.current.scrollHeight,behavior:'smooth'})},[msgs])
  const SP='你是肌骨康复AI助手。用户是疼痛患者。用通俗语言解释肌骨问题，提供循证运动建议(不替代医生)，识别红旗信号并建议就医。'
  const send=async()=>{
    const t=input.trim();if(!t||loading)return;setInput('')
    const um:Msg={id:'u_'+Date.now(),role:'user',content:t,ts:Date.now()}
    const am:Msg={id:'a_'+Date.now(),role:'assistant',content:'思考中...',ts:Date.now()}
    setMsgs(p=>[...p,um,am]);setLoading(true)
    try{
      let msg=t
      if(patient)msg=`[患者:${patient.age}岁,${patient.condition},疼痛:${patient.painSite}] `+t
      const{reply}=await api.chat(msg,SP,msgs.slice(-6))
      setMsgs(p=>[...p.slice(0,-1),{...am,content:reply}])
    }catch{
      setMsgs(p=>[...p.slice(0,-1),{...am,content:'AI服务暂不可用，请检查网络或API Key。'}])
    }
    setLoading(false)
  }
  const qs=['腰痛做什么运动好','膝盖疼可以跑步吗','肩膀疼是肩周炎吗','颈痛怎么缓解']
  return<div style={{height:'100%',display:'flex',flexDirection:'column'}}>
    <header style={{padding:'12px 16px',background:'var(--card)',borderBottom:'1px solid var(--border)'}}><h2 style={{fontSize:'16px',fontWeight:700}}>AI咨询</h2></header>
    <div ref={scRef}style={{flex:1,overflow:'auto',padding:'16px'}}>
      {msgs.length===0&&<div style={{marginBottom:'16px'}}>
        <p style={{fontSize:'12px',color:'var(--muted)',marginBottom:'8px'}}>{isAIAvailable()?'试试这些问题:':'配置API Key后解锁AI咨询'}</p>
        <div style={{display:'flex',flexWrap:'wrap',gap:'6px'}}>
          {qs.map((q,i)=><button key={i}onClick={()=>{setInput(q);setTimeout(send,50)}}style={{padding:'8px 14px',borderRadius:'16px',border:'1.5px solid var(--border)',background:'var(--card)',cursor:'pointer',fontFamily:'inherit',fontSize:'11px'}}>{q}</button>)}
        </div></div>}
      {msgs.map(m=><div key={m.id}style={{marginBottom:'10px',display:'flex',flexDirection:'column',alignItems:m.role==='user'?'flex-end':'flex-start'}}>
        <div style={{maxWidth:'85%',padding:'10px 14px',borderRadius:'14px',background:m.role==='user'?'var(--primary)':'var(--card)',color:m.role==='user'?'#fff':'var(--text)',fontSize:'13px',lineHeight:1.7,whiteSpace:'pre-wrap'}}>{m.content}</div></div>)}
    </div>
    <div style={{padding:'10px 16px',background:'var(--card)',borderTop:'1px solid var(--border)',display:'flex',gap:'8px',paddingBottom:'calc(10px + var(--safe-bottom))'}}>
      <textarea value={input}onChange={e=>setInput(e.target.value)}onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send()}}}placeholder="描述您的疼痛或提问..."rows={1}style={{flex:1,padding:'10px 14px',border:'1.5px solid var(--border)',borderRadius:'10px',fontSize:'14px',fontFamily:'inherit',resize:'none',minHeight:'40px',maxHeight:'100px'}}onInput={e=>{const el=e.target as HTMLTextAreaElement;el.style.height='auto';el.style.height=Math.min(el.scrollHeight,100)+'px'}}/>
      <button onClick={send}disabled={loading||!input.trim()}style={{padding:'10px 18px',border:'none',borderRadius:'10px',background:loading||!input.trim()?'var(--border)':'var(--primary)',color:'#fff',fontWeight:600,cursor:'pointer',fontFamily:'inherit'}}>发送</button>
    </div></div>}