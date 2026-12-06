const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('adjacentDesktop', {
  platform: process.platform,
  version: process.versions.electron,
  saveTextFile: (options) => ipcRenderer.invoke('adjacent:save-text', options),
  savePng: (options) => ipcRenderer.invoke('adjacent:save-png', options)
})
