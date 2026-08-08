import React, { useState, useEffect } from 'react'
import { getActivePatient, getPlans, getTrainingRecords, saveTrainingRecord } from '../../../services/storage'
import { ExerciseDemo } from '../components/ExerciseDemo'
import type { ExerciseItem, TrainingRecord } from '../../../core/types'

const DAYS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']

export const TrainingScreen: React.FC = () => {
  const patient = getActivePatient()
  const [records, setRecords] = useState<TrainingRecord[]>([])
  const [expanded, setExpanded] = useState<string | null>(null)
  const [_, rf] = useState(0)

  useEffect(() => { if (patient) setRecords(getTrainingRecords(patient.id)) }, [patient])

  if (!patient) {
    return (
      <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px' }}>
        <div style={{ fontSize: '64px' }}>👤</div>
        <h2 style={{ fontSize: '18px', fontWeight: 700, marginTop: '12px' }}>请先在"设置"中填写信息</h2>
        <p style={{ fontSize: '13px', color: 'var(--muted)', marginTop: '4px' }}>填写后即可生成个性化运动方案</p>
      </div>
    )
  }

  const plans = getPlans(patient.id).filter(p => p.weeklySchedule.some(d => d.items.length > 0))
  const d = new Date().getDay(); const today = d === 0 ? 6 : d - 1
  const todayItems: ExerciseItem[] = plans.flatMap(p => p.weeklySchedule.filter(d => d.dayOfWeek === today).flatMap(d => d.items))
  const seen = new Set<string>(); const uniqueItems = todayItems.filter(item => { if (seen.has(item.id)) return false; seen.add(item.id); return true })

  const checkIn = (exerciseId: string, status: 'done' | 'partial' | 'skipped' | 'pain') => {
    saveTrainingRecord({ id: `tr_${Date.now()}`, patientId: patient.id, date: new Date().toISOString().slice(0, 10), exerciseId, status, painBefore: 0, painAfter: 0, note: '' })
    setRecords(getTrainingRecords(patient.id))
  }

  const todayRecs = records.filter(r => r.date === new Date().toISOString().slice(0, 10))

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <header style={{ padding: '14px 16px', background: 'var(--card)', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
        <h2 style={{ fontSize: '16px', fontWeight: 700 }}>📅 今日训练</h2>
        <p style={{ fontSize: '11px', color: 'var(--muted)' }}>{patient.name} · {DAYS[today]} · {uniqueItems.length}项运动</p>
      </header>

      <div style={{ flex: 1, overflow: 'auto', padding: '16px' }}>
        {uniqueItems.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px' }}>
            <div style={{ fontSize: '64px', marginBottom: '16px' }}>📋</div>
            <h3 style={{ fontSize: '16px', fontWeight: 600 }}>今天没有训练安排</h3>
            <p style={{ fontSize: '13px', color: 'var(--muted)', lineHeight: 1.6, marginTop: '8px' }}>
              {plans.length > 0 ? '检测到旧方案。请到"方案"页重新生成。' : '请先在"方案"页面生成运动处方'}
            </p>
            {plans.length > 0 && (
              <button onClick={() => { localStorage.removeItem('msk_plans'); window.location.reload() }}
                style={{ marginTop: '12px', padding: '10px 20px', background: '#fee2e2', border: '1.5px solid #dc2626', borderRadius: '8px', cursor: 'pointer', fontFamily: 'inherit', fontSize: '13px', color: '#991b1b', fontWeight: 600 }}>
                🗑 清除旧方案
              </button>
            )}
          </div>
        ) : (
          <div>
            <div style={{ padding: '8px 12px', marginBottom: '10px', background: '#fef2f2', borderRadius: '8px', fontSize: '10px', color: '#dc2626', fontWeight: 600 }}>
              🚨 疼痛规则:运动中VAS≤5/10 | 24h回基线 | 新放射痛→停止
            </div>
            {uniqueItems.map((item, i) => {
              const rec = todayRecs.find(r => r.exerciseId === item.id)
              const isExp = expanded === item.id
              return (
                <div key={item.id} style={{
                  marginBottom: '8px', borderRadius: '12px', border: `1.5px solid ${rec ? '#10b981' : '#e2e8f0'}`,
                  background: rec ? '#f0fdf4' : '#fff', overflow: 'hidden', opacity: rec ? .8 : 1,
                }}>
                  {/* 头部 — 点击展开 */}
                  <div onClick={() => setExpanded(isExp ? null : item.id)}
                    style={{ padding: '10px 14px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '13px', fontWeight: 600 }}>{i + 1}. {item.name}</div>
                      <div style={{ fontSize: '10px', color: 'var(--muted)', marginTop: '2px' }}>
                        ⏱ {item.setsReps || '按耐受'} | 🔁 {item.frequency || '每天1-2次'}
                      </div>
                    </div>
                    <span style={{ fontSize: '12px', color: rec ? '#10b981' : 'var(--muted)' }}>{rec ? '✅' : isExp ? '▲' : '▼'}</span>
                  </div>

                  {/* 展开 — 左右布局: 文字左 + 动画右 */}
                  {isExp && (
                    <div style={{ padding: '0 14px 12px', borderTop: '1px solid #f1f5f9', animation: 'fadeIn .2s' }}>
                      <div style={{ display: 'flex', gap: '12px', marginTop: '10px', flexDirection: window.innerWidth > 500 ? 'row' : 'column' }}>
                        {/* 左侧: 文字指导 */}
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: '13px', lineHeight: 1.7, whiteSpace: 'pre-wrap', marginBottom: '10px' }}>
                            {item.method}
                          </div>
                          {item.notes && (
                            <div style={{ padding: '8px', background: '#eff6ff', borderRadius: '8px', fontSize: '11px', color: '#1e40af', marginBottom: '10px' }}>
                              {item.notes}
                            </div>
                          )}
                          {item.contraindications && (
                            <div style={{ padding: '6px 8px', background: '#fef2f2', borderRadius: '6px', fontSize: '10px', color: '#dc2626', marginBottom: '10px' }}>
                              🚫 {item.contraindications}
                            </div>
                          )}
                          {/* 打卡 */}
                          {!rec && (
                            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                              {[{ v: 'done', l: '✅ 完成', c: '#10b981' }, { v: 'partial', l: '🔶 部分', c: '#f59e0b' }, { v: 'pain', l: '🤕 因痛停', c: '#ef4444' }].map(s => (
                                <button key={s.v} onClick={() => checkIn(item.id, s.v as any)}
                                  style={{ padding: '6px 12px', borderRadius: '16px', border: `1.5px solid ${s.c}`, background: '#fff', cursor: 'pointer', fontFamily: 'inherit', fontSize: '11px', color: s.c, fontWeight: 600 }}>{s.l}</button>
                              ))}
                            </div>
                          )}
                        </div>
                        {/* 右侧: 动画 */}
                        <div style={{ width: window.innerWidth > 500 ? '200px' : '100%', flexShrink: 0 }}>
                          <ExerciseDemo exerciseId={item.id} exerciseName={item.name} width={200} height={260} />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
