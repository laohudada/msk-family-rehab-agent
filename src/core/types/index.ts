// 肌骨家庭康复智能体 核心类型
export type MSKCondition = 'clbp' | 'np' | 'koa' | 'sp' | 'hip' | 'fm' | 'mps' | 'ankle' | 'other'
export type RehabPhase = 'acute' | 'subacute' | 'chronic' | 'maintenance'
export type ExerciseCategory = 'rom' | 'stretch' | 'isometric' | 'stabilization' | 'strength' | 'aerobic' | 'functional' | 'neuromuscular' | 'pt' | 'other'

export interface PatientProfile { id: string; name: string; age: number; gender: 'male'|'female'; condition: MSKCondition; painSite: string; painDuration: string; notes: string; createdAt: string }
export interface PainRecord { id: string; patientId: string; date: string; vasScore: number; painSite: string; aggravating: string; relieving: string; medication: string; note: string }
export interface ExerciseItem { id: string; name: string; category: ExerciseCategory; method: string; setsReps: string; frequency: string; duration: string; notes: string; contraindications: string; phase: RehabPhase }
export interface ExercisePlan { id: string; patientId: string; condition: MSKCondition; phase: RehabPhase; createdAt: string; goals: string[]; weeklySchedule: { dayOfWeek: number; items: ExerciseItem[] }[]; precautions: string }
export interface TrainingRecord { id: string; patientId: string; date: string; exerciseId: string; status: 'done'|'partial'|'skipped'|'pain'; painBefore: number; painAfter: number; note: string }
export interface ProgressSummary { patientId: string; weekStart: string; avgPain: number; painTrend: 'improving'|'stable'|'worsening'; trainingDays: number; adherence: number }
