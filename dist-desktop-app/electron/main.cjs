const { app, BrowserWindow, dialog, ipcMain, shell } = require('electron')
const { writeFile } = require('node:fs/promises')
const { join } = require('node:path')

const isDev = !app.isPackaged
const DEV_URL = process.env.ADJACENT_DEV_URL || 'http://localhost:4174'
const PROD_ENTRY = join(__dirname, '..', 'dist-desktop', 'index.html')

let win = null

function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 860,
    minWidth: 960,
    minHeight: 640,
    backgroundColor: '#0B0D0F',
    title: 'Adjacent',
    autoHideMenuBar: true,
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
    webPreferences: {
      preload: join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: true
    }
  })

  win.on('closed', () => { win = null })

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:[/][/]/.test(url)) void shell.openExternal(url)
    return { action: 'deny' }
  })

  win.webContents.on('will-navigate', (event, url) => {
    const current = win?.webContents.getURL() ?? ''
    if (!url.startsWith('file:') && !url.startsWith(current)) event.preventDefault()
  })

  if (isDev) {
    void win.loadURL(DEV_URL)
  } else {
    void win.loadFile(PROD_ENTRY)
  }
}

ipcMain.handle('adjacent:save-text', async (_event, payload) => {
  if (!payload || typeof payload.name !== 'string' || typeof payload.text !== 'string') return { saved: false }
  const result = await dialog.showSaveDialog(win, {
    title: 'Save file',
    defaultPath: payload.name.slice(0, 120),
    filters: [{ name: 'JSON', extensions: ['json'] }, { name: 'All files', extensions: ['*'] }]
  })
  if (result.canceled || !result.filePath) return { saved: false }
  await writeFile(result.filePath, payload.text, 'utf8')
  return { saved: true, path: result.filePath }
})

ipcMain.handle('adjacent:save-png', async (_event, payload) => {
  if (!payload || typeof payload.name !== 'string' || typeof payload.dataUrl !== 'string') return { saved: false }
  const match = /^data:image[/]png;base64,([A-Za-z0-9+/=]+)$/.exec(payload.dataUrl)
  if (!match) return { saved: false }
  const result = await dialog.showSaveDialog(win, {
    title: 'Save share card',
    defaultPath: payload.name.slice(0, 120),
    filters: [{ name: 'PNG image', extensions: ['png'] }]
  })
  if (result.canceled || !result.filePath) return { saved: false }
  await writeFile(result.filePath, Buffer.from(match[1], 'base64'))
  return { saved: true, path: result.filePath }
})

const gotLock = app.requestSingleInstanceLock()
if (!gotLock) {
  app.quit()
} else {
  app.on('second-instance', () => {
    if (win) {
      if (win.isMinimized()) win.restore()
      win.focus()
    }
  })
  app.whenReady().then(() => {
    createWindow()
    app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow() })
  })
  app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit() })
}
