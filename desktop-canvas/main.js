const { app, BrowserWindow, ipcMain, shell, dialog, nativeImage } = require('electron')
const path = require('node:path')
const fs = require('node:fs')
const http = require('node:http')
const zlib = require('node:zlib')
const crypto = require('node:crypto')
const { spawn, spawnSync } = require('node:child_process')
const QRCode = require('qrcode')
const jimengAutomation = require('./jimeng-automation')

app.setName('CanvasBoardDesktop')
const userData = path.join(__dirname, '.userdata')
fs.mkdirSync(userData, { recursive: true })
app.setPath('userData', userData)
app.commandLine.appendSwitch('no-sandbox')
app.commandLine.appendSwitch('disable-gpu')
const stateFile = path.join(userData, 'window.json')
const queueFile = path.join(userData, 'queue.json')
const mobileFile = path.join(userData, 'mobile-submissions.json')
const mobileTrashFile = path.join(userData, 'mobile-submissions-trash.json')
const MOBILE_TRASH_MAX = 40
const MOBILE_PORT = Number(process.env.CANVAS_MOBILE_PORT || 17891)
const PORT = Number(process.env.CANVAS_BRIDGE_PORT || 17890)
let queue = []
let lastAck = null
let bridgeListening = false
let bridgeError = ''
const sseClients = new Set()
const PUBLIC_TTL_MINUTES = Math.min(240, Math.max(5, Number(process.env.CANVAS_PUBLIC_TTL_MINUTES || 30)))
const PUBLIC_TTL_MS = PUBLIC_TTL_MINUTES * 60 * 1000
const PUBLIC_MAX_SUBMISSIONS = 30
const publicShare = { active: false, starting: false, url: '', token: '', pin: '', qr: '', expiresAt: 0, submissions: 0, error: '', provider: '', providerNote: '' }
let publicTunnelProcess = null
let publicTunnelTimer = null
const mobileRateBuckets = new Map()
let mobileSeq = 0
let mobileSubmissions = []
let mobileTrash = []
try {
  mobileSubmissions = JSON.parse(fs.readFileSync(mobileFile, 'utf8'))
  if (!Array.isArray(mobileSubmissions)) mobileSubmissions = []
} catch (error) {
  try {
    mobileSubmissions = JSON.parse(fs.readFileSync(mobileFile + '.bak', 'utf8'))
    if (!Array.isArray(mobileSubmissions)) mobileSubmissions = []
    console.log('[mobile] restored submissions from backup')
  } catch (backupError) { mobileSubmissions = [] }
}
mobileSubmissions = mobileSubmissions.filter(item => item && item.id).map(item => ({
  ...item,
  seq: Number(item.seq) || ++mobileSeq,
  submittedAt: String(item.submittedAt || new Date().toISOString()),
}))
try {
  mobileTrash = JSON.parse(fs.readFileSync(mobileTrashFile, 'utf8'))
  if (!Array.isArray(mobileTrash)) mobileTrash = []
} catch (error) { mobileTrash = [] }
mobileTrash = mobileTrash.filter(item => item && item.id).map(item => ({
  ...item,
  seq: Number(item.seq) || ++mobileSeq,
  submittedAt: String(item.submittedAt || new Date().toISOString()),
  deletedAt: String(item.deletedAt || new Date().toISOString()),
}))
mobileSubmissions.sort((a, b) => new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime() || a.seq - b.seq)
mobileSubmissions.forEach((item, index) => { item.order = index + 1 })
mobileTrash.sort((a, b) => new Date(b.deletedAt).getTime() - new Date(a.deletedAt).getTime())
mobileTrash = mobileTrash.slice(0, MOBILE_TRASH_MAX)
for (const item of mobileSubmissions.concat(mobileTrash)) mobileSeq = Math.max(mobileSeq, Number(item.seq) || 0)
try { queue = JSON.parse(fs.readFileSync(queueFile, 'utf8')) } catch (e) { queue = [] }
if (!Array.isArray(queue)) queue = []
function persistQueue() { try { fs.writeFileSync(queueFile, JSON.stringify(queue)) } catch (e) {} }
// 1.61.6: collapse accidental identical intake duplicates (e.g. repeated clicks while DSH was not on the 人才匹配 panel). Keep the earliest queued copy.
const seenQueuedIntakes = new Set()
queue = queue.filter(item => {
  if (!item || item.kind === 'enhance') return Boolean(item)
  const key = [item.title || '', item.brief || '', item.mode || '', item.artwork || ''].join('\u0000')
  if (seenQueuedIntakes.has(key)) return false
  seenQueuedIntakes.add(key)
  return true
})
persistQueue()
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
function bridgeStatus() { return { ok: true, port: PORT, pending: queue.length, lastAck, listeners: sseClients.size, listening: bridgeListening, error: bridgeError } }

function persistMobile() {
  try {
    const data = JSON.stringify(mobileSubmissions)
    fs.writeFileSync(mobileFile, data)
    try { fs.writeFileSync(mobileFile + '.bak', data) } catch (backupError) {}
  } catch (error) { console.error('[mobile] persist failed', error.message) }
}
function persistMobileTrash() {
  try { fs.writeFileSync(mobileTrashFile, JSON.stringify(mobileTrash)) } catch (error) { console.error('[mobile] trash persist failed', error.message) }
}
function sortAndNumberMobileSubmissions() {
  mobileSubmissions.sort((a, b) => new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime() || (Number(a.seq) || 0) - (Number(b.seq) || 0))
  mobileSubmissions.forEach((item, index) => { item.order = index + 1 })
}
function mobileStatePayload(extra) { return Object.assign({ ok: true, submissions: mobileSubmissions, trash: mobileTrash }, extra || {}) }
function publicShareInfo() {
  return {
    ok: true, active: publicShare.active, starting: publicShare.starting,
    url: publicShare.active ? publicShare.url : '', pin: publicShare.active ? publicShare.pin : '',
    qr: publicShare.active ? publicShare.qr : '', expiresAt: publicShare.expiresAt || 0,
    ttlMinutes: PUBLIC_TTL_MINUTES, submissions: publicShare.submissions || 0, maxSubmissions: PUBLIC_MAX_SUBMISSIONS,
    provider: publicShare.provider || '', providerNote: publicShare.providerNote || '', error: publicShare.error || '',
  }
}
function broadcastPublicChange() {
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send('mobile:public-changed', publicShareInfo())
}
function findCloudflared() {
  return [process.env.CANVAS_CLOUDFLARED, path.join(__dirname, 'bin', 'cloudflared.exe')].filter(Boolean).find(candidate => {
    try { return fs.statSync(candidate).isFile() && fs.statSync(candidate).size > 10_000_000 } catch (error) { return false }
  }) || ''
}
function publicTokenMode(token) {
  if (!token || !publicShare.active) return ''
  if (Date.now() >= publicShare.expiresAt) return ''
  return token === publicShare.token ? 'public' : ''
}
function pinMatches(input) {
  const a = Buffer.from(String(input || ''))
  const b = Buffer.from(String(publicShare.pin || ''))
  return a.length === b.length && a.length > 0 && crypto.timingSafeEqual(a, b)
}
function mobileClientIp(req) {
  const forwarded = req.headers['cf-connecting-ip'] || req.headers['x-forwarded-for'] || req.socket.remoteAddress || ''
  return String(forwarded).split(',')[0].trim() || 'unknown'
}
function mobileRateAllow(key, limit, windowMs) {
  const now = Date.now()
  let bucket = mobileRateBuckets.get(key)
  if (!bucket || now - bucket.startedAt > windowMs) { bucket = { startedAt: now, count: 0 }; mobileRateBuckets.set(key, bucket) }
  bucket.count += 1
  if (mobileRateBuckets.size > 500) {
    for (const [name, item] of mobileRateBuckets) if (now - item.startedAt > 15 * 60 * 1000) mobileRateBuckets.delete(name)
  }
  return bucket.count <= limit
}
function stopPublicShare(reason = 'stopped') {
  if (publicTunnelTimer) { clearTimeout(publicTunnelTimer); publicTunnelTimer = null }
  if (publicTunnelProcess) { try { publicTunnelProcess.kill() } catch (error) {} publicTunnelProcess = null }
  const hadState = publicShare.active || publicShare.starting
  publicShare.active = false
  publicShare.starting = false
  publicShare.url = ''
  publicShare.token = ''
  publicShare.pin = ''
  publicShare.qr = ''
  publicShare.expiresAt = 0
  publicShare.submissions = 0
  publicShare.provider = ''
  publicShare.providerNote = ''
  publicShare.error = reason === 'expired'
    ? '公网分享已到期（' + PUBLIC_TTL_MINUTES + ' 分钟），已自动关闭。二维码和口令均已失效。'
    : reason === 'tunnel-ended' ? '公网隧道已断开，已自动关闭并失效。请重新开启公网分享。'
      : reason === 'quit' || reason === 'window-closed' ? '' : ''
  if (hadState) broadcastPublicChange()
}
async function probePublicTunnel(baseUrl) {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 8000)
    try {
      const response = await fetch(baseUrl + '/api/mobile/ping', { signal: controller.signal, headers: { 'user-agent': 'MagicCanvasPublicCheck' } })
      if (response.ok) return true
    } catch (error) {} finally { clearTimeout(timer) }
    await new Promise(resolve => setTimeout(resolve, 1500))
  }
  return false
}
function findSsh() {
  const candidates = [process.env.CANVAS_SSH, path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'OpenSSH', 'ssh.exe')].filter(Boolean)
  return candidates.find(candidate => { try { return fs.statSync(candidate).isFile() } catch (error) { return false } }) || 'ssh.exe'
}
async function startCloudflaredTunnel() {
  const binary = findCloudflared()
  if (!binary) throw new Error('未找到 cloudflared.exe')
  if (!fs.existsSync(binary) || fs.statSync(binary).size < 1_000_000) throw new Error('cloudflared.exe 不完整或已损坏')
  const child = spawn(binary, ['tunnel', '--url', 'http://127.0.0.1:' + MOBILE_PORT, '--no-autoupdate', '--protocol', 'http2'], { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] })
  publicTunnelProcess = child
  let output = ''
  let settled = false
  try {
    const baseUrl = await new Promise((resolve, reject) => {
      const timer = setTimeout(() => { if (settled) return; settled = true; reject(new Error('Cloudflare 隧道启动超时（25 秒）')) }, 25000)
      const onData = chunk => {
        output += chunk
        if (settled) return
        const match = String(output).match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/i)
        if (match) { settled = true; clearTimeout(timer); resolve(match[0]) }
      }
      child.stdout.setEncoding('utf8'); child.stderr.setEncoding('utf8')
      child.stdout.on('data', onData); child.stderr.on('data', onData)
      child.on('error', error => { if (settled) return; settled = true; clearTimeout(timer); reject(new Error('无法启动 cloudflared：' + error.message)) })
      child.on('exit', code => {
        if (!settled) { settled = true; clearTimeout(timer); reject(new Error('Cloudflare 启动失败（退出码 ' + code + '）：' + String(output).replace(/\x1b\[[0-9;]*m/g, '').trim().slice(-160))); return }
        if (publicTunnelProcess === child) { publicTunnelProcess = null; if (publicShare.active) stopPublicShare('tunnel-ended') }
      })
    })
    const reachable = await probePublicTunnel(baseUrl)
    if (!reachable) throw new Error('Cloudflare 地址已生成但暂时无法访问')
    if (publicTunnelProcess !== child) throw new Error('Cloudflare 隧道已结束')
    return baseUrl
  } catch (error) {
    try { child.kill() } catch (killError) {}
    if (publicTunnelProcess === child) publicTunnelProcess = null
    throw error
  }
}
async function startLocalhostRunTunnel() {
  const ssh = findSsh()
  const knownHosts = path.join(userData, 'tunnel_known_hosts')
  const child = spawn(ssh, ['-C', '-T', '-o', 'StrictHostKeyChecking=accept-new', '-o', 'UserKnownHostsFile=' + knownHosts, '-o', 'BatchMode=yes', '-o', 'ConnectTimeout=10', '-o', 'ServerAliveInterval=25', '-o', 'ServerAliveCountMax=3', '-o', 'ExitOnForwardFailure=yes', '-R', '80:127.0.0.1:' + MOBILE_PORT, 'nokey@localhost.run'], { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] })
  publicTunnelProcess = child
  let output = ''
  let settled = false
  try {
    const baseUrl = await new Promise((resolve, reject) => {
      const timer = setTimeout(() => { if (settled) return; settled = true; reject(new Error('localhost.run 备用隧道启动超时（28 秒）')) }, 28000)
      const onData = chunk => {
        output += chunk
        if (settled) return
        const clean = String(output).replace(/\x1b\[[0-9;?]*[A-Za-z]/g, '')
        const match = clean.match(/https:\/\/[a-z0-9-]+\.(?:app\.)?lhr\.life/i)
        if (match) { settled = true; clearTimeout(timer); resolve(match[0]) }
      }
      child.stdout.setEncoding('utf8'); child.stderr.setEncoding('utf8')
      child.stdout.on('data', onData); child.stderr.on('data', onData)
      child.on('error', error => { if (settled) return; settled = true; clearTimeout(timer); reject(new Error('无法启动 SSH 备用隧道：' + error.message)) })
      child.on('exit', code => {
        if (!settled) { settled = true; clearTimeout(timer); reject(new Error('localhost.run 启动失败（退出码 ' + code + '）：' + String(output).replace(/\x1b\[[0-9;?]*[A-Za-z]/g, '').trim().slice(-180))); return }
        if (publicTunnelProcess === child) { publicTunnelProcess = null; if (publicShare.active) stopPublicShare('tunnel-ended') }
      })
    })
    const reachable = await probePublicTunnel(baseUrl)
    if (!reachable) throw new Error('localhost.run 备用地址已生成但暂时无法访问')
    if (publicTunnelProcess !== child) throw new Error('localhost.run 备用隧道已结束')
    return baseUrl
  } catch (error) {
    try { child.kill() } catch (killError) {}
    if (publicTunnelProcess === child) publicTunnelProcess = null
    throw error
  }
}
async function startPublicShare() {
  if (publicShare.active) return publicShareInfo()
  if (publicShare.starting) return publicShareInfo()
  publicShare.error = ''
  publicShare.starting = true
  publicShare.provider = ''
  publicShare.providerNote = ''
  broadcastPublicChange()
  const failures = []
  let baseUrl = ''
  let provider = ''
  let providerNote = ''
  try {
    // 先尝试 SSH 备用通道（当前网络可用、无需 Cloudflare 配额）；失败时自动尝试 Cloudflare Quick Tunnel。
    try {
      baseUrl = await startLocalhostRunTunnel()
      provider = 'localhost.run'
      providerNote = 'localhost.run SSH 备用隧道（Cloudflare 限流时自动启用）'
    } catch (error) {
      failures.push('localhost.run：' + String(error && error.message || error))
      if (publicTunnelProcess) { try { publicTunnelProcess.kill() } catch (killError) {} publicTunnelProcess = null }
    }
    if (!baseUrl) {
      try {
        baseUrl = await startCloudflaredTunnel()
        provider = 'cloudflared'
        providerNote = 'Cloudflare Quick Tunnel'
      } catch (error) {
        failures.push('Cloudflare：' + String(error && error.message || error))
        if (publicTunnelProcess) { try { publicTunnelProcess.kill() } catch (killError) {} publicTunnelProcess = null }
      }
    }
    if (!baseUrl) throw new Error('公网隧道不可用：' + failures.join('；'))
    publicShare.token = crypto.randomBytes(16).toString('hex')
    publicShare.pin = String(crypto.randomInt(0, 1000000)).padStart(6, '0')
    publicShare.url = baseUrl.replace(/\/+$/, '') + '/m/' + publicShare.token
    publicShare.qr = await QRCode.toDataURL(publicShare.url, { margin: 1, width: 400, errorCorrectionLevel: 'M', color: { dark: '#0f2c52', light: '#ffffff' } })
    publicShare.expiresAt = Date.now() + PUBLIC_TTL_MS
    publicShare.submissions = 0
    publicShare.provider = provider
    publicShare.providerNote = providerNote
    publicShare.active = true
    publicShare.starting = false
    publicTunnelTimer = setTimeout(() => stopPublicShare('expired'), PUBLIC_TTL_MS)
    broadcastPublicChange()
    return publicShareInfo()
  } catch (error) {
    if (publicTunnelProcess) { try { publicTunnelProcess.kill() } catch (killError) {} publicTunnelProcess = null }
    publicShare.active = false
    publicShare.starting = false
    publicShare.url = ''; publicShare.token = ''; publicShare.pin = ''; publicShare.qr = ''; publicShare.expiresAt = 0; publicShare.provider = ''; publicShare.providerNote = ''
    publicShare.error = String((error && error.message) || error || '公网隧道启动失败')
    broadcastPublicChange()
    return { ...publicShareInfo(), ok: false, error: publicShare.error }
  }
}
async function rotatePublicShare() {
  if (!publicShare.active) return { ...publicShareInfo(), ok: false, error: '公网分享没有开启。' }
  publicShare.token = crypto.randomBytes(16).toString('hex')
  publicShare.pin = String(crypto.randomInt(0, 1000000)).padStart(6, '0')
  publicShare.url = publicShare.url.replace(/\/m\/[^/]+$/, '/m/' + publicShare.token)
  publicShare.qr = await QRCode.toDataURL(publicShare.url, { margin: 1, width: 360, errorCorrectionLevel: 'M', color: { dark: '#0f2c52', light: '#ffffff' } })
  publicShare.expiresAt = Date.now() + PUBLIC_TTL_MS
  publicShare.submissions = 0
  if (publicTunnelTimer) clearTimeout(publicTunnelTimer)
  publicTunnelTimer = setTimeout(() => stopPublicShare('expired'), PUBLIC_TTL_MS)
  broadcastPublicChange()
  return publicShareInfo()
}

function normalizeMobileDrawing(raw) {
  if (!raw || typeof raw !== 'object' || typeof raw.description !== 'string' || !raw.description.trim()) return null
  const colors = Array.isArray(raw.colors) ? raw.colors.slice(0, 5).map(c => ({ name: String(c && c.name || '').slice(0, 20), hex: String(c && c.hex || '').slice(0, 12), share: Math.max(0, Math.min(1, Number(c && c.share) || 0)) })) : []
  return {
    description: raw.description.slice(0, 480), short: String(raw.short || '').slice(0, 160), colorSummary: String(raw.colorSummary || '').slice(0, 280),
    composition: String(raw.composition || '').slice(0, 240), style: String(raw.style || '').slice(0, 140), colors,
    empty: Boolean(raw.empty), width: Number(raw.width) || 0, height: Number(raw.height) || 0,
  }
}
function normalizeMobileSubmission(body) {
  if (!body || typeof body !== 'object') return { error: '提交内容为空' }
  const nickname = String(body.nickname || '').trim().slice(0, 20) || '手机创作者'
  const prompt = String(body.prompt || '').trim().slice(0, 500)
  const sketch = typeof body.sketch === 'string' ? body.sketch : ''
  if (!sketch.startsWith('data:image/png;base64,') && !sketch.startsWith('data:image/jpeg;base64,')) return { error: '画板图片格式无效' }
  if (sketch.length > 4_500_000) return { error: '画板图片过大，请清空后重新画一张' }
  if (!prompt && sketch.length < 800) return { error: '可以先画几笔，或者写一句创作灵感' }
  const drawing = normalizeMobileDrawing(body.drawing)
  const directUse = Boolean(body.directUse)
  const clientSubmitId = String(body.clientSubmitId || '').trim().slice(0, 80)
  return { value: { nickname, prompt, sketch, ...(drawing ? { drawing } : {}), ...(directUse ? { directUse: true } : {}), ...(clientSubmitId ? { clientSubmitId } : {}) } }
}
// 1.61.7: public mobile tunnels (localhost.run) are high-latency and sometimes drop large responses;
// gzip shrinks the mobile page + scripts (~148 KB -> ~33 KB) so the phone can load them more reliably.
function sendCompressedText(req, res, contentType, text, extraHeaders) {
  const headers = { 'content-type': contentType, ...(extraHeaders || {}) }
  let body = Buffer.isBuffer(text) ? text : Buffer.from(String(text))
  if (body.length > 512 && String(req.headers['accept-encoding'] || '').includes('gzip')) {
    try { body = zlib.gzipSync(body, { level: 6 }); headers['content-encoding'] = 'gzip'; headers.vary = 'Accept-Encoding' } catch (error) {}
  }
  headers['content-length'] = body.length
  res.writeHead(200, headers); res.end(body)
}
function startMobileServer() {
  const server = http.createServer((req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Referrer-Policy', 'no-referrer')
    res.setHeader('X-Frame-Options', 'DENY')
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
    const url = new URL(req.url, 'http://' + (req.headers.host || '127.0.0.1'))
    if (req.method === 'GET' && url.pathname === '/api/mobile/ping') {
      res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify({ ok: true, count: mobileSubmissions.length, port: MOBILE_PORT })); return
    }
    if (req.method === 'GET' && url.pathname === '/api/mobile/config') {
      const token = url.searchParams.get('token') || ''
      if (publicTokenMode(token) !== 'public') { res.writeHead(403, { 'content-type': 'application/json' }); res.end(JSON.stringify({ ok: false, error: '公网分享已失效或已关闭' })); return }
      res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' })
      res.end(JSON.stringify({ ok: true, mode: 'public', pinRequired: true, expiresAt: publicShare.expiresAt, ttlMinutes: Math.max(1, Math.ceil((publicShare.expiresAt - Date.now()) / 60000)) }))
      return
    }
    if (req.method === 'POST' && url.pathname === '/api/mobile/verify') {
      let body = ''
      req.on('data', chunk => { body += chunk; if (body.length > 4096) req.destroy() })
      req.on('end', () => {
        try {
          const data = JSON.parse(body || '{}')
          const token = String(data.token || '')
          if (publicTokenMode(token) !== 'public') { res.writeHead(403, { 'content-type': 'application/json' }); res.end(JSON.stringify({ ok: false, error: '公网分享已失效或已关闭' })); return }
          const ip = mobileClientIp(req)
          if (!mobileRateAllow('verify:' + ip, 6, 5 * 60 * 1000)) { res.writeHead(429, { 'content-type': 'application/json' }); res.end(JSON.stringify({ ok: false, error: '口令尝试次数过多，请 5 分钟后再试' })); return }
          if (!pinMatches(data.pin)) { res.writeHead(401, { 'content-type': 'application/json' }); res.end(JSON.stringify({ ok: false, error: '访问口令不正确，请查看电脑画板上显示的口令' })); return }
          res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify({ ok: true, mode: 'public' }))
        } catch (error) { res.writeHead(400, { 'content-type': 'application/json' }); res.end(JSON.stringify({ ok: false, error: '请求无法解析' })) }
      })
      return
    }
    if (req.method === 'GET' && url.pathname === '/mobile/logo-mark.png') {
      try {
        const logo = fs.readFileSync(path.join(__dirname, 'logo-mark-160.png'))
        res.writeHead(200, { 'content-type': 'image/png', 'cache-control': 'max-age=3600' }); res.end(logo)
      } catch (error) { res.writeHead(404); res.end() }
      return
    }
    if (req.method === 'GET' && (url.pathname === '/mobile/brush-engine.js' || url.pathname === '/mobile/prompt-craft.js')) {
      try {
        const fileName = url.pathname === '/mobile/prompt-craft.js' ? 'prompt-craft.js' : 'brush-engine.js'
        const js = fs.readFileSync(path.join(__dirname, fileName))
        sendCompressedText(req, res, 'application/javascript; charset=utf-8', js, { 'cache-control': 'no-store' })
      } catch (error) { res.writeHead(404); res.end() }
      return
    }
    if (req.method === 'GET' && url.pathname.startsWith('/m/')) {
      const token = decodeURIComponent(url.pathname.slice(3))
      if (publicTokenMode(token) !== 'public') { res.writeHead(403, { 'content-type': 'text/html; charset=utf-8' }); res.end('<h3>二维码已失效</h3><p>请在电脑画板上重新开启公网分享后扫码。</p>'); return }
      try {
        let html = fs.readFileSync(path.join(__dirname, 'mobile.html'), 'utf8')
        // Inline access config: avoids an extra slow round-trip through public tunnels and prevents editor flashing before PIN gate.
        const accessConfig = { mode: 'public', pinRequired: true, expiresAt: publicShare.expiresAt, ttlMinutes: Math.max(1, Math.ceil((publicShare.expiresAt - Date.now()) / 60000)) }
        const inject = '<script>window.__MAGIC_ACCESS__ = ' + JSON.stringify(accessConfig).replace(/</g, '\\u003c') + ';</script>\n  '
        if (html.includes('<script>')) html = html.replace('<script>', inject + '<script>')
        // 1.61.7: inline only the tiny brush engine so the first paint needs ONE request through the flaky free tunnel.
        // prompt-craft.js (72 KB raw / 27 KB gzip) is lazy-loaded after the page is usable — direct-board mode doesn't need it.
        try {
          for (const [tag, file] of [
            ['<script src="/mobile/brush-engine.js"></script>', 'brush-engine.js'],
          ]) {
            if (!html.includes(tag)) continue
            const inline = fs.readFileSync(path.join(__dirname, file), 'utf8').replace(/<\/script/gi, '<\\/script')
            html = html.replace(tag, '<script>\n' + inline + '\n</script>')
          }
        } catch (error) { console.error('[canvas-mobile] inline scripts failed:', error.message) }
        sendCompressedText(req, res, 'text/html; charset=utf-8', html, {
          'cache-control': 'no-store',
          'content-security-policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'",
        })
      } catch (error) { res.writeHead(500); res.end('mobile page missing') }
      return
    }
    if (req.method === 'POST' && url.pathname === '/api/mobile/submit') {
      const token = url.searchParams.get('token') || ''
      if (publicTokenMode(token) !== 'public') { res.writeHead(403, { 'content-type': 'application/json' }); res.end(JSON.stringify({ ok: false, error: '公网分享已失效或已关闭，请重新扫码' })); return }
      let body = ''
      let tooBig = false
      req.on('data', chunk => { body += chunk; if (body.length > 8_000_000) { tooBig = true; req.destroy() } })
      req.on('end', () => {
        if (tooBig) return
        try {
          const raw = JSON.parse(body || '{}')
          const ip = mobileClientIp(req)
          if (!pinMatches(raw.pin)) {
            res.writeHead(401, { 'content-type': 'application/json' }); res.end(JSON.stringify({ ok: false, error: '访问口令已失效或不正确，请重新打开画板并输入最新口令' })); return
          }
          // 1.61.7: retries of the same submission (lost tunnel response) are idempotent and do not consume the rate limit or create duplicates.
          const clientSubmitId = String(raw.clientSubmitId || '').trim().slice(0, 80)
          if (clientSubmitId) {
            const existing = mobileSubmissions.find(item => item.clientSubmitId === clientSubmitId) || mobileTrash.find(item => item.clientSubmitId === clientSubmitId)
            if (existing) {
              res.writeHead(200, { 'content-type': 'application/json' })
              res.end(JSON.stringify({ ok: true, duplicate: true, order: existing.order || 0, total: mobileSubmissions.length, submittedAt: existing.submittedAt, id: existing.id }))
              return
            }
          }
          if (!mobileRateAllow('submit:' + ip, 8, 60 * 1000)) {
            res.writeHead(429, { 'content-type': 'application/json' }); res.end(JSON.stringify({ ok: false, error: '提交太频繁，请一分钟后再试' })); return
          }
          if (publicShare.submissions >= PUBLIC_MAX_SUBMISSIONS) {
            res.writeHead(429, { 'content-type': 'application/json' }); res.end(JSON.stringify({ ok: false, error: '本次公网分享收到的作品已达上限（' + PUBLIC_MAX_SUBMISSIONS + ' 份），请让主持人重新开启分享' })); return
          }
          const parsed = normalizeMobileSubmission(raw)
          if (parsed.error) { res.writeHead(400, { 'content-type': 'application/json' }); res.end(JSON.stringify({ ok: false, error: parsed.error })); return }
          const submittedAt = new Date().toISOString()
          const submission = {
            id: 'mob-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6),
            seq: ++mobileSeq, order: 0, ...parsed.value, submittedAt,
          }
          mobileSubmissions.push(submission)
          sortAndNumberMobileSubmissions()
          mobileSubmissions = mobileSubmissions.slice(-60)
          sortAndNumberMobileSubmissions()
          persistMobile()
          const saved = mobileSubmissions.find(item => item.id === submission.id) || submission
          publicShare.submissions += 1; broadcastPublicChange()
          if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send('mobile:submitted', { submission: saved, submissions: mobileSubmissions })
          res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify({ ok: true, order: saved.order, total: mobileSubmissions.length, submittedAt: saved.submittedAt, id: saved.id }))
        } catch (error) {
          res.writeHead(400, { 'content-type': 'application/json' }); res.end(JSON.stringify({ ok: false, error: '提交内容无法解析' }))
        }
      })
      return
    }
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }); res.end('not found')
  })
  server.on('error', error => console.error('[canvas-mobile]', error.message))
  server.listen(MOBILE_PORT, '127.0.0.1', () => console.log('[canvas-mobile] listening on http://127.0.0.1:' + MOBILE_PORT + ' (public tunnel only)'))
  return server
}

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
    let bridgeRetries = 0
    server.on('listening', () => { bridgeListening = true; bridgeError = ''; console.log('[canvas-bridge] listening on http://127.0.0.1:' + PORT) })
    server.on('error', error => {
      bridgeListening = false; bridgeError = error.message
      console.error('[canvas-bridge]', error.message)
      // 1.61.6: a just-closed previous instance can leave the port briefly unavailable at startup; retry instead of staying silent.
      if ((error.code === 'EADDRINUSE' || error.code === 'EACCES') && bridgeRetries < 12) {
        bridgeRetries += 1
        setTimeout(() => { try { server.listen(PORT, '127.0.0.1') } catch (retryError) { console.error('[canvas-bridge] retry failed:', retryError.message) } }, 1500)
      }
    })
    server.listen(PORT, '127.0.0.1')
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
  win.on('closed', () => { stopVoice(); stopPublicShare('window-closed'); mainWindow = null })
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

  ipcMain.handle('sketch:vision', async (_event, payload) => {
    if (!payload || typeof payload !== 'object' || typeof payload.image !== 'string' || payload.image.length > 320000 || typeof payload.brief !== 'string' || payload.brief.length > 2200) return { ok: false, error: '推演输入格式不正确。' }
    try {
      const response = await fetch('http://127.0.0.1:17896/canvas/vision', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-magic-sketch': '1' },
        body: JSON.stringify({ brief: payload.brief, image: payload.image }),
        signal: AbortSignal.timeout(55000),
      })
      return await response.json().catch(() => ({ ok: false, error: '推演服务返回内容无法读取。' }))
    } catch (error) {
      return { ok: false, error: '无法连接本地 AI 推演服务：' + ((error && error.message) || '请确认 DSH 正在运行。') }
    }
  })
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
let jimengRunPromise = null
function finalizeJimengResult(result, fallbackPrompt) {
  const originalBuf = Buffer.from(result.imageBase64, 'base64')
  const image = nativeImage.createFromBuffer(originalBuf)
  if (image.isEmpty()) throw new Error('即梦返回的图片无法解析。')
  const originalSize = image.getSize()
  const finalImage = (originalSize.width === 1200 && originalSize.height === 1600) ? image : image.resize({ width: 1200, height: 1600, quality: 'best' })
  const png = finalImage.toPNG()
  const outDir = path.join(userData, 'jimeng-output')
  fs.mkdirSync(outDir, { recursive: true })
  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  const file = path.join(outDir, 'jimeng-' + stamp + '.png')
  fs.writeFileSync(file, png)
  let originalFile = ''
  try { originalFile = file.replace(/\.png$/, '-original.png'); fs.writeFileSync(originalFile, originalBuf) } catch (error) {}
  console.log('[jimeng] 成品已回传：' + originalSize.width + 'x' + originalSize.height + ' → 1200x1600，' + file)
  return {
    ok: true, dataUrl: 'data:image/png;base64,' + png.toString('base64'), mime: 'image/png',
    width: 1200, height: 1600, originalWidth: originalSize.width, originalHeight: originalSize.height,
    file, originalFile, model: result.model || 'Seedream 5.5', promptUsed: result.promptUsed || fallbackPrompt || '', elapsedMs: result.elapsedMs || 0,
    source: result.source || 'jimeng-desktop', referenceAttached: Boolean(result.referenceAttached), isPreview: Boolean(result.isPreview),
  }
}
ipcMain.handle('jimeng:status', async () => {
  try { const status = await jimengAutomation.getStatus(); return { ok: true, ...status } } catch (error) { return { ok: false, error: error.message || '无法检查即梦状态' } }
})
ipcMain.handle('jimeng:generate', async (event, payload) => {
  if (jimengRunPromise) return { ok: false, code: 'JIMENG_BUSY', error: '即梦正在生成中，请稍候…' }
  const prompt = String(payload && payload.prompt || '').trim()
  if (!prompt) return { ok: false, code: 'JIMENG_EMPTY_PROMPT', error: '缺少可送入即梦的提示词。' }
  const sender = event.sender
  const sketchDataUrl = String(payload && payload.sketch || '')
  let clipboardTempFile = ''
  if (sketchDataUrl.startsWith('data:image/')) {
    try {
      const rawBase64 = sketchDataUrl.split(',')[1] || ''
      const dir = path.join(userData, 'jimeng-output'); fs.mkdirSync(dir, { recursive: true })
      clipboardTempFile = path.join(dir, '_clipboard-ref-' + Date.now() + '.png')
      fs.writeFileSync(clipboardTempFile, Buffer.from(rawBase64, 'base64'))
      const helper = path.join(__dirname, 'clipboard-image.ps1')
      const r = spawnSync('powershell.exe', ['-NoProfile', '-STA', '-ExecutionPolicy', 'Bypass', '-File', helper, '-ImagePath', clipboardTempFile], { timeout: 15000, windowsHide: true, encoding: 'utf8' })
      if (r.status === 0) console.log('[jimeng] 已将用户画作写入系统剪贴板，作为即梦参考图')
      else console.error('[jimeng] 写入剪贴板失败', r.status, String(r.stderr || '').slice(0, 200))
    } catch (error) { console.error('[jimeng] clipboard helper error:', error.message) }
  }
  const onProgress = stage => { try { if (sender && !sender.isDestroyed()) sender.send('jimeng:progress', { stage }) } catch (error) {} }
  jimengRunPromise = (async () => {
    try {
      const result = await jimengAutomation.generate({ prompt, timeoutMs: 300000, useReferenceImage: sketchDataUrl.startsWith('data:image/'), log: message => console.log('[jimeng] ' + message), onProgress })
      return finalizeJimengResult(result, prompt)
    } catch (error) {
      console.error('[jimeng] automation failed:', error && error.message || error)
      return { ok: false, code: error && error.code || 'JIMENG_ERROR', error: (error && error.message) || '即梦自动生成失败，请稍后重试。' }
    } finally {
      jimengRunPromise = null
      if (clipboardTempFile) { try { fs.unlinkSync(clipboardTempFile) } catch (error) {} }
      onProgress('idle')
    }
  })()
  return jimengRunPromise
})
ipcMain.handle('jimeng:collect-latest', async () => {
  try {
    const result = await jimengAutomation.collectLatestResult({ log: message => console.log('[jimeng] ' + message) })
    if (!result.ok) return result
    return finalizeJimengResult(result, '')
  } catch (error) {
    console.error('[jimeng] collect failed:', error && error.message || error)
    return { ok: false, code: error && error.code || 'JIMENG_ERROR', error: (error && error.message) || '读取即梦当前成品失败。' }
  }
})
ipcMain.handle('mobile:list', () => mobileSubmissions)
ipcMain.handle('mobile:trash-list', () => mobileTrash)
ipcMain.handle('mobile:delete', (event, id) => {
  const key = String(id || '')
  const index = mobileSubmissions.findIndex(item => item.id === key)
  if (index < 0) return { ok: false, error: '这份手机投稿不存在或已经删除', submissions: mobileSubmissions, trash: mobileTrash }
  const [item] = mobileSubmissions.splice(index, 1)
  mobileTrash = mobileTrash.filter(entry => entry.id !== item.id)
  mobileTrash.unshift({ ...item, deletedAt: new Date().toISOString() })
  if (mobileTrash.length > MOBILE_TRASH_MAX) mobileTrash = mobileTrash.slice(0, MOBILE_TRASH_MAX)
  mobileSubmissions.forEach((entry, i) => { entry.order = i + 1 })
  persistMobile(); persistMobileTrash()
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send('mobile:changed', { action: 'deleted', submissions: mobileSubmissions, trash: mobileTrash })
  return mobileStatePayload({ deletedId: item.id })
})
ipcMain.handle('mobile:restore', (event, id) => {
  const key = String(id || '')
  const index = mobileTrash.findIndex(item => item.id === key)
  if (index < 0) return { ok: false, error: '最近删除里没有这份手机投稿', submissions: mobileSubmissions, trash: mobileTrash }
  const [item] = mobileTrash.splice(index, 1)
  const restored = { ...item }
  delete restored.deletedAt
  if (!mobileSubmissions.some(entry => entry.id === restored.id)) mobileSubmissions.push(restored)
  sortAndNumberMobileSubmissions()
  persistMobile(); persistMobileTrash()
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send('mobile:changed', { action: 'restored', submissions: mobileSubmissions, trash: mobileTrash })
  return mobileStatePayload({ restoredId: restored.id, restoredOrder: restored.order })
})
ipcMain.handle('mobile:purge-trash', () => {
  const purged = mobileTrash.length
  mobileTrash = []
  persistMobileTrash()
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send('mobile:changed', { action: 'purged', submissions: mobileSubmissions, trash: mobileTrash })
  return mobileStatePayload({ purged })
})
ipcMain.handle('mobile:public-info', () => publicShareInfo())
ipcMain.handle('mobile:public-start', () => startPublicShare())
ipcMain.handle('mobile:public-stop', () => { stopPublicShare('stopped'); return publicShareInfo() })
ipcMain.handle('mobile:public-rotate', () => rotatePublicShare())
let caseTemplatesCache = null
ipcMain.handle('case:list-templates', () => {
  if (caseTemplatesCache) return caseTemplatesCache
  const templates = []
  const root = path.join(__dirname, 'case-templates')
  try {
    for (const dirName of fs.readdirSync(root)) {
      const dir = path.join(root, dirName)
      try {
        if (!fs.statSync(dir).isDirectory()) continue
        const meta = JSON.parse(fs.readFileSync(path.join(dir, 'template.json'), 'utf8'))
        const baseName = (meta.files && meta.files.base) || 'template-base.png'
        const baseBytes = fs.readFileSync(path.join(dir, baseName))
        templates.push({ ...meta, dirName, baseDataUrl: 'data:image/png;base64,' + baseBytes.toString('base64') })
      } catch (error) { console.error('[case-template] skip ' + dirName + ': ' + error.message) }
    }
  } catch (error) { console.error('[case-template] read failed: ' + error.message) }
  templates.sort((a, b) => String(a.name || a.id).localeCompare(String(b.name || b.id), 'zh-CN'))
  caseTemplatesCache = templates
  return templates
})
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
  const title = String(payload.title || '画板创作需求').slice(0, 80)
  const brief = String(payload.brief)
  const mode = batch ? 'batch' : 'personal'
  const artwork = String(payload.artwork)
  // 1.61.6: repeated clicks / IPC retries for the same finished artwork reuse the queued item instead of creating duplicate projects.
  const duplicate = queue.find(item => item && item.kind !== 'enhance' && item.title === title && item.brief === brief && item.mode === mode && item.artwork === artwork)
  if (duplicate) { console.log('[canvas-bridge] duplicate intake reused queued item ' + duplicate.id); return { ok: true, id: duplicate.id, pending: queue.length, duplicate: true } }
  const item = {
    id: 'desk-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7),
    title,
    brief,
    mode,
    quantity: batch ? (Number(payload.quantity) || 300) : 0,
    budget: batch ? (Number(payload.budget) || 180) : 0,
    artwork,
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
  // Optional automation / batch-export hook: when CANVAS_EXPORT_DIR is set, save directly without a dialog.
  const autoDir = process.env.CANVAS_EXPORT_DIR ? path.resolve(process.env.CANVAS_EXPORT_DIR) : ''
  if (autoDir) {
    try {
      fs.mkdirSync(autoDir, { recursive: true })
      const safeName = String(name || '导出作品').replace(/[\\/:*?"<>|]+/g, '-').slice(0, 80)
      const filePath = path.join(autoDir, safeName + '.png')
      const bytes = Buffer.from(String(dataUrl).replace(/^data:image\/\w+;base64,/, ''), 'base64')
      fs.writeFileSync(filePath, bytes)
      return { ok: true, path: filePath }
    } catch (error) { return { ok: false, error: error.message } }
  }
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
    if (process.argv.includes('--public-test')) {
      (async () => {
        startMobileServer(); startBridge()
        const info = await startPublicShare()
        console.log('PUBLIC_TEST ' + JSON.stringify({ ...info, pin: info.active ? 'set' : '', qr: info.qr ? 'set' : '' }))
        if (info.ok && info.active) {
          try {
            const publicBase = info.url.replace(/\/m\/.*$/, '')
            const token = info.url.split('/m/')[1] || ''
            const checks = {}
            const deadline = AbortSignal.timeout(15000)
            const pageResponse = await fetch(info.url, { signal: deadline })
            checks.page = { status: pageResponse.status, hasPinGate: (await pageResponse.text()).includes('id="gate"') }
            const configResponse = await fetch(publicBase + '/api/mobile/config?token=' + encodeURIComponent(token), { signal: AbortSignal.timeout(15000) })
            checks.config = { status: configResponse.status, body: await configResponse.json() }
            const wrongPin = info.pin === '000000' ? '111111' : '000000'
            const wrongResponse = await fetch(publicBase + '/api/mobile/verify', { method: 'POST', signal: AbortSignal.timeout(15000), headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token, pin: wrongPin }) })
            checks.wrongPin = wrongResponse.status
            const verifyResponse = await fetch(publicBase + '/api/mobile/verify', { method: 'POST', signal: AbortSignal.timeout(15000), headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token, pin: info.pin }) })
            checks.verify = verifyResponse.status
            const noPinResponse = await fetch(publicBase + '/api/mobile/submit?token=' + encodeURIComponent(token), { method: 'POST', signal: AbortSignal.timeout(15000), headers: { 'content-type': 'application/json' }, body: JSON.stringify({ nickname: '公网自检', prompt: '公网分享自检（可删除）', sketch: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M/wHwAF/gL+XbW9WQAAAABJRU5ErkJggg==' }) })
            checks.submitWithoutPin = noPinResponse.status
            const submitResponse = await fetch(publicBase + '/api/mobile/submit?token=' + encodeURIComponent(token), { method: 'POST', signal: AbortSignal.timeout(15000), headers: { 'content-type': 'application/json' }, body: JSON.stringify({ nickname: '公网自检', prompt: '公网分享自检（可删除）', pin: info.pin, sketch: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M/wHwAF/gL+XbW9WQAAAABJRU5ErkJggg==' }) })
            checks.submitWithPin = { status: submitResponse.status, body: await submitResponse.json() }
            console.log('PUBLIC_TEST_CHECKS ' + JSON.stringify(checks))
          } catch (error) { console.log('PUBLIC_TEST_PING_ERROR ' + error.message) }
        }
        stopPublicShare('stopped')
        setTimeout(() => app.quit(), 500)
      })()
      return
    }
    startMobileServer(); startBridge(); createWindow()
  })
  app.on('before-quit', () => { stopPublicShare('quit') })
  app.on('window-all-closed', () => { app.quit() })
}
