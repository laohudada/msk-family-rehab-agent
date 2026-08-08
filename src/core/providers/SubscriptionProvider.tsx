// 订阅状态管理 — 商业版 Free/Pro 分层

import React,{createContext,useContext,useState,useCallback,type ReactNode}from'react'

export type Tier='free'|'pro'

interface SubState{tier:Tier;trialDays:number;aiRemaining:number}
interface SubCtx extends SubState{upgradeToPro:()=>void;useAI:()=>boolean}

const SubContext=createContext<SubCtx|null>(null)

export const SubscriptionProvider:React.FC<{children:ReactNode}>=({children})=>{
  const[state,setState]=useState<SubState>(()=>{
    const saved=localStorage.getItem('msk_subscription')
    if(saved)try{return JSON.parse(saved)}catch{}
    return{tier:'free',trialDays:7,aiRemaining:3} // 7天试用,3次免费AI
  })

  const upgradeToPro=useCallback(()=>{
    // TODO: 对接微信/支付宝支付
    const newState={tier:'pro'as Tier,trialDays:0,aiRemaining:999}
    localStorage.setItem('msk_subscription',JSON.stringify(newState))
    setState(newState)
  },[])

  const useAI=useCallback(():boolean=>{
    if(state.tier==='pro')return true
    if(state.aiRemaining>0){
      const ns={...state,aiRemaining:state.aiRemaining-1}
      localStorage.setItem('msk_subscription',JSON.stringify(ns))
      setState(ns)
      return true
    }
    return false
  },[state])

  return<SubContext.Provider value={{...state,upgradeToPro,useAI}}>{children}</SubContext.Provider>
}

export function useSubscription():SubCtx{
  const ctx=useContext(SubContext)
  if(!ctx)throw new Error('useSubscription must be used within SubscriptionProvider')
  return ctx
}
