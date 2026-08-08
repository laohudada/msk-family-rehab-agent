import type { CapacitorConfig } from '@capacitor/cli'
const config: CapacitorConfig = {
  appId: 'com.mskfamilyrehab.agent',
  appName: '肌骨家庭康复',
  webDir: 'dist',
  bundledWebRuntime: false,
  android: { backgroundColor: '#f8fafc', allowMixedContent: false },
}
export default config
