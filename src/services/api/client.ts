const DEEPSEEK_URL = 'https://api.deepseek.com/v1/chat/completions'
export const api = {
  chat: async (message: string, systemPrompt: string, history: {role:string;content:string}[] = []) => {
    const key = localStorage.getItem('msk_api_key') || ''
    const resp = await fetch(DEEPSEEK_URL, {method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${key}`},body:JSON.stringify({model:'deepseek-chat',messages:[{role:'system',content:systemPrompt},...history.slice(-10),{role:'user',content:message}],temperature:0.3,max_tokens:4096})})
    if (!resp.ok) throw new Error(`AI服务出错(${resp.status})`)
    const data = await resp.json()
    return { reply: data.choices[0].message.content as string, tokens: data.usage?.total_tokens || 0 }
  },
}
export const isAIAvailable = () => !!localStorage.getItem('msk_api_key')
