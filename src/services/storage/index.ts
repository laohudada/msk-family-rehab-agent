import type { PatientProfile, PainRecord, ExercisePlan, TrainingRecord } from '../../core/types'
const ls = (k:string,d:any)=>JSON.parse(localStorage.getItem(k)||d)
const ss = (k:string,v:any)=>localStorage.setItem(k,JSON.stringify(v))
export const getPatients = ():PatientProfile[]=>ls('msk_patients','[]')
export const savePatient = (p:PatientProfile)=>{const a=getPatients().filter(x=>x.id!==p.id);a.push(p);ss('msk_patients',a)}
export const getActivePatient = ()=>getPatients()[0]||null
export const setActivePatient = (id:string)=>localStorage.setItem('msk_active_patient',id)
export const getPainRecords = (pid?:string)=>{const a:PainRecord[]=ls('msk_pain','[]');return pid?a.filter(r=>r.patientId===pid):a}
export const savePainRecord = (r:PainRecord)=>{const a=getPainRecords().filter(x=>x.id!==r.id);a.push(r);ss('msk_pain',a)}
export const getPlans = (pid?:string)=>{const a:ExercisePlan[]=ls('msk_plans','[]');return pid?a.filter(p=>p.patientId===pid):a}
export const savePlan = (p:ExercisePlan)=>{const a=getPlans().filter(x=>x.id!==p.id);a.push(p);ss('msk_plans',a)}
export const getTrainingRecords = (pid?:string,date?:string)=>{const a:TrainingRecord[]=ls('msk_training','[]');let f=pid?a.filter(r=>r.patientId===pid):a;if(date)f=f.filter(r=>r.date===date);return f}
export const saveTrainingRecord = (r:TrainingRecord)=>{const a=getTrainingRecords().filter(x=>x.id!==r.id);a.push(r);ss('msk_training',a)}
