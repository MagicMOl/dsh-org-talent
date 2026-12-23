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
    listCaseTemplates: async () => [],
    startVoice: async () => ({ ok: false, error: '本地语音仅支持桌面小窗' }), stopVoice: async () => false, onVoiceEvent() { return () => {} },
    mobileInfo: async () => ({ ok: false }), refreshMobile: async () => ({ ok: false }), getMobileSubmissions: async () => [], allowFirewall: async () => ({ ok: false }), diagnoseLan: async () => null, repairLan: async () => null, mobilePublicInfo: async () => ({ ok: false }), startMobilePublic: async () => ({ ok: false }), stopMobilePublic: async () => ({ ok: false }), rotateMobilePublic: async () => ({ ok: false }), onMobilePublicChanged() { return () => {} }, onMobileSubmitted() { return () => {} },
    onBridgeChanged(callback) { return () => {} },
  }
  const state = {
    step: 1, zoom: 1, prompt: '', optimized: '', source: '', title: '', qty: '', budget: '',
    hasDrawing: false, art: '', mode: '', confirmed: false, notice: '', voice: '', listening: false,
    color: '#7c5cbf', brush: 10, brushType: 'ink', eraser: false, generating: false, sending: false,
    canvasMax: false, ref: null, draftStatus: '', restoringDraft: false,
    bridge: { ok: false, pending: 0, lastAck: null }, sentId: '', pinned: false, lastAckId: '',
    autoBold: true,
    purpose: 'personal',
    enhancePending: null,
    enhanceStartedAt: 0,
    mobileInfo: null,
    mobileSubmissions: [],
    mobilePreviewId: '',
    qrZoom: false,
    mobileMode: 'lan',
    publicShare: null,
    lanDiag: null,
    lanAutoRepairTried: false,
    caseTemplates: [],
    caseTemplatesLoaded: false,
    caseOpen: false,
    caseSource: 'board',
    caseColor: 'original',
    caseScale: 1,
    caseOffX: 0,
    caseOffY: 0,
    caseSaving: false,
    caseBoardRev: 0,
    caseMiniHasArt: false,
    caseCurrentArt: null,
  }
  const PALETTE = [
    { name: '深紫', color: '#7c5cbf' }, { name: '丁香紫', color: '#c8a8e9' }, { name: '莓果', color: '#a94a6b' }, { name: '旧玫瑰粉', color: '#b7799a' },
    { name: '玫瑰粉', color: '#d98da9' }, { name: '珊瑚橘', color: '#e07a5f' }, { name: '朱砂', color: '#c94b47' }, { name: '奶油黄', color: '#f2d58c' },
    { name: '月光金', color: '#d29a63' }, { name: '金黄', color: '#e0aa54' }, { name: '赭石', color: '#b5653b' }, { name: '焦糖棕', color: '#8a5a3c' },
    { name: '深棕', color: '#4b3a34' }, { name: '草绿', color: '#7fa650' }, { name: '薄荷绿', color: '#5e927e' }, { name: '松石青', color: '#4f9e9b' },
    { name: '天蓝', color: '#5b9bd5' }, { name: '黛蓝', color: '#3d5a80' }, { name: '暖灰', color: '#8b8580' }, { name: '炭黑', color: '#2f2a28' },
    { name: '奶油白', color: '#fffdf9' },
  ]
  const DRAFT_KEY = 'magic.canvas.draft.v1'
  const brushEngine = window.MagicBrush.createBrushEngine({ getCtx: () => ctx, getState: () => state })
  let draftTimer = null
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
  const UNDO_LIMIT = 50
  let recognition = null
  let artSeq = 0
  const caseImageCache = {}
  let caseArtCache = null
  let caseTintCache = null
  let casePreviewTimer = null
  let casePreviewSeq = 0
  let caseModalSeq = 0
  let caseDrag = null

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
    history = [...history, board.toDataURL('image/png')].slice(-UNDO_LIMIT)
    brushEngine.begin(point)
    pointer = point
    state.hasDrawing = true
  })
  board.addEventListener('pointermove', event => {
    if (!pointer) return
    event.preventDefault()
    const point = drawPoint(event)
    brushEngine.move(point); pointer = point
  })
  const endDraw = () => { if (pointer) { pointer = null; brushEngine.end(); invalidateCasePreview(); scheduleDraftSave() } }
  board.addEventListener('pointerup', endDraw); board.addEventListener('pointercancel', endDraw); board.addEventListener('pointerleave', endDraw)

  const LOCAL_ENHANCE_INTRO = '请围绕下面的想法自由创作，保持开放和随机性，不要套用固定案例、风格、构图或配色：'
  const LOCAL_ENHANCE_OUTRO = '可以从不同角度、材质、叙事或视觉语言展开，给出一个具体而完整的成品方案；鼓励尝试意想不到但自洽的选择，并简单说明你的创作选择。'
  function enhanceLocally(draft) {
    let text = String(draft || '').trim()
    if (!text) return ''
    // 幂等：重复点击优化 / 再次扩写时，先剥掉已有包装，避免提示词被套娃。
    let guard = 0
    while (guard < 5 && text.startsWith(LOCAL_ENHANCE_INTRO)) { text = text.slice(LOCAL_ENHANCE_INTRO.length).trim(); guard += 1 }
    guard = 0
    while (guard < 5 && text.endsWith(LOCAL_ENHANCE_OUTRO)) { text = text.slice(0, -LOCAL_ENHANCE_OUTRO.length).trim(); guard += 1 }
    return [LOCAL_ENHANCE_INTRO, '', text, '', LOCAL_ENHANCE_OUTRO].join('\n')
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
    if (state.enhancePending) {
      setNotice('提示词插件正在精修当前草稿：可先查看即时初稿，或点「取消插件精修」后再重新优化。')
      return false
    }
    if (state.generating) {
      setNotice('正在生成成品，请稍候再优化。')
      return false
    }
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
function publicRemainText() {
  const left = (state.publicShare && state.publicShare.expiresAt || 0) - Date.now()
  if (left <= 0) return '已到期'
  const total = Math.floor(left / 1000)
  return '剩余 ' + String(Math.floor(total / 60)).padStart(2, '0') + ':' + String(total % 60).padStart(2, '0')
}
function renderLanDiag() {
  const el = $('lanDiag')
  if (!el) return
  const isPublic = state.mobileMode === 'public'
  el.hidden = isPublic
  if (isPublic) return
  const d = state.lanDiag
  if (!d) { el.textContent = '局域网自检：等待检查…'; return }
  const fw = d.firewallRuleExists ? '已放行 ✓' : '未放行 ✗'
  const svc = d.selfTest ? '本机服务 ✓' : '本机自检 ✗'
  const ip = d.ip || (state.mobileInfo && state.mobileInfo.ip) || '—'
  const port = d.port || 17891
  let text = '局域网自检：' + svc + ' · 防火墙 ' + fw + ' · 当前地址 ' + ip + ':' + port
  if (!d.firewallRuleExists) text += '。点「局域网一键修复」会自动放行 ' + port + '（需在 UAC 选「是」）。'
  else if (d.selfTest) text += '。本机与防火墙均正常；若微信仍扫不开，多为当前 Wi-Fi 设备隔离，或微信限制 HTTP 私网地址 → 点「局域网扫不开？切公网 HTTPS」自动使用 HTTPS 隧道，或让电脑连接手机热点后刷新二维码。'
  el.textContent = text
}
async function refreshLanDiag(autoRepair = true) {
  try {
    const diag = await bridge.diagnoseLan()
    state.lanDiag = diag || null
    renderMobile()
    if (autoRepair && diag && diag.autoRepair !== false && !diag.firewallRuleExists && !state.lanAutoRepairTried) {
      state.lanAutoRepairTried = true
      setNotice('检测到 Windows 防火墙尚未放行 17891，正在请求管理员授权自动修复…'); render()
      const repaired = await bridge.repairLan()
      if (repaired) state.lanDiag = repaired
      if (repaired && repaired.firewallRuleExists) setNotice('已自动放行局域网防火墙（TCP 17891）。请让手机在同一 Wi-Fi 下重新扫码；若仍打不开，请改用「公网分享 · 任意网络」或手机热点。')
      else setNotice('局域网防火墙自动修复未完成：' + ((repaired && repaired.firewallError) || 'UAC 未授权') + '。可点「局域网一键修复」重试，或直接用「公网分享 · 任意网络」。')
      render()
    }
  } catch (error) { state.lanDiag = null; renderMobile() }
}
function renderMobile() {
  const isPublic = state.mobileMode === 'public'
  const pub = state.publicShare || {}
  const lan = state.mobileInfo
  const ready = isPublic ? Boolean(pub.active && pub.qr) : Boolean(lan && lan.ok && lan.qr)
  $('mobileModeLan').classList.toggle('active', !isPublic)
  $('mobileModePublic').classList.toggle('active', isPublic)
  document.querySelectorAll('.lan-only').forEach(element => { element.hidden = isPublic })
  document.querySelectorAll('.public-only').forEach(element => { element.hidden = !isPublic || !pub.active })
  $('publicGateRow').hidden = !(isPublic && pub.active)
  $('publicSecurity').hidden = !isPublic
  $('qrBox').classList.toggle('ready', ready)
  if (isPublic && pub.starting) {
    $('mobileQr').removeAttribute('src')
    $('mobileUrl').textContent = '正在建立公网安全隧道…'
    $('mobileHint').textContent = '正在建立公网 HTTPS 隧道（优先 localhost.run，失败自动切换 Cloudflare；通常 8–20 秒），请保持联网。'
    $('mobileHelp').textContent = '公网模式只开放手机创作页，不开放 DSH 桥接端口；系统会自动选择当前可用的 HTTPS 隧道。建立成功后会显示 6 位访问口令和 30 分钟倒计时。免费隧道首屏可能较慢（约 10–25 秒），请耐心等待，不要重复刷新。'
    $('qrPlaceholder').textContent = '正在建立公网隧道…'
  } else if (ready) {
    $('mobileQr').src = isPublic ? pub.qr : lan.qr
    $('mobileUrl').textContent = isPublic ? pub.url : lan.url
    $('qrBox').title = '点击放大微信二维码'
    if (isPublic) {
      const providerLabel = pub.providerNote || (pub.provider === 'localhost.run' ? 'localhost.run SSH 备用隧道' : pub.provider === 'cloudflared' ? 'Cloudflare Quick Tunnel' : 'HTTPS 隧道')
      $('mobileHint').textContent = '公网分享已开启（' + providerLabel + '）：用微信扫一扫，任何网络（4G / 5G / 其他 Wi-Fi）都能打开；手机上需输入电脑显示的 6 位访问口令。'
      $('mobileHelp').textContent = '系统自动选择可用 HTTPS 隧道：优先 localhost.run，Cloudflare 被限流时自动切换；两者都走加密 HTTPS。如微信提示外部链接，点「继续访问」；免费隧道首屏可能较慢（约 10–25 秒），请耐心等待，不要重复刷新。把链接和口令一起发给参与者即可；关闭分享或倒计时结束，链接和口令立即失效。'
    } else {
      $('mobileHint').textContent = lan.localOnly
        ? '未检测到局域网 IP。请确认电脑已连接 Wi-Fi / 热点后，点击「刷新二维码」；手机需要与电脑在同一局域网。'
        : '打开微信 → 扫一扫，扫描二维码；在微信里画一画、写一句想法并提交，就会按提交时间出现在这里。'
      $('mobileHelp').textContent = '微信扫一扫打不开？① 手机和电脑连同一 Wi-Fi；② 点「允许手机访问（防火墙）」并在 UAC 选「是」；③ 校园 / 访客 Wi-Fi 可能隔离设备 → 用手机热点让电脑连上后点「刷新二维码」。若微信提示外部链接 / 安全提示，点「继续访问」；也可复制链接发到微信文件传输助手后用微信打开。'
    }
  } else {
    $('mobileQr').removeAttribute('src')
    $('mobileUrl').textContent = isPublic ? '公网分享尚未开启' : '正在准备手机创作地址…'
    $('qrPlaceholder').textContent = isPublic ? '等待开启公网分享' : '正在生成微信二维码…'
    $('qrBox').title = ''
    if (isPublic) {
      $('mobileHint').textContent = pub.error || '公网分享未开启。点击上方「公网分享 · 任意网络」开启，开启后手机无需和电脑连接同一个 Wi-Fi。'
      $('mobileHelp').textContent = '公网模式自动选择可用 HTTPS 隧道（localhost.run ↔ Cloudflare），并需要 6 位访问口令。默认不开启；开启后 30 分钟自动关闭。若自动通道失败，请检查网络后重试，或先用局域网/手机热点。'
    } else {
      $('mobileHint').textContent = '打开微信 → 扫一扫，扫描二维码；在微信里画一画、写一句想法并提交，就会按提交时间出现在这里。'
    }
  }
  if (isPublic && pub.active) {
    $('publicPin').textContent = pub.pin || '------'
    $('publicTimer').textContent = publicRemainText()
    $('publicSubmissions').textContent = '本次 ' + (pub.submissions || 0) + ' / ' + (pub.maxSubmissions || 30) + ' 份'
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
    $('qrZoomImage').src = isPublic ? pub.qr : lan.qr
    $('qrZoomUrl').textContent = isPublic ? pub.url : lan.url
  }
  renderLanDiag()
}

// 图壳适配：银色壳身空白模板 + 原画直接贴图（保留原画线条，只叠加图案，等比居中）
function getCaseTemplate() { return (state.caseTemplates || [])[0] || null }
function caseSourceLabel(source) {
  if (source === 'board') return '我的画板笔迹'
  const id = String(source || '').replace(/^mobile:/, '')
  const sub = (state.mobileSubmissions || []).find(item => item.id === id)
  return sub ? ('手机提交 #' + sub.order + ' · ' + (sub.nickname || '手机创作者')) : '手机提交作品'
}
function miniCaseSource() {
  if (state.hasDrawing) return 'board'
  const list = mobileSortedList(state.mobileSubmissions)
  return list.length ? 'mobile:' + list[list.length - 1].id : ''
}
function caseSourceOptions() {
  const options = []
  if (state.hasDrawing) options.push({ value: 'board', label: '我的画板笔迹' })
  for (const sub of mobileSortedList(state.mobileSubmissions)) {
    options.push({ value: 'mobile:' + sub.id, label: '手机提交 #' + sub.order + ' · ' + (sub.nickname || '手机创作者') })
  }
  if (!options.length) options.push({ value: 'board', label: '我的画板笔迹（还没有画）' })
  return options
}
function caseSourceKey(source) { return source === 'board' ? 'board:' + state.caseBoardRev : String(source || '') }
function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('图片载入失败'))
    img.src = src
  })
}
function extractArtworkFromCanvas(sourceCanvas) {
  const w = sourceCanvas.width; const h = sourceCanvas.height
  const work = document.createElement('canvas'); work.width = w; work.height = h
  const wc = work.getContext('2d', { willReadFrequently: true })
  wc.drawImage(sourceCanvas, 0, 0)
  const pixels = wc.getImageData(0, 0, w, h)
  const d = pixels.data
  const bg = [d[0], d[1], d[2]]
  let minX = w; let minY = h; let maxX = -1; let maxY = -1
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const i = (y * w + x) * 4
      const diff = Math.max(Math.abs(d[i] - bg[0]), Math.abs(d[i + 1] - bg[1]), Math.abs(d[i + 2] - bg[2]))
      if (diff <= 5) { d[i + 3] = 0; continue }
      const alpha = Math.min(255, Math.round((diff - 5) * 255 / 26))
      d[i + 3] = alpha
      if (alpha > 24) {
        if (x < minX) minX = x
        if (x > maxX) maxX = x
        if (y < minY) minY = y
        if (y > maxY) maxY = y
      }
    }
  }
  if (maxX < 0) return null
  const pad = 5
  minX = Math.max(0, minX - pad); minY = Math.max(0, minY - pad)
  maxX = Math.min(w - 1, maxX + pad); maxY = Math.min(h - 1, maxY + pad)
  wc.putImageData(pixels, 0, 0)
  const cw = maxX - minX + 1; const ch = maxY - minY + 1
  const out = document.createElement('canvas'); out.width = cw; out.height = ch
  out.getContext('2d').drawImage(work, minX, minY, cw, ch, 0, 0, cw, ch)
  return out
}
async function loadCaseSourceArt(source) {
  const key = caseSourceKey(source)
  if (caseArtCache && caseArtCache.key === key) return caseArtCache.canvas
  let sourceCanvas = null
  if (source === 'board') {
    if (!state.hasDrawing) return null
    sourceCanvas = board
  } else if (String(source).startsWith('mobile:')) {
    const id = String(source).slice(7)
    const sub = (state.mobileSubmissions || []).find(item => item.id === id)
    if (!sub || !sub.sketch) return null
    const img = await loadImageElement(sub.sketch)
    sourceCanvas = document.createElement('canvas'); sourceCanvas.width = 900; sourceCanvas.height = 560
    const c = sourceCanvas.getContext('2d'); c.fillStyle = '#fffdf9'; c.fillRect(0, 0, 900, 560)
    const scale = Math.min(900 / img.width, 560 / img.height)
    const dw = img.width * scale; const dh = img.height * scale
    c.drawImage(img, (900 - dw) / 2, (560 - dh) / 2, dw, dh)
  } else return null
  const art = extractArtworkFromCanvas(sourceCanvas)
  if (art) caseArtCache = { key, canvas: art }
  return art
}
function tintedCaseArt(art, color) {
  if (!art || !color || color === 'original') return art
  if (caseTintCache && caseTintCache.source === art && caseTintCache.color === color) return caseTintCache.canvas
  const canvas = document.createElement('canvas'); canvas.width = art.width; canvas.height = art.height
  const c = canvas.getContext('2d'); c.drawImage(art, 0, 0)
  c.globalCompositeOperation = 'source-in'; c.fillStyle = color; c.fillRect(0, 0, canvas.width, canvas.height)
  caseTintCache = { source: art, color, canvas }
  return canvas
}
function caseLayout(tpl, art, scaleValue) {
  const safe = tpl.safeArea
  const overlay = tpl.overlay || {}
  const maxW = Math.min(overlay.defaultMaxWidth || 360, safe.width - 24)
  const maxH = Math.min(overlay.defaultMaxHeight || 420, safe.height - 24)
  const fit = Math.min(maxW / art.width, maxH / art.height)
  const w = art.width * fit * scaleValue; const h = art.height * fit * scaleValue
  return { w, h, cx: safe.x + safe.width / 2 + state.caseOffX, cy: safe.y + safe.height / 2 + state.caseOffY }
}
function renderCaseCanvas(target, outWidth, tpl, art, options) {
  const tw = tpl.canvas.width; const th = tpl.canvas.height; const p = outWidth / tw; const outH = Math.round(th * p)
  if (target.width !== outWidth || target.height !== outH) { target.width = outWidth; target.height = outH }
  const c = target.getContext('2d')
  c.clearRect(0, 0, outWidth, outH); c.fillStyle = '#f5f5f4'; c.fillRect(0, 0, outWidth, outH)
  const base = caseImageCache[tpl.id]
  if (base && base.complete && base.naturalWidth) c.drawImage(base, 0, 0, outWidth, outH)
  if (!art) return null
  const layout = caseLayout(tpl, art, options.scale)
  const drawArt = tintedCaseArt(art, options.color || 'original')
  const pa = tpl.printArea
  c.save(); c.beginPath()
  if (typeof c.roundRect === 'function') c.roundRect(pa.x * p, pa.y * p, pa.width * p, pa.height * p, Math.min(pa.radius || 0, pa.width / 2, pa.height / 2) * p)
  else c.rect(pa.x * p, pa.y * p, pa.width * p, pa.height * p)
  c.clip()
  c.drawImage(drawArt, (layout.cx - layout.w / 2) * p, (layout.cy - layout.h / 2) * p, layout.w * p, layout.h * p)
  c.restore()
  return layout
}
function renderCaseUI() {
  const tpl = getCaseTemplate()
  if ($('caseTemplateBadge')) $('caseTemplateBadge').textContent = state.caseTemplates.length ? (state.caseTemplates.length + ' 个壳型') : (state.caseTemplatesLoaded ? '0 个壳型' : '加载中…')
  if (tpl) {
    if ($('caseMiniTitle')) $('caseMiniTitle').textContent = tpl.name || tpl.id
    if ($('caseMiniSub')) $('caseMiniSub').textContent = (tpl.hardware && tpl.hardware.modelHint) || '概念壳型'
    if ($('caseTemplateDesc')) $('caseTemplateDesc').textContent = '当前壳型：' + (tpl.name || tpl.id) + ' · ' + ((tpl.hardware && tpl.hardware.modelHint) || '') + '（图案区 ' + tpl.printArea.width + '×' + tpl.printArea.height + ' px；壳身保留银色）'
    const note = document.querySelector('.case-note')
    if (note) note.textContent = '模板：' + ((tpl.hardware && tpl.hardware.modelHint) || '概念壳型') + ' · ' + ((tpl.hardware && tpl.hardware.material) || '') + ' · 已清空图案的备用壳型'
  }
  if ($('caseMiniEmpty')) $('caseMiniEmpty').hidden = Boolean(state.caseMiniHasArt)
  if ($('caseMiniHint')) {
    const src = miniCaseSource()
    $('caseMiniHint').textContent = src === 'board'
      ? '实时显示：我的画板笔迹（自动裁边、居中贴到银色壳面）。打开后可拖动、缩放、换线稿颜色。'
      : src ? ('实时显示：' + caseSourceLabel(src) + '。打开后可选其他来源、拖动 / 缩放 / 换色。')
        : '还没有可用原画：先在左侧画板上画几笔；手机提交的作品也会出现在这里。'
  }
  if ($('caseMask')) $('caseMask').hidden = !state.caseOpen
  if (state.caseOpen) { renderCaseSources(); syncCaseControls() }
}
function renderCaseSources() {
  const select = $('caseSourceSelect'); if (!select) return
  const options = caseSourceOptions()
  if (!options.some(option => option.value === state.caseSource)) {
    const preferred = miniCaseSource()
    state.caseSource = options.some(option => option.value === preferred) ? preferred : options[0].value
  }
  select.innerHTML = options.map(option => '<option value="' + escapeHtml(option.value) + '">' + escapeHtml(option.label) + '</option>').join('')
  select.value = state.caseSource
}
function syncCaseControls() {
  if ($('caseColorSelect')) $('caseColorSelect').value = state.caseColor
  if ($('caseSourceSelect') && [...$('caseSourceSelect').options].some(option => option.value === state.caseSource)) $('caseSourceSelect').value = state.caseSource
  if ($('caseScaleRange')) $('caseScaleRange').value = String(Math.round(state.caseScale * 100))
  if ($('caseScaleLabel')) $('caseScaleLabel').textContent = Math.round(state.caseScale * 100) + '%'
}
function updateCaseMeta(tpl, art, layout) {
  if ($('caseSourceMeta')) $('caseSourceMeta').textContent = '来源：' + caseSourceLabel(state.caseSource)
  if ($('caseArtBoxMeta')) $('caseArtBoxMeta').textContent = art && layout ? ('原画裁边 ' + art.width + '×' + art.height + ' → 壳面 ' + Math.round(layout.w) + '×' + Math.round(layout.h) + ' px') : '没有可贴图的笔迹'
}
function drawCaseModalFromCurrent() {
  const tpl = getCaseTemplate(); if (!tpl || !state.caseOpen) return
  const art = state.caseCurrentArt
  const layout = renderCaseCanvas($('casePreview'), 600, tpl, art, { scale: state.caseScale, offsetX: state.caseOffX, offsetY: state.caseOffY, color: state.caseColor })
  updateCaseMeta(tpl, art, layout)
  if ($('caseSaveBtn')) $('caseSaveBtn').disabled = !art || state.caseSaving
  if ($('caseSaveStatus') && !art) $('caseSaveStatus').textContent = '这个来源没有可贴图的笔迹（例如只提交了文字）。'
}
async function loadCaseModalArt() {
  const tpl = getCaseTemplate(); if (!tpl || !state.caseOpen) return
  const seq = ++caseModalSeq
  state.caseCurrentArt = null
  renderCaseCanvas($('casePreview'), 600, tpl, null, {})
  $('caseSaveStatus').textContent = '正在读取原画…'
  $('caseSourceMeta').textContent = '来源：' + caseSourceLabel(state.caseSource)
  $('caseArtBoxMeta').textContent = '读取中…'
  $('caseSaveBtn').disabled = true
  let art = null
  try { art = await loadCaseSourceArt(state.caseSource) } catch (error) { art = null }
  if (seq !== caseModalSeq || !state.caseOpen) return
  state.caseCurrentArt = art
  $('caseSaveStatus').textContent = art ? '' : '这个来源没有可贴图的笔迹（例如只提交了文字）。'
  $('caseSaveBtn').disabled = !art || state.caseSaving
  drawCaseModalFromCurrent()
}
async function openCaseAdapt(options = {}) {
  const tpl = getCaseTemplate()
  if (!tpl) { setNotice(state.caseTemplatesLoaded ? '还没有可用壳型模板（case-templates 缺失）。' : '壳型模板还在加载，请稍候再试。'); render(); return }
  if (!state.hasDrawing && !(state.mobileSubmissions || []).length) { setNotice('先在画板上画几笔，或等手机提交作品后再来套壳。'); render(); return }
  state.qrZoom = false; state.mobilePreviewId = ''
  const optionsList = caseSourceOptions()
  let source = options.sourceKey || state.caseSource || miniCaseSource() || 'board'
  if (!optionsList.some(option => option.value === source)) source = miniCaseSource() || optionsList[optionsList.length - 1].value
  state.caseOpen = true; state.caseSource = source; state.caseColor = 'original'
  state.caseScale = 1; state.caseOffX = 0; state.caseOffY = 0; state.caseSaving = false; state.caseCurrentArt = null
  render()
  await loadCaseModalArt()
}
function closeCaseAdapt() {
  if (!state.caseOpen) return
  state.caseOpen = false; state.caseSaving = false; state.caseCurrentArt = null; caseDrag = null; caseModalSeq += 1
  render()
}
function scheduleCasePreview() {
  clearTimeout(casePreviewTimer)
  casePreviewTimer = setTimeout(() => { void refreshCaseMini() }, 170)
}
function invalidateCasePreview() {
  state.caseBoardRev = (state.caseBoardRev || 0) + 1
  caseArtCache = null; caseTintCache = null
  scheduleCasePreview()
}
async function refreshCaseMini() {
  const tpl = getCaseTemplate(); if (!tpl) return
  const base = caseImageCache[tpl.id]
  if (!base || !base.complete || !base.naturalWidth) {
    if (base && !base._caseWaiting) {
      base._caseWaiting = true
      base.addEventListener('load', () => { base._caseWaiting = false; scheduleCasePreview() }, { once: true })
    }
    return
  }
  const src = miniCaseSource()
  const seq = ++casePreviewSeq
  let art = null
  try { art = src ? await loadCaseSourceArt(src) : null } catch (error) { art = null }
  if (seq !== casePreviewSeq) return
  renderCaseCanvas($('caseMini'), 360, tpl, art, { scale: 1, offsetX: 0, offsetY: 0, color: 'original' })
  state.caseMiniHasArt = Boolean(art)
  $('caseMiniEmpty').hidden = Boolean(art)
  renderCaseUI()
}
async function loadCaseTemplates() {
  try {
    const list = await bridge.listCaseTemplates()
    state.caseTemplates = Array.isArray(list) ? list : []
  } catch (error) { state.caseTemplates = [] }
  state.caseTemplatesLoaded = true
  for (const tpl of state.caseTemplates) {
    if (!caseImageCache[tpl.id] && tpl.baseDataUrl) {
      const img = new Image(); img.src = tpl.baseDataUrl; caseImageCache[tpl.id] = img
    }
  }
  renderCaseUI()
  scheduleCasePreview()
}
async function exportCasePng(useModal) {
  if (state.caseSaving) return
  const tpl = getCaseTemplate()
  if (!tpl) { setNotice('还没有可用壳型模板。'); render(); return }
  let art = useModal ? state.caseCurrentArt : await loadCaseSourceArt(miniCaseSource())
  if (!art) {
    const msg = '还没有可贴图的笔迹：先在画板上画几笔，或选择有图画的作品。'
    if (useModal && $('caseSaveStatus')) $('caseSaveStatus').textContent = msg
    setNotice(msg); render(); return
  }
  state.caseSaving = true
  if (useModal) {
    $('caseSaveBtn').disabled = true; $('caseSaveBtn').textContent = '正在渲染 1200×1600 壳图…'
    $('caseSaveStatus').textContent = '正在生成高清壳图并打开保存对话框…'
  } else {
    $('saveCaseQuickBtn').disabled = true; $('saveCaseQuickBtn').textContent = '保存中…'
    setNotice('正在保存图壳适配壳图…'); render()
  }
  try {
    const out = document.createElement('canvas')
    const settings = useModal
      ? { scale: state.caseScale, offsetX: state.caseOffX, offsetY: state.caseOffY, color: state.caseColor }
      : { scale: 1, offsetX: 0, offsetY: 0, color: 'original' }
    renderCaseCanvas(out, 1200, tpl, art, settings)
    const dataUrl = out.toDataURL('image/png')
    const rawName = '图壳适配-' + (tpl.name || '镜面手机壳') + '-' + (state.title || '画板创作')
    const fileName = rawName.replace(/[\\/:*?"<>|\s·]+/g, '-').replace(/-+/g, '-').slice(0, 60)
    const res = await bridge.savePng(dataUrl, fileName)
    if (res && res.ok) {
      state.caseSaving = false
      if (useModal) { state.caseOpen = false; caseModalSeq += 1 }
      else { $('saveCaseQuickBtn').disabled = false; $('saveCaseQuickBtn').textContent = '保存壳图' }
      setNotice('壳图已保存：' + res.path); render()
      return
    }
    if (!res || !res.canceled) {
      const msg = '壳图保存失败：' + ((res && res.error) || '未知错误')
      if (useModal && $('caseSaveStatus')) $('caseSaveStatus').textContent = msg
      setNotice(msg)
    } else if (useModal && $('caseSaveStatus')) $('caseSaveStatus').textContent = '已取消保存。'
  } catch (error) {
    const msg = '壳图保存失败：' + (error && error.message || '未知错误')
    if (useModal && $('caseSaveStatus')) $('caseSaveStatus').textContent = msg
    setNotice(msg)
  }
  state.caseSaving = false
  if (useModal) {
    if ($('caseSaveBtn')) { $('caseSaveBtn').disabled = !state.caseCurrentArt; $('caseSaveBtn').textContent = '保存壳图 PNG（1200×1600）' }
  } else {
    if ($('saveCaseQuickBtn')) { $('saveCaseQuickBtn').disabled = false; $('saveCaseQuickBtn').textContent = '保存壳图' }
    render()
  }
}

  // ---- 1.60.0: palette / brush categories / reference tracing / draft / maximize ----
  function brushDefs() { return (window.MagicBrush && window.MagicBrush.BRUSHES) || [{ id: 'ink', name: '钢笔', icon: '🖊️' }] }
  function brushGroups() { return (window.MagicBrush && window.MagicBrush.BRUSH_GROUPS) || [{ id: 'ink', name: '着墨', ids: ['ink'] }] }
  function brushGroupOf(id) { const groups = brushGroups(); return groups.find(group => group.ids.indexOf(id) !== -1) || groups.find(group => group.id === 'ink') || groups[0] }
  function renderBrushTypes(groupId) {
    const host = $('brushTypes'); if (!host) return
    const group = brushGroups().find(item => item.id === groupId) || brushGroups()[0]
    host.innerHTML = group.ids.map(id => {
      const def = brushDefs().find(item => item.id === id) || { name: id, icon: '🖊️', hint: '' }
      return '<button type="button" class="brush-chip" data-brush="' + id + '" title="' + escapeHtml(def.hint || def.name) + '">' + def.icon + ' ' + escapeHtml(def.name) + '</button>'
    }).join('')
    host.dataset.group = group.id
  }
  function syncBrushUI() {
    for (const sw of document.querySelectorAll('#swatches .swatch')) sw.classList.toggle('active', !state.eraser && sw.dataset.color === state.color)
    const cc = $('customColor')
    if (cc && document.activeElement !== cc && /^#[0-9a-f]{6}$/i.test(state.color)) cc.value = state.color
    const gid = brushGroupOf(state.brushType).id
    if ($('brushTypes') && $('brushTypes').dataset.group !== gid) renderBrushTypes(gid)
    for (const btn of document.querySelectorAll('#brushGroups .brush-group')) btn.classList.toggle('active', btn.dataset.group === gid)
    for (const btn of document.querySelectorAll('#brushTypes .brush-chip')) btn.classList.toggle('active', btn.dataset.brush === state.brushType && !state.eraser)
    const sizeInput = $('brushSize')
    if (sizeInput && document.activeElement !== sizeInput) sizeInput.value = String(state.brush)
    if ($('brushSizeLabel')) $('brushSizeLabel').textContent = String(state.brush)
  }
  function buildPaintTools() {
    $('swatches').innerHTML = PALETTE.map(item => '<button type="button" class="swatch" data-color="' + item.color + '" title="' + escapeHtml(item.name) + ' ' + item.color + '" aria-label="画笔颜色 ' + escapeHtml(item.name) + '" style="background:' + item.color + '"></button>').join('')
    $('brushGroups').innerHTML = brushGroups().map(group => '<button type="button" class="brush-group" data-group="' + group.id + '" title="' + escapeHtml(group.name) + '画笔">' + escapeHtml(group.name) + '</button>').join('')
    const gid = brushGroupOf(state.brushType).id
    renderBrushTypes(gid)
    syncBrushUI()
  }

  function updateRefUI() {
    const ref = state.ref
    const overlay = $('refOverlay')
    const controls = $('refControls')
    if (!ref || !ref.dataUrl) {
      if (overlay) { overlay.hidden = true; overlay.removeAttribute('src'); overlay.dataset.src = '' }
      if (controls) controls.hidden = true
      if ($('refUploadBtn')) $('refUploadBtn').textContent = '上传贴图照着画'
      if ($('refStatus')) $('refStatus').textContent = '未上传 · 参考图只叠加在画布上辅助描摹，不会进入作品'
      return
    }
    if (overlay) {
      if (overlay.dataset.src !== ref.dataUrl) { overlay.src = ref.dataUrl; overlay.dataset.src = ref.dataUrl }
      overlay.hidden = ref.visible === false
      overlay.style.opacity = String(Math.max(0.1, Math.min(0.75, (Number(ref.opacity) || 35) / 100)))
    }
    if (controls) controls.hidden = false
    if ($('refUploadBtn')) $('refUploadBtn').textContent = '更换参考图'
    if ($('refStatus')) $('refStatus').textContent = (ref.name || '参考图') + ' · 仅描摹辅助，不进入作品'
    if ($('refOpacity')) $('refOpacity').value = String(Number(ref.opacity) || 35)
    if ($('refOpacityLabel')) $('refOpacityLabel').textContent = (Number(ref.opacity) || 35) + '%'
    if ($('refToggleBtn')) $('refToggleBtn').textContent = ref.visible === false ? '显示' : '隐藏'
  }
  async function loadReferenceFile(file) {
    if (!file) return
    if (!file.type || !file.type.startsWith('image/')) { setNotice('参考图请选择 JPG / PNG / WebP 图片。'); render(); return }
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(String(reader.result || ''))
        reader.onerror = () => reject(new Error('读取图片失败'))
        reader.readAsDataURL(file)
      })
      const img = await new Promise((resolve, reject) => {
        const im = new Image(); im.onload = () => resolve(im); im.onerror = () => reject(new Error('图片无法解析')); im.src = dataUrl
      })
      const maxDim = 1400
      const naturalW = img.naturalWidth || img.width; const naturalH = img.naturalHeight || img.height
      const scale = Math.min(1, maxDim / Math.max(1, naturalW, naturalH))
      const w = Math.max(1, Math.round(naturalW * scale)); const h = Math.max(1, Math.round(naturalH * scale))
      const off = document.createElement('canvas'); off.width = w; off.height = h
      const octx = off.getContext('2d'); octx.fillStyle = '#ffffff'; octx.fillRect(0, 0, w, h); octx.drawImage(img, 0, 0, w, h)
      let stored = dataUrl
      try { stored = off.toDataURL('image/jpeg', 0.84) } catch (error) {}
      state.ref = { dataUrl: stored, name: file.name || '参考图', opacity: 35, visible: true }
      updateRefUI()
      setNotice('已上传参考图「' + (file.name || '图片') + '」：以半透明叠加在画布上，照着画即可；它只作为描摹辅助，不会进入你的作品或提交。')
      scheduleDraftSave(); render()
    } catch (error) {
      setNotice('参考图上传失败：' + ((error && error.message) || '请换一张 JPG / PNG 图片重试')); render()
    }
  }

  function draftTimeLabel(iso) {
    const date = iso ? new Date(iso) : new Date()
    const safe = Number.isNaN(date.getTime()) ? new Date() : date
    return String(safe.getHours()).padStart(2, '0') + ':' + String(safe.getMinutes()).padStart(2, '0')
  }
  function updateDraftStatus(text, isError) {
    state.draftStatus = text
    const el = $('draftStatus'); if (!el) return
    el.textContent = text
    el.style.color = isError ? '#b91c1c' : ''
  }
  function buildDraftPayload() {
    return {
      v: 1, savedAt: new Date().toISOString(), board: board.toDataURL('image/png'), hasDrawing: Boolean(state.hasDrawing),
      prompt: $('prompt1').value, title: $('titleInput').value, qty: $('qtyInput').value, budget: $('budgetInput').value,
      purpose: state.purpose, color: state.color, brush: state.brush, brushType: state.brushType,
      ref: state.ref ? { dataUrl: state.ref.dataUrl, name: state.ref.name || '参考图', opacity: state.ref.opacity || 35, visible: state.ref.visible !== false } : null,
    }
  }
  function saveDraft(manual) {
    if (state.restoringDraft) return false
    try {
      const payload = buildDraftPayload()
      localStorage.setItem(DRAFT_KEY, JSON.stringify(payload))
      const t = draftTimeLabel(payload.savedAt)
      updateDraftStatus('草稿已暂存 ' + t + (manual ? ' · 手动' : ' · 自动'))
      if (manual) setNotice('已暂存草稿（' + t + '）：关闭或重新打开画板会自动恢复；清空画板后，自动暂存会覆盖它。')
      return true
    } catch (error) {
      updateDraftStatus('暂存失败：本地存储空间不足或被禁用', true)
      if (manual) setNotice('暂存失败：' + ((error && error.message) || '本地存储不可用'))
      return false
    }
  }
  function scheduleDraftSave() {
    if (state.restoringDraft) return
    clearTimeout(draftTimer)
    draftTimer = setTimeout(() => { draftTimer = null; saveDraft(false) }, 500)
  }
  function restoreDraft() {
    let raw = ''
    try { raw = localStorage.getItem(DRAFT_KEY) || '' } catch (error) { return }
    if (!raw) return
    let d = null
    try { d = JSON.parse(raw) } catch (error) { return }
    if (!d || !d.board) return
    const hasContent = Boolean(d.hasDrawing) || Boolean(String(d.prompt || '').trim()) || Boolean(String(d.title || '').trim()) || Boolean(d.ref && d.ref.dataUrl)
    if (!hasContent) return
    state.restoringDraft = true
    const img = new Image()
    img.onload = () => {
      ctx.clearRect(0, 0, board.width, board.height); ctx.drawImage(img, 0, 0)
      state.hasDrawing = Boolean(d.hasDrawing)
      $('prompt1').value = String(d.prompt || ''); syncPrompt(String(d.prompt || ''))
      $('titleInput').value = String(d.title || ''); $('qtyInput').value = String(d.qty || ''); $('budgetInput').value = String(d.budget || '')
      state.purpose = d.purpose === 'batch' ? 'batch' : 'personal'
      state.color = /^#[0-9a-f]{6}$/i.test(String(d.color || '')) ? String(d.color) : '#7c5cbf'
      state.brush = clamp(Number(d.brush) || 10, 2, 50)
      state.brushType = brushDefs().some(item => item.id === d.brushType) ? d.brushType : 'ink'
      state.eraser = false
      state.ref = d.ref && d.ref.dataUrl ? { dataUrl: String(d.ref.dataUrl), name: String(d.ref.name || '参考图'), opacity: clamp(Number(d.ref.opacity) || 35, 10, 75), visible: d.ref.visible !== false } : null
      readFields(); updateRefUI(); state.restoringDraft = false
      render(); scheduleCasePreview()
      const t = draftTimeLabel(d.savedAt)
      setNotice('已恢复上次暂存草稿（' + t + '）：' + (state.hasDrawing ? '画作已回到画板，' : '') + '可继续修改；点「清空」可重新开始。')
      updateDraftStatus('已恢复暂存 ' + t)
    }
    img.onerror = () => { state.restoringDraft = false; updateDraftStatus('上次草稿图片读取失败，已忽略', true) }
    img.src = d.board
  }
  function toggleCanvasMax(force) {
    state.canvasMax = typeof force === 'boolean' ? force : !state.canvasMax
    if (state.canvasMax) state.zoom = 1
    document.body.classList.toggle('canvas-focus', state.canvasMax && state.step === 1)
    setNotice(state.canvasMax ? '已最大化画板：只保留画笔工具与画布，按 Esc 或点「还原画板」退出。' : '已还原画板布局。')
    render()
    if (state.canvasMax) requestAnimationFrame(() => { if (state.canvasMax) render() })
  }

function render() {
    const done = n => n === 1 ? Boolean(state.prompt.trim()) || state.hasDrawing : n === 2 ? Boolean(state.optimized) : n === 3 ? Boolean(state.art) : state.confirmed
    if (state.step !== 1 && state.canvasMax) state.canvasMax = false
    document.body.classList.toggle('canvas-focus', Boolean(state.canvasMax) && state.step === 1)
    $('stepRail').innerHTML = steps.map(item => '<button class="step' + (state.step === item.n ? ' active' : '') + (state.step > item.n || (state.step === 4 && item.n < 4) ? ' done' : '') + '" data-step="' + item.n + '"><span class="num">' + (state.step > item.n ? '✓' : item.n) + '</span><span><b>' + item.label + '</b><small>' + item.hint + '</small></span></button>').join('')
    for (let i = 1; i <= 4; i += 1) $('panel' + i).hidden = state.step !== i
    $('progressList').innerHTML = steps.map(item => '<button class="progress-item' + (state.step === item.n ? ' active' : '') + (done(item.n) ? ' done' : '') + '" data-step="' + item.n + '"><span class="p-dot">' + (done(item.n) ? '✓' : item.n) + '</span><span class="p-copy"><b>' + item.label + '</b><small>' + item.hint + '</small></span></button>').join('')
    const vp = $('viewport')
    if (state.canvasMax && state.step === 1 && vp) {
      const availW = Math.max(320, vp.clientWidth - 16)
      const availH = Math.max(200, vp.clientHeight - 16)
      const fitW = Math.max(320, Math.min(availW, Math.floor(availH * 900 / 560)))
      $('zoomLabel').textContent = '最大化'
      $('stage').style.width = fitW + 'px'
      $('stage').style.minWidth = '0'
    } else {
      $('zoomLabel').textContent = Math.round(state.zoom * 100) + '%'
      $('stage').style.width = Math.round(state.zoom * 100) + '%'
      $('stage').style.minWidth = ''
    }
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
    syncBrushUI(); updateRefUI()
    if ($('maxCanvasBtn')) $('maxCanvasBtn').textContent = state.canvasMax ? '↩ 还原画板' : '⛶ 最大化画板'
    if ($('draftStatus') && state.draftStatus) { $('draftStatus').textContent = state.draftStatus; $('draftStatus').style.color = state.draftStatus.indexOf('失败') === 0 ? '#b91c1c' : '' }
    $('sourceStep2').textContent = sourceLabel()
    $('optimizeBtn').disabled = state.generating || Boolean(state.enhancePending) || !(($('prompt2').value || '').trim())
    $('optimizeBtn').textContent = state.enhancePending ? '提示词插件精修中…' : '调用提示词插件优化'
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
    renderCaseUI()
}

  // events
  buildPaintTools(); updateRefUI()
  $('swatches').addEventListener('click', event => { const target = event.target.closest('.swatch'); if (!target) return; state.color = target.dataset.color; state.eraser = false; render(); scheduleDraftSave() })
  $('customColor').addEventListener('input', event => { state.color = event.target.value; state.eraser = false; render(); scheduleDraftSave() })
  $('brushGroups').addEventListener('click', event => { const btn = event.target.closest('.brush-group'); if (!btn) return; const group = brushGroups().find(item => item.id === btn.dataset.group); if (!group) return; state.brushType = group.ids[0]; state.eraser = false; render(); scheduleDraftSave() })
  $('brushTypes').addEventListener('click', event => { const btn = event.target.closest('.brush-chip'); if (!btn) return; state.brushType = btn.dataset.brush; state.eraser = false; render(); scheduleDraftSave() })
  $('brushSize').addEventListener('input', event => { state.brush = Number(event.target.value); if ($('brushSizeLabel')) $('brushSizeLabel').textContent = String(state.brush); scheduleDraftSave() })
  $('eraserBtn').addEventListener('click', () => { state.eraser = !state.eraser; render(); scheduleDraftSave() })
  $('saveDraftBtn').addEventListener('click', () => { saveDraft(true); render() })
  $('maxCanvasBtn').addEventListener('click', () => { toggleCanvasMax() })
  $('refUploadBtn').addEventListener('click', () => { const input = $('refFile'); if (input) input.click() })
  $('refFile').addEventListener('change', event => { const file = (event.target.files || [])[0]; event.target.value = ''; if (file) void loadReferenceFile(file) })
  $('refOpacity').addEventListener('input', event => { if (!state.ref) return; state.ref.opacity = Number(event.target.value) || 35; updateRefUI(); scheduleDraftSave() })
  $('refToggleBtn').addEventListener('click', () => { if (!state.ref) return; state.ref.visible = state.ref.visible === false; updateRefUI(); scheduleDraftSave() })
  $('refRemoveBtn').addEventListener('click', () => { if (!state.ref) return; state.ref = null; updateRefUI(); setNotice('已移除参考图；你的画作不受影响。'); scheduleDraftSave(); render() })
  $('undoBtn').addEventListener('click', () => {
    const prev = history.pop(); if (!prev) { setNotice('没有可撤销的笔迹'); render(); return }
    const img = new Image(); img.onload = () => { ctx.clearRect(0, 0, board.width, board.height); ctx.drawImage(img, 0, 0); invalidateCasePreview(); scheduleDraftSave() }; img.src = prev
    setNotice('已撤销上一笔'); render()
  })
  $('clearBtn').addEventListener('click', () => { history = [...history, board.toDataURL('image/png')].slice(-UNDO_LIMIT); ctx.fillStyle = '#fffdf9'; ctx.fillRect(0, 0, board.width, board.height); state.hasDrawing = false; state.confirmed = false; setNotice('画板已清空'); invalidateCasePreview(); scheduleDraftSave(); render() })
  $('zoomIn').addEventListener('click', () => { state.zoom = Math.min(2, Math.round((state.zoom + 0.25) * 100) / 100); render() })
  $('zoomOut').addEventListener('click', () => { state.zoom = Math.max(0.5, Math.round((state.zoom - 0.25) * 100) / 100); render() })
  $('zoomReset').addEventListener('click', () => { state.zoom = 1; render() })
  $('prompt1').addEventListener('input', event => { readFields(); syncPrompt(event.target.value); render(); scheduleDraftSave() })
  $('prompt2').addEventListener('input', event => { syncPrompt(event.target.value); render() })
  for (const id of ['titleInput', 'qtyInput', 'budgetInput']) $(id).addEventListener('input', () => { readFields(); state.confirmed = false; render(); scheduleDraftSave() })
  $('exampleBtn').addEventListener('click', () => { const demo = '我想要一个飞鸟造型的耳机包：紫色棉麻面料、图案刺绣、小嘴巴单独拼接、紫色大圆扣；同时做滴胶亚克力挂件和卡片/标签卡，300 套起，全包。'; $('prompt1').value = demo; $('prompt2').value = demo; $('titleInput').value = '飞鸟耳机包 · 画板概念'; $('qtyInput').value = '300'; $('budgetInput').value = '180'; syncPrompt(demo); readFields(); state.step = 1; setNotice('已填入一只示例，仅作可编辑草稿；也可以清空后写任何创作想法。'); render(); scheduleDraftSave() })
  $('modePersonal').addEventListener('click', () => { state.purpose = 'personal'; state.confirmed = false; if (state.step === 4) state.step = 3; setNotice('已切换到「个人创作 · 灵感实现」：不要求数量 / 预算 / 交期等生产指标。'); render(); scheduleDraftSave() })
  $('modeBatch').addEventListener('click', () => { state.purpose = 'batch'; state.confirmed = false; if (state.step === 4) state.step = 3; setNotice('已切换到「小批量生产」：保留数量 / 预算 / 交期，用于匹配量产团队与工序。'); render(); scheduleDraftSave() })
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
    try {
      const publicInfo = await bridge.mobilePublicInfo()
      if (publicInfo && publicInfo.ok) state.publicShare = publicInfo
    } catch (error) {}
    render()
    scheduleCasePreview()
    void refreshLanDiag(true)
  }
  function loadMobileSubmission(sub) {
    if (!sub || !sub.sketch) return
    const img = new Image()
    img.onload = () => {
      history = []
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
      state.ref = null; updateRefUI()
      setNotice('已载入 ' + (sub.nickname || '手机创作者') + ' 的手机共创（第 ' + sub.order + ' 位）到画板，可继续修改。')
      invalidateCasePreview()
      render()
      scheduleDraftSave()
    }
    img.onerror = () => { setNotice('手机共创图片载入失败'); render() }
    img.src = sub.sketch
  }
  bridge.onMobileSubmitted(payload => {
    if (!payload) return
    if (Array.isArray(payload.submissions)) state.mobileSubmissions = mobileSortedList(payload.submissions)
    if (payload.submission) setNotice('收到手机共创：' + (payload.submission.nickname || '手机创作者') + '（第 ' + payload.submission.order + ' 位）')
    render()
    scheduleCasePreview()
  })
  // 自动修复：若实时 IPC 偶发丢失（例如系统休眠、窗口重载），定期向主进程对账手机提交列表。
  let mobileSyncBusy = false
  async function syncMobileSubmissions() {
    if (mobileSyncBusy || state.mobilePreviewId) return
    mobileSyncBusy = true
    try {
      const list = await bridge.getMobileSubmissions()
      if (Array.isArray(list)) {
        const sorted = mobileSortedList(list)
        const sig = items => items.map(item => item.id + ':' + item.order + ':' + item.submittedAt).join('|')
        if (sig(sorted) !== sig(state.mobileSubmissions)) {
          state.mobileSubmissions = sorted
          render()
          scheduleCasePreview()
        }
      }
    } catch (error) {} finally { mobileSyncBusy = false }
  }
  setInterval(() => { void syncMobileSubmissions() }, 3500)
  window.addEventListener('focus', () => { void syncMobileSubmissions() })
  $('copyMobileUrl').addEventListener('click', async () => {
    const isPublic = state.mobileMode === 'public'
    const pub = state.publicShare || {}
    const url = isPublic ? (pub.active ? pub.url : '') : (state.mobileInfo && state.mobileInfo.url)
    if (!url) { setNotice(isPublic ? '公网分享还没开启或已关闭。' : '手机共创地址还没准备好，请稍候。'); render(); return }
    const text = isPublic ? url + '\n访问口令：' + (pub.pin || '') : url
    try {
      await navigator.clipboard.writeText(text)
      setNotice(isPublic ? '公网链接和访问口令已复制；请把两者一起发给参与者。' : '微信创作链接已复制：' + url)
    } catch (error) { setNotice('复制失败，请手动选中链接复制：' + text) }
    render()
  })
  const openQrZoom = () => {
    const isPublic = state.mobileMode === 'public'
    const info = isPublic ? state.publicShare : state.mobileInfo
    if (!info || !info.qr || (isPublic && !info.active)) { setNotice(isPublic ? '公网二维码还没准备好；如显示失败请重新开启公网分享。' : '微信二维码还在准备中，请稍候。'); render(); return }
    state.qrZoom = true; render()
  }
  $('qrBox').addEventListener('click', openQrZoom)
  $('zoomQrBtn').addEventListener('click', openQrZoom)
  $('qrZoomClose').addEventListener('click', () => { state.qrZoom = false; render() })
  $('qrZoomMask').addEventListener('click', event => { if (event.target === $('qrZoomMask')) { state.qrZoom = false; render() } })
  $('allowFirewallBtn').addEventListener('click', async () => {
    const button = $('allowFirewallBtn')
    if (button.disabled) return
    button.disabled = true; button.textContent = '正在自检 / 请求授权…'
    setNotice('正在自检局域网（本机服务 + 防火墙）；如防火墙未放行，请在弹出的 UAC 提示中选择「是」。'); render()
    try {
      let result = await bridge.repairLan()
      if (result) state.lanDiag = result
      if (result && result.firewallRuleExists && result.selfTest) {
        setNotice((result.firewallAttempted ? '已完成局域网修复：' : '局域网自检通过：') + '防火墙已放行 TCP 17891，本机 LAN 服务自检通过。请手机在同一 Wi-Fi 下重新扫码；若微信仍打不开，多为 Wi-Fi 设备隔离或微信对 HTTP 私网地址的限制 → 改用「公网分享 · 任意网络」或手机热点。')
      } else if (result && !result.firewallRuleExists) {
        setNotice('局域网防火墙尚未放行 17891：' + (result.firewallError || 'UAC 未授权或防火墙策略阻止') + '。可再点一次并在 UAC 选「是」，或直接用「公网分享 · 任意网络」。')
      } else {
        setNotice('局域网自检结果：本机 LAN 服务不可达（端口 17891），防火墙 ' + (result && result.firewallRuleExists ? '已放行' : '未放行') + '。请点「刷新二维码」重试，或重启画板。')
      }
    } catch (error) { setNotice('局域网修复失败：' + (error && error.message || '未知错误')) }
    button.disabled = false; button.textContent = '局域网一键修复'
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
    scheduleCasePreview()
    void refreshLanDiag(false)
  })
  $('switchPublicBtn').addEventListener('click', () => {
    const btn = $('mobileModePublic')
    if (btn) btn.click()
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
  // 图壳适配：入口、弹层、拖动、换色、保存
  const openCase = (options = {}) => { void openCaseAdapt(options) }
  $('openCaseTopBtn').addEventListener('click', () => openCase())
  $('openCaseBtn').addEventListener('click', () => openCase())
  $('caseMiniBtn').addEventListener('click', () => openCase())
  $('openCaseFromArt').addEventListener('click', () => openCase())
  $('mobilePreviewCase').addEventListener('click', () => {
    const id = state.mobilePreviewId
    if (!id) return
    state.mobilePreviewId = ''
    openCase({ sourceKey: 'mobile:' + id })
  })
  $('caseCloseBtn').addEventListener('click', closeCaseAdapt)
  $('caseMask').addEventListener('click', event => { if (event.target === $('caseMask')) closeCaseAdapt() })
  $('caseSourceSelect').addEventListener('change', event => {
    state.caseSource = event.target.value; state.caseScale = 1; state.caseOffX = 0; state.caseOffY = 0
    state.caseCurrentArt = null; state.caseSaving = false
    syncCaseControls()
    void loadCaseModalArt()
  })
  $('caseColorSelect').addEventListener('change', event => { state.caseColor = event.target.value; drawCaseModalFromCurrent() })
  $('caseScaleRange').addEventListener('input', event => {
    state.caseScale = Number(event.target.value) / 100
    $('caseScaleLabel').textContent = Math.round(state.caseScale * 100) + '%'
    drawCaseModalFromCurrent()
  })
  $('caseCenterBtn').addEventListener('click', () => { state.caseOffX = 0; state.caseOffY = 0; drawCaseModalFromCurrent() })
  $('caseResetBtn').addEventListener('click', () => { state.caseScale = 1; state.caseOffX = 0; state.caseOffY = 0; syncCaseControls(); drawCaseModalFromCurrent() })
  $('caseSaveBtn').addEventListener('click', () => { void exportCasePng(true) })
  $('saveCaseQuickBtn').addEventListener('click', () => { void exportCasePng(false) })
  const casePreviewCanvas = $('casePreview')
  casePreviewCanvas.addEventListener('pointerdown', event => {
    if (!state.caseOpen || !state.caseCurrentArt) return
    event.preventDefault()
    try { casePreviewCanvas.setPointerCapture(event.pointerId) } catch (error) {}
    caseDrag = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, baseX: state.caseOffX, baseY: state.caseOffY }
    casePreviewCanvas.classList.add('dragging')
  })
  casePreviewCanvas.addEventListener('pointermove', event => {
    if (!caseDrag || !state.caseOpen) return
    event.preventDefault()
    const rect = casePreviewCanvas.getBoundingClientRect()
    const factor = 1200 / Math.max(1, rect.width)
    state.caseOffX = clamp(caseDrag.baseX + (event.clientX - caseDrag.startX) * factor, -380, 380)
    state.caseOffY = clamp(caseDrag.baseY + (event.clientY - caseDrag.startY) * factor, -480, 480)
    drawCaseModalFromCurrent()
  })
  const endCaseDrag = () => {
    if (!caseDrag) return
    caseDrag = null; casePreviewCanvas.classList.remove('dragging')
    if (state.caseOpen) drawCaseModalFromCurrent()
  }
  casePreviewCanvas.addEventListener('pointerup', endCaseDrag); casePreviewCanvas.addEventListener('pointercancel', endCaseDrag)
  // public sharing mode (Cloudflare quick tunnel) with explicit opt-in, PIN and auto-expiry
  $('mobileModePublic').addEventListener('click', async () => {
    const pub = state.publicShare || {}
    if (state.mobileMode === 'public' && (pub.active || pub.starting)) return
    state.mobileMode = 'public'
    state.publicShare = { ...pub, active: false, starting: true, error: '' }
    setNotice('正在建立公网安全隧道（自动选择可用 HTTPS 通道）并确认可访问，请稍候…'); render()
    try {
      const info = await bridge.startMobilePublic()
      if (info) state.publicShare = info
      if (info && info.ok && info.active) setNotice('公网分享已开启：用微信扫一扫二维码（任何网络均可），并输入电脑上显示的 6 位访问口令；30 分钟后自动关闭。')
      else setNotice('公网分享开启失败：' + ((info && info.error) || '未知错误'))
    } catch (error) {
      state.publicShare = { ...(state.publicShare || {}), active: false, starting: false, error: error && error.message || '未知错误' }
      setNotice('公网分享开启失败：' + (error && error.message || '未知错误'))
    }
    render()
  })
  $('mobileModeLan').addEventListener('click', async () => {
    if (state.mobileMode === 'lan') return
    const pub = state.publicShare || {}
    if (pub.active || pub.starting) {
      try { const info = await bridge.stopMobilePublic(); if (info) state.publicShare = info } catch (error) {}
    }
    state.mobileMode = 'lan'; state.qrZoom = false
    setNotice('已切回局域网二维码；公网链接与口令已失效。'); render()
    void refreshLanDiag(false)
  })
  $('publicStopBtn').addEventListener('click', async () => {
    try {
      const info = await bridge.stopMobilePublic()
      state.publicShare = info || { ...(state.publicShare || {}), active: false }
      state.mobileMode = 'lan'; state.qrZoom = false
      setNotice('已关闭公网分享；公网链接与口令立即失效，已切回局域网。')
    } catch (error) { setNotice('关闭公网分享失败：' + (error && error.message || '未知错误')) }
    render()
  })
  $('publicRotateBtn').addEventListener('click', async () => {
    try {
      const info = await bridge.rotateMobilePublic()
      if (info && info.active) {
        state.publicShare = info; state.qrZoom = false
        setNotice('已更换公网链接与 6 位口令；旧二维码和旧口令立即失效，请重新扫码并发送新口令。')
      } else setNotice('更换失败：' + ((info && info.error) || '公网分享未开启'))
    } catch (error) { setNotice('更换失败：' + (error && error.message || '未知错误')) }
    render()
  })
  bridge.onMobilePublicChanged(info => {
    if (!info) return
    state.publicShare = info
    if (!info.active && !info.starting && state.mobileMode === 'public' && info.error && (info.error.includes('到期') || info.error.includes('断开'))) {
      state.mobileMode = 'lan'; state.qrZoom = false
      setNotice(info.error)
    }
    render()
  })
  setInterval(() => {
    if (state.mobileMode === 'public' && state.publicShare && state.publicShare.active) {
      const timer = $('publicTimer'); if (timer) timer.textContent = publicRemainText()
      if (Date.now() >= state.publicShare.expiresAt) {
        state.publicShare = { ...state.publicShare, active: false, qr: '', url: '', pin: '' }
        state.mobileMode = 'lan'; state.qrZoom = false
        setNotice('公网分享已到期，已自动关闭；链接与口令已失效。')
        render()
      }
    }
  }, 1000)
  restoreDraft()
  loadMobileInfo()
  loadCaseTemplates()

  window.addEventListener('resize', () => { if (state.canvasMax) render() })
  window.addEventListener('beforeunload', () => {
    if (draftTimer) { clearTimeout(draftTimer); draftTimer = null }
    saveDraft(false)
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && draftTimer) { clearTimeout(draftTimer); draftTimer = null; saveDraft(false) }
  })
  window.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return
    if (state.caseOpen) { closeCaseAdapt(); return }
    if (state.qrZoom) { state.qrZoom = false; render(); return }
    if (state.mobilePreviewId) { state.mobilePreviewId = ''; render(); return }
    if (state.canvasMax) { toggleCanvasMax(false); return }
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
    await wait(500)
    result.caseAdapt = { templates: state.caseTemplates.length, miniHasArt: state.caseMiniHasArt, templateId: getCaseTemplate() ? getCaseTemplate().id : '' }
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
