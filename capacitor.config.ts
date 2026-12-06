import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'app.adjacent.career',
  appName: 'Adjacent',
  webDir: 'dist-mobile',
  backgroundColor: '#0b0d0f',
  server: { androidScheme: 'https', cleartext: false },
  android: { allowMixedContent: false, webContentsDebuggingEnabled: false },
  ios: { contentInset: 'automatic', allowsLinkPreview: false }
}
export default config
