'use strict'
// 即梦桌面端本地自动化桥：通过 Electron/Chromium 的本机调试端口（127.0.0.1:9222）
// 打开即梦「图片生成」新对话，设置 3:4 / 1.5K / 1 张，写入提示词并点击生成，取回原图。
// 只在本机回环通信；不读取账号密码，不写入即梦登录凭据。需要用户已在即梦桌面端登录。
const fs = require('node:fs')
const path = require('node:path')
const http = require('node:http')
const { spawn } = require('node:child_process')

const CDP_PORT = 9222
const CDP_BASE = 'http://127.0.0.1:' + CDP_PORT
const JIMENG_HOME = 'https://jimeng.jianying.com/ai-tool/desktop-home'
const JIMENG_GENERATE = 'https://jimeng.jianying.com/ai-tool/generate?type=image&entry=desktop-home-shortcut&enter_from=ai_function&from_page=create'
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

function findExecutable() {
  const candidates = []
  if (process.env.JIMENG_EXE_PATH) candidates.push(process.env.JIMENG_EXE_PATH)
  if (process.platform === 'win32') {
    if (process.env.LOCALAPPDATA) candidates.push(path.join(process.env.LOCALAPPDATA, 'Programs', 'dreamina-desktop', '即梦 AI.exe'))
    if (process.env.ProgramFiles) candidates.push(path.join(process.env.ProgramFiles, 'dreamina-desktop', '即梦 AI.exe'))
    if (process.env['ProgramFiles(x86)']) candidates.push(path.join(process.env['ProgramFiles(x86)'], 'dreamina-desktop', '即梦 AI.exe'))
  }
  for (const candidate of candidates) {
    try { if (candidate && fs.statSync(candidate).isFile()) return candidate } catch (error) {}
  }
  return ''
}

function httpJson(url, timeoutMs = 1500) {
  return new Promise((resolve, reject) => {
    let done = false
    const req = http.get(url, res => {
      let data = ''
      res.setEncoding('utf8')
      res.on('data', chunk => { data += chunk })
      res.on('end', () => { if (done) return; done = true; try { resolve(JSON.parse(data)) } catch (error) { reject(new Error('invalid json')) } })
    })
    req.setTimeout(timeoutMs, () => { try { req.destroy() } catch (error) {} if (!done) { done = true; reject(new Error('timeout')) } })
    req.on('error', error => { if (!done) { done = true; reject(error) } })
  })
}

async function cdpAvailable() {
  try { const v = await httpJson(CDP_BASE + '/json/version', 900); return Boolean(v && v.Browser) } catch (error) { return false }
}

async function getTargets() {
  try { const list = await httpJson(CDP_BASE + '/json/list', 2000); return Array.isArray(list) ? list : [] } catch (error) { return [] }
}

async function ensureJimeng(log) {
  if (await cdpAvailable()) return { launched: false }
  const exe = findExecutable()
  if (!exe) {
    const error = new Error('未找到即梦桌面端。请先安装即梦 AI 桌面版后重试。'); error.code = 'JIMENG_NOT_INSTALLED'; throw error
  }
  if (log) log('正在启动即梦桌面端…')
  const env = { ...process.env }
  delete env.ELECTRON_RUN_AS_NODE
  delete env.NODE_OPTIONS
  const child = spawn(exe, ['--remote-debugging-port=' + CDP_PORT], { detached: true, stdio: 'ignore', env, windowsHide: false })
  child.unref()
  for (let i = 0; i < 44; i += 1) {
    await sleep(500)
    if (await cdpAvailable()) return { launched: true, pid: child.pid }
  }
  const error = new Error('已尝试启动即梦桌面端，但本机自动化端口（' + CDP_PORT + '）未就绪。若你已手动打开即梦，请先将即梦完全退出，再回到画板重试；首次使用可能需要在即梦窗口扫码登录。')
  error.code = 'JIMENG_CDP_UNAVAILABLE'
  throw error
}

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl)
    this.nextId = 0
    this.pending = new Map()
    this.ready = new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('连接即梦调试端口超时')), 12000)
      this.ws.addEventListener('open', () => { clearTimeout(timer); resolve() })
      this.ws.addEventListener('error', event => { clearTimeout(timer); reject(new Error('连接即梦调试端口失败')) })
    })
    this.ws.addEventListener('message', event => {
      let msg
      try { msg = JSON.parse(String(event.data)) } catch (error) { return }
      if (msg.id && this.pending.has(msg.id)) {
        const entry = this.pending.get(msg.id); this.pending.delete(msg.id)
        clearTimeout(entry.timer)
        if (msg.error) entry.reject(new Error(msg.error.message || 'CDP error ' + (msg.error.code || '')))
        else entry.resolve(msg.result)
      }
    })
  }
  async send(method, params = {}, timeoutMs = 25000) {
    await this.ready
    return new Promise((resolve, reject) => {
      const id = ++this.nextId
      const timer = setTimeout(() => { if (this.pending.has(id)) { this.pending.delete(id); reject(new Error('即梦页面响应超时（' + method + '）')) } }, timeoutMs)
      this.pending.set(id, { resolve, reject, timer })
      try { this.ws.send(JSON.stringify({ id, method, params })) } catch (error) { clearTimeout(timer); this.pending.delete(id); reject(error) }
    })
  }
  close() { try { this.ws.close() } catch (error) {} }
}

async function connectTarget(target) {
  const client = new CDPClient(target.webSocketDebuggerUrl)
  await client.ready
  return client
}

async function evaluate(client, expression, timeoutMs = 25000) {
  const result = await client.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }, timeoutMs)
  if (result && result.exceptionDetails) {
    const desc = result.exceptionDetails.exception && result.exceptionDetails.exception.description
    throw new Error('页面脚本异常：' + String(desc || result.exceptionDetails.text || 'unknown').slice(0, 220))
  }
  return result && result.result ? result.result.value : undefined
}

async function pageSnapshot(client) {
  const raw = await evaluate(client, `JSON.stringify({
    url: location.href, title: document.title,
    text: document.body ? document.body.innerText.slice(0, 4000) : '',
    hasEditor: Boolean(document.querySelector('[aria-label="提示词"]')),
    hasLoginMark: Boolean(localStorage.getItem('DREAMINA_HAS_LOGIN')),
    buttons: [...document.querySelectorAll('button')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 }).map(e => ({ t: (e.innerText || '').trim().replace(/\\n/g, '/').slice(0, 40), a: e.getAttribute('aria-label') || '' })).slice(0, 80)
  })`)
  return JSON.parse(raw)
}

function loginError(detail) {
  const error = new Error(detail || '即梦桌面端尚未登录。请在即梦窗口扫码登录后，回到画板点「用即梦重新生成」。')
  error.code = 'JIMENG_LOGIN_REQUIRED'
  return error
}

async function openGenerateTarget(log) {
  let targets = await getTargets()
  let gen = targets.find(t => t.type === 'page' && t.url.includes('/ai-tool/generate'))
  if (gen) return gen
  const home = targets.find(t => t.type === 'page' && t.url.includes('jimeng.jianying.com'))
  if (!home) {
    const login = targets.find(t => t.type === 'page' && /login|passport/i.test(t.url))
    if (login) throw loginError()
    throw new Error('没有找到即梦主窗口。请确认即梦桌面端已打开并已登录，再重试。')
  }
  const client = await connectTarget(home)
  try {
    const snap = await pageSnapshot(client)
    const hasEntry = snap.buttons.some(b => b.t.includes('生成图片')) || snap.text.includes('生成图片')
    if (!hasEntry) throw loginError()
    if (log) log('打开即梦图片生成页…')
    await evaluate(client, `(() => { const b = [...document.querySelectorAll('button')].find(e => { const t = (e.innerText || '').trim(); return t.includes('生成图片') && t.length < 40 }); if (!b) return 'none'; b.click(); return 'ok' })()`)
  } finally { client.close() }
  for (let i = 0; i < 30; i += 1) {
    await sleep(500)
    targets = await getTargets()
    gen = targets.find(t => t.type === 'page' && t.url.includes('/ai-tool/generate'))
    if (gen) return gen
  }
  throw new Error('点击「生成图片」后没有打开即梦生成页；请在即梦窗口确认后重试。')
}

async function ensureEditor(client) {
  for (let i = 0; i < 24; i += 1) {
    const snap = await pageSnapshot(client).catch(() => null)
    if (snap && snap.hasEditor) return snap
    if (snap && (snap.text.includes('扫码登录') || snap.text.includes('立即登录') || snap.text.includes('登录后'))) throw loginError()
    await sleep(500)
  }
  throw new Error('即梦生成页尚未就绪（未找到提示词输入框）；可能网络较慢或需要登录。请稍后重试。')
}

async function startFreshConversation(client, log) {
  if (log) log('在即梦新建图片生成对话…')
  let targetId = null
  try { targetId = await evaluate(client, 'location.href') } catch (error) {}
  await evaluate(client, `(() => { const b = [...document.querySelectorAll('button')].find(e => (e.getAttribute('aria-label') || '') === '新建对话'); if (!b) return 'none'; b.click(); return 'ok' })()`)
  await sleep(1800)
  // 若新建对话打开了新的页面/target，则重新连接
  const targets = await getTargets()
  const gen = targets.find(t => t.type === 'page' && t.url.includes('/ai-tool/generate'))
  if (gen && (!targetId || !String(targetId).includes('/ai-tool/generate'))) return gen
  if (gen && targetId && gen.webSocketDebuggerUrl) {
    // 同一 target 正常；如新对话导致页面跳转，页面仍可继续使用
  }
  return null
}

function findComposer(buttons, pattern) { return buttons.find(b => pattern.test(b.t)) }

async function closePopovers(client) {
  try { await client.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }) ; await client.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }) } catch (error) {}
  try {
    const dims = JSON.parse(await evaluate(client, 'JSON.stringify({w: innerWidth, h: innerHeight})'))
    const x = Math.max(40, Math.round(dims.w * 0.78)); const y = Math.max(60, Math.round(dims.h * 0.22))
    await client.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 })
    await client.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 })
  } catch (error) {}
  await sleep(350)
}

async function ensureSettings(client, log) {
  let snap = await pageSnapshot(client)
  let ratio = findComposer(snap.buttons, /^(智能比例|\d+:\d+)\s*\/\s*\d(?:\.\d)?K$/)
  let count = snap.buttons.find(b => (b.a || '').startsWith('选择生成数量'))
  const ratioOk = ratio && ratio.t.includes('3:4') && ratio.t.includes('1.5K')
  const countOk = count && count.t.includes('1张')
  if (!ratioOk) {
    if (log) log('设置即梦画面比例为 3:4 / 1.5K…')
    await evaluate(client, `(() => { const b = [...document.querySelectorAll('button')].find(e => /^(智能比例|\\d+:\\d+)\\s*\\/\\s*\\d(?:\\.\\d)?K$/.test((e.innerText || '').trim())); if (!b) return 'none'; b.click(); return 'ok' })()`)
    await sleep(500)
    const chosen = await evaluate(client, `(() => { const els = [...document.querySelectorAll('div,button,span')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && (e.innerText || '').trim() === '3:4' }); const e = els[0]; if (!e) return 'none'; e.click(); return e.tagName + '.' + String(e.className).slice(0, 30) })()`)
    if (chosen === 'none') throw new Error('在即梦页面没有找到 3:4 比例选项。')
    await sleep(450)
  }
  snap = await pageSnapshot(client)
  count = snap.buttons.find(b => (b.a || '').startsWith('选择生成数量'))
  if (!(count && count.t.includes('1张'))) {
    if (log) log('设置即梦单次生成 1 张…')
    await evaluate(client, `(() => { const b = [...document.querySelectorAll('button')].find(e => (e.getAttribute('aria-label') || '').startsWith('选择生成数量')); if (!b) return 'none'; b.click(); return 'ok' })()`)
    await sleep(500)
    const chosen = await evaluate(client, `(() => { const els = [...document.querySelectorAll('div,button,li')].filter(e => { const r = e.getBoundingClientRect(); const t = (e.innerText || '').trim(); return r.width > 0 && r.height > 0 && t === '1' && /radio|option/i.test(String(e.className)) }); const e = els[0]; if (!e) return 'none'; e.click(); return e.tagName + '.' + String(e.className).slice(0, 30) })()`)
    if (chosen === 'none') throw new Error('在即梦页面没有找到「1 张」数量选项。')
    await sleep(450)
  }
  await closePopovers(client)
  snap = await pageSnapshot(client)
  const ratioAfter = findComposer(snap.buttons, /^(智能比例|\d+:\d+)\s*\/\s*\d(?:\.\d)?K$/)
  const countAfter = snap.buttons.find(b => (b.a || '').startsWith('选择生成数量'))
  if (log) log('即梦参数：' + ((ratioAfter && ratioAfter.t) || '未知比例') + ' · ' + ((countAfter && countAfter.t) || '未知张数'))
}

async function clearPromptEditor(client) {
  await evaluate(client, `(() => { const e = document.querySelector('[aria-label="提示词"]'); if (!e) return 'none'; e.focus(); try { document.execCommand('selectAll'); document.execCommand('delete'); } catch (err) {} return 'ok' })()`)
  await sleep(350)
}

async function insertPrompt(client, prompt, append) {
  const result = await evaluate(client, `(() => {
    const e = document.querySelector('[aria-label="提示词"]');
    if (!e) return 'no-editor';
    e.focus();
    ${append ? `try { const r = document.createRange(); r.selectNodeContents(e); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } catch (err) {}` : `try { document.execCommand('selectAll'); document.execCommand('delete'); } catch (err) {}`}
    const ok = document.execCommand('insertText', false, ${append ? JSON.stringify('\n' + String(prompt)) : JSON.stringify(String(prompt))});
    return JSON.stringify({ ok: !!ok, length: (e.innerText || '').length, head: (e.innerText || '').slice(0, 40), active: document.activeElement === e });
  })()`)
  let info = {}
  try { info = JSON.parse(result) } catch (error) { throw new Error('无法写入即梦提示词输入框：' + String(result).slice(0, 80)) }
  await sleep(600)
  const len = await evaluate(client, `(() => { const e = document.querySelector('[aria-label="提示词"]'); return e ? (e.innerText || '').length : 0 })()`)
  if (!len || len < Math.min(24, String(prompt).length) * 0.6) throw new Error('提示词写入即梦输入框后校验未通过（输入框长度 ' + len + '）。')
  return { length: len }
}

async function fetchOriginal(client, src) {
  return evaluate(client, `(async () => {
    const r = await fetch(${JSON.stringify(src)});
    if (!r.ok) throw new Error('下载即梦原图失败 HTTP ' + r.status);
    const b = await r.blob();
    const dataUrl = await new Promise((resolve, reject) => { const fr = new FileReader(); fr.onload = () => resolve(String(fr.result || '')); fr.onerror = () => reject(new Error('读取即梦原图失败')); fr.readAsDataURL(b); });
    return JSON.stringify({ dataUrl, type: b.type, size: b.size });
  })()`, 60000)
}

async function listImages(client) {
  const raw = await evaluate(client, `JSON.stringify([...document.querySelectorAll('img')].map(e => ({
    src: e.currentSrc || e.src, nw: e.naturalWidth, nh: e.naturalHeight,
    x: Math.round(e.getBoundingClientRect().x), y: Math.round(e.getBoundingClientRect().y),
    w: Math.round(e.getBoundingClientRect().width), h: Math.round(e.getBoundingClientRect().height)
  })).filter(i => i.src && i.src.startsWith('http') && i.nw > 0))`)
  try { return JSON.parse(raw || '[]') } catch (error) { return [] }
}
function isOriginalImage(i) {
  return i && i.src && i.src.startsWith('http') && i.nw >= 1200 && i.nh >= 1200 && Math.abs(i.nw / i.nh - 0.75) < 0.06 && !/resize:1920/.test(i.src)
}
// 找到并取回当前对话最新原图；若页面只显示 720 预览，则点击预览打开详情以取得 0:0 原图。
async function readLatestOriginal(client) {
  let imgs = await listImages(client)
  let orig = imgs.filter(isOriginalImage).pop()
  if (orig) return orig
  const preview = imgs.filter(i => i.src.startsWith('http') && i.nw >= 500 && i.nh >= 500 && Math.abs(i.nw / i.nh - 0.75) < 0.06).pop()
  if (!preview) return null
  await evaluate(client, `(() => {
    const imgs = [...document.querySelectorAll('img')].filter(e => e.naturalWidth >= 500 && e.naturalHeight >= 500 && Math.abs(e.naturalWidth / e.naturalHeight - 0.75) < 0.06);
    const e = imgs[imgs.length - 1]; if (!e) return 'none'; e.scrollIntoView({ block: 'center' }); return 'ok';
  })()`)
  await sleep(650)
  const pt = JSON.parse(await evaluate(client, `(() => {
    const imgs = [...document.querySelectorAll('img')].filter(e => e.naturalWidth >= 500 && e.naturalHeight >= 500 && Math.abs(e.naturalWidth / e.naturalHeight - 0.75) < 0.06);
    const e = imgs[imgs.length - 1]; if (!e) return 'null'; const r = e.getBoundingClientRect();
    return JSON.stringify({ x: Math.round(r.x + Math.min(r.width / 2, 24)), y: Math.round(r.y + r.height / 2) });
  })()`))
  if (pt && typeof pt.x === 'number') {
    await client.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pt.x, y: pt.y })
    await sleep(250)
    await client.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: pt.x, y: pt.y, button: 'left', clickCount: 1 })
    await client.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: pt.x, y: pt.y, button: 'left', clickCount: 1 })
    await sleep(1800)
    imgs = await listImages(client)
    orig = imgs.filter(isOriginalImage).pop()
    if (orig) return orig
  }
  // 回退：若只能拿到 3:4 预览图（540×720 / 810×1080），先用预览图回传，由主进程放大到 1200×1600。
  imgs = await listImages(client)
  const fallback = imgs.filter(i => i.src.startsWith('http') && i.nw >= 500 && i.nh >= 500 && Math.abs(i.nw / i.nh - 0.75) < 0.06 && !/resize:1920/.test(i.src)).sort((a, c) => c.nw * c.nh - a.nw * a.nh)[0]
  if (fallback) return { ...fallback, isPreview: true }
  return null
}

async function clearReferenceImages(client, log) {
  for (let i = 0; i < 6; i += 1) {
    const count = await evaluate(client, `(() => { const b = document.querySelector('[data-content-generator-references] button[aria-label="移除 · 参考内容"]'); if (!b) return 0; b.click(); return 1 })()`)
    if (!count) break
    await sleep(300)
  }
  if (log) log('已清理上一轮残留的参考图')
}
async function pasteReferenceImage(client, log) {
  const focusEnd = `(() => {
    const e = document.querySelector('[aria-label="提示词"]'); if (!e) return 'none';
    e.scrollIntoView({ block: 'center' });
    e.focus();
    try { const r = document.createRange(); r.selectNodeContents(e); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } catch (err) {}
    return 'ok';
  })()`
  await evaluate(client, focusEnd)
  await sleep(450)
  try {
    const pt = JSON.parse(await evaluate(client, `(() => { const e = document.querySelector('[aria-label="提示词"]'); if (!e) return 'null'; const r = e.getBoundingClientRect(); return JSON.stringify({ x: Math.round(r.x + Math.min(80, r.width / 3)), y: Math.round(Math.max(12, r.y + 18)) }) })()`))
    if (pt) {
      await client.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pt.x, y: pt.y })
      await client.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: pt.x, y: pt.y, button: 'left', clickCount: 1 })
      await client.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: pt.x, y: pt.y, button: 'left', clickCount: 1 })
      await sleep(300)
      await evaluate(client, focusEnd)
      await sleep(250)
    }
  } catch (error) {}
  const before = await evaluate(client, `document.querySelectorAll('[data-content-generator-references] .reference-item img').length`)
  await client.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', modifiers: 2, key: 'v', code: 'KeyV', windowsVirtualKeyCode: 86, nativeVirtualKeyCode: 86 })
  await client.send('Input.dispatchKeyEvent', { type: 'keyUp', modifiers: 2, key: 'v', code: 'KeyV', windowsVirtualKeyCode: 86, nativeVirtualKeyCode: 86 })
  for (let i = 0; i < 64; i += 1) {
    await sleep(500)
    const raw = await evaluate(client, `JSON.stringify({ imgs: [...document.querySelectorAll('[data-content-generator-references] .reference-item img')].filter(e => e.naturalWidth > 0).length, loading: Boolean(document.querySelector('[data-content-generator-references] .loading')), dims: [...document.querySelectorAll('[data-content-generator-references] .reference-item img')].filter(e => e.naturalWidth > 0).map(e => e.naturalWidth + 'x' + e.naturalHeight) })`)
    let st = {}
    try { st = JSON.parse(raw || '{}') } catch (error) {}
    if (st.imgs > before && !st.loading) { if (log) log('用户画作已作为即梦参考图上传成功（' + (st.dims || []).join(', ') + '）'); return true }
  }
  if (log) log('参考图粘贴未确认（将继续用文字提示词生成）')
  return false
}

async function generate(options = {}) {
  const prompt = String(options.prompt || '').trim()
  if (!prompt) { const error = new Error('提示词为空，无法送入即梦。'); error.code = 'JIMENG_EMPTY_PROMPT'; throw error }
  const timeoutMs = Math.max(30000, Math.min(360000, Number(options.timeoutMs) || 300000))
  const log = options.log || (() => {})
  const progress = options.onProgress || (() => {})
  progress('connect')
  await ensureJimeng(log)
  progress('open')
  let target = await openGenerateTarget(log)
  let client = await connectTarget(target)
  let result = null
  try {
    await ensureEditor(client)
    progress('new-chat')
    const newTarget = await startFreshConversation(client, log)
    if (newTarget && newTarget.webSocketDebuggerUrl && newTarget.webSocketDebuggerUrl !== target.webSocketDebuggerUrl) {
      client.close()
      target = newTarget
      client = await connectTarget(target)
      await ensureEditor(client)
    }
    // 新对话后确认编辑器；如果仍在旧对话（有旧结果），也继续使用（后续按新结果检测）
    progress('settings')
    await ensureSettings(client, log)
    progress('prompt')
    await clearReferenceImages(client, log)
    await clearPromptEditor(client)
    let referenceAttached = false
    if (options.useReferenceImage) {
      progress('reference')
      referenceAttached = await pasteReferenceImage(client, log)
    }
    const written = await insertPrompt(client, prompt, referenceAttached)
    if (log) log('提示词已写入即梦（' + written.length + ' 字）' + (referenceAttached ? '，含参考图' : ''))
    // 设置发送前记录已有原图，便于区分旧结果
    const beforeRaw = await evaluate(client, `JSON.stringify([...document.querySelectorAll('img')].map(e => e.currentSrc || e.src).filter(s => /aigc_resize_mark:0:0/.test(s)))`)
    const before = new Set(JSON.parse(beforeRaw || '[]'))
    progress('generating')
    let clicked = 'none'
    for (let attempt = 0; attempt < 24; attempt += 1) {
      clicked = await evaluate(client, `(() => {
        const bs = [...document.querySelectorAll('button')].filter(e => e.getAttribute('aria-label') === '生成' && e.getBoundingClientRect().width > 0);
        const b = bs[bs.length - 1]; if (!b) return 'none';
        if (b.disabled) return 'disabled'; b.click(); return 'ok';
      })()`)
      if (clicked === 'ok') break
      await sleep(500)
    }
    if (clicked !== 'ok') throw new Error('即梦生成按钮不可用（' + clicked + '），请检查是否已登录、参考图是否上传完成或积分是否充足。')
    await sleep(1600)
    let started = false; let sawGenerating = false; let lastMsg = ''
    for (let elapsed = 0; elapsed < timeoutMs; elapsed += 1500) {
      const raw = await evaluate(client, `JSON.stringify({
        text: document.body ? document.body.innerText.slice(-1800) : '',
        imgs: [...document.querySelectorAll('img')].map(e => ({ src: e.currentSrc || e.src, nw: e.naturalWidth, nh: e.naturalHeight, cls: String(e.className) }))
      })`)
      const s = JSON.parse(raw || '{}')
      const txt = s.text || ''
      if (/生成中|生成中\.\.\./.test(txt)) { sawGenerating = true; started = true }
      if (/生成完成/.test(txt)) started = true
      if (sawGenerating && !/生成中/.test(txt) && /生成完成/.test(txt)) { /* done likely */ }
      const previewCand = (s.imgs || []).some(i => i.src && i.src.startsWith('http') && i.nw >= 500 && i.nh >= 500 && Math.abs(i.nw / i.nh - 0.75) < 0.06)
      if ((previewCand || /生成完成/.test(txt)) && (/生成完成/.test(txt) || (sawGenerating && !/生成中/.test(txt)))) {
        const img = await readLatestOriginal(client)
        if (img && !before.has(img.src)) {
          progress('fetch')
          if (log) log('即梦生成完成（原图 ' + img.nw + '×' + img.nh + '），正在取回图片…')
          const fetchedRaw = await fetchOriginal(client, img.src)
          const fetched = JSON.parse(fetchedRaw)
          const dataUrl = String(fetched.dataUrl || '')
          const base64 = dataUrl.split(',')[1] || ''
          if (!base64) throw new Error('取回即梦图片失败（返回为空）')
          result = { ok: true, imageBase64: base64, mime: fetched.type || 'image/png', bytes: fetched.size || 0, width: img.nw, height: img.nh, model: 'Seedream 5.5', promptUsed: prompt, source: 'jimeng-desktop', elapsedMs: elapsed + 1600, referenceAttached, isPreview: Boolean(img.isPreview) }
          break
        }
      }
      if (!started && (elapsed >= 4500) && /积分不足|余额不足|请先登录|请登录|登录后|生成失败|内容违规|任务失败|网络异常/.test(txt)) {
        throw new Error('即梦未能开始生成：' + (txt.match(/[^\n]*(?:积分不足|余额不足|请先登录|请登录|登录后|生成失败|内容违规|任务失败|网络异常)[^\n]*/) || [''])[0].slice(0, 120))
      }
      if (started && !/生成中/.test(txt) && /积分不足|余额不足|生成失败|内容违规|任务失败/.test(txt)) {
        throw new Error('即梦生成失败：' + (txt.match(/[^\n]*(?:积分不足|余额不足|生成失败|内容违规|任务失败)[^\n]*/) || [''])[0].slice(0, 140))
      }
      if ((elapsed % 9000) === 0) { progress('generating'); if (log) log('即梦生成中… 已等待 ' + Math.round((elapsed + 1600) / 1000) + ' 秒') }
    }
    if (!result) {
      const error = new Error('等待即梦生成超时（' + Math.round(timeoutMs / 1000) + ' 秒）。可能仍在排队/生成，请打开即梦窗口查看；稍后可再试。'); error.code = 'JIMENG_TIMEOUT'; throw error
    }
    progress('done')
    return result
  } finally {
    try { client.close() } catch (error) {}
  }
}

async function getStatus() {
  const installed = Boolean(findExecutable())
  const running = await cdpAvailable()
  let pages = []
  if (running) pages = (await getTargets()).filter(t => t.type === 'page').map(t => ({ title: t.title, url: t.url }))
  return { installed, running, port: CDP_PORT, pages }
}

// 读取即梦当前对话里最新一张已完成的原图（不点击生成、不扣积分）。
// 用于长排队超时后的后台回传：生成完成后由画板自动取回。
async function collectLatestResult(options = {}) {
  const log = options.log || (() => {})
  await ensureJimeng(log)
  const target = await openGenerateTarget(log)
  const client = await connectTarget(target)
  try {
    await ensureEditor(client)
    const txt = await evaluate(client, `document.body ? document.body.innerText.slice(-2600) : ''`)
    if (/生成中/.test(txt)) return { ok: false, code: 'JIMENG_STILL_GENERATING', error: '即梦仍在生成中，请稍候…' }
    const img = await readLatestOriginal(client)
    if (!img) return { ok: false, code: 'JIMENG_NO_RESULT', error: '即梦当前没有可读取的已完成成品；请先在即梦生成完成后再试。' }
    if (log) log('读取即梦当前成品（' + img.nw + '×' + img.nh + '）…')
    const fetched = JSON.parse(await fetchOriginal(client, img.src))
    const dataUrl = String(fetched.dataUrl || '')
    const base64 = dataUrl.split(',')[1] || ''
    if (!base64) return { ok: false, code: 'JIMENG_FETCH_FAILED', error: '取回即梦成品失败（返回为空）。' }
    return { ok: true, imageBase64: base64, mime: fetched.type || 'image/png', bytes: fetched.size || 0, width: img.nw, height: img.nh, model: 'Seedream 5.5', source: 'jimeng-collect', promptUsed: '', isPreview: Boolean(img.isPreview), referenceAttached: null }
  } finally {
    try { client.close() } catch (error) {}
  }
}

module.exports = { generate, collectLatestResult, getStatus, findExecutable, CDP_PORT }
