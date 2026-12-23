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
  listCaseTemplates: () => ipcRenderer.invoke('case:list-templates'),
  startVoice: () => ipcRenderer.invoke('voice:start'),
  stopVoice: () => ipcRenderer.invoke('voice:stop'),
  onVoiceEvent: callback => {
    const listener = (_event, data) => callback(data)
    ipcRenderer.on('voice:event', listener)
    return () => ipcRenderer.removeListener('voice:event', listener)
  },
  mobileInfo: () => ipcRenderer.invoke('mobile:info'),
  refreshMobile: () => ipcRenderer.invoke('mobile:refresh'),
  getMobileSubmissions: () => ipcRenderer.invoke('mobile:list'),
  allowFirewall: () => ipcRenderer.invoke('mobile:allow-firewall'),
  diagnoseLan: () => ipcRenderer.invoke('mobile:lan-diagnose'),
  repairLan: () => ipcRenderer.invoke('mobile:repair-lan'),
  mobilePublicInfo: () => ipcRenderer.invoke('mobile:public-info'),
  startMobilePublic: () => ipcRenderer.invoke('mobile:public-start'),
  stopMobilePublic: () => ipcRenderer.invoke('mobile:public-stop'),
  rotateMobilePublic: () => ipcRenderer.invoke('mobile:public-rotate'),
  onMobilePublicChanged: callback => {
    const listener = (_event, data) => callback(data)
    ipcRenderer.on('mobile:public-changed', listener)
    return () => ipcRenderer.removeListener('mobile:public-changed', listener)
  },
  onMobileSubmitted: callback => {
    const listener = (_event, data) => callback(data)
    ipcRenderer.on('mobile:submitted', listener)
    return () => ipcRenderer.removeListener('mobile:submitted', listener)
  },
  onBridgeChanged: callback => {
    const listener = (_event, status) => callback(status)
    ipcRenderer.on('bridge:changed', listener)
    return () => ipcRenderer.removeListener('bridge:changed', listener)
  },
})
