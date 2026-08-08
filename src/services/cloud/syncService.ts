// 云端同步服务 — 商业版数据管理
// 当前: localStorage + 导出/导入 | 未来: REST API对接

export interface SyncData {
  version: string
  exportedAt: string
  patient: any
  plans: any[]
  painRecords: any[]
  trainingRecords: any[]
  settings: { apiKey: boolean; subscription: any }
}

// 导出全部数据(备份/换机)
export function exportAllData(): SyncData {
  const data: SyncData = {
    version: '1.0',
    exportedAt: new Date().toISOString(),
    patient: JSON.parse(localStorage.getItem('msk_patients') || '[]')[0] || null,
    plans: JSON.parse(localStorage.getItem('msk_plans') || '[]'),
    painRecords: JSON.parse(localStorage.getItem('msk_pain') || '[]'),
    trainingRecords: JSON.parse(localStorage.getItem('msk_training') || '[]'),
    settings: {
      apiKey: !!localStorage.getItem('msk_api_key'),
      subscription: JSON.parse(localStorage.getItem('msk_subscription') || '{}'),
    },
  }
  return data
}

// 导出为JSON文件(下载)
export function exportToJSON(): string {
  return JSON.stringify(exportAllData(), null, 2)
}

// 导出为可在其他设备恢复的备份码
export function exportAsBackupCode(): string {
  const data = exportAllData()
  const json = JSON.stringify(data)
  return btoa(unescape(encodeURIComponent(json))) // Base64编码
}

// 从备份码导入
export function importFromBackupCode(code: string): boolean {
  try {
    const json = decodeURIComponent(escape(atob(code)))
    const data: SyncData = JSON.parse(json)
    if (data.version !== '1.0') throw new Error('版本不匹配')
    if (data.patient) localStorage.setItem('msk_patients', JSON.stringify([data.patient]))
    if (data.plans.length > 0) localStorage.setItem('msk_plans', JSON.stringify(data.plans))
    if (data.painRecords.length > 0) localStorage.setItem('msk_pain', JSON.stringify(data.painRecords))
    if (data.trainingRecords.length > 0) localStorage.setItem('msk_training', JSON.stringify(data.trainingRecords))
    if (data.settings.subscription?.tier) localStorage.setItem('msk_subscription', JSON.stringify(data.settings.subscription))
    return true
  } catch { return false }
}

// 获取数据统计(高级分析)
export function getDataStats() {
  const pain = JSON.parse(localStorage.getItem('msk_pain') || '[]')
  const training = JSON.parse(localStorage.getItem('msk_training') || '[]')
  const plans = JSON.parse(localStorage.getItem('msk_plans') || '[]')

  const last7 = pain.filter((r: any) => {
    const d = new Date(r.date); const weekAgo = new Date(Date.now() - 7 * 86400000)
    return d >= weekAgo
  })

  const avgPain = last7.length > 0 ? Math.round(last7.reduce((s: number, r: any) => s + r.vasScore, 0) / last7.length * 10) / 10 : 0
  const totalTrainings = training.length
  const uniqueDays = new Set(training.map((r: any) => r.date)).size
  const adherence = plans.length > 0 ? Math.round(uniqueDays / Math.max(1, (Date.now() - new Date(plans[0]?.createdAt || Date.now()).getTime()) / 86400000) * 100) : 0

  return { avgPain, totalTrainings, uniqueDays, adherence, recordCount: pain.length, planCount: plans.length }
}

// 生成分析报告(Pro功能)
export function generateAnalysisReport(): string {
  const stats = getDataStats()
  const pain = JSON.parse(localStorage.getItem('msk_pain') || '[]')
  const sorted = pain.sort((a: any, b: any) => b.date.localeCompare(a.date))
  const firstPain = sorted[sorted.length - 1]?.vasScore
  const lastPain = sorted[0]?.vasScore
  const trend = lastPain < firstPain ? '改善' : lastPain > firstPain ? '加重' : '稳定'
  const improvement = firstPain && lastPain ? Math.abs(lastPain - firstPain) : 0

  return `📊 肌骨康复Pro 数据报告
═══════════════════
📅 记录天数: ${stats.uniqueDays}天
🏋️ 总训练次数: ${stats.totalTrainings}
📈 依从率: ${stats.adherence}%
💪 疼痛趋势: ${trend}(${improvement}分)
📊 平均疼痛: ${stats.avgPain}/10
📋 方案数量: ${stats.planCount}
═══════════════════
导出时间: ${new Date().toLocaleString()}`
}
