/* 桌面画板 · standalone Electron renderer. All artwork is procedural from the user's own sketch/prompt. */
(() => {
  'use strict'
  const $ = id => document.getElementById(id)
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value))
  const escapeHtml = value => String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]))
  function suggestTeamSize(text) {
    const words = String(text || '')
    let score = 0
    if (/智能|电子|电路|硬件|传感器|芯片|电池|电机|蓝牙|无线充|APP|应用|小程序|软件|系统|平台|游戏|AI|算法|机器人/i.test(words)) score += 3
    if (/系列|套装|礼盒|组合|多件|同时做|多款|全套/.test(words)) score += 1
    if (/家具|大件|机械|结构设计|模具|开模|注塑|量产|工厂|供应链|包装设计/.test(words)) score += 1
    if (words.length > 180) score += 1
    if (words.length > 360) score += 1
    const variety = ['手机壳', '耳机包', '挂件', '卡片', '标签卡', '包装', '礼盒', '贴纸', '书签', '摆件', '杯', '碗', '包', 'T恤', '卫衣', '海报', '插画'].filter(word => words.includes(word)).length
    if (variety >= 3) score += 1
    return Math.max(4, Math.min(8, 4 + score))
  }
  function highlightHtml(value) {
    let html = escapeHtml(String(value || '—'))
    html = html.replace(/(^|\n)(目标|输入|约束|输出|验收|范围|质量|风格|参考|数量|预算|交期|品类)(：)/g, '$1<strong class="auto-bold">$2$3</strong>')
    const keywords = ['飞鸟', '耳机包', '紫色棉麻', '紫色', '棉麻', '刺绣', '小嘴巴', '大圆扣', '滴胶亚克力', '滴胶', '亚克力', '挂件', '卡片', '标签卡', '全包', '不完美', '抽象', '参考图', '需求直达']
    const marks = []
    for (const word of keywords) {
      if (!html.includes(word)) continue
      const token = '\u0001' + marks.length + '\u0001'
      html = html.split(word).join(token)
      marks.push('<strong class="auto-bold">' + word + '</strong>')
    }
    html = html.replace(/(\d+(?:\.\d+)?\s*(?:件|套|个|天|工作日|%|元|万|张))/g, '<strong class="auto-bold">$1</strong>')
    html = html.replace(/\u0001(\d+)\u0001/g, (_m, index) => marks[Number(index)] || '')
    return html.replace(/\n/g, '<br>')
  }
  const bridge = window.desktopBridge || {
    minimize() {}, close() {}, togglePin: async () => false, windowState: async () => ({ alwaysOnTop: false }),
    bridgeStatus: async () => ({ ok: false, pending: 0 }), sendIntake: async () => ({ ok: false, error: 'bridge unavailable' }),
    openDSH: async () => ({ ok: false }), savePng: async () => ({ ok: false }),
    startVoice: async () => ({ ok: false, error: '本地语音仅支持桌面小窗' }), stopVoice: async () => false, onVoiceEvent() { return () => {} },
    mobileInfo: async () => ({ ok: false }), refreshMobile: async () => ({ ok: false }), getMobileSubmissions: async () => [], allowFirewall: async () => ({ ok: false }), onMobileSubmitted() { return () => {} },
    onBridgeChanged(callback) { return () => {} },
  }
  const state = {
    step: 1, zoom: 1, prompt: '', optimized: '', source: '', title: '', qty: '', budget: '',
    hasDrawing: false, art: '', mode: '', confirmed: false, notice: '', voice: '', listening: false,
    color: '#7c5cbf', brush: 10, eraser: false, generating: false, sending: false,
    bridge: { ok: false, pending: 0, lastAck: null }, sentId: '', pinned: false, lastAckId: '',
    autoBold: true,
    purpose: 'personal',
    enhancePending: null,
    enhanceStartedAt: 0,
    mobileInfo: null,
    mobileSubmissions: [],
    mobilePreviewId: '',
    qrZoom: false,
  }
  const colors = ['#7c5cbf', '#b7799a', '#4b3a34', '#5e927e', '#d29a63', '#fffdf9']
  const steps = [
    { n: 1, label: '画板与指令', hint: '画一画 / 说出想法' },
    { n: 2, label: '提示词优化', hint: '六要素规则优化' },
    { n: 3, label: '成品确认', hint: '查看最终成品并确认' },
    { n: 4, label: '送入匹配并开工', hint: '写入 DSH 需求并开工' },
  ]
  const board = $('board')
  const ctx = board.getContext('2d')
  let pointer = null
  let history = []
  let recognition = null
  let artSeq = 0

  ctx.fillStyle = '#fffdf9'
  ctx.fillRect(0, 0, board.width, board.height)

  function drawPoint(event) {
    const rect = board.getBoundingClientRect()
    return { x: (event.clientX - rect.left) * board.width / Math.max(1, rect.width), y: (event.clientY - rect.top) * board.height / Math.max(1, rect.height) }
  }
  board.addEventListener('pointerdown', event => {
    event.preventDefault()
    try { board.setPointerCapture(event.pointerId) } catch (error) {}
    const point = drawPoint(event)
    history = [...history, board.toDataURL('image/png')].slice(-8)
    ctx.beginPath(); ctx.moveTo(point.x, point.y)
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'
    ctx.strokeStyle = state.eraser ? '#fffdf9' : state.color
    ctx.lineWidth = state.eraser ? Math.max(18, state.brush * 2.2) : state.brush
    pointer = point
    state.hasDrawing = true
  })
  board.addEventListener('pointermove', event => {
    if (!pointer) return
    event.preventDefault()
    const point = drawPoint(event)
    ctx.lineTo(point.x, point.y); ctx.stroke(); pointer = point
  })
  const endDraw = () => { pointer = null }
  board.addEventListener('pointerup', endDraw); board.addEventListener('pointercancel', endDraw); board.addEventListener('pointerleave', endDraw)

  function enhanceLocally(draft) {
    const text = String(draft || '').trim()
    if (!text) return ''
    return [
      '请围绕下面的想法自由创作，保持开放和随机性，不要套用固定案例、风格、构图或配色：',
      '',
      text,
      '',
      '可以从不同角度、材质、叙事或视觉语言展开，给出一个具体而完整的成品方案；鼓励尝试意想不到但自洽的选择，并简单说明你的创作选择。',
    ].join('\n')
  }

  async function buildArtwork(prompt, sketchDataUrl, promptOnly) {
    const text = String(prompt || '')
    let seed = 2166136261
    for (let i = 0; i < text.length; i += 1) seed = Math.imul(seed ^ text.charCodeAt(i), 16777619) >>> 0
    seed = (seed ^ (Date.now() & 0xffffffff) ^ Math.floor(Math.random() * 0xffffffff)) >>> 0
    const rand = () => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
    const isPurple = /紫|飞鸟|耳机|鸟|挂件|刺绣/.test(text)
    const isRose = /碗|陶瓷|粉|杯|餐具/.test(text)
    const isMint = /书签|青|绿|植物|春/.test(text)
    const pal = isPurple ? { bg1: '#f5f0fa', bg2: '#e8dcf2', ink: '#3f3054', accent: '#8d6cc0', soft: '#d8c7ea', warm: '#d8b49a', paper: '#fbf8f4' }
      : isRose ? { bg1: '#fbf3ec', bg2: '#f1dfd2', ink: '#52382f', accent: '#c58d7f', soft: '#f0d2c3', warm: '#d7b07a', paper: '#fdfaf6' }
      : isMint ? { bg1: '#f1f7f2', bg2: '#dcebe0', ink: '#2f4a40', accent: '#5e927e', soft: '#c4ddce', warm: '#d8b78d', paper: '#fbfdfa' }
      : { bg1: '#f7f3ee', bg2: '#e9e1d7', ink: '#3d332d', accent: '#a17c6e', soft: '#e0cdbb', warm: '#cba67e', paper: '#fbf8f3' }
    const extraPalettes = [
      { bg1: '#eef6ff', bg2: '#dbeafe', ink: '#173b68', accent: '#3b82f6', soft: '#bfdbfe', warm: '#93c5fd', paper: '#fbfdff' },
      { bg1: '#fff8e8', bg2: '#fde8bd', ink: '#4e3518', accent: '#d98a2b', soft: '#f6d493', warm: '#e9b464', paper: '#fffdf6' },
      { bg1: '#eefaf3', bg2: '#cdebd8', ink: '#1f4d3c', accent: '#2f9a72', soft: '#a7d8bf', warm: '#e1c48b', paper: '#fbfffb' },
      { bg1: '#fff3f1', bg2: '#ffe0d9', ink: '#5a2c27', accent: '#e0695a', soft: '#f5b9ac', warm: '#efcb8e', paper: '#fffbfa' },
      { bg1: '#f5f1ff', bg2: '#e4d9ff', ink: '#36265e', accent: '#7c5cdb', soft: '#cdbaf5', warm: '#e7c392', paper: '#fdfbff' },
    ]
    if (Math.random() < 0.5) Object.assign(pal, extraPalettes[Math.floor(Math.random() * extraPalettes.length)])
    const canvas = document.createElement('canvas')
    canvas.width = 960; canvas.height = 640
    const c = canvas.getContext('2d')
    const grad = c.createLinearGradient(0, 0, 960, 640)
    grad.addColorStop(0, pal.bg1); grad.addColorStop(1, pal.bg2)
    c.fillStyle = grad; c.fillRect(0, 0, 960, 640)
    c.globalAlpha = 0.16
    for (let i = 0; i < 520; i += 1) { c.fillStyle = i % 3 === 0 ? pal.ink : pal.soft; c.beginPath(); c.arc(rand() * 960, rand() * 640, 0.5 + rand() * 1.8, 0, Math.PI * 2); c.fill() }
    c.globalAlpha = 1
    for (let i = 0; i < 9; i += 1) { c.fillStyle = [pal.soft, pal.warm, pal.accent][i % 3]; c.globalAlpha = 0.1 + rand() * 0.1; c.beginPath(); c.ellipse(rand() * 960, rand() * 640, 70 + rand() * 150, 50 + rand() * 110, rand() * Math.PI, 0, Math.PI * 2); c.fill() }
    c.globalAlpha = 1
    if (sketchDataUrl && !promptOnly) {
      try {
        const img = await new Promise((resolve, reject) => { const image = new Image(); image.onload = () => resolve(image); image.onerror = reject; image.src = sketchDataUrl })
        c.save(); c.globalAlpha = 0.58; c.filter = 'saturate(0.85) contrast(1.02)'
        const scale = Math.min(960 / img.width, 640 / img.height); const w = img.width * scale; const h = img.height * scale
        c.drawImage(img, (960 - w) / 2, (640 - h) / 2, w, h); c.restore()
      } catch (error) {}
    }
    if (/飞鸟|鸟|bird|翅膀/.test(text)) {
      c.save(); c.translate(450, 330); c.rotate(-0.08 + rand() * 0.16); c.fillStyle = pal.accent; c.globalAlpha = 0.86
      c.beginPath(); c.moveTo(-165, 20); c.bezierCurveTo(-120, -110, 30, -150, 130, -45); c.bezierCurveTo(185, 10, 170, 105, 70, 145); c.bezierCurveTo(-20, 180, -140, 125, -165, 20); c.closePath(); c.fill()
      c.globalAlpha = 1; c.fillStyle = pal.ink; c.beginPath(); c.arc(-108, -34, 8, 0, Math.PI * 2); c.fill()
      c.fillStyle = pal.warm; c.beginPath(); c.moveTo(-168, 20); c.lineTo(-218, 36); c.lineTo(-160, 42); c.closePath(); c.fill()
      c.strokeStyle = pal.paper; c.lineWidth = 3
      for (let i = 0; i < 5; i += 1) { c.beginPath(); c.moveTo(35 + i * 15, 35 + i * 5); c.quadraticCurveTo(75 + i * 10, 50 + i * 7, 100 + i * 7, 30 + i * 10); c.stroke() }
      c.strokeStyle = pal.ink; c.lineWidth = 2
      for (let i = 0; i < 4; i += 1) { c.beginPath(); c.moveTo(35 + i * 14, 92 + i * 12); c.lineTo(52 + i * 14, 112 + i * 12); c.stroke() }
      c.restore()
    }
    if (/耳机包|耳机|earphone|收纳包/.test(text)) {
      c.save(); c.translate(/飞鸟|鸟/.test(text) ? 695 : 470, /飞鸟|鸟/.test(text) ? 360 : 330); c.rotate(0.06)
      c.fillStyle = pal.soft; c.strokeStyle = pal.ink; c.lineWidth = 4
      c.beginPath(); c.moveTo(-118, -58); c.quadraticCurveTo(0, -92, 118, -58); c.quadraticCurveTo(150, 35, 86, 112); c.quadraticCurveTo(0, 145, -86, 112); c.quadraticCurveTo(-150, 35, -118, -58); c.closePath(); c.fill(); c.stroke()
      c.fillStyle = pal.accent; c.beginPath(); c.arc(112, -68, 27, 0, Math.PI * 2); c.fill()
      c.fillStyle = pal.bg1; c.beginPath(); c.arc(112, -68, 13, 0, Math.PI * 2); c.fill()
      c.strokeStyle = pal.ink; c.lineWidth = 2.5; c.setLineDash([7, 6]); c.beginPath(); c.moveTo(-70, -52); c.quadraticCurveTo(0, -78, 70, -52); c.stroke(); c.setLineDash([])
      c.fillStyle = pal.ink; c.font = '600 15px "Microsoft YaHei","PingFang SC",sans-serif'; c.fillText('飞鸟 · 耳机包', -60, 46)
      c.restore()
    } else if (/碗|陶瓷|杯|餐具/.test(text)) {
      c.save(); c.translate(475, 370)
      for (let i = 0; i < 3; i += 1) { c.fillStyle = i === 1 ? pal.warm : pal.soft; c.strokeStyle = pal.ink; c.lineWidth = 3; c.beginPath(); c.ellipse((i - 1) * 32, i * 26, 190 - i * 20, 72 - i * 6, 0, 0, Math.PI); c.stroke(); c.beginPath(); c.ellipse((i - 1) * 32, i * 26, 184 - i * 20, 68 - i * 6, 0, 0, Math.PI); c.fill() }
      c.restore()
    } else if (!sketchDataUrl || promptOnly) {
      c.save()
      for (let i = 0; i < 6; i += 1) { c.strokeStyle = [pal.accent, pal.ink, pal.warm][i % 3]; c.globalAlpha = 0.5; c.lineWidth = 3 + rand() * 5; c.beginPath(); c.moveTo(180 + rand() * 260, 250 + rand() * 200); c.bezierCurveTo(380 + rand() * 220, 120 + rand() * 340, 520 + rand() * 200, 120 + rand() * 380, 740 + rand() * 90, 220 + rand() * 260); c.stroke() }
      c.restore()
    }
    c.save()
    for (let i = 0; i < 16; i += 1) { const x = 70 + rand() * 820; const y = 90 + rand() * 460; c.globalAlpha = 0.45; c.strokeStyle = i % 2 ? pal.accent : pal.warm; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 10, y - 7); c.stroke() }
    c.restore()
    for (let i = 0; i < 7; i += 1) { c.strokeStyle = [pal.accent, pal.warm, pal.ink][i % 3]; c.globalAlpha = 0.16 + rand() * 0.2; c.lineWidth = 2 + rand() * 7; c.beginPath(); c.arc(100 + rand() * 760, 120 + rand() * 400, 24 + rand() * 120, rand() * 6.28, rand() * 6.28 + 1.2 + rand() * 2); c.stroke() }
    c.globalAlpha = 1; c.fillStyle = pal.ink; c.globalAlpha = 0.86; c.fillRect(42, 36, 876, 54); c.globalAlpha = 1
    c.fillStyle = pal.paper; c.font = '600 18px "Microsoft YaHei","PingFang SC",sans-serif'; c.fillText('概念创作 · ' + (promptOnly ? '仅依据提示词' : sketchDataUrl ? '画板笔迹 + 提示词' : '仅依据提示词') + ' · 允许不完美 / 抽象', 62, 70)
    c.fillStyle = pal.ink; c.font = '500 14px "Microsoft YaHei","PingFang SC",sans-serif'
    const summary = text.replace(/\s+/g, ' ').slice(0, 46)
    c.fillText(summary + (text.length > 46 ? '…' : ''), 46, 616)
    return canvas.toDataURL('image/png')
  }

  function sourceLabel() { return state.source || '尚未优化' }
  function readFields() { state.title = $('titleInput').value; state.qty = $('qtyInput').value; state.budget = $('budgetInput').value }
  function syncPrompt(value) {
    state.prompt = value
    state.enhancePending = null
    if ($('prompt1').value !== value) $('prompt1').value = value
    if ($('prompt2').value !== value) $('prompt2').value = value
    state.optimized = ''; state.source = ''; state.confirmed = false; state.art = ''; state.mode = ''
  }
  function setNotice(text) { state.notice = text; $('notice').textContent = text }

  function goStep(target, options = {}) {
    if (target === 2 && !state.prompt.trim()) { setNotice('请先输入或说出指令。'); render(); return false }
    if (target === 3 && !state.optimized) { setNotice('请先完成提示词优化。'); render(); return false }
    if (target === 4 && (!state.confirmed || !state.art)) { setNotice('请先查看最终成品并点击「确认成品」。'); state.step = 3; render(); return false }
    if (target === 1 && state.step === 3 && state.art && options.keepArt) { state.step = 1; render(); return true }
    state.step = target
    render()
    return true
  }

  async function optimize() {
    const draft = $('prompt2').value.trim() || state.prompt.trim()
    if (!draft) { setNotice('请先输入指令。'); return false }
    state.prompt = draft; state.draft = draft; state.optimized = ''; state.confirmed = false; state.step = 2
    state.source = '正在发送给 DSH 提示词增强插件…'
    $('sourceStep2').textContent = state.source
    setNotice('正在发送到 DSH 提示词增强插件，并先为你生成「即时初稿」，不用干等…')
    render()
    try {
      const sent = await bridge.sendIntake({ kind: 'enhance', draft })
      if (!sent || !sent.ok) throw new Error((sent && sent.error) || '桥接发送失败')
      state.enhancePending = { id: sent.id, draft, provisional: true }
      state.enhanceStartedAt = Date.now()
      // 提速：不用干等模型，先用本地开放扩写生成即时初稿；插件返回后自动替换（已确认/送出则不覆盖）
      const provisional = enhanceLocally(draft)
      state.prompt = provisional; state.optimized = provisional
      state.source = '即时初稿 · 本地开放扩写（DSH 提示词插件精修中…）'
      state.confirmed = false; state.step = 3
      $('prompt1').value = provisional; $('prompt2').value = provisional
      render()
      await generate(false, provisional)
      if (state.enhancePending && state.enhancePending.id === sent.id) {
        state.source = '即时初稿 · 本地开放扩写（DSH 提示词插件精修中…）'
        setNotice('即时初稿已生成，可先查看或继续；DSH 提示词插件正在后台精修，返回后会自动替换为插件版（已确认／送出则不会覆盖）。想更快可在 DSH「设置 → 提示词增强」固定一个更快的改写模型。')
        render()
      }
      window.setTimeout(() => {
        if (state.enhancePending && state.enhancePending.id === sent.id) {
          const secs = Math.max(1, Math.round((Date.now() - state.enhanceStartedAt) / 1000))
          state.source = '即时初稿 · 本地开放扩写（插件精修中 · 已等待 ' + secs + ' 秒…）'
          setNotice('即时初稿已生成（可先查看／继续）；DSH 提示词插件仍在后台精修（已等待 ' + secs + ' 秒），返回后自动替换为插件版；已确认的成品不会被覆盖。')
          render()
        }
      }, 18000)
      return true
    } catch (error) {
      state.source = '提示词增强插件暂不可用'; state.step = 2
      $('sourceStep2').textContent = state.source
      setNotice('未能调用 DSH 提示词增强插件：' + (error && error.message || '不可用') + '。请打开 DSH 的「组织人才匹配」面板（需 1.54.0+）后重试；也可点「备用：本地开放扩写」。')
      render()
      return false
    }
  }
  async function applyEnhanceAck(ack) {
    if (!state.enhancePending || !ack || ack.id !== state.enhancePending.id) return false
    const pending = state.enhancePending
    state.enhancePending = null
    const elapsed = Math.max(0, Math.round((Date.now() - (state.enhanceStartedAt || Date.now())) / 1000))
    const text = String(ack.text || '').trim()
    if (!ack.ok || !text) {
      if (pending.provisional && state.optimized) {
        state.source = '即时初稿 · 本地开放扩写（插件精修失败，未替换）'
        setNotice('提示词插件精修失败：' + (ack.error || '未返回结果') + '。已保留即时初稿，可点「调用提示词插件优化」重试。')
        render()
        return false
      }
      state.source = '提示词增强插件暂不可用'; state.step = 2
      setNotice('提示词增强插件返回失败：' + (ack.error || '未返回结果') + '。可重试，或先点「备用：本地开放扩写」。')
      render()
      return false
    }
    if (state.confirmed || state.sentId || state.step === 4) {
      setNotice('提示词插件精修已返回（用时 ' + elapsed + ' 秒），但当前成品已由你确认／送出，未自动替换。如需采用插件版，请返回修改提示词后重新生成。')
      render()
      return false
    }
    state.optimized = text; state.prompt = text
    state.source = 'DSH 提示词增强插件' + (ack.ruleSet ? ' · ' + ack.ruleSet : '') + ' · 用时 ' + elapsed + ' 秒'
    state.confirmed = false; state.step = 3
    $('prompt1').value = text; $('prompt2').value = text
    setNotice((pending.provisional ? '插件精修完成' : '提示词增强插件已完成优化') + '（用时 ' + elapsed + ' 秒），' + (pending.provisional ? '已自动从即时初稿替换为插件版并重新生成最终成品。' : '自动进入下一步并生成最终成品…'))
    render()
    await generate(false, text)
    if (pending.provisional) {
      setNotice('插件精修完成（用时 ' + elapsed + ' 秒），已自动从即时初稿替换为插件版并生成最终成品。请确认成品后送入人才匹配。')
      render()
    }
    return true
  }
  async function localExpand() {
    const draft = $('prompt2').value.trim() || state.prompt.trim()
    if (!draft) { setNotice('请先输入指令。'); return }
    state.enhancePending = null
    const text = enhanceLocally(draft)
    state.prompt = draft; state.optimized = text; state.source = '本地开放扩写（备用 · 未调用提示词插件）'; state.confirmed = false; state.step = 3
    $('prompt1').value = text; $('prompt2').value = text
    setNotice('已使用备用本地开放扩写（不限定单一风格 / 案例）。正式创作建议优先调用提示词增强插件，获得更多随机与多样性。')
    render()
    await generate(false, text)
  }

  async function generate(promptOnly, overrideText) {
    const text = String(overrideText || state.optimized || state.prompt || '').trim()
    if (!text) { setNotice('请先输入指令或优化提示词。'); render(); return '' }
    state.generating = true; state.confirmed = false
    setNotice('正在依据' + (promptOnly ? '提示词' : state.hasDrawing ? '画板笔迹 + 提示词' : '提示词') + '生成最终成品…')
    render()
    const seq = ++artSeq
    try {
      const sketch = promptOnly ? '' : (state.hasDrawing ? board.toDataURL('image/png') : '')
      const art = await buildArtwork(text, sketch, promptOnly || !sketch)
      if (seq !== artSeq) return ''
      state.art = art; state.mode = promptOnly ? '仅提示词' : sketch ? '画板笔迹 + 提示词' : '仅提示词'
      state.step = 3; state.confirmed = false
      setNotice('最终成品已生成（' + state.mode + '）。请查看并点击「确认这张成品」，确认后才会进入人才匹配。本机程序化创作，不使用创作者产品图。')
      render()
      return art
    } catch (error) {
      setNotice('最终成品生成失败：' + (error && error.message || '未知错误')); render(); return ''
    } finally { state.generating = false; render() }
  }

  function confirmArtwork() {
    if (!state.art || !state.optimized) { setNotice('请先生成最终成品并完成优化。'); state.step = 2; render(); return }
    state.confirmed = true; state.step = 4
    setNotice('最终成品已由你确认。下一步：送入 DSH 人才匹配并开工。')
    render()
  }

  async function sendToDSH() {
    if (state.sending) return
    if (!state.confirmed || !state.art) { setNotice('请先确认最终成品，确认后才可送入 DSH。'); state.step = 3; render(); return }
    state.sending = true; setNotice('正在写入本机桥接队列并打开 DSH…'); render()
    try {
      const autoTitle = String(state.draft || state.optimized || state.prompt || '').slice(0, 48).replace(/\s+/g, ' ').trim() || '画板创作需求'
      const title = String(state.title || '').trim() || autoTitle.slice(0, 28)
      const batch = state.purpose === 'batch'
      const result = await bridge.sendIntake({ title, brief: state.optimized, mode: state.purpose, quantity: batch ? (Number(state.qty) || 300) : 0, budget: batch ? (Number(state.budget) || 180) : 0, artwork: state.art })
      if (!result || !result.ok) throw new Error((result && result.error) || '桥接发送失败')
      state.sentId = result.id
      setNotice('已写入桥接队列（' + result.id + '），正在打开 DSH 的「组织人才匹配」。若该面板已打开过，会自动匹配并开工；否则请到 DSH 左侧点「组织人才匹配」。')
      await bridge.openDSH().catch(() => {})
    } catch (error) { setNotice('送入 DSH 失败：' + (error && error.message || '未知错误')) } finally { state.sending = false; render() }
  }

  function bridgeLabel() {
    if (!state.sentId) return { text: state.bridge.ok ? '桥接已就绪 · 127.0.0.1:' + (state.bridge.port || 17890) : '桥接等待中', cls: '' }
    if (state.bridge.lastAck && state.bridge.lastAck.id === state.sentId) return { text: state.bridge.lastAck.ok ? 'DSH 已接收 · 正在/已完成匹配与开工 ✓' : 'DSH 已接收，但处理未完成，请查看 DSH 提示', cls: state.bridge.lastAck.ok ? 'ok' : 'wait' }
    if (state.bridge.pending > 0) return { text: '等待 DSH「组织人才匹配」后台桥接读取（请确认 DSH 中已打开该面板）', cls: 'wait' }
    return { text: '已送出 · 等待 DSH 接收', cls: 'wait' }
  }
function bridgePill() { const info = bridgeLabel(); return '<span class="bridge-pill ' + info.cls + '">' + info.text + '</span>' }

function mobileSortedList(list) {
  return [...(list || [])].sort((a, b) => new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime() || (Number(a.seq) || 0) - (Number(b.seq) || 0))
}
function mobileTime(iso) {
  const d = new Date(iso); if (Number.isNaN(d.getTime())) return ''
  const pad = n => String(n).padStart(2, '0')
  return pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds())
}
function renderMobile() {
  const info = state.mobileInfo
  const ready = Boolean(info && info.ok && info.qr)
  $('qrBox').classList.toggle('ready', ready)
  if (ready) {
    $('mobileQr').src = info.qr
    $('mobileUrl').textContent = info.url
    $('qrBox').title = '点击放大微信二维码'
    $('mobileHint').textContent = info.localOnly
      ? '未检测到局域网 IP。请确认电脑已连接 Wi-Fi / 热点后，点击「刷新二维码」；手机需要与电脑在同一局域网。'
      : '打开微信 → 扫一扫，扫描二维码；在微信里画一画、写一句想法并提交，就会按提交时间出现在这里。'
  } else {
    $('mobileQr').removeAttribute('src')
    $('mobileUrl').textContent = '正在准备手机创作地址…'
    $('qrBox').title = ''
    $('mobileHint').textContent = '打开微信 → 扫一扫，扫描二维码；在微信里画一画、写一句想法并提交，就会按提交时间出现在这里。'
  }
  const list = mobileSortedList(state.mobileSubmissions)
  $('mobileCount').textContent = list.length + ' 份'
  $('mobileList').innerHTML = list.length
    ? list.map(sub => '<button type="button" class="mobile-item" data-mobile-id="' + escapeHtml(sub.id) + '">' +
        '<span class="mobile-thumb"><img src="' + sub.sketch + '" alt="' + escapeHtml(sub.nickname) + ' 的手机共创"></span>' +
        '<span class="mobile-item-body"><span class="mobile-item-top"><b>#' + sub.order + ' · ' + escapeHtml(sub.nickname || '手机创作者') + '</b><time>' + escapeHtml(mobileTime(sub.submittedAt)) + '</time></span>' +
        '<span class="mobile-item-prompt">' + escapeHtml(sub.prompt || '（只画了画，没有写文字）') + '</span></span></button>').join('')
    : '<div class="mobile-empty">还没有微信提交。打开微信扫一扫上方二维码，画完点「提交到电脑画板」，就会按提交时间出现在这里。</div>'
  const preview = list.find(item => item.id === state.mobilePreviewId)
  $('mobilePreview').hidden = !preview
  if (preview) {
    $('mobilePreviewTitle').textContent = '#' + preview.order + ' · ' + (preview.nickname || '手机创作者')
    $('mobilePreviewMeta').textContent = mobileTime(preview.submittedAt) + ' 提交'
    $('mobilePreviewArt').innerHTML = '<img src="' + preview.sketch + '" alt="手机共创作品">'
    $('mobilePreviewPrompt').textContent = preview.prompt || '（只画了画，没有写文字）'
  }
  const zoomOpen = Boolean(state.qrZoom && ready)
  $('qrZoomMask').hidden = !zoomOpen
  if (zoomOpen) {
    $('qrZoomImage').src = info.qr
    $('qrZoomUrl').textContent = info.url
  }
}

function render() {
    const done = n => n === 1 ? Boolean(state.prompt.trim()) || state.hasDrawing : n === 2 ? Boolean(state.optimized) : n === 3 ? Boolean(state.art) : state.confirmed
    $('stepRail').innerHTML = steps.map(item => '<button class="step' + (state.step === item.n ? ' active' : '') + (state.step > item.n || (state.step === 4 && item.n < 4) ? ' done' : '') + '" data-step="' + item.n + '"><span class="num">' + (state.step > item.n ? '✓' : item.n) + '</span><span><b>' + item.label + '</b><small>' + item.hint + '</small></span></button>').join('')
    for (let i = 1; i <= 4; i += 1) $('panel' + i).hidden = state.step !== i
    $('progressList').innerHTML = steps.map(item => '<button class="progress-item' + (state.step === item.n ? ' active' : '') + (done(item.n) ? ' done' : '') + '" data-step="' + item.n + '"><span class="p-dot">' + (done(item.n) ? '✓' : item.n) + '</span><span class="p-copy"><b>' + item.label + '</b><small>' + item.hint + '</small></span></button>').join('')
    $('zoomLabel').textContent = Math.round(state.zoom * 100) + '%'
    $('stage').style.width = Math.round(state.zoom * 100) + '%'
    $('summaryList').innerHTML = [
      ['创作目的', state.purpose === 'personal' ? '个人创作 · 不设生产指标' : '小批量生产 · 保留生产指标'],
      ['标题', state.title || '—'], ['画板笔迹', state.hasDrawing ? '已画' : '未画（可仅用提示词）'], ['提示词', state.optimized ? sourceLabel() : '待优化'],
      ['最终成品', state.art ? state.mode : '待生成'], ['用户确认', state.confirmed ? '已确认 ✓' : '未确认'], ['DSH 桥接', bridgeLabel().text],
    ].map(row => '<div><dt>' + row[0] + '</dt><dd>' + String(row[1]).replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c])) + '</dd></div>').join('')
    $('miniArt').innerHTML = state.art ? '<img src="' + state.art + '" alt="最终成品缩略图">' : '<span>最终成品会显示在这里</span>'
    $('voiceText').textContent = state.voice || '点击语音说出指令，或直接输入文字；独立桌面版也支持在输入框按 Win+H 系统听写。'
    $('voiceBtn').textContent = state.listening ? '停止语音' : '语音指令'
    $('eraserBtn').classList.toggle('primary', state.eraser)
    $('eraserBtn').textContent = state.eraser ? '橡皮中' : '橡皮'
    for (const sw of document.querySelectorAll('#swatches .swatch')) sw.classList.toggle('active', !state.eraser && sw.dataset.color === state.color)
    $('sourceStep2').textContent = sourceLabel()
    $('optimizeBtn').disabled = state.generating || !(($('prompt2').value || '').trim())
    $('nextBtn').disabled = !($('prompt1').value || '').trim() || state.generating
    $('confirmBtn').disabled = !state.art || state.generating
    $('sendBtn').disabled = state.sending || state.generating || !state.confirmed || !state.art
    $('sendBtn').textContent = state.sending ? '正在送入…' : '确认无误 · 送入 DSH 人才匹配并开工'
    // step 3
    $('finalWrap').innerHTML = state.art ? '<img class="final-art" src="' + state.art + '" alt="最终成品">' : '<div class="empty-art">还没有最终成品，请先生成。</div>'
    $('artMode').textContent = state.mode || '—'
    $('metaTitle').textContent = state.title || '—'
    $('metaSpec').textContent = state.purpose === 'personal' ? '个人创作 · 不设生产指标' : ((state.qty || '—') + ' 件 · ¥' + (state.budget || '—') + '/件')
    $('metaSource').textContent = sourceLabel()
    $('metaMode').textContent = state.mode || '—'
    $('metaPrompt').innerHTML = state.autoBold ? highlightHtml(state.optimized || state.prompt || '—') : escapeHtml(state.optimized || state.prompt || '—')
    if ($('autoBoldBtn')) {
      $('autoBoldBtn').textContent = state.autoBold ? '自动加粗重点：开' : '自动加粗重点：关'
      $('autoBoldBtn').classList.toggle('primary', state.autoBold)
    }
    if ($('cancelEnhanceBtn')) $('cancelEnhanceBtn').hidden = !state.enhancePending
    // step 4
    $('sendArtWrap').innerHTML = state.art ? '<img class="final-art sm" src="' + state.art + '" alt="已确认的最终成品">' : ''
    $('sendTitle').textContent = state.title || '画板创作需求'
    $('sendPrompt').innerHTML = state.autoBold ? highlightHtml(state.optimized || state.prompt || '—') : escapeHtml(state.optimized || state.prompt || '—')
    const teamSize = suggestTeamSize((state.optimized || state.prompt || '') + ' ' + (state.title || ''))
    const teamChip = '按复杂度匹配 · 预计 ' + teamSize + ' 人团队'
    const chips = state.purpose === 'personal'
      ? ['个人创作 · 灵感实现', '不设数量 / 预算 / 交期', '成品图作为创作底稿', teamChip]
      : ['数量 ' + (state.qty || '—') + ' 件', '预算 ¥' + (state.budget || '—') + '/件', teamChip, '成品图作为需求参考图']
    $('sendChips').innerHTML = chips.map(text => '<span>' + text + '</span>').join('')
    const personal = state.purpose === 'personal'
    $('modePersonal').classList.toggle('active', personal)
    $('modeBatch').classList.toggle('active', !personal)
    $('modeHint').textContent = personal ? '不要求数量 / 预算 / 交期：为自己做一件作品，表达与开心优先。' : '保留数量 / 预算 / 交期，用于匹配适合量产的团队与工序。'
    $('fieldsRow').classList.toggle('personal', personal)
    $('fieldsRow').classList.toggle('batch-mode', !personal)
    $('personalNote').classList.toggle('show', personal)
    const pillHost = $('bridgePill'); if (pillHost) pillHost.outerHTML = bridgePill()
    $('notice').textContent = state.notice || ''
    $('pinBtn').classList.toggle('pinned', state.pinned)
    $('pinBtn').textContent = state.pinned ? '已置顶' : '置顶'
    renderMobile()
}

  // events
  $('swatches').innerHTML = colors.map(color => '<button type="button" class="swatch" data-color="' + color + '" title="画笔颜色 ' + color + '" style="background:' + color + '"></button>').join('')
  $('swatches').addEventListener('click', event => { const target = event.target.closest('.swatch'); if (!target) return; state.color = target.dataset.color; state.eraser = false; render() })
  $('brushSize').addEventListener('input', event => { state.brush = Number(event.target.value) })
  $('eraserBtn').addEventListener('click', () => { state.eraser = !state.eraser; render() })
  $('undoBtn').addEventListener('click', () => {
    const prev = history.pop(); if (!prev) { setNotice('没有可撤销的笔迹'); render(); return }
    const img = new Image(); img.onload = () => { ctx.clearRect(0, 0, board.width, board.height); ctx.drawImage(img, 0, 0) }; img.src = prev
    setNotice('已撤销上一笔'); render()
  })
  $('clearBtn').addEventListener('click', () => { history = [...history, board.toDataURL('image/png')].slice(-8); ctx.fillStyle = '#fffdf9'; ctx.fillRect(0, 0, board.width, board.height); state.hasDrawing = false; state.confirmed = false; setNotice('画板已清空'); render() })
  $('zoomIn').addEventListener('click', () => { state.zoom = Math.min(2, Math.round((state.zoom + 0.25) * 100) / 100); render() })
  $('zoomOut').addEventListener('click', () => { state.zoom = Math.max(0.5, Math.round((state.zoom - 0.25) * 100) / 100); render() })
  $('zoomReset').addEventListener('click', () => { state.zoom = 1; render() })
  $('prompt1').addEventListener('input', event => { readFields(); syncPrompt(event.target.value); render() })
  $('prompt2').addEventListener('input', event => { syncPrompt(event.target.value); render() })
  for (const id of ['titleInput', 'qtyInput', 'budgetInput']) $(id).addEventListener('input', () => { readFields(); state.confirmed = false; render() })
  $('exampleBtn').addEventListener('click', () => { const demo = '我想要一个飞鸟造型的耳机包：紫色棉麻面料、图案刺绣、小嘴巴单独拼接、紫色大圆扣；同时做滴胶亚克力挂件和卡片/标签卡，300 套起，全包。'; $('prompt1').value = demo; $('prompt2').value = demo; $('titleInput').value = '飞鸟耳机包 · 画板概念'; $('qtyInput').value = '300'; $('budgetInput').value = '180'; syncPrompt(demo); readFields(); state.step = 1; setNotice('已填入一只示例，仅作可编辑草稿；也可以清空后写任何创作想法。'); render() })
  $('modePersonal').addEventListener('click', () => { state.purpose = 'personal'; state.confirmed = false; if (state.step === 4) state.step = 3; setNotice('已切换到「个人创作 · 灵感实现」：不要求数量 / 预算 / 交期等生产指标。'); render() })
  $('modeBatch').addEventListener('click', () => { state.purpose = 'batch'; state.confirmed = false; if (state.step === 4) state.step = 3; setNotice('已切换到「小批量生产」：保留数量 / 预算 / 交期，用于匹配量产团队与工序。'); render() })
  $('nextBtn').addEventListener('click', () => { readFields(); const text = $('prompt1').value.trim(); if (!text) { setNotice('请先输入或说出指令。'); render(); return } state.prompt = text; state.step = 2; $('prompt2').value = text; setNotice('进入提示词优化：点击「调用提示词增强优化」，完成后自动生成最终成品。'); render(); setTimeout(() => { void optimize() }, 120) })
  $('optimizeBtn').addEventListener('click', () => { void optimize() })
  $('localExpandBtn').addEventListener('click', () => { void localExpand() })
  $('backToBoard').addEventListener('click', () => goStep(1))
  $('regenSketch').addEventListener('click', () => { void generate(false) })
  $('regenPrompt').addEventListener('click', () => { void generate(true) })
  $('backToOptimize').addEventListener('click', () => { state.step = 2; render() })
  $('confirmBtn').addEventListener('click', confirmArtwork)
  $('backToConfirm').addEventListener('click', () => { state.step = 3; render() })
  $('sendBtn').addEventListener('click', () => { void sendToDSH() })
  $('stepRail').addEventListener('click', event => { const btn = event.target.closest('[data-step]'); if (btn) goStep(Number(btn.dataset.step)) })
  $('progressList').addEventListener('click', event => { const btn = event.target.closest('[data-step]'); if (btn) goStep(Number(btn.dataset.step)) })
  $('downloadPng').addEventListener('click', async () => {
    if (!state.art) return
    const res = await bridge.savePng(state.art, ('概念作品-' + (state.title || '画板创作')).replace(/[\\/:*?"<>|\s]+/g, '-').slice(0, 40))
    if (res && res.ok) setNotice('概念作品已保存：' + res.path); else if (!res || !res.canceled) setNotice('保存失败')
    render()
  })
  $('autoBoldBtn').addEventListener('click', () => {
    state.autoBold = !state.autoBold
    setNotice(state.autoBold ? '自动加粗已开启：提示词中的分段、关键词与数量会以粗体强调。' : '自动加粗已关闭：提示词使用普通字重显示。')
    render()
  })
  $('cancelEnhanceBtn').addEventListener('click', () => {
    if (!state.enhancePending) return
    state.enhancePending = null
    state.source = '即时初稿 · 本地开放扩写（已取消插件精修）'
    setNotice('已取消等待插件精修，保留当前即时初稿；需要时可重新点「调用提示词插件优化」。')
    render()
  })
  $('minBtn').addEventListener('click', () => bridge.minimize())
  $('closeBtn').addEventListener('click', () => bridge.close())
  $('pinBtn').addEventListener('click', async () => { state.pinned = await bridge.togglePin(); state.notice = state.pinned ? '窗口已置顶：会浮在其他窗口上方。' : '已取消置顶。'; render() })
  $('dshBtn').addEventListener('click', () => { void bridge.openDSH(); setNotice('正在唤起 DSH…'); render() })
  $('openDsh2').addEventListener('click', () => { void bridge.openDSH(); setNotice('正在唤起 DSH…'); render() })

  // voice: Windows local offline speech recognition via System.Speech helper (works without internet).
  function handleVoiceEvent(event) {
    if (!event || !event.type) return
    if (event.type === 'ready') {
      state.listening = true
      state.voice = '已就绪 · ' + (event.message || 'Windows 本地离线语音识别') + '，请说出你的创作指令…'
      setNotice('正在听，请说出指令；再点「停止语音」结束。')
      render()
    } else if (event.type === 'speech') {
      state.voice = '听到声音，正在识别…'; render()
    } else if (event.type === 'partial') {
      state.voice = '正在听：' + (event.text || ''); render()
    } else if (event.type === 'final') {
      const text = String(event.text || '').trim()
      if (text) {
        const base = state.prompt.trim()
        const next = base ? base + '\n' + text : text
        $('prompt1').value = next; syncPrompt(next); state.draft = next; state.step = 1
        state.voice = '已转写：' + text + '（可继续说，或再点「停止语音」）'
        setNotice('已转写语音，可继续说话或点击「停止语音」。')
      }
      render()
    } else if (event.type === 'rejected') {
      state.voice = '没听清，请靠近麦克风再说一次…'; render()
    } else if (event.type === 'ended') {
      state.listening = false
      state.voice = '语音识别已结束，可再次点击「语音指令」；也可以直接用文字修改。'
      render()
    } else if (event.type === 'error') {
      state.listening = false
      state.voice = '语音不可用：' + (event.message || '未知错误') + '（也可以点击输入框后按 Win+H 使用系统听写）'
      setNotice(state.voice); render()
    }
  }
  bridge.onVoiceEvent(handleVoiceEvent)
  $('voiceBtn').addEventListener('click', async () => {
    if (state.listening) {
      try { await bridge.stopVoice() } catch (error) {}
      state.listening = false
      state.voice = '已停止语音，可继续说或直接编辑文字。'
      setNotice('已停止语音，文字内容保留。'); render(); return
    }
    state.voice = '正在启动 Windows 本地语音识别…'
    setNotice('正在启动 Windows 本地离线语音识别（无需联网）…'); render()
    try {
      const result = await bridge.startVoice()
      if (result && result.ok) { state.listening = true; render(); return }
      state.listening = false
      state.voice = '本地语音启动失败：' + ((result && result.error) || '不可用') + '。可点击输入框后按 Win+H 使用系统听写。'
      setNotice(state.voice); render()
    } catch (error) {
      state.listening = false
      state.voice = '本地语音启动失败：' + (error && error.message || '不可用') + '。可点击输入框后按 Win+H 使用系统听写。'
      setNotice(state.voice); render()
    }
  })

  // window / bridge
  bridge.windowState().then(info => { state.pinned = Boolean(info && info.alwaysOnTop); render() }).catch(() => {})
  let bridgePoll = null
  async function pollBridge() {
    try {
      const status = await bridge.bridgeStatus()
      if (status) {
        const changed = JSON.stringify(status) !== JSON.stringify(state.bridge)
        state.bridge = status
        if (state.enhancePending && status.lastAck && status.lastAck.id === state.enhancePending.id) {
          if (changed) render()
          await applyEnhanceAck(status.lastAck)
          return
        }
        if (status.lastAck && status.lastAck.id === state.sentId && state.lastAckId !== status.lastAck.id) {
          state.lastAckId = status.lastAck.id
          setNotice(status.lastAck.ok ? 'DSH 已接收桌面画板需求并完成匹配/开工。可以切到 DSH 工作区查看。' : 'DSH 已接收，但处理未完成；请到 DSH 查看提示。')
        }
        if (changed) render()
      }
    } catch (error) {}
  }
  bridge.onBridgeChanged(status => { if (status) { state.bridge = status; render() } })
  bridgePoll = setInterval(pollBridge, 1100); pollBridge()

  // multi-user mobile collaboration: QR session + submissions sorted by submission time
  async function loadMobileInfo() {
    try {
      const info = await bridge.mobileInfo()
      if (info && info.ok) {
        state.mobileInfo = info
        state.mobileSubmissions = mobileSortedList(info.submissions || [])
      } else {
        state.mobileInfo = null
      }
    } catch (error) { state.mobileInfo = null }
    render()
  }
  function loadMobileSubmission(sub) {
    if (!sub || !sub.sketch) return
    const img = new Image()
    img.onload = () => {
      ctx.fillStyle = '#fffdf9'; ctx.fillRect(0, 0, board.width, board.height)
      const scale = Math.min(board.width / img.width, board.height / img.height)
      const w = img.width * scale; const h = img.height * scale
      ctx.drawImage(img, (board.width - w) / 2, (board.height - h) / 2, w, h)
      state.hasDrawing = true
      state.enhancePending = null
      const base = sub.prompt || state.prompt || ''
      $('prompt1').value = base; syncPrompt(base); state.draft = base
      if (!$('titleInput').value.trim()) $('titleInput').value = (sub.nickname || '手机创作者') + ' 的手机共创'
      readFields()
      state.step = 1; state.mobilePreviewId = ''
      setNotice('已载入 ' + (sub.nickname || '手机创作者') + ' 的手机共创（第 ' + sub.order + ' 位）到画板，可继续修改。')
      render()
    }
    img.onerror = () => { setNotice('手机共创图片载入失败'); render() }
    img.src = sub.sketch
  }
  bridge.onMobileSubmitted(payload => {
    if (!payload) return
    if (Array.isArray(payload.submissions)) state.mobileSubmissions = mobileSortedList(payload.submissions)
    if (payload.submission) setNotice('收到手机共创：' + (payload.submission.nickname || '手机创作者') + '（第 ' + payload.submission.order + ' 位）')
    render()
  })
  $('copyMobileUrl').addEventListener('click', async () => {
    const url = state.mobileInfo && state.mobileInfo.url
    if (!url) { setNotice('手机共创地址还没准备好，请稍候。'); render(); return }
    try {
      await navigator.clipboard.writeText(url)
      setNotice('微信创作链接已复制：' + url)
    } catch (error) { setNotice('复制失败，请手动选中链接复制：' + url) }
    render()
  })
  const openQrZoom = () => {
    if (!state.mobileInfo || !state.mobileInfo.qr) { setNotice('微信二维码还在准备中，请稍候。'); render(); return }
    state.qrZoom = true; render()
  }
  $('qrBox').addEventListener('click', openQrZoom)
  $('zoomQrBtn').addEventListener('click', openQrZoom)
  $('qrZoomClose').addEventListener('click', () => { state.qrZoom = false; render() })
  $('qrZoomMask').addEventListener('click', event => { if (event.target === $('qrZoomMask')) { state.qrZoom = false; render() } })
  $('allowFirewallBtn').addEventListener('click', async () => {
    const button = $('allowFirewallBtn')
    if (button.disabled) return
    button.disabled = true; button.textContent = '等待管理员授权…'
    setNotice('正在请求管理员授权以添加 Windows 防火墙入站规则（TCP 17891）；请在弹出的 UAC 提示中选择「是」。'); render()
    try {
      const result = await bridge.allowFirewall()
      if (result && result.ok) setNotice('已添加防火墙规则（TCP 17891 入站）。请用微信重新扫一扫；如仍打不开，多半是 Wi-Fi 设备隔离：请开手机热点，让电脑连接后点「刷新二维码」。')
      else setNotice('未获得防火墙授权：' + ((result && result.error) || 'UAC 已取消或不可用') + '。可以用手机热点让电脑连接后点「刷新二维码」，或手动放行 TCP 17891。')
    } catch (error) { setNotice('添加防火墙规则失败：' + (error && error.message || '未知错误')) }
    button.disabled = false; button.textContent = '允许手机访问（防火墙）'
    render()
  })
  $('refreshMobile').addEventListener('click', async () => {
    try {
      const info = await bridge.refreshMobile()
      if (info && info.ok) {
        state.mobileInfo = info
        state.mobileSubmissions = mobileSortedList(info.submissions || [])
        state.mobilePreviewId = ''
        setNotice('已刷新微信共创二维码；旧二维码已失效，请重新用微信扫一扫。')
      } else { setNotice('刷新二维码失败，请重试。') }
    } catch (error) { setNotice('刷新二维码失败：' + (error && error.message || '未知错误')) }
    render()
  })
  $('mobileList').addEventListener('click', event => {
    const item = event.target.closest('[data-mobile-id]')
    if (!item) return
    state.mobilePreviewId = item.dataset.mobileId
    render()
  })
  $('mobilePreviewClose').addEventListener('click', () => { state.mobilePreviewId = ''; render() })
  $('mobilePreviewLoad').addEventListener('click', () => {
    const sub = mobileSortedList(state.mobileSubmissions).find(item => item.id === state.mobilePreviewId)
    if (sub) loadMobileSubmission(sub)
  })
  loadMobileInfo()

  window.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return
    if (state.qrZoom) { state.qrZoom = false; render(); return }
    if (state.mobilePreviewId) { state.mobilePreviewId = ''; render(); return }
    bridge.close()
  })

  // self-test hook used by `electron . --smoke`
  window.__canvasSelfTest = async () => {
    const wait = ms => new Promise(resolve => setTimeout(resolve, ms))
    const result = {}
    state.zoom = 1; render(); $('zoomIn').click(); $('zoomIn').click(); result.zoom = { label: $('zoomLabel').textContent, stage: $('stage').style.width }
    $('zoomReset').click()
    $('voiceBtn').click(); await wait(2600)
    result.voice = { listening: state.listening, voice: state.voice }
    if (state.listening) { $('voiceBtn').click(); await wait(500) }
    const demo = '我想要一个飞鸟造型的耳机包：紫色棉麻面料、图案刺绣、小嘴巴单独拼接、紫色大圆扣；同时做滴胶亚克力挂件和卡片/标签卡，300 套起，全包。'
    $('prompt1').value = demo; syncPrompt(demo); readFields(); render()
    const rect = board.getBoundingClientRect()
    const send = (type, x, y) => board.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, pointerId: 1, pointerType: 'mouse', buttons: 1 }))
    send('pointerdown', rect.left + 80, rect.top + 80); send('pointermove', rect.left + 200, rect.top + 180); send('pointerup', rect.left + 200, rect.top + 180)
    state.hasDrawing = true
    state.step = 2; $('prompt2').value = demo; render()
    $('localExpandBtn').click()
    await wait(2200)
    result.afterOptimize = { step: state.step, optimized: state.optimized.length, art: Boolean(state.art), mode: state.mode, confirmed: state.confirmed, panels: [1, 2, 3, 4].filter(i => !$('panel' + i).hidden) }
    goStep(4); result.blockedBeforeConfirm = { step: state.step, notice: state.notice }
    $('confirmBtn').click(); await wait(200)
    result.afterConfirm = { step: state.step, confirmed: state.confirmed, sendDisabled: $('sendBtn').disabled }
    $('sendBtn').click(); await wait(900)
    const status = await bridge.bridgeStatus(); result.bridge = status; result.sentId = state.sentId; result.step = state.step; result.notice = state.notice
    return result
  }

  render()
})()
