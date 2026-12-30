#!/usr/bin/env node
/**
 * Magic 桌面画板 / 组织人才匹配 · 每日提交前核查
 * 用法：npm run daily:check  （或 node scripts/daily-check.mjs）
 * 可选：node scripts/daily-check.mjs --report ../release/daily-check-report.md
 * 退出码 0 = 全部通过；1 = 有失败项（提交 GitHub 前必须修复）。
 */
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const reportIndex = args.indexOf('--report')
const reportPath = reportIndex >= 0 && args[reportIndex + 1] ? path.resolve(process.cwd(), args[reportIndex + 1]) : ''
const checks = []
const warnings = []
const at = new Date()
function add(name, ok, detail = '', warn = false) {
  checks.push({ name, ok: Boolean(ok), detail: String(detail || ''), warn: Boolean(warn) && !ok })
  if (warn && !ok) warnings.push(name + (detail ? '：' + detail : ''))
}
function exists(rel) { return fs.existsSync(path.join(ROOT, rel)) }
function read(rel) { return fs.readFileSync(path.join(ROOT, rel), 'utf8') }
function tryJson(rel) {
  try { JSON.parse(read(rel)); return true } catch (error) { return false }
}
function syntaxCheck(rel) {
  try {
    // Use inherited stdio so the check also works inside restricted local sandboxes
    // where Node cannot create extra pipe handles for child processes.
    execFileSync(process.execPath, ['--check', path.join(ROOT, rel)], { stdio: 'inherit' })
    return { ok: true, detail: '' }
  } catch (error) {
    return { ok: false, detail: 'exit ' + String(error.status || '') + (error.message ? ' · ' + error.message : '') }
  }
}

// 1) package.json / manifest
let pkg = null
try { pkg = JSON.parse(read('package.json')) } catch (error) {}
add('package.json 可解析', Boolean(pkg), pkg ? '' : '无法解析')
const version = pkg && pkg.version ? String(pkg.version) : ''
add('版本号存在', /^\d+\.\d+\.\d+$/.test(version), version)
if (pkg) {
  add('dsh.bundle 已声明', Boolean(pkg.dsh && pkg.dsh.bundle), pkg.dsh && pkg.dsh.bundle ? '' : '缺少 dsh.bundle')
  add('dsh.client 已声明', Boolean(pkg.dsh && pkg.dsh.client), pkg.dsh && pkg.dsh.client ? '' : '缺少 dsh.client')
  add('package 不是 private', pkg.private !== true)
  add('files 含 desktop-canvas', Array.isArray(pkg.files) && pkg.files.includes('desktop-canvas'))
  add('files 含 scripts', Array.isArray(pkg.files) && pkg.files.includes('scripts'))
  add('publishConfig 公开', Boolean(pkg.publishConfig && pkg.publishConfig.access === 'public'))
  add('npm 脚本 daily:check 已声明', Boolean(pkg.scripts && pkg.scripts['daily:check']))
}

// 2) 必须文件
const required = [
  'index.js', 'client.js', 'cordis.patch.yml', 'icon.svg', 'LICENSE', 'README.md', 'CHANGELOG.md', 'PUBLISHING.md',
  'locale/en.json', 'locale/zh.json', 'docs/index.html',
  'desktop-canvas/main.js', 'desktop-canvas/preload.js', 'desktop-canvas/renderer.js', 'desktop-canvas/renderer.html', 'desktop-canvas/brush-engine.js', 'desktop-canvas/prompt-craft.js', 'desktop-canvas/jimeng-automation.js', 'desktop-canvas/clipboard-image.ps1',
  'desktop-canvas/mobile.html', 'desktop-canvas/styles.css', 'desktop-canvas/package.json',
  'desktop-canvas/logo-mark.png', 'desktop-canvas/logo-wordmark.png', 'desktop-canvas/icon.png',
  'desktop-canvas/launch.vbs', 'desktop-canvas/launch.cmd', 'desktop-canvas/voice-listener.ps1', 'desktop-canvas/bin/README.md',
]
for (const rel of required) add('存在：' + rel, exists(rel))

// 3) JS 语法（含手机页内联脚本）
for (const rel of ['index.js', 'client.js', 'scripts/daily-check.mjs', 'desktop-canvas/main.js', 'desktop-canvas/preload.js', 'desktop-canvas/renderer.js', 'desktop-canvas/brush-engine.js', 'desktop-canvas/prompt-craft.js', 'desktop-canvas/jimeng-automation.js']) {
  if (!exists(rel)) continue
  const r = syntaxCheck(rel)
  add('语法：' + rel, r.ok, r.detail)
}
if (exists('desktop-canvas/mobile.html')) {
  const html = read('desktop-canvas/mobile.html')
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1])
  let ok = scripts.length > 0
  let detail = scripts.length ? '' : '没有内联脚本'
  for (const source of scripts) {
    try { new Function(source) } catch (error) { ok = false; detail = error.message; break }
  }
  add('语法：desktop-canvas/mobile.html 内联脚本', ok, detail)
}

// 4) JSON 资源
for (const rel of ['package.json', 'package-lock.json', 'desktop-canvas/package.json', 'desktop-canvas/package-lock.json', 'locale/en.json', 'locale/zh.json']) {
  if (exists(rel)) add('JSON：' + rel, tryJson(rel))
}

// 5) 版本一致性
if (version) {
  const changelog = exists('CHANGELOG.md') ? read('CHANGELOG.md') : ''
  add('CHANGELOG 顶部为本版本', new RegExp('^##\\s+' + version.replace(/\./g, '\\.') + '\\b', 'm').test(changelog), version)
  for (const rel of ['README.md', 'PUBLISHING.md', 'docs/index.html']) {
    if (!exists(rel)) continue
    add(rel + ' 含当前版本 ' + version, read(rel).includes(version))
  }
  const catalogPath = path.resolve(ROOT, '..', 'release', 'MagicMOl__dsh-org-talent.yml')
  if (fs.existsSync(catalogPath)) {
    const catalog = fs.readFileSync(catalogPath, 'utf8')
    add('目录 YAML tarball 指向 v' + version, catalog.includes('/releases/download/v' + version + '/dsh-org-talent-' + version + '.tgz'), '目录 PR 的 tarball 需同步')
    add('目录 YAML 未含旧版本号', !new RegExp('v1\\.(?:5[0-5]|56\\.0|56\\.1|56\\.2)\\b').test(catalog), '检查是否残留旧 v1.55/1.56 链接', true)
  } else {
    add('目录 YAML 校验', true, '未找到本地快照，跳过', true)
  }
  const sumsPath = path.resolve(ROOT, '..', 'release', 'SHA256SUMS.txt')
  if (fs.existsSync(sumsPath)) {
    add('SHA256SUMS 指向当前版本 tarball', fs.readFileSync(sumsPath, 'utf8').includes('dsh-org-talent-' + version + '.tgz'))
  } else add('SHA256SUMS 校验', true, '尚未生成（打包后生成）', true)
}

// 6) 关键功能/资源回检
if (exists('desktop-canvas/main.js')) {
  const main = read('desktop-canvas/main.js')
  add('桌面端手机共创服务端口 17891', main.includes('MOBILE_PORT') && main.includes('17891'))
  add('手机服务仅监听本机并由公网隧道转发（无局域网扫码/防火墙）', main.includes("server.listen(MOBILE_PORT, '127.0.0.1'") && !main.includes('lanAddresses') && !main.includes('allowFirewallRule') && !main.includes('mobile:allow-firewall') && !main.includes('mobile:lan-diagnose') && !main.includes('mobileModeLan'))
  add('桌面端 QR 生成依赖 qrcode', main.includes("require('qrcode')") && exists('desktop-canvas/package.json') && read('desktop-canvas/package.json').includes('qrcode'))
  add('公网分享 Cloudflare Quick Tunnel 已接入', main.includes('mobile:public-start') && main.includes('cloudflared') && main.includes('trycloudflare') && main.includes('startCloudflaredTunnel'))
  add('公网安全护栏：口令 / 限流 / 到期 / 上限', main.includes('PUBLIC_TTL_MINUTES') && main.includes('PUBLIC_MAX_SUBMISSIONS') && main.includes('timingSafeEqual') && main.includes('cf-connecting-ip') && main.includes('verify:'))
  add('公网页面安全响应头（CSP / nosniff / no-referrer）', main.includes('content-security-policy') && main.includes('X-Content-Type-Options') && main.includes('Referrer-Policy'))
}
if (exists('desktop-canvas/renderer.html')) {
  const html = read('desktop-canvas/renderer.html')
  add('桌面端微信扫码文案', html.includes('微信扫一扫') && html.includes('手机共创 · 微信扫码'))
  add('桌面端二维码放大与预览机制', html.includes('qrZoomMask') && html.includes('mobilePreview'))
  add('桌面端仅公网分享入口与口令展示（无局域网按钮）', html.includes('publicStartBtn') && html.includes('publicPin') && html.includes('publicStopBtn') && !html.includes('mobileModeLan') && !html.includes('allowFirewallBtn') && !html.includes('refreshMobile') && !html.includes('lanDiag'))
  add('桌面端品类提示词优化 UI（一键复制 / 生成器 / 说明）', html.includes('promptCategory') && html.includes('promptGenerator') && html.includes('promptMode') && html.includes('copyPromptBtn') && html.includes('promptWhy') && html.includes('prompt-craft.js'))
  add('桌面端画作解析 + 即梦自动出图 UI（自动开关 / 状态 / 成品回传状态提示）', ['jimengAutoField', 'jimengAutoToggle', 'jimengStatus', 'promptDrawInfo', 'jimengCollectBtn'].every(x => html.includes(x)))
  add('桌面端画作解析与即梦自动流程逻辑（后台等待回传 / 成品确认）', ['analyzeBoardDrawing', 'autoGenerateWithJimeng', 'applyJimengResult', 'pollJimengPending', 'collectLatestJimeng', 'jimengPrompt', 'loadedSubmissionDrawing'].every(x => read('desktop-canvas/renderer.js').includes(x)))
  add('桌面端目标生成器支持「直接用画板图」（跳过提示词优化，原图直达成品确认）', ['directBoardBox', '直接用画板图'].every(x => read('desktop-canvas/renderer.html').includes(x)) && ['useBoardImageDirect', 'directModeReset', 'directBoardBox', 'isDirectGenerator', '画板原图 · 直接使用'].every(x => read('desktop-canvas/renderer.js').includes(x)))
  add('默认目标生成器为「直接用画板图」（桌面/手机 + 旧草稿迁移）', ['promptGenerator: \'direct\'', 'generatorDefaultVersion: 2', 'generatorDefaultVersion === 2'].every(x => read('desktop-canvas/renderer.js').includes(x)) && ['<option value="direct" selected>直接用画板图（不优化提示词）</option>', 'if (mIsDirectGen()) mRunDirectUI()'].every(x => read('desktop-canvas/mobile.html').includes(x)))
  add('桌面端桥接重复发送拦截与端口未就绪提示（重复点击不重复入队）', ['alreadyAcked', '不要重复点击', '本地桥接未就绪', 'listening !== false'].every(x => read('desktop-canvas/renderer.js').includes(x)))
  add('主进程桥接端口自动重试 + 相同成品入队去重 + 启动去重', ['bridgeListening', 'bridgeRetries', 'seenQueuedIntakes', 'duplicate intake reused queued item', 'listening: bridgeListening'].every(x => read('desktop-canvas/main.js').includes(x)))
  add('DSH 侧常驻桥接唤醒：未打开人才匹配面板也能自动切换接收队列', ['canvas bridge always-on wake', 'canvas bridge: switched to 人才匹配', 'layout.selectPanel(PANEL_ID)', '/pending'].every(x => read('client.js').includes(x)))
  add('手机公网提交抗弱网：gzip 静态资源 + 内联 brush + prompt-craft 懒加载', ['sendCompressedText', 'zlib.gzipSync', "'content-encoding'", 'inline only the tiny brush engine'].every(x => read('desktop-canvas/main.js').includes(x)) && ['loadMPromptEngine', "mPromptEngine = window.MagicPromptCraft || null", 'prompt-craft.js?ts='].every(x => read('desktop-canvas/mobile.html').includes(x)) && !read('desktop-canvas/mobile.html').includes('<script src="/mobile/prompt-craft.js"></script>'))
  add('手机提交超时/自动重试/幂等：clientSubmitId 服务端去重 + 22s×3 重试', ['clientSubmitId', "duplicate: true", "mobileRateAllow('submit:' + ip, 8", "'-C', '-T'"].every(x => read('desktop-canvas/main.js').includes(x)) && ['submitAttemptId', 'clientSubmitId: state.submitAttemptId', 'attempt <= 3', 'AbortController', '同一作品不会重复保存'].every(x => read('desktop-canvas/mobile.html').includes(x)))
  add('需求直达小红书直搜：自动检索 + 公开主页列表 + 公开互动/类型筛选', ['ot-xhs-searchbar', '检索小红书', 'ot-xhs-card', '粉丝最多', '获赞最多', '销量最高', '评价最好', 'ot-direct-filter-card', '需求直达', '17896/xhs/search'].every(x => read('client.js').includes(x)) && ['/xhs/search', 'site:xiaohongshu.com/user/profile', 'normalizeXhsSources', 'deepseek-account'].every(x => read('index.js').includes(x)))
  add('小红书公开互动解析：粉丝/获赞数值读取，未公开销量/评分保持空值', ['parseCount', 'fansText', 'likesText', 'sales: null', 'rating: null'].every(x => read('index.js').includes(x)) && ['粉丝最多', '获赞最多'].every(x => read('client.js').includes(x)))
  add('桌面画板需求入口：进入前一句话需求 + 优化提示词 / 使用原话 + 可修改上下文', ['requirementEntry','requirementInput','optimizeRequirementBtn','useOriginalRequirementBtn','skipRequirementBtn','requirementContext','requirementOriginal','requirementOptimized','requirementMode','requirement-gate-card','requirement-confirmed','req-example','第一步 · 确认需求','panel0','需求确认','step: 0'].every(x => read('desktop-canvas/renderer.html').includes(x) || read('desktop-canvas/renderer.js').includes(x) || read('desktop-canvas/styles.css').includes(x)))
  add('桌面画板本地画作分析兜底：主体 / 用色 / 留白摘要，不调用外部模型', ['updateRequirementInference','requirementInference','本地画作分析：','currentDrawingAnalysis'].every(x => read('desktop-canvas/renderer.js').includes(x)))
  add('AI 边画边推演客户端：停笔防抖 / 最短 8 秒 / 只接受最新序号的推演', ['sketchAutoToggle','sketchRunBtn','sketchPreview','captureSketchImage','drawSketchPreview','scheduleSketchInference','runSketchInference','sketchEligible','state.sketchSeq','sketchQueued','sketchOnCanvasChanged','低清概念预览'].every(x => read('desktop-canvas/renderer.js').includes(x) || read('desktop-canvas/renderer.html').includes(x) || read('desktop-canvas/styles.css').includes(x)))
  add('推演画板与原画板并排 + 覆盖原画板图（确认 / 重绘 900×560 / 可撤销）', ['sketchPreviewPane','applySketchBtn','applySketchToBoard','paintSketchShapes','已覆盖原画板','window.confirm','history = [...history, board.toDataURL'].every(x => read('desktop-canvas/renderer.js').includes(x)) && ['canvas-panels','draw-pane','sketchPreviewPane','applySketchBtn','AI 推演画板'].every(x => read('desktop-canvas/renderer.html').includes(x)) && ['grid-template-columns:repeat(2,minmax(0,1fr))','sketch-preview-stage'].every(x => read('desktop-canvas/styles.css').includes(x)))
  add('AI 边画边推演桥接：preload IPC + 主进程代理 + 本机 /canvas/vision', read('desktop-canvas/preload.js').includes('sketchVision') && read('desktop-canvas/main.js').includes("ipcMain.handle('sketch:vision'") && read('desktop-canvas/main.js').includes('17896/canvas/vision') && ['createSketchHandler','resolveModelInfo','deepseek-flash','inputModalities','saveImage','parseSketch','只能本地','360×224'].some(x => read('sketch-vision.js').includes(x)) && read('desktop-canvas/main.js').includes('x-magic-sketch'))
  add('多模态模型接入：DSH 图像输入 + 结构化草图图元 + 失败重试 + 无生图 API 依赖', ['export function parseSketch','export function createSketchHandler','attachments.saveImage','inputModalities.includes(\'image\')','retryHint','shapes.length >= 4','max-tokens','deepseek-account'].every(x => read('sketch-vision.js').includes(x)) && read('index.js').includes("createSketchHandler") && read('package.json').includes('sketch-vision.js'))
  add('需求直达列表内原生滚动（同工作区）：筛选固定上方，创作者列表内滚轮/触控板下滑', ["className: 'ot-xhs-list', tabIndex: 0", '列表内滚动', 'overflow-y:auto', 'max-height:min(60vh,600px)', 'scrollbar-width:thin', 'scrollbar-color:var(--ot-line-2) transparent', 'overscroll-behavior:contain', '.ot-xhs-list::-webkit-scrollbar', "role: 'list'"].every(x => read('client.js').includes(x)) && !read('client.js').includes('xhsScrollDownBtn') && !read('client.js').includes('ot-xhs-side-scroll') && !read('client.js').includes('xhsHoldRef'))
  add('需求直达便捷优化：筛选栏上移 + 宽屏两列卡片 + 列表内滚动', ['grid-template-columns:repeat(2,minmax(0,1fr))', 'ot-direct-filter-card', '@media(max-width:920px){.ot-xhs-list{grid-template-columns:1fr}}', 'tabIndex: 0'].every(x => read('client.js').includes(x)) && read('client.js').indexOf("className: 'ot-direct-filter-card'") < read('client.js').indexOf("className: 'ot-direct-results-card'"))
  add('需求直达数据边界：无入驻/网页展示主界面，销量/评分未公开时不伪造', ['销量 / 评分 未公开', '小红书公开搜索不返回销量与评价分', '避免伪造排名'].every(x => read('client.js').includes(x)) && read('index.js').includes('sales: null'))
  add('主进程即梦桌面端自动化桥（生成 / 读取当前成品 / 1200×1600 回传）', ['jimeng:generate', 'jimeng:collect-latest', 'finalizeJimengResult', 'jimengAutomation', 'clipboard-image.ps1', 'normalizeMobileDrawing'].every(x => read('desktop-canvas/main.js').includes(x)))
  add('即梦自动化模块：CDP 接入 / 3:4 / 1.5K / 1 张 / 取回原图 / 后台读取成品', ['remote-debugging-port', 'jimeng.jianying.com', '3:4', '1.5K', '选择生成数量', 'KeyV', 'collectLatestResult', 'readLatestOriginal', 'useReferenceImage'].every(x => read('desktop-canvas/jimeng-automation.js').includes(x)))
  add('preload 暴露即梦自动生成 / 读取成品 / 进度事件', ['jimengGenerate', 'jimengCollectLatest', 'onJimengProgress', 'jimengStatus'].every(x => read('desktop-canvas/preload.js').includes(x)))
  add('桌面画板：共享画笔引擎 / 7 类画笔 / 参考图 / 暂存 / 最大化', html.includes('brush-engine.js') && html.includes('brushGroups') && html.includes('refOverlay') && html.includes('saveDraftBtn') && html.includes('maxCanvasBtn'))
  add('桌面参考图暂存区：多图切换 / 删除进可恢复区 / 恢复 / 随草稿保存', html.includes('refTrayRow') && html.includes('id="refTrash"') && html.includes('删除（可恢复）') && ['deleteReference', 'restoreReference', 'refLibrary', 'refTrash', '已删除 · 可恢复'].every(x => read('desktop-canvas/renderer.js').includes(x)))
}
if (exists('desktop-canvas/mobile.html')) {
  const m = read('desktop-canvas/mobile.html')
  add('手机页含绘画画布与提交接口', m.includes('id="board"') && m.includes('/api/mobile/submit'))
  add('手机页微信环境识别与触控回退', m.includes('MicroMessenger') && m.includes('touchstart'))
  add('手机页公网口令闸门与验证接口', m.includes('id="pinInput"') && m.includes('/api/mobile/verify') && m.includes('accessExpired'))
  add('手机画板：共享画笔引擎 / 4:5 加大画布 / 参考图 / 暂存 / 全屏', m.includes('/mobile/brush-engine.js') && m.includes('aspect-ratio:900/1125') && m.includes('refOverlay') && m.includes('saveDraftBtn') && m.includes('fullscreenBtn'))
  add('手机页提示词优化器（品类 / 生成器 / 复制 / 写作说明）', m.includes('/mobile/prompt-craft.js') && m.includes('mPromptCategory') && m.includes('mPromptGenerator') && m.includes('mPromptMode') && m.includes('mCopyPromptBtn') && m.includes('mPromptWhy'))
  add('手机页画作解析提示词（像素分析 / 画作依据 / 随投稿携带 drawing）', ['mAnalyzeBoardDrawing', 'mPromptDrawing', 'analyzePixels', 'drawing:'].every(x => m.includes(x)))
  add('手机页目标生成器支持「直接用画板图」（隐藏优化 / 提交 directUse）', ['mApplyDirectUI', 'mRunDirectUI', '直接用画板图', 'directUse: mIsDirectGen()'].every(x => m.includes(x)) && read('desktop-canvas/main.js').includes('directUse'))
  add('手机页无局域网 / 同一 Wi-Fi 提示', !/局域网|同一 Wi-?Fi|防火墙|手机热点/.test(m))
  add('手机参考图暂存区：多图切换 / 删除进可恢复区 / 恢复 / 随草稿保存', m.includes('mRefTrayRow') && m.includes('id="mRefTrash"') && ['deleteReference', 'restoreReference', 'refLibrary', 'refTrash', '已删除 · 可恢复'].every(x => m.includes(x)))
  add('手机共创投稿删除 IPC 与持久化（最近删除 / 恢复 / 清空）', ['ipcMain.handle(\'mobile:delete\'', 'ipcMain.handle(\'mobile:restore\'', 'ipcMain.handle(\'mobile:purge-trash\'', 'mobileTrashFile', 'sortAndNumberMobileSubmissions'].every(x => read('desktop-canvas/main.js').includes(x)))
  add('手机共创投稿删除 UI（列表删除 / 预览删除 / 最近删除恢复 / 清空确认）', ['mobileTrashPanel', 'mobileTrashToggle', 'mobilePreviewDelete'].every(x => read('desktop-canvas/renderer.html').includes(x)) && ['data-mobile-delete', 'mobile-trash-restore', 'deleteMobileSubmission', 'restoreMobileSubmission', 'purgeMobileTrash', '最近删除', '清空已删除'].every(x => read('desktop-canvas/renderer.js').includes(x)))
  add('preload 暴露投稿删除 / 恢复 / 清空 API', ['deleteMobileSubmission', 'restoreMobileSubmission', 'emptyMobileTrash', 'getMobileTrash', 'onMobileChanged'].every(x => read('desktop-canvas/preload.js').includes(x)))
}
if (exists('desktop-canvas/brush-engine.js')) {
  const be = read('desktop-canvas/brush-engine.js')
  add('画笔引擎：铅笔 / 钢笔 / 马克笔 / 水彩 / 油画 / 蜡笔 / 喷枪', ['铅笔', '钢笔', '马克笔', '水彩', '油画', '蜡笔', '喷枪'].every(name => be.includes(name)))
  add('共享画笔引擎由手机服务提供', read('desktop-canvas/main.js').includes('/mobile/brush-engine.js'))
}
if (exists('desktop-canvas/prompt-craft.js')) {
  const pc = read('desktop-canvas/prompt-craft.js')
  add('提示词引擎：手机壳图案/整壳模式与银色壳身约束', ['手机壳', '图案模式', '整壳效果图', '只出图案', '不画手机壳', '透明或纯白', '414×600', '462×648', '不遮挡', '奶油色印刷面板', '1200×1600'].every(x => pc.includes(x)))
  add('提示词引擎：文创多品类覆盖', ['书签', '冰箱贴', '明信片', '徽章', '亚克力立牌', '挂件', '贴纸', '帆布袋', '马克杯', '陶瓷碗', '香薰', '毛绒', '拼图', '手账本', '丝巾', '纸雕灯', '团扇', '非遗手作', '礼盒', '台历'].every(x => pc.includes(x)))
  add('提示词引擎：四个目标生成器与写作说明', ['即梦', '豆包', '通义万相', '可灵', 'why', '负面提示词'].every(x => pc.includes(x)))
  add('提示词引擎：画作像素分析（主色 / 构图 / 留白 / 画作依据 / 即梦精简提示词）', ['analyzePixels', 'colorName', '画作依据（用户原画）', '用户画作实际用色为准', '不要改成与画作无关的题材', 'buildJimengPrompt', 'jimengPrompt'].every(x => pc.includes(x)))
  add('提示词引擎：目标生成器含「直接用画板图（不优化提示词）」且标记 direct', ["id: 'direct'", '直接用画板图（不优化提示词）', 'direct: gen.id === \'direct\''].every(x => pc.includes(x)))
}
if (exists('client.js')) {
  const c = read('client.js')
  add('插件画板标签已移除（仅桌面显示）', !/\[\s*'canvas'\s*,\s*'桌面画板'/.test(c))
  add('插件保留桌面桥接引擎', c.includes("endpoint + '/events'") && c.includes('const applyCanvasIntake'))
add('需求直达制作者六项信息入驻（含邮箱/报价/打样）', c.includes('制作者入驻 · 基础 3 项 + 联系 / 报价 / 打样') && c.includes('回邮邮箱') && c.includes('参考报价') && c.includes('打样建议') && c.includes('normalizeXhsShopLink') && c.includes('directCreators'))
  add('小红书链接校验白名单', c.includes('xiaohongshu.com') && c.includes('xhslink.com'))
  add('个人创作模式与动态团队人数', c.includes('个人创作 · 灵感实现') && c.includes('canvasTeamSize'))
  add('Magic Logo 品牌常量已内嵌', c.includes('CANVAS_BRAND_LOGO'))
}

// 7) README 截图引用全部存在
if (exists('README.md')) {
  const readme = read('README.md')
  const refs = [...new Set([...readme.matchAll(/docs\/screenshots\/([A-Za-z0-9_.-]+)/g)].map(m => m[1]))]
  const missing = refs.filter(file => !exists('docs/screenshots/' + file))
  add('README 引用的截图存在 (' + refs.length + ')', missing.length === 0, missing.join(', '))
}

// 8) 敏感信息扫描（只扫源码/配置，不扫打包依赖与文档图片）
const secretPatterns = [
  /ghp_[A-Za-z0-9]{20,}/,
  /github_pat_[A-Za-z0-9_]{20,}/,
  /npm_[A-Za-z0-9]{20,}/,
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
]
const scanFiles = ['client.js', 'index.js', 'README.md', 'PUBLISHING.md', 'desktop-canvas/main.js', 'desktop-canvas/preload.js', 'desktop-canvas/renderer.js', 'desktop-canvas/mobile.html', 'desktop-canvas/allow-firewall.ps1', 'scripts/daily-check.mjs'].filter(exists)
const leaks = []
for (const rel of scanFiles) {
  const text = read(rel)
  for (const pattern of secretPatterns) if (pattern.test(text)) leaks.push(rel)
}
add('无明显密钥 / Token 泄漏', leaks.length === 0, [...new Set(leaks)].join(', '))

// 9) 不把运行测试文件混入仓库
for (const rel of ['desktop-canvas/node_modules', 'desktop-canvas/.userdata', '_flow_test', '_qr_test']) {
  add('不含临时目录：' + rel, !exists(rel), '请移到仓库外', true)
}
if (exists('desktop-canvas')) {
  add('desktop-canvas 为源码目录（不含 runtime / node_modules）', !exists('desktop-canvas/runtime') && !exists('desktop-canvas/node_modules'))
}

// 输出
const failed = checks.filter(c => !c.ok && !c.warn)
const skipped = checks.filter(c => !c.ok && c.warn)
const passed = checks.filter(c => c.ok)
const lines = []
lines.push('# Magic 桌面画板 · 每日提交前核查', '')
lines.push('- 时间：' + at.toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai', hour12: false }))
lines.push('- 版本：' + (version || '未知'))
lines.push('- 结果：' + (failed.length ? '❌ 未通过 (' + failed.length + ' 项失败)' : '✅ 通过 (' + passed.length + ' 项通过' + (skipped.length ? '，' + skipped.length + ' 项提醒' : '') + ')'))
lines.push('')
for (const c of checks) {
  const mark = c.ok ? '✅' : c.warn ? '⚠️' : '❌'
  lines.push('- ' + mark + ' ' + c.name + (c.detail ? ' — ' + c.detail : ''))
}
if (leaks.length) lines.push('', '**失败项必须在提交 GitHub 前修复。**')
const output = lines.join('\n') + '\n'
process.stdout.write(output)
if (reportPath) {
  try {
    fs.mkdirSync(path.dirname(reportPath), { recursive: true })
    fs.writeFileSync(reportPath, output, 'utf8')
    console.log('Report written: ' + reportPath)
  } catch (error) { console.error('Report write failed: ' + error.message) }
}
process.exitCode = failed.length ? 1 : 0
