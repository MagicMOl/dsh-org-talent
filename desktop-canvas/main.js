const { app, BrowserWindow, ipcMain, shell, dialog } = require('electron')
const path = require('node:path')
const fs = require('node:fs')
const http = require('node:http')
const { spawn } = require('node:child_process')

app.setName('CanvasBoardDesktop')
const userData = path.join(__dirname, '.userdata')
fs.mkdirSync(userData, { recursive: true })
app.setPath('userData', userData)
app.commandLine.appendSwitch('no-sandbox')
app.commandLine.appendSwitch('disable-gpu')
const stateFile = path.join(userData, 'window.json')
const queueFile = path.join(userData, 'queue.json')
const PORT = Number(process.env.CANVAS_BRIDGE_PORT || 17890)
let queue = []
let lastAck = null
const sseClients = new Set()
try { queue = JSON.parse(fs.readFileSync(queueFile, 'utf8')) } catch (e) { queue = [] }
if (!Array.isArray(queue)) queue = []
function persistQueue() { try { fs.writeFileSync(queueFile, JSON.stringify(queue)) } catch (e) {} }
function readWindowState() { try { return JSON.parse(fs.readFileSync(stateFile, 'utf8')) } catch (e) { return {} } }
function saveWindowState(win) {
  try {
    if (!win || win.isDestroyed()) return
    fs.writeFileSync(stateFile, JSON.stringify({ ...win.getBounds(), alwaysOnTop: win.isAlwaysOnTop() }))
  } catch (e) {}
}

let mainWindow = null
let saveTimer = null
let voiceProcess = null
let voiceHadError = false
const isVoiceTest = process.argv.includes('--voice-test')
function stopVoice() {
  if (voiceProcess) {
    try { voiceProcess.kill() } catch (error) {}
    voiceProcess = null
  }
}
function sendVoiceEvent(event) {
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send('voice:event', event)
}
function startVoice() {
  stopVoice()
  const exe = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe')
  const script = path.join(__dirname, 'voice-listener.ps1')
  if (!fs.existsSync(script)) return { ok: false, error: '缺少 voice-listener.ps1' }
  voiceHadError = false
  try {
    const child = spawn(exe, ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', script, '-Culture', 'zh-CN'], { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] })
    voiceProcess = child
    let buffer = ''
    child.stdout.setEncoding('utf8')
    child.stdout.on('data', chunk => {
      buffer += chunk
      let index
      while ((index = buffer.indexOf('\n')) >= 0) {
        const line = buffer.slice(0, index).trim()
        buffer = buffer.slice(index + 1)
        if (!line) continue
        try {
          const event = JSON.parse(line)
          if (event.type === 'error') voiceHadError = true
          sendVoiceEvent(event)
        } catch (error) { console.log('[voice]', line) }
      }
    })
    child.stderr.setEncoding('utf8')
    child.stderr.on('data', chunk => console.log('[voice stderr]', String(chunk).slice(0, 600)))
    child.on('error', error => { sendVoiceEvent({ type: 'error', message: '无法启动 Windows 本地语音助手：' + error.message }); voiceProcess = null; voiceHadError = true })
    child.on('close', code => {
      if (voiceProcess === child) voiceProcess = null
      if (!voiceHadError && code !== 0 && code !== null) sendVoiceEvent({ type: 'error', message: '本地语音识别意外退出（code ' + code + '）' })
      else if (!voiceHadError) sendVoiceEvent({ type: 'ended' })
    })
    return { ok: true }
  } catch (error) {
    voiceProcess = null
    return { ok: false, error: (error && error.message) || '无法启动本地语音' }
  }
}
function broadcastBridge() {
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send('bridge:changed', bridgeStatus())
  const payload = JSON.stringify(bridgeStatus())
  for (const client of sseClients) {
    try { client.write('event: queue\ndata: ' + payload + '\n\n') } catch (error) { sseClients.delete(client) }
  }
}
function bridgeStatus() { return { ok: true, port: PORT, pending: queue.length, lastAck, listeners: sseClients.size } }

function startBridge() {
  const server = http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*')
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'content-type')
    res.setHeader('Access-Control-Allow-Private-Network', 'true')
    if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return }
    const url = new URL(req.url, 'http://127.0.0.1:' + PORT)
    if (req.method === 'GET' && url.pathname === '/health') {
      res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify(bridgeStatus())); return
    }
    if (req.method === 'GET' && url.pathname === '/events') {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive', 'X-Accel-Buffering': 'no', 'Access-Control-Allow-Origin': '*',
      })
      res.write('retry: 1500\n\n')
      res.write('event: queue\ndata: ' + JSON.stringify(bridgeStatus()) + '\n\n')
      sseClients.add(res)
      broadcastBridge()
      const heartbeat = setInterval(() => { try { res.write(': ping\n\n') } catch (error) {} }, 25000)
      req.on('close', () => { clearInterval(heartbeat); sseClients.delete(res); try { res.end() } catch (error) {} })
      return
    }
    if (req.method === 'GET' && url.pathname === '/pending') {
      res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify({ ok: true, port: PORT, items: queue })); return
    }
    if (req.method === 'POST' && url.pathname === '/ack') {
      let body = ''
      req.on('data', chunk => { body += chunk; if (body.length > 2_000_000) req.destroy() })
      req.on('end', () => {
        try {
          const data = JSON.parse(body || '{}')
          queue = queue.filter(item => item.id !== data.id)
          lastAck = {
            id: data.id, ok: Boolean(data.ok), at: Date.now(),
            kind: String(data.kind || ''), text: typeof data.text === 'string' ? data.text.slice(0, 40000) : '',
            ruleSet: String(data.ruleSet || ''), error: String(data.error || '').slice(0, 500),
          }
          persistQueue(); broadcastBridge()
          res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify({ ok: true, pending: queue.length }))
        } catch (error) { res.writeHead(400, { 'content-type': 'application/json' }); res.end(JSON.stringify({ ok: false, error: 'bad json' })) }
      })
      return
    }
    res.writeHead(404, { 'content-type': 'application/json' }); res.end(JSON.stringify({ ok: false }))
  })
  server.on('error', error => { console.error('[canvas-bridge]', error.message) })
  server.listen(PORT, '127.0.0.1', () => console.log('[canvas-bridge] listening on http://127.0.0.1:' + PORT))
  return server
}

function createWindow() {
  const saved = readWindowState()
  const win = new BrowserWindow({
    width: Number(saved.width) >= 860 ? saved.width : 1120,
    height: Number(saved.height) >= 620 ? saved.height : 820,
    x: typeof saved.x === 'number' ? saved.x : undefined,
    y: typeof saved.y === 'number' ? saved.y : undefined,
    minWidth: 860, minHeight: 620,
    frame: false,
    backgroundColor: '#171513',
    show: false,
    alwaysOnTop: Boolean(saved.alwaysOnTop),
    icon: path.join(__dirname, 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  })
  mainWindow = win
  win.loadFile(path.join(__dirname, 'renderer.html'))
  win.once('ready-to-show', () => { win.show(); if (Boolean(saved.alwaysOnTop)) win.setAlwaysOnTop(true, 'floating') })
  win.on('resize', () => { clearTimeout(saveTimer); saveTimer = setTimeout(() => saveWindowState(win), 250) })
  win.on('move', () => { clearTimeout(saveTimer); saveTimer = setTimeout(() => saveWindowState(win), 250) })
  win.on('closed', () => { stopVoice(); mainWindow = null })
  win.webContents.on('did-finish-load', async () => {
    if (process.argv.includes('--smoke')) {
      try {
        const result = await win.webContents.executeJavaScript('window.__canvasSelfTest ? window.__canvasSelfTest() : ({error:"no self test"})', true)
        const image = await win.webContents.capturePage()
        const shotDir = path.join(__dirname, '..', '_e2e_run')
        fs.mkdirSync(shotDir, { recursive: true })
        fs.writeFileSync(path.join(shotDir, 'canvas-desktop.png'), image.toPNG())
        console.log('SMOKE_RESULT ' + JSON.stringify(result))
      } catch (error) { console.log('SMOKE_ERROR ' + (error && error.stack || error)) }
      setTimeout(() => app.quit(), 800)
    }
  })
}

ipcMain.handle('win:minimize', () => { if (mainWindow) mainWindow.minimize(); return true })
ipcMain.handle('win:close', () => { if (mainWindow) mainWindow.close(); return true })
ipcMain.handle('win:toggle-pin', () => {
  if (!mainWindow) return false
  const next = !mainWindow.isAlwaysOnTop()
  mainWindow.setAlwaysOnTop(next, 'floating')
  saveWindowState(mainWindow)
  return next
})
ipcMain.handle('win:state', () => ({ alwaysOnTop: mainWindow ? mainWindow.isAlwaysOnTop() : false }))
ipcMain.handle('voice:start', () => startVoice())
ipcMain.handle('voice:stop', () => { stopVoice(); return true })
ipcMain.handle('bridge:status', () => bridgeStatus())
ipcMain.handle('bridge:send', (event, payload) => {
  if (payload && payload.kind === 'enhance') {
    const item = {
      id: 'enh-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7),
      kind: 'enhance', draft: String(payload.draft || '').slice(0, 20000),
      source: 'desktop-canvas', createdAt: new Date().toISOString(),
    }
    queue.push(item); persistQueue(); broadcastBridge()
    return { ok: true, id: item.id, pending: queue.length }
  }
  if (!payload || !payload.brief || !payload.artwork) return { ok: false, error: '缺少提示词或最终成品' }
  const batch = payload.mode !== 'personal'
  const item = {
    id: 'desk-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7),
    title: String(payload.title || '画板创作需求').slice(0, 80),
    brief: String(payload.brief),
    mode: batch ? 'batch' : 'personal',
    quantity: batch ? (Number(payload.quantity) || 300) : 0,
    budget: batch ? (Number(payload.budget) || 180) : 0,
    artwork: String(payload.artwork),
    source: 'desktop-canvas',
    createdAt: new Date().toISOString(),
  }
  queue.push(item); persistQueue(); broadcastBridge()
  return { ok: true, id: item.id, pending: queue.length }
})
ipcMain.handle('dsh:open', () => {
  const candidates = [
    path.join(process.env.LOCALAPPDATA || '', 'Programs', 'DeepSeek Harness', 'DeepSeek Harness.exe'),
    'C:\\Users\\28036\\AppData\\Local\\Programs\\DeepSeek Harness\\DeepSeek Harness.exe',
  ]
  const exe = candidates.find(candidate => candidate && fs.existsSync(candidate))
  if (exe) {
    try { const child = spawn(exe, [], { detached: true, stdio: 'ignore' }); child.unref(); return { ok: true, launched: true } }
    catch (error) { return { ok: false, error: error.message } }
  }
  return { ok: false, error: '未找到 DSH 可执行文件' }
})
ipcMain.handle('app:save-png', async (event, dataUrl, name) => {
  const result = await dialog.showSaveDialog(mainWindow, {
    title: '保存概念作品', defaultPath: path.join(app.getPath('downloads'), (name || '概念作品') + '.png'),
    filters: [{ name: 'PNG', extensions: ['png'] }],
  })
  if (result.canceled || !result.filePath) return { ok: false, canceled: true }
  try {
    const bytes = Buffer.from(String(dataUrl).replace(/^data:image\/\w+;base64,/, ''), 'base64')
    fs.writeFileSync(result.filePath, bytes)
    return { ok: true, path: result.filePath }
  } catch (error) { return { ok: false, error: error.message } }
})

const gotLock = app.requestSingleInstanceLock()
if (!gotLock) app.quit()
else {
  app.on('second-instance', () => { if (mainWindow) { if (mainWindow.isMinimized()) mainWindow.restore(); mainWindow.show(); mainWindow.focus() } })
  app.whenReady().then(() => {
    if (isVoiceTest) {
      const exe = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe')
      const script = path.join(__dirname, 'voice-listener.ps1')
      let captured = ''
      const child = spawn(exe, ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', script, '-Culture', 'zh-CN'], { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] })
      child.stdout.setEncoding('utf8')
      child.stdout.on('data', chunk => { captured += chunk })
      child.stderr.setEncoding('utf8')
      child.stderr.on('data', chunk => { captured += '[stderr] ' + chunk })
      setTimeout(() => {
        try { child.kill() } catch (error) {}
        fs.writeFileSync(path.join(__dirname, 'voice-test-result.txt'), captured, 'utf8')
        app.quit()
      }, 6000)
      return
    }
    startBridge(); createWindow()
  })
  app.on('window-all-closed', () => { app.quit() })
}
