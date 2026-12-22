const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('desktopBridge', {
  minimize: () => ipcRenderer.invoke('win:minimize'),
  close: () => ipcRenderer.invoke('win:close'),
  togglePin: () => ipcRenderer.invoke('win:toggle-pin'),
  windowState: () => ipcRenderer.invoke('win:state'),
  bridgeStatus: () => ipcRenderer.invoke('bridge:status'),
  sendIntake: payload => ipcRenderer.invoke('bridge:send', payload),
  openDSH: () => ipcRenderer.invoke('dsh:open'),
  savePng: (dataUrl, name) => ipcRenderer.invoke('app:save-png', dataUrl, name),
  startVoice: () => ipcRenderer.invoke('voice:start'),
  stopVoice: () => ipcRenderer.invoke('voice:stop'),
  onVoiceEvent: callback => {
    const listener = (_event, data) => callback(data)
    ipcRenderer.on('voice:event', listener)
    return () => ipcRenderer.removeListener('voice:event', listener)
  },
  onBridgeChanged: callback => {
    const listener = (_event, status) => callback(status)
    ipcRenderer.on('bridge:changed', listener)
    return () => ipcRenderer.removeListener('bridge:changed', listener)
  },
})
