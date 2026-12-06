import type { Assessment, AdjacentMatch } from './scoring'
import { scoreTone } from './scoring'
import { appPlatform } from './platform'

const INK = '#0B0D0F'
const PAPER = '#F4F1E8'
const MUTED = '#9AA3AD'
const LIME = '#D8FF6A'
const CORAL = '#FF6B5A'
const SKY = '#8ECAE6'
const RED = '#FF4D4D'
const GOLD = '#F7C948'

export type ShareFormat = 'landscape' | 'story'

function tone(score: number): string {
  const value = scoreTone(score)
  return value === 'lime' ? LIME : value === 'sky' ? SKY : value === 'coral' ? CORAL : RED
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines = 3): string[] {
  const words = text.split(' ')
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const next = line ? line + ' ' + word : word
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line)
      line = word
    } else {
      line = next
    }
  }
  if (line) lines.push(line)
  return lines.slice(0, maxLines)
}

export function referralCode(assessment: Assessment): string {
  return (assessment.roleTitle || 'role').replace(/[^a-zA-Z]/g, '').slice(0, 3).toUpperCase() + assessment.score
}

export function referralUrl(assessment: Assessment, base?: string): string {
  const origin = base || (typeof window !== 'undefined' ? window.location.origin : 'https://adjacent.app')
  return origin + '/?ref=' + referralCode(assessment)
}

export function shareText(assessment: Assessment, next: AdjacentMatch | null): string {
  const move = next ? 'My next move: ' + next.role.title + '.' : 'Mapping my next move.'
  return 'My work is ' + assessment.score + '% exposed to AI task automation. ' + move + ' Score yours: ' + referralUrl(assessment)
}

export async function drawShareCard(assessment: Assessment, next: AdjacentMatch | null, url: string, format: ShareFormat = 'landscape'): Promise<Blob> {
  const canvas = document.createElement('canvas')
  const story = format === 'story'
  canvas.width = story ? 1080 : 1200
  canvas.height = story ? 1920 : 630
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas is unavailable')

  const W = canvas.width
  const H = canvas.height
  const pad = story ? 84 : 52

  ctx.fillStyle = INK
  ctx.fillRect(0, 0, W, H)

  ctx.strokeStyle = 'rgba(255,255,255,0.05)'
  ctx.lineWidth = 1
  const cell = story ? 80 : 48
  for (let x = 0; x < W; x += cell) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke() }
  for (let y = 0; y < H; y += cell) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke() }

  const glow = ctx.createRadialGradient(W * 0.78, H * 0.12, 0, W * 0.78, H * 0.12, W * 0.65)
  glow.addColorStop(0, 'rgba(216,255,106,0.14)')
  glow.addColorStop(1, 'rgba(216,255,106,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, W, H)

  ctx.strokeStyle = 'rgba(216,255,106,0.32)'
  ctx.lineWidth = 2
  ctx.strokeRect(pad / 2, pad / 2, W - pad, H - pad)

  ctx.textBaseline = 'top'
  const logoSize = story ? 64 : 38
  ctx.fillStyle = LIME
  ctx.fillRect(pad, pad, logoSize, logoSize)
  ctx.fillStyle = INK
  ctx.font = '800 ' + Math.round(logoSize * 0.6) + 'px ui-sans-serif, system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('A', pad + logoSize / 2, pad + logoSize * 0.18)
  ctx.textAlign = 'left'

  ctx.fillStyle = PAPER
  ctx.font = '800 ' + (story ? 30 : 22) + 'px ui-sans-serif, system-ui, sans-serif'
  ctx.fillText('ADJACENT', pad + logoSize + 16, pad + 6)
  ctx.fillStyle = MUTED
  ctx.font = '600 ' + (story ? 16 : 12) + 'px ui-monospace, Consolas, monospace'
  ctx.fillText('TASK-LEVEL EXPOSURE', pad + logoSize + 16, pad + (story ? 42 : 30))

  if (story) {
    ctx.fillStyle = PAPER
    ctx.font = '800 82px ui-sans-serif, system-ui, sans-serif'
    ctx.fillText('AI eats tasks.', pad, 300)
    ctx.fillStyle = LIME
    ctx.fillText('Not people.', pad, 392)

    ctx.fillStyle = tone(assessment.score)
    ctx.font = '800 300px ui-sans-serif, system-ui, sans-serif'
    ctx.fillText(String(assessment.score), pad - 8, 560)
    const scoreWidth = ctx.measureText(String(assessment.score)).width
    ctx.fillStyle = MUTED
    ctx.font = '600 26px ui-monospace, Consolas, monospace'
    ctx.fillText('/100', pad + scoreWidth + 6, 700)

    ctx.fillStyle = PAPER
    ctx.font = '600 34px ui-sans-serif, system-ui, sans-serif'
    const roleLines = wrap(ctx, assessment.roleTitle, W - pad * 2, 2)
    roleLines.forEach((line, index) => ctx.fillText(line, pad, 960 + index * 44))

    ctx.fillStyle = MUTED
    ctx.font = '600 15px ui-monospace, Consolas, monospace'
    ctx.fillText(assessment.band.toUpperCase() + ' EXPOSURE · ' + assessment.confidence.toUpperCase() + ' CONFIDENCE', pad, 1070)

    ctx.fillStyle = 'rgba(244,241,232,0.14)'
    ctx.fillRect(pad, 1170, W - pad * 2, 1)

    ctx.fillStyle = MUTED
    ctx.font = '600 15px ui-monospace, Consolas, monospace'
    ctx.fillText('NEXT MOVE', pad, 1220)
    ctx.fillStyle = LIME
    ctx.font = '700 52px ui-sans-serif, system-ui, sans-serif'
    const moveLines = wrap(ctx, next ? next.role.title : 'Map a lower-exposure role', W - pad * 2, 2)
    moveLines.forEach((line, index) => ctx.fillText(line, pad, 1256 + index * 58))

    ctx.fillStyle = MUTED
    ctx.font = '500 22px ui-sans-serif, system-ui, sans-serif'
    ctx.fillText('No login. No doom. A map.', pad, 1440)

    ctx.fillStyle = LIME
    ctx.fillRect(pad, 1620, W - pad * 2, 92)
    ctx.fillStyle = INK
    ctx.font = '800 34px ui-sans-serif, system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('Score yours → adjacent.app', W / 2, 1648)
    ctx.textAlign = 'left'

    ctx.fillStyle = MUTED
    ctx.font = '500 20px ui-monospace, Consolas, monospace'
    ctx.fillText(url.replace(/^https?:[/][/]/, '').replace(/[/]$/, ''), pad, 1760)
  } else {
    ctx.fillStyle = tone(assessment.score)
    ctx.font = '800 154px ui-sans-serif, system-ui, sans-serif'
    ctx.fillText(String(assessment.score), 50, 148)
    const scoreWidth = ctx.measureText(String(assessment.score)).width
    ctx.fillStyle = MUTED
    ctx.font = '600 26px ui-monospace, Consolas, monospace'
    ctx.fillText('/100', 58 + scoreWidth, 264)

    ctx.fillStyle = tone(assessment.score)
    ctx.font = '700 17px ui-monospace, Consolas, monospace'
    ctx.fillText(assessment.band.toUpperCase() + ' EXPOSURE', 54, 318)

    ctx.fillStyle = PAPER
    ctx.font = '600 30px ui-sans-serif, system-ui, sans-serif'
    const roleLines = wrap(ctx, assessment.roleTitle, 500, 2)
    roleLines.forEach((line, index) => ctx.fillText(line, 54, 350 + index * 36))

    ctx.fillStyle = 'rgba(244,241,232,0.14)'
    ctx.fillRect(620, 130, 1, 360)

    ctx.fillStyle = MUTED
    ctx.font = '600 13px ui-monospace, Consolas, monospace'
    ctx.fillText('WHAT IS DRIVING IT', 660, 138)
    assessment.drivers.slice(0, 3).forEach((driver, index) => {
      const y = 178 + index * 92
      ctx.fillStyle = PAPER
      ctx.font = '600 19px ui-sans-serif, system-ui, sans-serif'
      ctx.fillText(driver.label.length > 38 ? driver.label.slice(0, 36) + '…' : driver.label, 660, y)
      ctx.fillStyle = 'rgba(244,241,232,0.12)'
      ctx.fillRect(660, y + 32, 430, 9)
      ctx.fillStyle = index === 0 ? CORAL : index === 1 ? SKY : GOLD
      ctx.fillRect(660, y + 32, Math.max(18, 430 * driver.exposure), 9)
      ctx.fillStyle = MUTED
      ctx.font = '500 13px ui-monospace, Consolas, monospace'
      ctx.fillText(Math.round(driver.exposure * 100) + '% AI exposure · weight ' + driver.weight, 660, y + 48)
    })

    ctx.fillStyle = MUTED
    ctx.font = '600 13px ui-monospace, Consolas, monospace'
    ctx.fillText('NEXT MOVE', 54, 500)
    ctx.fillStyle = LIME
    ctx.font = '700 28px ui-sans-serif, system-ui, sans-serif'
    const moveLines = wrap(ctx, next ? next.role.title : 'Map a lower-exposure adjacent role', 620, 2)
    moveLines.forEach((line, index) => ctx.fillText(line, 54, 524 + index * 30))

    ctx.fillStyle = MUTED
    ctx.font = '500 15px ui-monospace, Consolas, monospace'
    ctx.fillText(url.replace(/^https?:[/][/]/, '').replace(/[/]$/, ''), 54, 584)
    ctx.fillStyle = 'rgba(244,241,232,0.55)'
    ctx.font = '500 14px ui-sans-serif, system-ui, sans-serif'
    ctx.fillText('No doom. A map.', 996, 584)
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error('Could not create the share image'))
    }, 'image/png')
  })
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Could not read the image'))
    reader.readAsDataURL(blob)
  })
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
}

export async function saveShareImage(blob: Blob, filename: string): Promise<'saved' | 'shared' | 'downloaded'> {
  const platform = appPlatform()
  if (platform === 'desktop' && window.adjacentDesktop?.savePng) {
    const dataUrl = await blobToDataUrl(blob)
    const result = await window.adjacentDesktop.savePng({ name: filename, dataUrl })
    if (result.saved) return 'saved'
  }
  if (platform === 'android' || platform === 'ios') {
    try {
      const dataUrl = await blobToDataUrl(blob)
      const base64 = dataUrl.split(',')[1] ?? ''
      const { Filesystem, Directory } = await import('@capacitor/filesystem')
      const { Share } = await import('@capacitor/share')
      const saved = await Filesystem.writeFile({ path: filename, data: base64, directory: Directory.Cache, recursive: true })
      await Share.share({ title: 'My Adjacent score', url: saved.uri, dialogTitle: 'Share your score' })
      return 'shared'
    } catch {
      // The download path below is the safe fallback.
    }
  }
  downloadBlob(blob, filename)
  return 'downloaded'
}

export async function saveTextFile(name: string, text: string): Promise<'saved' | 'shared' | 'downloaded'> {
  const platform = appPlatform()
  if (platform === 'desktop' && window.adjacentDesktop?.saveTextFile) {
    const result = await window.adjacentDesktop.saveTextFile({ name, text })
    if (result.saved) return 'saved'
  }
  if (platform === 'android' || platform === 'ios') {
    try {
      const { Filesystem, Directory, Encoding } = await import('@capacitor/filesystem')
      const { Share } = await import('@capacitor/share')
      const saved = await Filesystem.writeFile({ path: name, data: text, directory: Directory.Cache, encoding: Encoding.UTF8, recursive: true })
      await Share.share({ title: name, url: saved.uri, dialogTitle: 'Save your backup' })
      return 'shared'
    } catch {
      // Fall through to the browser download.
    }
  }
  downloadBlob(new Blob([text], { type: 'application/json' }), name)
  return 'downloaded'
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    try {
      const area = document.createElement('textarea')
      area.value = text
      area.style.position = 'fixed'
      area.style.opacity = '0'
      document.body.append(area)
      area.select()
      const ok = document.execCommand('copy')
      area.remove()
      return ok
    } catch {
      return false
    }
  }
}

export function publicUrl(): string {
  const configured = import.meta.env.VITE_PUBLIC_URL ?? ''
  if (configured) return configured
  if (typeof window !== 'undefined') return window.location.origin
  return 'https://adjacent.app'
}
