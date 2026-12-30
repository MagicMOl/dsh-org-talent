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
    sketchVision: async () => ({ ok: false, error: 'AI 推演仅支持桌面画板。' }),
    bridgeStatus: async () => ({ ok: false, pending: 0 }), sendIntake: async () => ({ ok: false, error: 'bridge unavailable' }),
    openDSH: async () => ({ ok: false }), savePng: async () => ({ ok: false }),
    listCaseTemplates: async () => [],
    startVoice: async () => ({ ok: false, error: '本地语音仅支持桌面小窗' }), stopVoice: async () => false, onVoiceEvent() { return () => {} },
    getMobileSubmissions: async () => [], getMobileTrash: async () => [], jimengStatus: async () => ({ ok: false }), jimengGenerate: async () => ({ ok: false, error: '即梦自动化仅在桌面画板可用' }), jimengCollectLatest: async () => ({ ok: false, error: '即梦自动化仅在桌面画板可用' }), onJimengProgress() { return () => {} }, deleteMobileSubmission: async () => ({ ok: false }), restoreMobileSubmission: async () => ({ ok: false }), emptyMobileTrash: async () => ({ ok: false }), onMobileChanged() { return () => {} }, mobilePublicInfo: async () => ({ ok: false }), startMobilePublic: async () => ({ ok: false }), stopMobilePublic: async () => ({ ok: false }), rotateMobilePublic: async () => ({ ok: false }), onMobilePublicChanged() { return () => {} }, onMobileSubmitted() { return () => {} },
    onBridgeChanged(callback) { return () => {} },
  }
  const state = {
    step: 0, zoom: 1, prompt: '', optimized: '', source: '', title: '', qty: '', budget: '',
    hasDrawing: false, art: '', mode: '', confirmed: false, notice: '', voice: '', listening: false,
    color: '#7c5cbf', brush: 10, brushType: 'ink', eraser: false, generating: false, sending: false,
    canvasMax: false, ref: null, refLibrary: [], refTrash: [], draftStatus: '', restoringDraft: false,
    bridge: { ok: false, pending: 0, lastAck: null }, sentId: '', pinned: false, lastAckId: '',
    autoBold: true,
    purpose: 'personal',
    promptCategory: 'auto', promptGenerator: 'direct', promptMode: 'pattern', promptResult: null, promptCategoryManual: false,
    requirementOriginal: '', requirementOptimized: '', requirementMode: '', requirementGateOpen: true,
    sketchAuto: true, sketchSeq: 0, sketchTimer: null, sketchLoading: false, sketchQueued: false, sketchLastAt: 0, sketchError: '', sketchResult: null,
    mobileSubmissions: [],
    loadedSubmissionDrawing: null, loadedSubmissionSketch: null,
    jimengAuto: true, jimengBusy: false, jimengPending: false, jimengPendingAt: 0, jimengPollTimer: null, jimengStage: '', jimengError: '', jimengOutput: null, jimengRequestId: 0,
    mobileTrash: [],
    mobileTrashOpen: false,
    mobileTrashConfirm: false,
    mobileDeleting: false,
    mobileRestoring: false,
    mobilePreviewId: '',
    qrZoom: false,
    publicShare: null,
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
  // Built-in, white-ground sample artworks for 图壳适配.  The app's normal
  // top-left paper-colour keying removes the white so only the vermilion
  // linework lands on the silver case.
  const CASE_SAMPLE_SOURCES = [
    { id: 'nianhua-xinchun', label: '样例 · 喜上眉梢 · 新春大吉', file: 'case-samples/nianhua-xinchun.png' },
  ]
  const PALETTE = [
    { name: '深紫', color: '#7c5cbf' }, { name: '丁香紫', color: '#c8a8e9' }, { name: '莓果', color: '#a94a6b' }, { name: '旧玫瑰粉', color: '#b7799a' },
    { name: '玫瑰粉', color: '#d98da9' }, { name: '珊瑚橘', color: '#e07a5f' }, { name: '朱砂', color: '#c94b47' }, { name: '奶油黄', color: '#f2d58c' },
    { name: '月光金', color: '#d29a63' }, { name: '金黄', color: '#e0aa54' }, { name: '赭石', color: '#b5653b' }, { name: '焦糖棕', color: '#8a5a3c' },
    { name: '深棕', color: '#4b3a34' }, { name: '草绿', color: '#7fa650' }, { name: '薄荷绿', color: '#5e927e' }, { name: '松石青', color: '#4f9e9b' },
    { name: '天蓝', color: '#5b9bd5' }, { name: '黛蓝', color: '#3d5a80' }, { name: '暖灰', color: '#8b8580' }, { name: '炭黑', color: '#2f2a28' },
    { name: '奶油白', color: '#fffdf9' },
  ]
  const DRAFT_KEY = 'magic.canvas.draft.v1'
  const REF_STAGE_MAX = 6
  const REF_TRASH_MAX = 6
  const brushEngine = window.MagicBrush.createBrushEngine({ getCtx: () => ctx, getState: () => state })
  let draftTimer = null
  let promptCraftTimer = null
  const steps = [
    { n: 0, label: '需求确认', hint: '先说一句 · 优化或原话' },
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
    invalidateSketchVisual()
  })
  board.addEventListener('pointermove', event => {
    if (!pointer) return
    event.preventDefault()
    const point = drawPoint(event)
    brushEngine.move(point); pointer = point
  })
  const endDraw = () => { if (pointer) { pointer = null; brushEngine.end(); state.loadedSubmissionDrawing = null; state.loadedSubmissionSketch = null; invalidateCasePreview(); updateRequirementInference(); sketchOnCanvasChanged(); scheduleDraftSave(); if (state.step === 1) { render(); if (isDirectGenerator() && state.hasDrawing) setNotice('已画好：点「下一步 · 使用画板原图」即可直接使用画板原图（不优化提示词、不消耗即梦积分）。') } } }
  board.addEventListener('pointerup', endDraw); board.addEventListener('pointercancel', endDraw); board.addEventListener('pointerleave', endDraw)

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
    if ($('prompt1').value !== value) $('prompt1').value = value
    if ($('prompt2').value !== value) $('prompt2').value = value
    state.optimized = ''; state.source = ''; state.confirmed = false; state.art = ''; state.mode = ''
    state.promptResult = null
  }
  function requirementText() { return String(state.requirementMode === 'optimized' ? state.requirementOptimized : state.requirementOriginal || '').trim() }
  function paintRequirementContext() {
    const box = $('requirementContext'); const text = $('requirementContextText'); const mode = $('requirementContextMode')
    if (!box || !text || !mode) return
    const value = requirementText()
    box.hidden = !value
    text.textContent = value
    mode.textContent = state.requirementMode === 'optimized' ? '已使用提示词优化版本 · 可修改' : '已使用用户原话 · 可修改'
  }
  function updateRequirementInference() {
    const el = $('requirementInference'); if (!el) return
    if (!state.hasDrawing || !requirementText()) { el.hidden = true; el.textContent = ''; return }
    const analysis = currentDrawingAnalysis()
    const description = analysis && !analysis.empty ? String(analysis.description || '') : ''
    const subject = (description.match(/主体位于[^；]+/) || [''])[0]
    const whitespace = (description.match(/留白[：:][^；]+/) || [''])[0]
    const colors = (description.match(/主要用色[：:][^；]+/) || [''])[0]
    const parts = [subject, colors, whitespace].filter(Boolean)
    el.hidden = false
    el.textContent = '本地画作分析：' + (parts.length ? parts.join(' · ') : description ? description.slice(0, 90) + '…' : '先画几笔，我会结合当前需求辅助理解') + ' · 继续补充细节，最终以你的画面为准。'
  }
  function clearSketchTimer() { if (state.sketchTimer) { clearTimeout(state.sketchTimer); state.sketchTimer = null } }
  function sketchEligible() { return !state.requirementGateOpen && state.hasDrawing && state.step === 1 }
  function captureSketchImage() {
    const off = document.createElement('canvas'); off.width = 360; off.height = 224
    const octx = off.getContext('2d'); octx.fillStyle = '#fffdf9'; octx.fillRect(0, 0, 360, 224)
    octx.drawImage(board, 0, 0, 360, 224)
    return off.toDataURL('image/png')
  }
  function paintSketchShapes(canvas, shapes) {
    if (!canvas) return
    const c = canvas.getContext('2d'); c.save(); c.clearRect(0, 0, canvas.width, canvas.height); c.fillStyle = '#fffdf9'; c.fillRect(0, 0, canvas.width, canvas.height)
    c.scale(canvas.width / 360, canvas.height / 224); c.lineJoin = 'round'; c.lineCap = 'round'
    for (const row of (shapes || [])) {
      const [kind, color, ...args] = row
      c.fillStyle = color; c.strokeStyle = color
      if (kind === 'e') { c.beginPath(); c.ellipse(args[0], args[1], args[2], args[3], 0, 0, Math.PI * 2); c.fill() }
      else if (kind === 'p') { c.beginPath(); c.moveTo(args[0], args[1]); for (let i = 2; i < args.length; i += 2) c.lineTo(args[i], args[i + 1]); c.closePath(); c.fill() }
      else if (kind === 'l') { c.beginPath(); c.lineWidth = args[0]; c.moveTo(args[1], args[2]); for (let i = 3; i < args.length; i += 2) c.lineTo(args[i], args[i + 1]); c.stroke() }
    }
    c.restore()
  }
  function drawSketchPreview(shapes) { paintSketchShapes($('sketchPreview'), shapes) }
  function applySketchToBoard() {
    if (!state.sketchResult || state.sketchLoading) return
    const ok = window.confirm('用这张 AI 推演图覆盖原画板？\n\n原笔迹会先存入「撤销」，可点「撤销」找回。\n推演图会按原画板 900×560 重绘（同一组 AI 图形，更清晰）。')
    if (!ok) return
    try {
      history = [...history, board.toDataURL('image/png')].slice(-UNDO_LIMIT)
      paintSketchShapes(board, state.sketchResult.shapes)
    } catch (error) { setNotice('覆盖原画板失败：' + ((error && error.message) || '本地画布不可用')); return }
    state.hasDrawing = true; state.confirmed = false; state.loadedSubmissionDrawing = null; state.loadedSubmissionSketch = null
    state.sketchSeq += 1; clearSketchTimer(); state.sketchQueued = false
    state.sketchResult = { ...state.sketchResult, applied: true }
    invalidateCasePreview(); updateRequirementInference(); scheduleDraftSave(); render()
    setNotice('已用 AI 推演图覆盖原画板（按 900×560 重绘）；原笔迹已存入撤销历史，可点「撤销」找回。')
  }
  function renderSketchUI() {
    const panel = $('sketchPanel'); if (!panel) return
    const previewPane = $('sketchPreviewPane')
    const visible = !state.requirementGateOpen && state.step === 1
    panel.hidden = !visible
    if (previewPane) previewPane.hidden = !visible
    if (!visible) return
    const toggle = $('sketchAutoToggle'); if (toggle) toggle.checked = Boolean(state.sketchAuto)
    const run = $('sketchRunBtn'); if (run) { run.disabled = state.sketchLoading || !state.hasDrawing; run.textContent = state.sketchLoading ? '推演中…' : '现在推演' }
    const status = $('sketchStatus'); const result = $('sketchResult')
    if (result) result.hidden = !state.sketchResult
    const empty = $('sketchPreviewEmpty')
    if (empty) {
      empty.hidden = Boolean(state.sketchResult)
      empty.textContent = state.sketchLoading ? '正在读取笔迹，构思 AI 推演图…' : state.sketchError ? '推演暂不可用，原画板仍可继续画。' : !state.hasDrawing ? '画几笔，停笔后在这里并排出现 AI 推演图。' : state.sketchQueued ? '已停笔，即将自动推演…' : '点击「现在推演」或继续画几笔。'
    }
    const applyBtn = $('applySketchBtn'); const applyHint = $('sketchApplyHint')
    if (applyBtn) {
      applyBtn.disabled = !state.sketchResult || Boolean(state.sketchResult.applied)
      applyBtn.textContent = state.sketchResult && state.sketchResult.applied ? '已覆盖原画板' : '用推演图覆盖原画板'
    }
    if (applyHint) applyHint.textContent = state.sketchResult && state.sketchResult.applied ? '原笔迹已存入「撤销」；点「撤销」可恢复。' : '覆盖后按 900×560 重绘；原笔迹保留在「撤销」里'
    let message = ''
    if (!state.hasDrawing) message = '先在左侧原画板画几笔；停笔后右侧会出现 AI 语义推测与低清概念图。'
    else if (state.sketchLoading) message = state.sketchQueued ? '画面已更新，等当前推演完成后会自动重推演…' : '正在读取你的笔迹与需求，构思低清概念预览…'
    else if (state.sketchError) message = 'AI 推演失败：' + state.sketchError + '（本地画作分析仍可用）'
    else if (state.sketchResult && state.sketchResult.applied) message = '已将推演图覆盖到原画板（按 900×560 重绘）；原笔迹可点「撤销」找回，继续画会再次推演。'
    else if (state.sketchResult) message = '已推演：模型读到实际画面并给出低清概念预览；可继续画，画面变化后会重新推演。'
    else if (state.sketchQueued) message = '已停笔，约 1.8 秒后自动推演（最短间隔 8 秒）；也可点「现在推演」。'
    else if (!state.sketchAuto) message = '自动推演已关闭；点击「现在推演」可获取 AI 语义推测与低清预览。'
    else message = '画几笔后停笔，模型会结合需求读取画面并推演。'
    if (status) { status.textContent = message; status.dataset.tone = state.sketchError ? 'error' : state.sketchResult ? 'done' : '' }
    if (state.sketchResult) {
      drawSketchPreview(state.sketchResult.shapes)
      if ($('sketchSeen')) $('sketchSeen').textContent = state.sketchResult.seen || '—'
      if ($('sketchIntent')) $('sketchIntent').textContent = state.sketchResult.intent || '—'
      if ($('sketchNext')) $('sketchNext').textContent = state.sketchResult.next || '—'
    }
  }
  function cancelSketchWork() {
    state.sketchSeq += 1; clearSketchTimer(); state.sketchQueued = false
    state.sketchResult = null; state.sketchError = ''
  }
  function invalidateSketchVisual() {
    cancelSketchWork(); renderSketchUI()
  }
  function scheduleSketchInference() {
    clearSketchTimer(); state.sketchQueued = false
    if (!state.sketchAuto || !sketchEligible()) { renderSketchUI(); return }
    state.sketchQueued = true
    const wait = Math.max(1800, 8000 - (Date.now() - state.sketchLastAt))
    state.sketchTimer = setTimeout(() => { state.sketchTimer = null; void runSketchInference() }, wait)
    renderSketchUI()
  }
  function sketchOnCanvasChanged() {
    state.sketchSeq += 1; clearSketchTimer(); state.sketchQueued = false; state.sketchResult = null; state.sketchError = ''
    if (state.sketchAuto && sketchEligible()) scheduleSketchInference(); else renderSketchUI()
  }
  async function runSketchInference() {
    if (!sketchEligible()) { renderSketchUI(); return }
    if (state.sketchLoading) { state.sketchQueued = true; renderSketchUI(); return }
    const seq = ++state.sketchSeq
    clearSketchTimer(); state.sketchQueued = false; state.sketchLoading = true; state.sketchError = ''; state.sketchResult = null
    state.sketchLastAt = Date.now(); state.sketchSeq = seq
    renderSketchUI()
    const image = captureSketchImage()
    const brief = requirementText().slice(0, 2000)
    let payload = null
    try {
      const invoke = bridge.sketchVision || (async () => ({ ok: false, error: 'AI 推演仅支持桌面画板。' }))
      payload = await invoke({ image, brief })
    } catch (error) { payload = { ok: false, error: (error && error.message) || '推演请求失败' } }
    if (seq !== state.sketchSeq || !sketchEligible()) { if (state.sketchLoading) state.sketchLoading = false; if (state.sketchQueued) { state.sketchQueued = false; scheduleSketchInference() } else renderSketchUI(); return }
    state.sketchLoading = false
    if (payload && payload.ok && Array.isArray(payload.shapes) && payload.shapes.length) {
      state.sketchResult = { shapes: payload.shapes, seen: payload.seen || '', intent: payload.intent || '', next: payload.next || '' }
      state.sketchError = ''
      setNotice('AI 已读取当前画作并生成低清概念预览（不是最终成品）；可继续画，停笔后会再次推演。')
    } else {
      state.sketchResult = null
      state.sketchError = (payload && payload.error) || '模型未返回可绘制预览'
    }
    if (state.sketchQueued) { state.sketchQueued = false; scheduleSketchInference() } else render()
  }
  function paintRequirementEntry() {
    const entry = $('requirementEntry'); const input = $('requirementInput'); const card = $('drawCard')
    if (!entry || !input) return
    input.value = state.requirementOriginal || state.prompt || ''
    entry.hidden = !state.requirementGateOpen
    if (state.requirementGateOpen) state.step = 0
    else if (state.step === 0) state.step = 1
    if (card) card.classList.toggle('requirement-confirmed', !state.requirementGateOpen && Boolean(requirementText()))
  }
  function openRequirementGate() {
    cancelSketchWork()
    state.requirementGateOpen = true
    paintRequirementEntry(); paintRequirementContext(); updateRequirementInference(); render()
    const input = $('requirementInput')
    if (input) { if (state.requirementOriginal) input.value = state.requirementOriginal; try { input.focus() } catch (error) {} }
    return true
  }
  function setNotice(text) { state.notice = text; $('notice').textContent = text }

  function goStep(target, options = {}) {
    if (target === 0) return openRequirementGate()
    if (state.requirementGateOpen && target >= 1) { setNotice('请先完成需求确认（或点「先跳过，直接画」），再进入画板与指令。'); state.step = 0; render(); return false }
    if (target === 2 && !state.prompt.trim() && !(state.hasDrawing && isDirectGenerator())) { setNotice('请先输入或说出指令。'); render(); return false }
    if (target === 3 && !state.optimized) { setNotice(isDirectGenerator() ? '请先把画板图直接加载到成品确认。' : '请先完成提示词优化。'); render(); return false }
    if (target === 4 && (!state.confirmed || !state.art)) { setNotice('请先查看最终成品并点击「确认成品」。'); state.step = 3; render(); return false }
    if (target === 1 && state.step === 3 && state.art && options.keepArt) { state.step = 1; render(); return true }
    state.step = target
    if (target !== 1) cancelSketchWork()
    if (target === 1 && state.sketchAuto && state.hasDrawing && !state.sketchResult) scheduleSketchInference()
    if (target === 1) { paintRequirementContext() }
    if (target === 2) {
      if (!$('prompt2').value.trim()) $('prompt2').value = state.prompt || $('prompt1').value
      if (!state.promptResult) { runPromptCraft({ quiet: true }); return true }
    }
    render()
    return true
  }

  // ---- 本地品类提示词引擎（prompt-craft.js）----
  function promptEngine() { return window.MagicPromptCraft || null }
  function promptDraft() { return (($('prompt2') && $('prompt2').value) || state.prompt || '').trim() }
  function initPromptControls() {
    const engine = promptEngine(); const catSel = $('promptCategory'); const genSel = $('promptGenerator')
    if (!engine || !catSel || !genSel) return
    if (!catSel.dataset.built) {
      const groups = []
      engine.CATEGORY_LIST.forEach(c => { if (groups.indexOf(c.group) === -1) groups.push(c.group) })
      let html = '<option value="auto">自动识别（按描述判断品类）</option>'
      for (const group of groups) {
        html += '<optgroup label="' + escapeHtml(group) + '">'
        engine.CATEGORY_LIST.filter(c => c.group === group).forEach(c => { html += '<option value="' + c.id + '">' + escapeHtml(c.name) + '</option>' })
        html += '</optgroup>'
      }
      catSel.innerHTML = html
      genSel.innerHTML = engine.GENERATORS.map(g => '<option value="' + g.id + '">' + escapeHtml(g.name) + '</option>').join('')
      const genSel1 = $('promptGeneratorStep1')
      if (genSel1) genSel1.innerHTML = engine.GENERATORS.map(g => '<option value="' + g.id + '">' + escapeHtml(g.name) + '</option>').join('')
      catSel.dataset.built = '1'
    }
    catSel.value = state.promptCategoryManual ? state.promptCategory : 'auto'
    genSel.value = state.promptGenerator
    const genSel1 = $('promptGeneratorStep1'); if (genSel1) genSel1.value = state.promptGenerator
    if ($('promptMode')) $('promptMode').value = state.promptMode
  }
  function isDirectGenerator() { return state.promptGenerator === 'direct' }
  function clearJimengWait() { state.jimengPending = false; if (state.jimengPollTimer) { clearTimeout(state.jimengPollTimer); state.jimengPollTimer = null } }
  function directModeReset() {
    state.promptResult = null; state.optimized = ''; state.source = '直接使用画板原图 · 未优化提示词'
    state.art = ''; state.mode = ''; state.confirmed = false
    state.jimengError = ''; state.jimengOutput = null; state.jimengStage = ''; state.jimengBusy = false; clearJimengWait()
  }
  function directArtDataUrl() {
    if (!state.hasDrawing) return ''
    if (state.loadedSubmissionSketch) return state.loadedSubmissionSketch
    try { return board.toDataURL('image/png') } catch (error) { return '' }
  }
  function useBoardImageDirect() {
    if (state.jimengBusy || state.jimengPending) { setNotice('即梦正在生成中，请稍候；要直接使用画板图，请等当前任务结束后再选。'); render(); return false }
    const art = directArtDataUrl()
    if (!art) { state.step = 2; directModeReset(); paintPromptResult(); setNotice('画板还没有画作，不能直接使用画板图：请先在画板上画几笔，或载入一张手机投稿；也可以把目标生成器切回即梦 / 豆包 / 通义万相 / 可灵。'); render(); return false }
    directModeReset()
    state.optimized = '直接使用画板原图，不经过提示词优化、不调用 AI 生成器。' + (String(state.prompt || '').trim() ? '\n用户想法：' + String(state.prompt).trim() : '')
    state.source = '画板原图 · 直接使用（未优化提示词）'
    state.art = art; state.mode = '画板原图 · 直接使用'; state.confirmed = false; state.step = 3
    paintPromptResult(); render()
    setNotice('已直接使用画板原图作为最终成品（不经过提示词优化与 AI 生成），并加载到「成品确认」；请查看后点「确认这张成品」。本次不消耗即梦积分。')
    return true
  }
  function paintPromptResult() {
    const res = state.promptResult
    if (!$('promptOutput')) return
    initPromptControls()
    const catSel = $('promptCategory'); const genSel = $('promptGenerator'); const badge = $('promptDetectBadge'); const modeField = $('promptModeField')
    if (catSel) catSel.value = state.promptCategoryManual ? state.promptCategory : 'auto'
    if (genSel) genSel.value = state.promptGenerator
    if ($('promptMode')) $('promptMode').value = state.promptMode
    if (isDirectGenerator()) {
      if (modeField) modeField.hidden = true
      if (badge) badge.textContent = '直接用画板图 · 不优化提示词'
      ;['promptCategoryField', 'promptModeField', 'promptFixedSize', 'promptDraftLabel', 'prompt2', 'promptOutputHead', 'promptOutput', 'promptWhyWrap', 'promptCopyHint', 'promptDrawInfo', 'promptEngineHint', 'optimizeBtn'].forEach(id => { const el = $(id); if (el) el.hidden = true })
      const box = $('directBoardBox'); if (box) box.hidden = false
      if ($('promptOutput')) $('promptOutput').value = ''
      if ($('promptOutputMeta')) $('promptOutputMeta').textContent = ''
      if ($('promptWhy')) $('promptWhy').innerHTML = ''
      if ($('promptCardTitle')) $('promptCardTitle').textContent = '02 · 直接用画板图'
      if ($('promptCardSub')) $('promptCardSub').textContent = '不经过提示词优化、不调用 AI、不消耗即梦积分：把当前画板图（载入手机投稿时优先用原稿）直接加载到「成品确认」'
      renderJimengUI()
      return
    }
    ;['promptCategoryField', 'promptDraftLabel', 'prompt2', 'promptFixedSize', 'promptOutputHead', 'promptOutput', 'promptWhyWrap', 'promptEngineHint'].forEach(id => { const el = $(id); if (el) el.hidden = false })
    const directBox = $('directBoardBox'); if (directBox) directBox.hidden = true
    if ($('promptCopyHint')) $('promptCopyHint').hidden = false
    if ($('promptCardTitle')) $('promptCardTitle').textContent = '02 · 提示词优化'
    if ($('promptCardSub')) $('promptCardSub').textContent = '本地品类引擎：识别手机壳 / 文创，按品类补齐生图要素；不联网、不扫描设备、不等待插件'
    if (modeField) modeField.hidden = !((res && res.category.id === 'phonecase') || (!res && state.promptCategoryManual && state.promptCategory === 'phonecase'))
    if (badge) badge.textContent = res ? (state.promptCategoryManual ? '手动品类 · ' + res.category.name : (res.category.auto ? '自动识别 · ' + res.category.name : '未识别 · 通用文创方案')) : '自动识别'
    if (res) {
      $('promptOutput').value = res.copyText
      $('promptOutputMeta').textContent = res.generator.name + ' · ' + res.category.name + (res.category.id === 'phonecase' ? ' · ' + res.modeName : '') + ' · ' + res.size + ' / ' + res.ratio
      $('promptWhy').innerHTML = res.why.map(item => '<li>' + escapeHtml(item) + '</li>').join('')
      $('promptCopyHint').textContent = '已生成「' + res.category.name + '」提示词：可一键复制完整用法（含正向、负面、文案位、尺寸与套壳约束），也可只复制正向词或负面词。'
    } else {
      $('promptOutput').value = ''
      $('promptOutputMeta').textContent = ''
      $('promptWhy').innerHTML = '<li>写下你的想法后点「重新生成优化提示词」，或由「下一步」自动生成。引擎会先识别手机壳 / 文创品类，再补齐构图、材质工艺、文案位、负面词与目标生成器差异。</li>'
      $('promptCopyHint').textContent = ''
    }
    const drawInfo = $('promptDrawInfo')
    if (drawInfo) {
      if (res && res.drawing) { drawInfo.hidden = false; drawInfo.textContent = '🖼 已结合用户画作：' + res.drawing.description + '（已写入画作依据 / 配色 / 构图）' }
      else { drawInfo.hidden = true; drawInfo.textContent = '' }
    }
    renderJimengUI()
  }
  function analyzeBoardDrawing() {
    const engine = promptEngine()
    if (!engine || typeof engine.analyzePixels !== 'function') return null
    try {
      const bctx = board.getContext('2d', { willReadFrequently: true })
      const img = bctx.getImageData(0, 0, board.width, board.height)
      return engine.analyzePixels(board.width, board.height, img.data)
    } catch (error) { return null }
  }
  function currentDrawingAnalysis() {
    if (!state.hasDrawing) return null
    if (state.loadedSubmissionDrawing && state.loadedSubmissionDrawing.description) return state.loadedSubmissionDrawing
    const drawn = analyzeBoardDrawing()
    return drawn && !drawn.empty ? drawn : null
  }
  function jimengStageText(stage) {
    return ({
      connect: '正在连接即梦桌面端（如未启动会自动打开）…',
      open: '正在打开即梦「图片生成」页…',
      'new-chat': '正在即梦新建图片生成对话…',
      settings: '正在设置即梦参数：3:4 / 1.5K / 1 张…',
      prompt: '正在把优化后的提示词自动写入即梦…',
      reference: '正在把用户画作作为参考图粘贴到即梦…',
      generating: '即梦正在生成成品（排队/生成约 30 秒–5 分钟，请保持即梦窗口打开，不要重复点击）…',
      fetch: '即梦已生成，正在回传原图并转成 1200×1600 成品…',
      done: '即梦成品已回传并加载到「成品确认」。',
      idle: ''
    })[stage] || '正在处理即梦自动化…'
  }
  function renderJimengUI() {
    const res = state.promptResult
    const isJimeng = Boolean(res && res.generator && res.generator.id === 'jimeng')
    const isDirect = isDirectGenerator()
    const busy = Boolean(state.jimengBusy || state.jimengPending)
    const genSel2 = $('promptGenerator'); if (genSel2 && genSel2.value !== state.promptGenerator) genSel2.value = state.promptGenerator
    const genSel1 = $('promptGeneratorStep1'); if (genSel1 && genSel1.value !== state.promptGenerator) genSel1.value = state.promptGenerator
    if ($('step1GenHint')) $('step1GenHint').textContent = isDirect ? '已选「直接用画板图」：不优化提示词、不调用 AI、不消耗即梦积分；点「下一步 · 使用画板原图」直接进入成品确认。' : '选「直接用画板图（不优化提示词）」可跳过优化：不调用 AI、不消耗即梦积分，直接把画板原图加载到「成品确认」。'
    const autoField = $('jimengAutoField'); const toggle = $('jimengAutoToggle')
    if (autoField) autoField.hidden = !isJimeng
    if (toggle) { toggle.checked = Boolean(state.jimengAuto); toggle.disabled = busy }
    const status = $('jimengStatus')
    if (status) {
      let cls = ''; let html = ''
      if (state.jimengBusy) {
        cls = 'busy'; html = '<span class="jimeng-spin"></span><span><b>即梦自动出图中：</b>' + escapeHtml(jimengStageText(state.jimengStage)) + '</span>'
      } else if (state.jimengPending) {
        cls = 'busy'; html = '<span class="jimeng-spin"></span><span><b>即梦已提交生成（已扣积分），仍在排队/生成：</b>画板会在后台自动取回成品并加载到「成品确认」，请保持即梦窗口打开，不要重复点击；也可点「读取即梦当前成品」查看是否已完成。</span>'
      } else if (state.jimengError) {
        cls = 'error'; html = '<span><b>即梦自动生成未完成：</b>' + escapeHtml(state.jimengError) + '</span>'
      } else if (state.jimengOutput) {
        cls = 'done'; html = '<span><b>即梦成品已回传：</b>' + escapeHtml(state.jimengOutput.model || '即梦 AI') + ' · 原图 ' + state.jimengOutput.originalWidth + '×' + state.jimengOutput.originalHeight + ' → 已转 ' + state.jimengOutput.width + '×' + state.jimengOutput.height + (state.jimengOutput.elapsedMs ? ' · 用时约 ' + Math.round(state.jimengOutput.elapsedMs / 1000) + ' 秒' : '') + '；已加载到「成品确认」栏。</span>'
      }
      status.hidden = !html; status.className = 'jimeng-status' + (cls ? ' ' + cls : ''); status.innerHTML = html
    }
    if ($('generateArtBtn')) {
      $('generateArtBtn').disabled = state.generating || busy || (!res && !isDirect)
      $('generateArtBtn').textContent = isDirect ? '下一步 · 使用画板原图' : (isJimeng && state.jimengAuto ? (state.jimengBusy ? '即梦生成中…' : (state.jimengPending ? '即梦生成中（后台等待回传）…' : (state.jimengOutput ? '用即梦重新生成成品' : '用即梦生成成品'))) : '下一步 · 生成概念成品')
    }
    if ($('jimengCollectBtn')) $('jimengCollectBtn').hidden = !(isJimeng && !state.jimengBusy && state.promptResult)
    if ($('optimizeBtn')) $('optimizeBtn').hidden = isDirect
    if ($('jimengCollectBtn')) $('jimengCollectBtn').disabled = Boolean(state.jimengBusy)
    if ($('optimizeBtn')) $('optimizeBtn').disabled = state.generating || busy
    if ($('prompt2')) $('prompt2').disabled = busy
    if ($('promptCategory')) $('promptCategory').disabled = busy
    if ($('promptGenerator')) $('promptGenerator').disabled = busy
    if ($('promptMode')) $('promptMode').disabled = busy
    if ($('backToBoard')) $('backToBoard').disabled = busy
    if ($('nextBtn')) {
      $('nextBtn').disabled = !(Boolean(($('prompt1').value || '').trim()) || (isDirect && state.hasDrawing)) || state.generating || busy
      $('nextBtn').textContent = isDirect ? '下一步 · 使用画板原图' : '下一步 · 优化提示词'
    }
  }
  function applyJimengResult(result) {
    state.jimengOutput = result
    state.art = result.dataUrl
    state.mode = '即梦 AI · ' + (result.model || 'Seedream 5.5') + ' · 即梦生成'
    state.confirmed = false
    state.source = '本地品类引擎（已结合画作） + 即梦桌面端 · ' + (result.model || 'Seedream 5.5') + ' · ' + result.width + '×' + result.height
    state.jimengBusy = false; state.jimengPending = false; state.jimengError = ''; state.jimengStage = 'done'
    if (state.jimengPollTimer) { clearTimeout(state.jimengPollTimer); state.jimengPollTimer = null }
    if (state.step === 2) state.step = 3
    setNotice('已通过即梦生成成品（原图 ' + result.originalWidth + '×' + result.originalHeight + ' → 成品 ' + result.width + '×' + result.height + (result.referenceAttached ? ' · 已用用户画作作参考图' : ' · 文字与画作解析') + (result.isPreview ? ' · 预览图放大' : '') + '），并加载到「成品确认」栏；请查看后点「确认这张成品」。')
    renderJimengUI(); render()
  }
  async function pollJimengPending() {
    if (!state.jimengPending) return
    if (Date.now() - state.jimengPendingAt > 12 * 60 * 1000) {
      state.jimengPending = false; state.jimengPollTimer = null
      state.jimengError = '即梦仍在排队/生成（已后台等待 12 分钟）。请打开即梦窗口查看；稍后可点「读取即梦当前成品」。'
      renderJimengUI(); render(); return
    }
    try {
      const result = await bridge.jimengCollectLatest()
      if (result && result.ok) { applyJimengResult(result); return }
      if (result && result.code === 'JIMENG_BUSY') { state.jimengPollTimer = setTimeout(() => { void pollJimengPending() }, 4500); return }
    } catch (error) {}
    if (state.jimengPending) state.jimengPollTimer = setTimeout(() => { void pollJimengPending() }, 4500)
  }
  async function collectLatestJimeng() {
    if (state.jimengBusy) return
    try {
      const result = await bridge.jimengCollectLatest()
      if (!result || !result.ok) { setNotice('读取即梦当前成品未完成：' + ((result && result.error) || '未知错误')); render(); return }
      applyJimengResult(result)
    } catch (error) { setNotice('读取即梦当前成品失败：' + (error && error.message || '未知错误')); render() }
  }
  async function autoGenerateWithJimeng() {
    const res = state.promptResult
    if (!res || !res.generator || res.generator.id !== 'jimeng') { setNotice('当前目标生成器不是即梦。'); return false }
    if (state.jimengBusy || state.jimengPending) { setNotice('即梦正在生成中，请稍候…'); return false }
    if (state.generating) { setNotice('本地成品正在生成中，请稍候…'); return false }
    if (!res.jimengPrompt) { setNotice('提示词尚未生成完成。'); return false }
    if (state.jimengPollTimer) { clearTimeout(state.jimengPollTimer); state.jimengPollTimer = null }
    const requestId = Date.now()
    state.jimengRequestId = requestId
    state.jimengBusy = true; state.jimengPending = false; state.jimengStage = 'connect'; state.jimengError = ''; state.jimengOutput = null
    renderJimengUI(); render()
    setNotice('正在把优化后的提示词自动送入即梦桌面端并生成 1 张成品（会消耗即梦积分；排队/生成可能约 30 秒–5 分钟），请稍候…')
    try {
      const sketchForJimeng = state.loadedSubmissionSketch || (state.hasDrawing ? board.toDataURL('image/png') : '')
      const result = await bridge.jimengGenerate({ prompt: res.jimengPrompt, drawing: res.drawing || null, sketch: sketchForJimeng, ratio: '3:4', count: 1 })
      if (state.jimengRequestId !== requestId) return false
      if (!result || !result.ok) {
        const code = result && result.code
        if (code === 'JIMENG_TIMEOUT') {
          state.jimengBusy = false; state.jimengPending = true; state.jimengPendingAt = Date.now(); state.jimengError = ''; state.jimengStage = ''
          renderJimengUI(); render()
          setNotice('即梦已提交生成（已扣积分），当前仍在排队/生成；画板会在后台自动取回成品，请保持即梦窗口打开，不要重复点击。')
          void pollJimengPending()
          return false
        }
        state.jimengError = (result && result.error) || '即梦自动生成失败。'
        state.jimengBusy = false; state.jimengStage = 'error'
        renderJimengUI(); render()
        setNotice('即梦自动生成未完成：' + state.jimengError + (code === 'JIMENG_LOGIN_REQUIRED' ? ' 请在即梦窗口登录后点「用即梦重新生成成品」。' : ' 可点「用即梦重新生成成品」重试，或取消勾选自动接入后改用本地概念图。'))
        return false
      }
      applyJimengResult(result)
      return true
    } catch (error) {
      state.jimengBusy = false; state.jimengStage = 'error'; state.jimengError = (error && error.message) || '即梦自动生成异常'
      renderJimengUI(); render()
      setNotice('即梦自动生成失败：' + state.jimengError)
      return false
    }
  }
  function runPromptCraft(options = {}) {
    const engine = promptEngine()
    if (!engine) { setNotice('本地提示词引擎未加载，请重启画板。'); return false }
    if (state.jimengBusy) { setNotice('即梦正在生成中，请稍候…'); return false }
    if (isDirectGenerator()) {
      directModeReset(); paintPromptResult(); render()
      setNotice(state.hasDrawing ? '目标生成器已设为「直接用画板图」：不经过提示词优化；点「下一步 · 使用画板原图」即可把画板图加载到「成品确认」。' : '画板还没有画作，不能直接使用画板图：请先在画板上画几笔，或载入一张手机投稿；也可以把目标生成器切回即梦等 AI 生成器。')
      return true
    }
    const draft = promptDraft() || requirementText()
    const drawing = currentDrawingAnalysis()
    if (!draft && !state.promptCategoryManual && !drawing) {
      setNotice('请先写下一句想法（哪怕只是「做一款手机壳」），或在画板上画几笔；也可以先在上方手动选一个品类。'); render(); return false
    }
    if (draft && $('prompt1').value !== draft) $('prompt1').value = draft
    const res = engine.optimize({
      text: draft,
      category: state.promptCategoryManual ? state.promptCategory : 'auto',
      generator: state.promptGenerator,
      mode: state.promptMode,
      drawing: drawing || undefined,
    })
    state.promptResult = res
    state.prompt = draft; state.draft = draft
    state.optimized = res.copyText
    state.source = '本地品类引擎 · ' + res.category.name + ' · ' + res.generator.name + (res.category.id === 'phonecase' ? ' · ' + res.modeName : '') + (res.drawing ? ' · 已结合画作' : '')
    state.confirmed = false; state.art = ''; state.mode = ''
    state.jimengError = ''; state.jimengOutput = null; state.jimengStage = ''
    state.jimengPending = false; if (state.jimengPollTimer) { clearTimeout(state.jimengPollTimer); state.jimengPollTimer = null }
    paintPromptResult(); render()
    if (!options.quiet) setNotice('已用本地品类引擎生成「' + res.category.name + '」提示词（' + res.generator.name + (res.category.id === 'phonecase' ? ' · ' + res.modeName : '') + (res.drawing ? ' · 已结合用户画作分析' : '') + '）；' + (res.generator.id === 'jimeng' && state.jimengAuto ? '正在自动送入即梦生成成品…' : '可一键复制，或点「下一步 · 生成概念成品」。'))
    if (options.autoJimeng && res.generator.id === 'jimeng' && state.jimengAuto) { void autoGenerateWithJimeng() }
    return true
  }
  async function copyPromptText(text, label) {
    if (!text) { setNotice('还没有可复制的提示词，请先生成。'); return false }
    let ok = false
    try { if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(text); ok = true } } catch (error) {}
    if (!ok) {
      try {
        const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.left = '-9999px'
        document.body.appendChild(ta); ta.select(); ok = document.execCommand('copy'); document.body.removeChild(ta)
      } catch (error) { ok = false }
    }
    if (ok) {
      const hint = $('promptCopyHint'); if (hint) hint.textContent = '已复制' + label + '（' + text.length + ' 字符）；直接粘贴到目标生成器即可。'
      setNotice('已复制' + label + '（' + text.length + ' 字符）；可直接粘贴到即梦 / 豆包 / 通义万相 / 可灵。')
    } else setNotice('复制失败：请点进下方生成结果文本框，手动全选复制。')
    return ok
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
    const alreadyAcked = Boolean(state.bridge.lastAck && state.sentId && state.bridge.lastAck.id === state.sentId)
    if (state.sentId && !alreadyAcked && state.bridge.pending > 0) {
      setNotice('这份成品已经在本机队列里等待 DSH 接收（' + state.sentId + '），不要重复点击；正在打开 DSH 的「组织人才匹配」面板，打开后会自动接收。')
      await bridge.openDSH().catch(() => {})
      render(); return
    }
    state.sending = true; setNotice('正在写入本机桥接队列并打开 DSH…'); render()
    try {
      const autoTitle = String(state.draft || state.optimized || state.prompt || '').slice(0, 48).replace(/\s+/g, ' ').trim() || '画板创作需求'
      const title = String(state.title || '').trim() || autoTitle.slice(0, 28)
      const batch = state.purpose === 'batch'
      const result = await bridge.sendIntake({ title, brief: state.optimized, mode: state.purpose, quantity: batch ? (Number(state.qty) || 300) : 0, budget: batch ? (Number(state.budget) || 180) : 0, artwork: state.art })
      if (!result || !result.ok) throw new Error((result && result.error) || '桥接发送失败')
      state.sentId = result.id
      scheduleBridgeAckChecks()
      setNotice('已写入桥接队列（' + result.id + '），正在打开 DSH 的「组织人才匹配」。DSH 会自动切到该面板并接收；请保持 DSH 运行，不要重复点击发送。')
      await bridge.openDSH().catch(() => {})
    } catch (error) { setNotice('送入 DSH 失败：' + (error && error.message || '未知错误')) } finally { state.sending = false; render() }
  }

  function bridgeLabel() {
    const listening = state.bridge.listening !== false
    if (!state.sentId) return { text: !listening ? ('本地桥接未就绪' + (state.bridge.error ? '：' + state.bridge.error : '（正在重试端口…）')) : (state.bridge.ok ? '桥接已就绪 · 127.0.0.1:' + (state.bridge.port || 17890) : '桥接等待中'), cls: listening ? '' : 'wait' }
    if (state.bridge.lastAck && state.bridge.lastAck.id === state.sentId) return { text: state.bridge.lastAck.ok ? 'DSH 已接收 · 正在/已完成匹配与开工 ✓' : 'DSH 已接收，但处理未完成，请查看 DSH 提示', cls: state.bridge.lastAck.ok ? 'ok' : 'wait' }
    if (!listening) return { text: '已写入本机队列，但本地桥接端口尚未就绪（正在自动重试端口）；恢复后 DSH 会自动接收', cls: 'wait' }
    if (state.bridge.pending > 0) return { text: '已送出，等待 DSH 接收（会自动切到「组织人才匹配」面板，请勿重复点击）', cls: 'wait' }
    return { text: '已送出 · 等待 DSH 接收', cls: 'wait' }
  }
function bridgePill() { const info = bridgeLabel(); return '<span class="bridge-pill ' + info.cls + '">' + info.text + '</span>' }

function mobileSortedList(list) {
  return [...(list || [])].sort((a, b) => new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime() || (Number(a.seq) || 0) - (Number(b.seq) || 0))
}
function mobileTrashSorted(list) {
  return [...(list || [])].sort((a, b) => new Date(b.deletedAt || 0).getTime() - new Date(a.deletedAt || 0).getTime() || (Number(b.seq) || 0) - (Number(a.seq) || 0))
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
function publicProviderLabel(pub) {
  const p = pub || {}
  return p.providerNote || (p.provider === 'localhost.run' ? 'localhost.run SSH 隧道' : p.provider === 'cloudflared' ? 'Cloudflare Quick Tunnel' : '公网 HTTPS 隧道')
}
function renderMobile() {
  const pub = state.publicShare || {}
  const active = Boolean(pub.active && pub.qr)
  const starting = Boolean(pub.starting)
  $('qrBox').classList.toggle('ready', active)
  $('publicGateRow').hidden = !active
  $('publicSecurity').hidden = !(active || starting)
  $('publicStartBtn').hidden = active || starting
  $('publicRotateBtn').hidden = !active
  $('publicStopBtn').hidden = !active
  $('zoomQrBtn').hidden = !active
  $('copyMobileUrl').hidden = !active
  if (starting) {
    $('mobileQr').removeAttribute('src')
    $('mobileUrl').textContent = '正在建立公网 HTTPS 隧道…'
    $('mobileHint').textContent = '正在建立公网 HTTPS 隧道（优先 localhost.run，失败自动切换 Cloudflare；通常 8–20 秒），请保持联网。'
    $('mobileHelp').textContent = '手机页只通过加密 HTTPS 公网隧道开放，手机无需与电脑处于同一网络。建立成功后会显示 6 位访问口令与 30 分钟倒计时；免费隧道首屏约 10–25 秒，请耐心等待，不要重复刷新。'
    $('qrPlaceholder').textContent = '正在建立公网隧道…'
    $('qrBox').title = ''
  } else if (active) {
    $('mobileQr').src = pub.qr
    $('mobileUrl').textContent = pub.url
    $('qrBox').title = '点击放大微信二维码'
    $('mobileHint').textContent = '公网分享已开启（' + publicProviderLabel(pub) + '）：用微信扫一扫，任何网络（4G / 5G / 其他 Wi-Fi）都能打开；手机上需输入电脑显示的 6 位访问口令。'
    $('mobileHelp').textContent = '默认使用公网 HTTPS 分享，手机无需与电脑处于同一网络。系统优先 localhost.run，Cloudflare 限流时自动切换；如微信提示外部链接，点「继续访问」；免费隧道首屏约 10–25 秒，请耐心等待，不要重复刷新。把链接和口令一起发给参与者即可；关闭分享或倒计时结束立即失效。'
    $('qrPlaceholder').textContent = ''
  } else {
    $('mobileQr').removeAttribute('src')
    $('mobileUrl').textContent = pub.error ? '公网分享尚未就绪' : '尚未开启公网分享'
    $('qrPlaceholder').textContent = pub.error ? '点「开启公网分享」重试' : '点击「开启公网分享」生成微信二维码'
    $('qrBox').title = ''
    $('mobileHint').textContent = pub.error || '手机共创默认使用公网 HTTPS 分享（手机无需与电脑处于同一网络）。点「开启公网分享 · 生成微信二维码」即可开始。'
    $('mobileHelp').textContent = '开启后会生成临时 HTTPS 链接与 6 位访问口令，30 分钟自动关闭；仅开放手机创作页，不开放 DSH 桥接与电脑文件。若自动通道暂时不可用，请稍后重试。'
  }
  if (active) {
    $('publicPin').textContent = pub.pin || '------'
    $('publicTimer').textContent = publicRemainText()
    $('publicSubmissions').textContent = '本次 ' + (pub.submissions || 0) + ' / ' + (pub.maxSubmissions || 30) + ' 份'
  } else {
    $('publicPin').textContent = '------'
    $('publicTimer').textContent = ''
    $('publicSubmissions').textContent = ''
  }
  const list = mobileSortedList(state.mobileSubmissions)
  const trash = mobileTrashSorted(state.mobileTrash || [])
  $('mobileCount').textContent = list.length + ' 份'
  $('mobileList').innerHTML = list.length
    ? list.map(sub => '<div class="mobile-item-row">' +
        '<button type="button" class="mobile-item" data-mobile-id="' + escapeHtml(sub.id) + '">' +
        '<span class="mobile-thumb"><img src="' + sub.sketch + '" alt="' + escapeHtml(sub.nickname) + ' 的手机共创"></span>' +
        '<span class="mobile-item-body"><span class="mobile-item-top"><b>#' + sub.order + ' · ' + escapeHtml(sub.nickname || '手机创作者') + '</b><time>' + escapeHtml(mobileTime(sub.submittedAt)) + '</time></span>' +
        '<span class="mobile-item-prompt">' + escapeHtml(sub.prompt || '（只画了画，没有写文字）') + '</span></span></button>' +
        '<button type="button" class="mobile-item-del" data-mobile-delete="' + escapeHtml(sub.id) + '" title="删除这份投稿（可在最近删除里恢复）" aria-label="删除 ' + escapeHtml(sub.nickname || '手机创作者') + ' 的投稿">删除</button>' +
        '</div>').join('')
    : '<div class="mobile-empty">' + (trash.length ? '当前显示的手机投稿为空；「最近删除」里有 ' + trash.length + ' 份可恢复。' : '还没有手机提交。点击「开启公网分享 · 生成微信二维码」，用微信扫一扫后画完提交，就会按提交时间出现在这里。') + '</div>'
  if ($('mobileTrashToggle')) {
    $('mobileTrashToggle').hidden = trash.length === 0
    $('mobileTrashToggle').textContent = (state.mobileTrashOpen ? '收起最近删除' : '最近删除') + '（' + trash.length + '）'
    $('mobileTrashToggle').classList.toggle('active', Boolean(state.mobileTrashOpen && trash.length))
  }
  const trashOpen = Boolean(state.mobileTrashOpen && trash.length)
  $('mobileTrashPanel').hidden = !trashOpen
  if (trashOpen) {
    $('mobileTrashEmpty').textContent = state.mobileTrashConfirm ? '确认清空？' : '清空已删除'
    $('mobileTrashEmpty').classList.toggle('mobile-trash-empty-confirm', Boolean(state.mobileTrashConfirm))
    $('mobileTrashList').innerHTML = trash.map(item => '<div class="mobile-trash-item" data-trash-id="' + escapeHtml(item.id) + '">' +
      '<span class="mobile-trash-thumb"><img src="' + item.sketch + '" alt="已删除投稿缩略图"></span>' +
      '<span class="mobile-trash-body"><b>#' + escapeHtml(String(item.order || '—')) + ' · ' + escapeHtml(item.nickname || '手机创作者') + '</b><span>' + escapeHtml(item.prompt || '（只画了画，没有写文字）') + '</span><small>提交 ' + escapeHtml(mobileTime(item.submittedAt)) + ' · 删除 ' + escapeHtml(mobileTime(item.deletedAt)) + '</small></span>' +
      '<button type="button" class="mini-btn mobile-trash-restore" data-mobile-restore="' + escapeHtml(item.id) + '" title="恢复这份投稿到原提交时间顺序">恢复</button></div>').join('')
  }
  const preview = list.find(item => item.id === state.mobilePreviewId)
  $('mobilePreview').hidden = !preview
  if (!preview && state.mobilePreviewId) state.mobilePreviewId = ''
  if (preview) {
    $('mobilePreviewTitle').textContent = '#' + preview.order + ' · ' + (preview.nickname || '手机创作者')
    $('mobilePreviewMeta').textContent = mobileTime(preview.submittedAt) + ' 提交'
    $('mobilePreviewArt').innerHTML = '<img src="' + preview.sketch + '" alt="手机共创作品">'
    $('mobilePreviewPrompt').textContent = preview.prompt || '（只画了画，没有写文字）'
  }
  const zoomOpen = Boolean(state.qrZoom && active)
  $('qrZoomMask').hidden = !zoomOpen
  if (zoomOpen) {
    $('qrZoomImage').src = pub.qr
    $('qrZoomUrl').textContent = pub.url
  }
}

// 图壳适配：银色壳身空白模板 + 原画直接贴图（保留原画线条，只叠加图案，等比居中）
function getCaseTemplate() { return (state.caseTemplates || [])[0] || null }
function caseSourceLabel(source) {
  if (source === 'board') return '我的画板笔迹'
  if (String(source).startsWith('sample:')) {
    const sample = CASE_SAMPLE_SOURCES.find(item => 'sample:' + item.id === source)
    if (sample) return sample.label
  }
  const id = String(source || '').replace(/^mobile:/, '')
  const sub = (state.mobileSubmissions || []).find(item => item.id === id)
  return sub ? ('手机提交 #' + sub.order + ' · ' + (sub.nickname || '手机创作者')) : '手机提交作品'
}
function miniCaseSource() {
  if (state.hasDrawing) return 'board'
  const list = mobileSortedList(state.mobileSubmissions)
  if (list.length) return 'mobile:' + list[list.length - 1].id
  return CASE_SAMPLE_SOURCES.length ? 'sample:' + CASE_SAMPLE_SOURCES[0].id : ''
}
function caseSourceOptions() {
  const options = []
  if (state.hasDrawing) options.push({ value: 'board', label: '我的画板笔迹' })
  for (const sub of mobileSortedList(state.mobileSubmissions)) {
    options.push({ value: 'mobile:' + sub.id, label: '手机提交 #' + sub.order + ' · ' + (sub.nickname || '手机创作者') })
  }
  for (const sample of CASE_SAMPLE_SOURCES) {
    options.push({ value: 'sample:' + sample.id, label: sample.label })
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
  } else if (String(source).startsWith('sample:')) {
    const sample = CASE_SAMPLE_SOURCES.find(item => 'sample:' + item.id === source)
    if (!sample) return null
    const img = await loadImageElement(sample.file)
    sourceCanvas = document.createElement('canvas')
    sourceCanvas.width = img.naturalWidth || img.width
    sourceCanvas.height = img.naturalHeight || img.height
    sourceCanvas.getContext('2d').drawImage(img, 0, 0)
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
  if (!state.hasDrawing && !(state.mobileSubmissions || []).length && !CASE_SAMPLE_SOURCES.length) { setNotice('先在画板上画几笔，或等手机提交作品后再来套壳。'); render(); return }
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

  function refShortName(name) { const text = String(name || '参考图'); return text.length > 16 ? text.slice(0, 14) + '…' : text }
  function normalizeRefItem(raw) {
    if (!raw || typeof raw !== 'object' || !raw.dataUrl) return null
    return {
      id: String(raw.id || ('ref-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6))),
      dataUrl: String(raw.dataUrl), name: String(raw.name || '参考图'),
      opacity: clamp(Number(raw.opacity) || 35, 10, 75), visible: raw.visible !== false,
    }
  }
  function renderRefTray() {
    const row = $('refTrayRow'); if (!row) return
    const lib = state.refLibrary || []; const trash = state.refTrash || []
    row.hidden = lib.length === 0 && trash.length === 0
    if ($('refTray')) $('refTray').innerHTML = lib.map(item => {
      const active = Boolean(state.ref && state.ref.id === item.id)
      return '<div class="ref-thumb-wrap' + (active ? ' active' : '') + '" data-ref-id="' + escapeHtml(item.id) + '">' +
        '<button type="button" class="ref-thumb" data-ref-action="select" data-ref-id="' + escapeHtml(item.id) + '" title="点击设为当前描摹参考">' +
        '<img src="' + item.dataUrl + '" alt="' + escapeHtml(item.name) + '"><span class="ref-thumb-name">' + escapeHtml(refShortName(item.name)) + '</span></button>' +
        '<button type="button" class="ref-thumb-del" data-ref-action="delete" data-ref-id="' + escapeHtml(item.id) + '" title="删除这张参考图（进入「已删除 · 可恢复」）" aria-label="删除参考图 ' + escapeHtml(item.name) + '">×</button></div>'
    }).join('')
    if ($('refTrashGroup')) $('refTrashGroup').hidden = trash.length === 0
    if ($('refTrash')) $('refTrash').innerHTML = trash.map(item =>
      '<div class="ref-thumb-wrap" data-ref-id="' + escapeHtml(item.id) + '">' +
        '<span class="ref-thumb"><img src="' + item.dataUrl + '" alt="' + escapeHtml(item.name) + '"><span class="ref-thumb-name">' + escapeHtml(refShortName(item.name)) + '</span></span>' +
        '<button type="button" class="ref-thumb-restore" data-ref-action="restore" data-ref-id="' + escapeHtml(item.id) + '" title="恢复这张参考图到暂存区">恢复</button></div>'
    ).join('')
  }
  function updateRefUI() {
    const ref = state.ref
    const lib = state.refLibrary || []; const trash = state.refTrash || []
    const overlay = $('refOverlay')
    const controls = $('refControls')
    if (!ref || !ref.dataUrl) {
      if (overlay) { overlay.hidden = true; overlay.removeAttribute('src'); overlay.dataset.src = '' }
      if (controls) controls.hidden = true
      if ($('refUploadBtn')) $('refUploadBtn').textContent = lib.length ? '＋ 再传一张参考图' : '上传贴图照着画'
      if ($('refStatus')) $('refStatus').textContent = lib.length
        ? '未选中当前参考图 · 点下方缩略图选择'
        : (trash.length ? '当前无启用参考图 · 已删除 ' + trash.length + ' 张可恢复（暂存区随草稿保留）' : '未上传 · 参考图只叠加在画布上辅助描摹，不会进入作品')
      renderRefTray()
      return
    }
    if (overlay) {
      if (overlay.dataset.src !== ref.dataUrl) { overlay.src = ref.dataUrl; overlay.dataset.src = ref.dataUrl }
      overlay.hidden = ref.visible === false
      overlay.style.opacity = String(Math.max(0.1, Math.min(0.75, (Number(ref.opacity) || 35) / 100)))
    }
    if (controls) controls.hidden = false
    if ($('refUploadBtn')) $('refUploadBtn').textContent = '＋ 再传一张参考图'
    if ($('refStatus')) $('refStatus').textContent = '当前：' + refShortName(ref.name) + ' · 暂存 ' + lib.length + ' 张' + (trash.length ? ' · 可恢复 ' + trash.length + ' 张' : '') + ' · 仅描摹辅助，不进入作品'
    if ($('refOpacity')) $('refOpacity').value = String(Number(ref.opacity) || 35)
    if ($('refOpacityLabel')) $('refOpacityLabel').textContent = (Number(ref.opacity) || 35) + '%'
    if ($('refToggleBtn')) $('refToggleBtn').textContent = ref.visible === false ? '显示' : '隐藏'
    renderRefTray()
  }
  function selectReference(id) {
    const item = (state.refLibrary || []).find(entry => entry.id === id); if (!item) return false
    state.ref = item; updateRefUI(); setNotice('已切换当前参考图：「' + refShortName(item.name) + '」。'); scheduleDraftSave(); render(); return true
  }
  function deleteReference(id) {
    const lib = state.refLibrary || []; const idx = lib.findIndex(entry => entry.id === id); if (idx < 0) return false
    const item = lib[idx]; const nextLib = lib.slice(); nextLib.splice(idx, 1)
    let trash = (state.refTrash || []).filter(entry => entry.id !== id); trash.push(item); if (trash.length > REF_TRASH_MAX) trash = trash.slice(-REF_TRASH_MAX)
    state.refLibrary = nextLib; state.refTrash = trash
    if (state.ref && state.ref.id === id) state.ref = nextLib.length ? nextLib[Math.min(idx, nextLib.length - 1)] : null
    updateRefUI(); setNotice('已从参考图暂存区删除「' + refShortName(item.name) + '」；可在「已删除 · 可恢复」里点「恢复」找回（删除/恢复都会随草稿暂存）。'); scheduleDraftSave(); render(); return true
  }
  function restoreReference(id) {
    const trash = state.refTrash || []; const idx = trash.findIndex(entry => entry.id === id); if (idx < 0) return false
    if ((state.refLibrary || []).length >= REF_STAGE_MAX) { setNotice('参考图暂存区已满（最多 ' + REF_STAGE_MAX + ' 张），请先删除一张不需要的参考图后再恢复。'); render(); return false }
    const item = trash[idx]
    state.refTrash = trash.filter(entry => entry.id !== id); state.refLibrary = [...(state.refLibrary || []), item]; state.ref = item
    updateRefUI(); setNotice('已恢复参考图「' + refShortName(item.name) + '」到暂存区，并设为当前描摹参考。'); scheduleDraftSave(); render(); return true
  }
  async function loadReferenceFile(file) {
    if (!file) return
    if (!file.type || !file.type.startsWith('image/')) { setNotice('参考图请选择 JPG / PNG / WebP 图片。'); render(); return }
    if ((state.refLibrary || []).length >= REF_STAGE_MAX) { setNotice('参考图暂存区最多暂存 ' + REF_STAGE_MAX + ' 张，请先删除不需要的参考图再上传。'); render(); return }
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
      const item = normalizeRefItem({ dataUrl: stored, name: file.name || '参考图', opacity: 35, visible: true })
      state.refLibrary = [...(state.refLibrary || []), item]; state.ref = item
      updateRefUI()
      setNotice('已上传参考图「' + refShortName(item.name) + '」到暂存区（' + state.refLibrary.length + '/' + REF_STAGE_MAX + '）：当前已叠加在画布上；点缩略图可切换，× 删除后可恢复。它只作为描摹辅助，不会进入你的作品或提交。')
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
      promptGenerator: state.promptGenerator, generatorDefaultVersion: 2,
      requirementOriginal: state.requirementOriginal, requirementOptimized: state.requirementOptimized, requirementMode: state.requirementMode,
      ref: state.ref ? { ...state.ref } : null,
      refs: (state.refLibrary || []).map(item => ({ ...item })),
      refTrash: (state.refTrash || []).map(item => ({ ...item })),
    }
  }
  function saveDraft(manual) {
    if (state.restoringDraft) return false
    const payload = buildDraftPayload()
    const t = draftTimeLabel(payload.savedAt)
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(payload))
      updateDraftStatus('草稿已暂存 ' + t + (manual ? ' · 手动' : ' · 自动'))
      if (manual) setNotice('已暂存草稿（' + t + '）：关闭或重新打开画板会自动恢复；清空画板后，自动暂存会覆盖它。参考图暂存区（含已删除可恢复项）一并保存。')
      return true
    } catch (error) {
      if ((payload.refs && payload.refs.length) || (payload.refTrash && payload.refTrash.length)) {
        try {
          const light = { ...payload, ref: null, refs: [], refTrash: [] }
          localStorage.setItem(DRAFT_KEY, JSON.stringify(light))
          updateDraftStatus('草稿已暂存 ' + t + '（参考图未暂存：空间不足）', false)
          if (manual) setNotice('已暂存画作与文字，但参考图暂存区过大未写入本机草稿；可删除部分参考图后重试「暂存」。')
          return true
        } catch (retryError) {}
      }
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
    const hasContent = Boolean(d.hasDrawing) || Boolean(String(d.prompt || '').trim()) || Boolean(String(d.title || '').trim()) || Boolean(d.ref && d.ref.dataUrl) || Boolean(Array.isArray(d.refs) && d.refs.length) || Boolean(Array.isArray(d.refTrash) && d.refTrash.length)
    if (!hasContent) return
    state.restoringDraft = true
    const img = new Image()
    img.onload = () => {
      ctx.clearRect(0, 0, board.width, board.height); ctx.drawImage(img, 0, 0)
      state.hasDrawing = Boolean(d.hasDrawing)
      $('prompt1').value = String(d.prompt || ''); syncPrompt(String(d.prompt || ''))
      $('titleInput').value = String(d.title || ''); $('qtyInput').value = String(d.qty || ''); $('budgetInput').value = String(d.budget || '')
      state.purpose = d.purpose === 'batch' ? 'batch' : 'personal'
      state.promptGenerator = d.generatorDefaultVersion === 2 && ['jimeng', 'doubao', 'tongyi', 'kling', 'direct'].includes(d.promptGenerator) ? d.promptGenerator : 'direct'
      state.requirementOriginal = String(d.requirementOriginal || '')
      state.requirementOptimized = String(d.requirementOptimized || '')
      state.requirementMode = ['original', 'optimized'].includes(d.requirementMode) ? d.requirementMode : ''
      state.requirementGateOpen = !state.requirementOriginal && !state.requirementMode
      state.color = /^#[0-9a-f]{6}$/i.test(String(d.color || '')) ? String(d.color) : '#7c5cbf'
      state.brush = clamp(Number(d.brush) || 10, 2, 50)
      state.brushType = brushDefs().some(item => item.id === d.brushType) ? d.brushType : 'ink'
      state.eraser = false
      const legacyRef = (!Array.isArray(d.refs) && d.ref && d.ref.dataUrl) ? normalizeRefItem(d.ref) : null
      const rawLib = Array.isArray(d.refs) ? d.refs : (legacyRef ? [legacyRef] : [])
      state.refLibrary = rawLib.map(normalizeRefItem).filter(Boolean).slice(-REF_STAGE_MAX)
      state.refTrash = (Array.isArray(d.refTrash) ? d.refTrash : []).map(normalizeRefItem).filter(Boolean).slice(-REF_TRASH_MAX)
      if (legacyRef) state.ref = state.refLibrary.find(item => item.name === legacyRef.name && item.dataUrl === legacyRef.dataUrl) || state.refLibrary[state.refLibrary.length - 1] || null
      else if (d.ref && d.ref.id) state.ref = state.refLibrary.find(item => item.id === String(d.ref.id)) || null
      else state.ref = null
      if (!state.ref && state.refLibrary.length) state.ref = state.refLibrary[state.refLibrary.length - 1]
      state.loadedSubmissionDrawing = null; state.loadedSubmissionSketch = null
      readFields(); updateRefUI(); state.restoringDraft = false
      paintRequirementContext(); paintRequirementEntry(); cancelSketchWork(); state.sketchLoading = false; render(); scheduleCasePreview()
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
    const done = n => n === 0 ? (!state.requirementGateOpen || Boolean(state.requirementOriginal) || Boolean(state.requirementMode)) : n === 1 ? Boolean(state.prompt.trim()) || state.hasDrawing : n === 2 ? Boolean(state.optimized) : n === 3 ? Boolean(state.art) : state.confirmed
    if (state.step !== 1 && state.canvasMax) state.canvasMax = false
    document.body.classList.toggle('canvas-focus', Boolean(state.canvasMax) && state.step === 1)
    const railSteps = steps.map(item => (isDirectGenerator() && item.n === 2) ? { ...item, label: '直接用画板图', hint: '不优化提示词' } : item)
    $('stepRail').innerHTML = railSteps.map(item => '<button class="step' + (state.step === item.n ? ' active' : '') + (item.n < state.step ? ' done' : '') + '" data-step="' + item.n + '"><span class="num">' + (item.n < state.step ? '✓' : (item.n + 1)) + '</span><span><b>' + item.label + '</b><small>' + item.hint + '</small></span></button>').join('')
    for (let i = 0; i <= 4; i += 1) { const panel = $('panel' + i); if (panel) panel.hidden = state.step !== i }
    $('progressList').innerHTML = railSteps.map(item => '<button class="progress-item' + (state.step === item.n ? ' active' : '') + (done(item.n) ? ' done' : '') + '" data-step="' + item.n + '"><span class="p-dot">' + (done(item.n) ? '✓' : (item.n + 1)) + '</span><span class="p-copy"><b>' + item.label + '</b><small>' + item.hint + '</small></span></button>').join('')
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
    if ($('promptOutput')) paintPromptResult()
    $('sourceStep2').textContent = sourceLabel()
    $('nextBtn').disabled = !(Boolean(($('prompt1').value || '').trim()) || (state.hasDrawing && state.promptGenerator === 'direct')) || state.generating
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
    renderSketchUI()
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
  $('refRemoveBtn').addEventListener('click', () => { if (!state.ref) return; deleteReference(state.ref.id) })
  $('refTrayRow').addEventListener('click', event => {
    const btn = event.target.closest('[data-ref-action]'); if (!btn) return
    const action = btn.dataset.refAction; const id = btn.dataset.refId
    if (action === 'select') selectReference(id)
    else if (action === 'delete') deleteReference(id)
    else if (action === 'restore') restoreReference(id)
  })
  $('undoBtn').addEventListener('click', () => {
    state.loadedSubmissionDrawing = null; state.loadedSubmissionSketch = null
    const prev = history.pop(); if (!prev) { setNotice('没有可撤销的笔迹'); render(); return }
    const img = new Image(); img.onload = () => { ctx.clearRect(0, 0, board.width, board.height); ctx.drawImage(img, 0, 0); invalidateCasePreview(); updateRequirementInference(); sketchOnCanvasChanged(); scheduleDraftSave(); render() }; img.src = prev
    setNotice('已撤销上一笔'); render()
  })
  $('clearBtn').addEventListener('click', () => { history = [...history, board.toDataURL('image/png')].slice(-UNDO_LIMIT); ctx.fillStyle = '#fffdf9'; ctx.fillRect(0, 0, board.width, board.height); state.hasDrawing = false; state.confirmed = false; state.loadedSubmissionDrawing = null; state.loadedSubmissionSketch = null; cancelSketchWork(); setNotice('画板已清空'); invalidateCasePreview(); updateRequirementInference(); scheduleDraftSave(); render() })
  $('editRequirementBtn').addEventListener('click', () => { openRequirementGate() })
  $('sketchAutoToggle').addEventListener('change', event => {
    state.sketchAuto = Boolean(event.target.checked)
    if (!state.sketchAuto) { cancelSketchWork(); renderSketchUI(); setNotice('已关闭自动 AI 推演：仍可点击「现在推演」手动读取画面，不消耗即梦积分。') ; return }
    setNotice('已开启自动 AI 推演：停笔约 1.8 秒后调用 DSH 模型读取笔迹并生成低清概念预览（每次会消耗少量模型 token，不消耗即梦积分）。')
    scheduleSketchInference(); render()
  })
  $('sketchRunBtn').addEventListener('click', () => { void runSketchInference() })
  $('applySketchBtn').addEventListener('click', applySketchToBoard)
  $('optimizeRequirementBtn').addEventListener('click', () => { const input = $('requirementInput'); state.requirementOriginal = input ? input.value.trim() : ''; if (!state.requirementOriginal) { setNotice('先输入一句需求，或者点击「先跳过」。'); render(); return } const engine = promptEngine(); let optimized = state.requirementOriginal; try { const result = engine && engine.optimize ? engine.optimize({ text: state.requirementOriginal, category: 'auto', generator: state.promptGenerator === 'direct' ? 'jimeng' : state.promptGenerator, mode: state.promptMode }) : null; if (result && result.copyText) optimized = result.copyText } catch (error) {} state.requirementOptimized = optimized; state.requirementMode = 'optimized'; syncPrompt(optimized); state.requirementGateOpen = false; paintRequirementContext(); paintRequirementEntry(); updateRequirementInference(); sketchOnCanvasChanged(); setNotice('已使用优化后的需求进入原画板；画板主体保持不变。'); render(); scheduleDraftSave() })
  $('useOriginalRequirementBtn').addEventListener('click', () => { const input = $('requirementInput'); state.requirementOriginal = input ? input.value.trim() : ''; state.requirementOptimized = ''; state.requirementMode = state.requirementOriginal ? 'original' : ''; syncPrompt(state.requirementOriginal); state.requirementGateOpen = false; paintRequirementContext(); paintRequirementEntry(); updateRequirementInference(); sketchOnCanvasChanged(); setNotice(state.requirementOriginal ? '已使用你的原话进入原画板；画板主体保持不变。' : '已跳过需求输入，可以直接使用原画板。'); render(); scheduleDraftSave() })
  $('skipRequirementBtn').addEventListener('click', () => { state.requirementOriginal = ''; state.requirementOptimized = ''; state.requirementMode = ''; syncPrompt(''); state.requirementGateOpen = false; paintRequirementContext(); paintRequirementEntry(); updateRequirementInference(); sketchOnCanvasChanged(); setNotice('已跳过需求输入，可以直接使用原画板。'); render(); scheduleDraftSave() })
  document.querySelectorAll('.req-example').forEach(button => { button.addEventListener('click', () => { const input = $('requirementInput'); if (input) { input.value = button.dataset.text || ''; input.focus() } }) })
  $('zoomIn').addEventListener('click', () => { state.zoom = Math.min(2, Math.round((state.zoom + 0.25) * 100) / 100); render() })
  $('zoomOut').addEventListener('click', () => { state.zoom = Math.max(0.5, Math.round((state.zoom - 0.25) * 100) / 100); render() })
  $('zoomReset').addEventListener('click', () => { state.zoom = 1; render() })
  $('prompt1').addEventListener('input', event => { readFields(); syncPrompt(event.target.value); state.promptCategoryManual = false; state.promptCategory = 'auto'; render(); scheduleDraftSave() })
  $('prompt2').addEventListener('input', event => {
    const value = event.target.value
    state.prompt = value; state.draft = value
    if ($('prompt1').value !== value) $('prompt1').value = value
    state.optimized = ''; state.source = isDirectGenerator() ? '直接使用画板原图 · 未优化提示词' : '尚未优化'; state.confirmed = false; state.art = ''; state.mode = ''; state.promptResult = null
    if (promptCraftTimer) clearTimeout(promptCraftTimer)
    if (!isDirectGenerator()) promptCraftTimer = setTimeout(() => { promptCraftTimer = null; if (state.step === 2) runPromptCraft({ quiet: true }) }, 320)
    render(); scheduleDraftSave()
  })
  for (const id of ['titleInput', 'qtyInput', 'budgetInput']) $(id).addEventListener('input', () => { readFields(); state.confirmed = false; render(); scheduleDraftSave() })
  $('exampleBtn').addEventListener('click', () => { const demo = '我想要一个飞鸟造型的耳机包：紫色棉麻面料、图案刺绣、小嘴巴单独拼接、紫色大圆扣；同时做滴胶亚克力挂件和卡片/标签卡，300 套起，全包。'; $('prompt1').value = demo; $('prompt2').value = demo; $('titleInput').value = '飞鸟耳机包 · 画板概念'; $('qtyInput').value = '300'; $('budgetInput').value = '180'; state.promptCategoryManual = false; state.promptCategory = 'auto'; syncPrompt(demo); readFields(); state.step = 1; setNotice('已填入一只示例，仅作可编辑草稿；也可以清空后写任何创作想法。'); render(); scheduleDraftSave() })
  $('modePersonal').addEventListener('click', () => { state.purpose = 'personal'; state.confirmed = false; if (state.step === 4) state.step = 3; setNotice('已切换到「个人创作 · 灵感实现」：不要求数量 / 预算 / 交期等生产指标。'); render(); scheduleDraftSave() })
  $('modeBatch').addEventListener('click', () => { state.purpose = 'batch'; state.confirmed = false; if (state.step === 4) state.step = 3; setNotice('已切换到「小批量生产」：保留数量 / 预算 / 交期，用于匹配量产团队与工序。'); render(); scheduleDraftSave() })
  $('nextBtn').addEventListener('click', () => {
    readFields(); cancelSketchWork()
    const text = $('prompt1').value.trim()
    if (!text && !(state.hasDrawing && isDirectGenerator())) { setNotice('请先输入或说出指令。'); render(); return }
    state.prompt = text; state.draft = text; state.step = 2; $('prompt2').value = text
    state.promptCategoryManual = false; state.promptCategory = 'auto'; state.promptResult = null; state.optimized = ''; state.source = '尚未优化'; state.art = ''; state.mode = ''; state.confirmed = false
    if (isDirectGenerator()) { if (useBoardImageDirect()) return; render(); return }
    render(); runPromptCraft({ autoJimeng: true })
  })
  $('optimizeBtn').addEventListener('click', () => { if (isDirectGenerator()) { useBoardImageDirect(); return } void runPromptCraft({ autoJimeng: true }) })
  $('jimengCollectBtn').addEventListener('click', () => { void collectLatestJimeng() })
  $('generateArtBtn').addEventListener('click', () => {
    if (isDirectGenerator()) { useBoardImageDirect(); return }
    if (!state.promptResult) { runPromptCraft({ quiet: true }); if (!state.promptResult) return }
    if (state.promptResult.generator && state.promptResult.generator.id === 'jimeng' && state.jimengAuto) { void autoGenerateWithJimeng(); return }
    state.step = 3; void generate(false)
  })
  $('jimengAutoToggle').addEventListener('change', event => {
    state.jimengAuto = Boolean(event.target.checked)
    if (!state.jimengAuto) state.jimengError = ''
    renderJimengUI(); render()
    setNotice(state.jimengAuto ? '已开启：提交提示词优化后会直接自动送入即梦生成成品。' : '已关闭自动接入即梦：提示词优化后需手动复制或生成本地概念图；需要时可再勾选。')
  })
  $('copyPromptBtn').addEventListener('click', () => { void copyPromptText(state.promptResult ? state.promptResult.copyText : '', '完整提示词') })
  $('copyPositiveBtn').addEventListener('click', () => { void copyPromptText(state.promptResult ? state.promptResult.positive : '', '正向提示词') })
  $('copyNegativeBtn').addEventListener('click', () => { void copyPromptText(state.promptResult ? state.promptResult.negative : '', '负面提示词') })
  $('promptCategory').addEventListener('change', event => {
    const value = event.target.value
    if (value === 'auto') { state.promptCategoryManual = false; state.promptCategory = 'auto' } else { state.promptCategoryManual = true; state.promptCategory = value }
    runPromptCraft({ quiet: false })
  })
  $('promptGeneratorStep1').addEventListener('change', event => {
    state.promptGenerator = event.target.value
    scheduleDraftSave()
    if (isDirectGenerator()) {
      setNotice(state.hasDrawing ? '目标生成器已设为「直接用画板图」：点「下一步 · 使用画板原图」即可直接使用画板原图（不优化提示词、不消耗即梦积分）。' : '已选择「直接用画板图」：请先在画板上画几笔，或载入一张手机投稿；也可以把目标生成器切回即梦等 AI 生成器。')
      render(); return
    }
    const gen = promptEngine() ? promptEngine().getGenerator(state.promptGenerator) : null
    setNotice('目标生成器已设为「' + (gen ? gen.name : state.promptGenerator) + '」；进入下一步后会按该生成器优化提示词' + (state.promptGenerator === 'jimeng' && state.jimengAuto ? '并自动送入即梦。' : '。'))
    render()
  })
  $('promptGenerator').addEventListener('change', event => {
    state.promptGenerator = event.target.value
    scheduleDraftSave()
    if (isDirectGenerator()) {
      if (!useBoardImageDirect()) { paintPromptResult(); render() }
      return
    }
    if (!state.promptResult && !promptDraft()) { render(); return }
    runPromptCraft({ quiet: true })
    const gen = promptEngine() ? promptEngine().getGenerator(state.promptGenerator) : null
    setNotice('已切换目标生成器：' + (gen ? gen.name : state.promptGenerator) + '；提示词已按该生成器的表达习惯重写。'); render()
  })
  $('promptMode').addEventListener('change', event => {
    state.promptMode = event.target.value === 'mockup' ? 'mockup' : 'pattern'
    runPromptCraft({ quiet: true })
    setNotice(state.promptMode === 'mockup' ? '已切换为「整壳效果图 · 银色壳身」：保留宽幅三摄、只叠图案、不加底板。' : '已切换为「图案模式 · 只出图案」：透明或白底、不画手机壳/文字/边框/阴影，后续进图壳适配。'); render()
  })
  $('backToBoard').addEventListener('click', () => goStep(1))
  $('regenSketch').addEventListener('click', () => { void generate(false) })
  $('regenPrompt').addEventListener('click', () => { void generate(true) })
  $('backToOptimize').addEventListener('click', () => {
    state.step = 2
    if (isDirectGenerator()) setNotice(state.hasDrawing ? '目标生成器：直接用画板图（不优化提示词）。点「下一步 · 使用画板原图」即可把画板图加载到「成品确认」。' : '画板还没有画作，不能直接使用画板图；请先在画板上画几笔，或切回即梦等 AI 生成器。')
    render()
  })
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
  async function refreshBridgeStatus() {
    try {
      const status = await bridge.bridgeStatus()
      if (!status) return
      const changed = JSON.stringify(status) !== JSON.stringify(state.bridge)
      state.bridge = status
      if (status.lastAck && state.sentId && status.lastAck.id === state.sentId && state.lastAckId !== status.lastAck.id) {
        state.lastAckId = status.lastAck.id
        setNotice(status.lastAck.ok ? 'DSH 已接收桌面画板需求并完成匹配/开工。可以切到 DSH 工作区查看。' : 'DSH 已接收，但处理未完成；请到 DSH 查看提示。')
      }
      if (changed) render()
    } catch (error) {}
  }
  let bridgeAckTimers = []
  function scheduleBridgeAckChecks() {
    bridgeAckTimers.forEach(timer => clearTimeout(timer)); bridgeAckTimers = []
    ;[1200, 3000, 6000, 10000].forEach(ms => bridgeAckTimers.push(setTimeout(() => { void refreshBridgeStatus() }, ms)))
  }
  bridge.onBridgeChanged(status => { if (status) { state.bridge = status; render() } })
  void refreshBridgeStatus()

  // 手机共创（仅公网 HTTPS 分享 + 提交列表）
  function reconcileMobileRemoval(id) {
    if (state.mobilePreviewId === id) state.mobilePreviewId = ''
    if (state.caseSource === 'mobile:' + id) {
      state.caseSource = 'board'; state.caseCurrentArt = null; state.caseScale = 1; state.caseOffX = 0; state.caseOffY = 0
      caseModalSeq += 1
      if (state.caseOpen) { render(); void loadCaseModalArt() }
    }
    caseArtCache = null; caseTintCache = null
    invalidateCasePreview()
  }
  async function deleteMobileSubmission(id) {
    if (!id || state.mobileDeleting) return
    const sub = (state.mobileSubmissions || []).find(item => item.id === id)
    state.mobileDeleting = true
    try {
      const result = await bridge.deleteMobileSubmission(id)
      if (!result || !result.ok) { setNotice('删除失败：' + ((result && result.error) || '未知错误')); return }
      state.mobileSubmissions = mobileSortedList(result.submissions || state.mobileSubmissions)
      state.mobileTrash = Array.isArray(result.trash) ? result.trash : state.mobileTrash
      state.mobilePreviewId = ''
      state.mobileTrashOpen = true; state.mobileTrashConfirm = false
      reconcileMobileRemoval(id)
      setNotice('已删除「' + ((sub && (sub.nickname || '手机创作者')) || '手机创作者') + '」的手机投稿；已移入「最近删除」，可随时点「恢复」找回。')
    } catch (error) { setNotice('删除失败：' + (error && error.message || '未知错误')) }
    finally { state.mobileDeleting = false; render() }
  }
  async function restoreMobileSubmission(id) {
    if (!id || state.mobileRestoring) return
    state.mobileRestoring = true
    try {
      const result = await bridge.restoreMobileSubmission(id)
      if (!result || !result.ok) { setNotice('恢复失败：' + ((result && result.error) || '未知错误')); return }
      state.mobileSubmissions = mobileSortedList(result.submissions || state.mobileSubmissions)
      state.mobileTrash = Array.isArray(result.trash) ? result.trash : state.mobileTrash
      state.mobileTrashConfirm = false
      if (!state.mobileTrash.length) state.mobileTrashOpen = false
      invalidateCasePreview(); scheduleCasePreview()
      setNotice('已恢复手机投稿' + (result.restoredOrder ? '（按原提交时间排回 #' + result.restoredOrder + '）' : '') + '；已回到「手机提交作品」列表。')
    } catch (error) { setNotice('恢复失败：' + (error && error.message || '未知错误')) }
    finally { state.mobileRestoring = false; render() }
  }
  async function purgeMobileTrash() {
    try {
      const result = await bridge.emptyMobileTrash()
      if (!result || !result.ok) { setNotice('清空失败：' + ((result && result.error) || '未知错误')); render(); return }
      state.mobileTrash = Array.isArray(result.trash) ? result.trash : []
      state.mobileTrashOpen = false; state.mobileTrashConfirm = false
      setNotice('已清空「最近删除」区（' + (result.purged || 0) + ' 份，永久删除，无法恢复）。')
    } catch (error) { setNotice('清空失败：' + (error && error.message || '未知错误')) }
    render()
  }
  async function loadMobileState() {
    try {
      const publicInfo = await bridge.mobilePublicInfo()
      if (publicInfo && publicInfo.ok) state.publicShare = publicInfo
    } catch (error) {}
    try {
      const list = await bridge.getMobileSubmissions()
      if (Array.isArray(list)) state.mobileSubmissions = mobileSortedList(list)
    } catch (error) {}
    try {
      const trash = await bridge.getMobileTrash()
      if (Array.isArray(trash)) state.mobileTrash = trash
    } catch (error) {}
    render()
    scheduleCasePreview()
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
      state.loadedSubmissionDrawing = sub.drawing && !sub.drawing.empty ? sub.drawing : null
      state.loadedSubmissionSketch = sub.sketch || null
      state.promptGenerator = sub.directUse ? 'direct' : (state.promptGenerator === 'direct' ? 'jimeng' : state.promptGenerator)
      const base = sub.prompt || ''
      $('prompt1').value = base; syncPrompt(base); state.draft = base
      if (!$('titleInput').value.trim()) $('titleInput').value = (sub.nickname || '手机创作者') + ' 的手机共创'
      readFields()
      state.step = 1; state.mobilePreviewId = ''
      state.ref = null; state.refLibrary = []; state.refTrash = []; updateRefUI()
      setNotice('已载入 ' + (sub.nickname || '手机创作者') + ' 的手机共创（第 ' + sub.order + ' 位）到画板，可继续修改' + (sub.directUse ? '；投稿选择了「直接用画板图」，点「下一步 · 使用画板原图」即可不优化提示词直接使用。' : (state.loadedSubmissionDrawing ? '；已带画作解析，优化提示词时会结合画作内容与用色。' : '。')))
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
  if (bridge.onMobileChanged) bridge.onMobileChanged(payload => {
    if (!payload) return
    if (Array.isArray(payload.submissions)) state.mobileSubmissions = mobileSortedList(payload.submissions)
    if (Array.isArray(payload.trash)) state.mobileTrash = payload.trash
    render()
    scheduleCasePreview()
  })
  if (bridge.onJimengProgress) bridge.onJimengProgress(payload => {
    if (!payload || !state.jimengBusy || payload.stage === 'idle') return
    state.jimengStage = payload.stage
    renderJimengUI()
  })
  $('copyMobileUrl').addEventListener('click', async () => {
    const pub = state.publicShare || {}
    if (!pub.active || !pub.url) { setNotice('公网分享还没开启或已关闭；请点「开启公网分享」。'); render(); return }
    const text = pub.url + '\n访问口令：' + (pub.pin || '')
    try {
      await navigator.clipboard.writeText(text)
      setNotice('公网链接和访问口令已复制；请把两者一起发给参与者。')
    } catch (error) { setNotice('复制失败，请手动选中链接复制：' + text) }
    render()
  })
  const openQrZoom = () => {
    const info = state.publicShare || {}
    if (!info.qr || !info.active) { setNotice('公网二维码还没准备好；请先开启公网分享，或待隧道建立完成后再点放大。'); render(); return }
    state.qrZoom = true; render()
  }
  $('qrBox').addEventListener('click', openQrZoom)
  $('zoomQrBtn').addEventListener('click', openQrZoom)
  $('qrZoomClose').addEventListener('click', () => { state.qrZoom = false; render() })
  $('qrZoomMask').addEventListener('click', event => { if (event.target === $('qrZoomMask')) { state.qrZoom = false; render() } })
  $('mobileList').addEventListener('click', event => {
    const del = event.target.closest('[data-mobile-delete]')
    if (del) { void deleteMobileSubmission(del.dataset.mobileDelete); return }
    const item = event.target.closest('[data-mobile-id]')
    if (!item) return
    state.mobilePreviewId = item.dataset.mobileId
    render()
  })
  if ($('mobileTrashToggle')) $('mobileTrashToggle').addEventListener('click', () => { state.mobileTrashOpen = !state.mobileTrashOpen; state.mobileTrashConfirm = false; render() })
  if ($('mobileTrashClose')) $('mobileTrashClose').addEventListener('click', () => { state.mobileTrashOpen = false; state.mobileTrashConfirm = false; render() })
  if ($('mobileTrashList')) $('mobileTrashList').addEventListener('click', event => {
    const btn = event.target.closest('[data-mobile-restore]')
    if (btn) void restoreMobileSubmission(btn.dataset.mobileRestore)
  })
  if ($('mobileTrashEmpty')) $('mobileTrashEmpty').addEventListener('click', () => {
    if (!(state.mobileTrash || []).length) return
    if (!state.mobileTrashConfirm) { state.mobileTrashConfirm = true; setNotice('再点一次「确认清空」将永久删除「最近删除」里的 ' + state.mobileTrash.length + ' 份手机投稿，无法恢复。'); render(); return }
    void purgeMobileTrash()
  })
  $('mobilePreviewDelete').addEventListener('click', () => { const id = state.mobilePreviewId; if (id) void deleteMobileSubmission(id) })
  $('mobilePreviewClose').addEventListener('click', () => { state.mobilePreviewId = ''; state.mobileTrashConfirm = false; render() })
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
  // 手机共创：仅公网 HTTPS 分享
  $('publicStartBtn').addEventListener('click', async () => {
    const pub = state.publicShare || {}
    if (pub.active || pub.starting) return
    state.publicShare = { ...pub, active: false, starting: true, error: '' }
    setNotice('正在建立公网 HTTPS 隧道（优先 localhost.run，失败自动切换 Cloudflare）并确认可访问，请稍候…'); render()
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
  $('publicStopBtn').addEventListener('click', async () => {
    try {
      const info = await bridge.stopMobilePublic()
      state.publicShare = info || { ...(state.publicShare || {}), active: false }
      state.qrZoom = false
      setNotice('已关闭公网分享；公网链接与口令立即失效。')
    } catch (error) { setNotice('关闭公网分享失败：' + (error && error.message || '未知错误')) }
    render()
  })
  $('publicRotateBtn').addEventListener('click', async () => {
    const btn = $('publicRotateBtn'); if (btn && btn.disabled) return
    if (btn) btn.disabled = true
    state.qrZoom = false
    state.publicShare = { ...(state.publicShare || {}), active: false, starting: true, qr: '', url: '', pin: '', error: '' }
    setNotice('正在重建公网隧道并生成新的链接与口令，请稍候…'); render()
    try {
      try { await bridge.stopMobilePublic() } catch (error) {}
      const info = await bridge.startMobilePublic()
      if (info) state.publicShare = info
      if (info && info.ok && info.active) setNotice('已重建公网隧道并更换链接与 6 位口令；旧二维码和旧口令立即失效，请重新扫码并发送新口令。')
      else setNotice('重建失败：' + ((info && info.error) || '公网隧道暂不可用，请稍后重试'))
    } catch (error) {
      state.publicShare = { ...(state.publicShare || {}), active: false, starting: false, error: error && error.message || '未知错误' }
      setNotice('重建失败：' + (error && error.message || '未知错误'))
    }
    if (btn) btn.disabled = false
    render()
  })
  bridge.onMobilePublicChanged(info => {
    if (!info) return
    const hadActive = Boolean(state.publicShare && state.publicShare.active)
    state.publicShare = info
    if (!info.active && !info.starting && info.error && (info.error.includes('到期') || info.error.includes('断开'))) {
      state.qrZoom = false
      if (hadActive || info.error) setNotice(info.error)
    }
    render()
  })
  setInterval(() => {
    if (state.publicShare && state.publicShare.active) {
      const timer = $('publicTimer'); if (timer) timer.textContent = publicRemainText()
      if (Date.now() >= state.publicShare.expiresAt) {
        state.publicShare = { ...state.publicShare, active: false, qr: '', url: '', pin: '' }
        state.qrZoom = false
        setNotice('公网分享已到期，已自动关闭；链接与口令已失效。')
        render()
      }
    }
  }, 1000)
  restoreDraft()
  paintRequirementContext()
  paintRequirementEntry()
  updateRequirementInference()
  loadMobileState()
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
    state.requirementGateOpen = false; state.requirementMode = 'original'; state.requirementOriginal = demo
    state.step = 2; $('prompt2').value = demo; state.promptResult = null; render()
    runPromptCraft({ quiet: true }); await wait(300)
    result.promptCraft = { category: state.promptResult ? state.promptResult.category.name : '', generator: state.promptResult ? state.promptResult.generator.name : '', copyLength: state.promptResult ? state.promptResult.copyText.length : 0 }
    await generate(false); await wait(250)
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
