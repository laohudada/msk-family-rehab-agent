import React,{useState}from'react'

export const AboutLegal:React.FC<{onClose:()=>void}>=({onClose})=>{
  const[tab,setTab]=useState<'privacy'|'terms'|'about'>('privacy')

  return<div style={{padding:'16px',height:'100%',display:'flex',flexDirection:'column'}}>
    <div style={{display:'flex',gap:'8px',marginBottom:'12px'}}>
      {[{k:'privacy',l:'隐私政策'},{k:'terms',l:'使用条款'},{k:'about',l:'关于'}].map(t=>
        <button key={t.k}onClick={()=>setTab(t.k as any)}style={{padding:'6px 14px',borderRadius:'16px',border:`1.5px solid ${tab===t.k?'#4f46e5':'var(--border)'}`,background:tab===t.k?'#ede9fe':'var(--card)',cursor:'pointer',fontFamily:'inherit',fontSize:'12px',fontWeight:tab===t.k?600:400}}>{t.l}</button>
      )}
      <button onClick={onClose}style={{marginLeft:'auto',background:'none',border:'none',color:'var(--muted)',cursor:'pointer',fontFamily:'inherit',fontSize:'12px'}}>✕</button>
    </div>
    <div style={{flex:1,overflow:'auto',fontSize:'12px',lineHeight:1.8,color:'var(--text-secondary)'}}>
      {tab==='privacy'&&<div>
        <h3 style={{fontSize:'14px',color:'var(--text)'}}>隐私政策</h3>
        <p style={{marginTop:'8px'}}>最后更新: 2025年7月</p>
        <p style={{marginTop:'8px'}}>肌骨康复Pro("我们")重视您的隐私。本隐私政策说明我们如何收集、使用和保护您的个人信息。</p>
        <h4 style={{marginTop:'12px',fontSize:'12px',color:'var(--text)'}}>1. 信息收集</h4>
        <p>我们收集以下信息: 您提供的个人健康数据(疼痛评分、训练记录)、设备信息(设备型号、系统版本)、使用数据(功能使用频率)。</p>
        <h4 style={{marginTop:'8px',fontSize:'12px',color:'var(--text)'}}>2. 信息使用</h4>
        <p>收集的信息用于: 提供个性化康复方案、改善服务质量、生成分析报告。我们不会将您的健康数据用于广告或其他商业目的。</p>
        <h4 style={{marginTop:'8px',fontSize:'12px',color:'var(--text)'}}>3. 数据存储</h4>
        <p>您的数据默认存储在设备本地。Pro用户可选择云端同步,数据将加密传输和存储。您可随时导出或删除全部数据。</p>
        <h4 style={{marginTop:'8px',fontSize:'12px',color:'var(--text)'}}>4. 数据安全</h4>
        <p>我们采用行业标准的加密技术保护您的数据。不会未经授权向第三方分享您的个人信息。</p>
        <h4 style={{marginTop:'8px',fontSize:'12px',color:'var(--text)'}}>5. 联系我们</h4>
        <p>如有隐私相关问题,请联系: privacy@msk-rehab-pro.com</p>
      </div>}
      {tab==='terms'&&<div>
        <h3 style={{fontSize:'14px',color:'var(--text)'}}>使用条款</h3>
        <p style={{marginTop:'8px'}}>使用肌骨康复Pro即表示您同意以下条款:</p>
        <h4 style={{marginTop:'12px',fontSize:'12px',color:'var(--text)'}}>1. 医疗免责声明</h4>
        <p style={{fontWeight:600,color:'#dc2626'}}>⚠️ 本应用为辅助工具,不能替代专业医疗诊断、治疗或建议。运动前请咨询医生或物理治疗师。如出现红旗症状(会阴麻木、失禁、双腿无力等),请立即就医。</p>
        <h4 style={{marginTop:'8px',fontSize:'12px',color:'var(--text)'}}>2. 订阅条款</h4>
        <p>Pro订阅为自动续费,可随时取消。取消后当前计费周期结束前仍可使用Pro功能。不提供部分退款。</p>
        <h4 style={{marginTop:'8px',fontSize:'12px',color:'var(--text)'}}>3. 用户责任</h4>
        <p>用户应确保提供准确的健康信息。运动中如出现疼痛加重(VAS{'>'}2分)或新放射痛,应立即停止并咨询医生。</p>
      </div>}
      {tab==='about'&&<div>
        <h3 style={{fontSize:'14px',color:'var(--text)'}}>关于肌骨康复Pro</h3>
        <p style={{marginTop:'8px'}}>版本 1.0.0 (Build 2025.07)</p>
        <p style={{marginTop:'8px'}}>基于163个循证知识文件(Kisner治疗性运动第6版、Gibbons骨盆功能解剖、Netter骨科临床检查、中国肌骨疼痛管理专家共识)开发的智能康复辅助工具。</p>
        <p style={{marginTop:'8px'}}>技术栈: React + TypeScript + Canvas动画引擎 + DeepSeek大语言模型</p>
        <p style={{marginTop:'8px'}}>© 2025 肌骨康复Pro 保留所有权利</p>
      </div>}
    </div>
  </div>}