export type AppPlatform = 'web' | 'android' | 'ios' | 'desktop'

type NativeCapacitor = { getPlatform?: () => string }
type DesktopBridge = {
  platform: string
  version: string
  saveTextFile: (options: { name: string; text: string }) => Promise<{ saved: boolean }>
  savePng: (options: { name: string; dataUrl: string }) => Promise<{ saved: boolean }>
}

declare global {
  interface Window {
    Capacitor?: NativeCapacitor
    adjacentDesktop?: DesktopBridge
  }
}

export function appPlatform(): AppPlatform {
  const native = typeof window !== 'undefined' && typeof window.Capacitor?.getPlatform === 'function' ? window.Capacitor.getPlatform() : 'web'
  if (native === 'android' || native === 'ios') return native
  if (typeof window !== 'undefined' && window.adjacentDesktop) return 'desktop'
  return 'web'
}

export function permitsBrowserAds(platform: AppPlatform): boolean {
  return platform === 'web'
}
