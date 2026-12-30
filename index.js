/**
 * Host half of the org talent bundle: the Client panel handles the UI, while this
 * tiny localhost helper lets the panel search Xiaohongshu creators through DSH's
 * own web search service.  The browser cannot call host services directly and
 * XHS blocks cross-origin browser requests, so the local helper is the bridge.
 */
import http from 'node:http'
import { createSketchHandler } from './sketch-vision.js'

export const inject = ['web']

const DEFAULT_PORT = 17896
const CACHE_TTL_MS = 5 * 60 * 1000
const XHS_PROFILE = /^https?:\/\/(?:www\.)?xiaohongshu\.com\/user\/profile\/([0-9a-f]{16,40})(?:[/?#]|$)/i

function cleanText(value, max = 220) {
  return String(value || '').replace(/\s+/g, ' ').trim().slice(0, max)
}

function creatorType(text) {
  const value = String(text || '')
  if (/工厂|生产|供应链|印刷|有限公司|实业|OEM|批发|企业礼品|工厂店/.test(value)) return '店铺经营者'
  if (/手作|手工|匠人|手绘|插画师|陶艺|原创|独立设计|设计师|工作室/.test(value)) return '手工创作者'
  return '店铺经营者'
}

function parseCount(text) {
  const raw = String(text || '').replace(/\+/g, '').trim()
  const match = raw.match(/([\d.]+)\s*([万wW千kK]?)/)
  if (!match) return null
  const number = Number(match[1])
  if (!Number.isFinite(number)) return null
  const unit = match[2].toLowerCase()
  return Math.round(number * (unit === '万' || unit === 'w' ? 10000 : unit === '千' || unit === 'k' ? 1000 : 1))
}

function nameFromSource(source, uid) {
  const title = cleanText(source.title, 60)
  if (title && !/^\d+\s*\/\s*\d+$/.test(title) && !/小红书|发现|搜索/.test(title)) return title.replace(/^@/, '').trim()
  const snippet = cleanText(source.snippet || source.summary, 500)
  const beforeId = snippet.split(/小红书号[：:]/)[0].trim()
  if (beforeId && beforeId.length <= 24 && !/[。！？!?]/.test(beforeId)) return beforeId.replace(/^@/, '').trim()
  for (const part of snippet.split(/[｜|]/).reverse()) {
    const value = part.trim().replace(/^@/, '')
    if (value && value.length <= 24 && !/[。！？!?]/.test(value)) return value
  }
  const at = snippet.match(/(?:来自|约稿|博主|作者|@)\s*([\w\u4e00-\u9fa5·.\-]{2,24})/)
  if (at) return at[1]
  return '小红书创作者 ' + uid.slice(0, 6)
}

/** Turn web-search sources into conservative XHS *profile* candidates. */
export function normalizeXhsSources(sources) {
  const seen = new Set()
  const candidates = []
  for (const source of Array.isArray(sources) ? sources : []) {
    const rawUrl = String((source && source.url) || '').trim()
    const match = rawUrl.match(XHS_PROFILE)
    if (!match) continue
    // Prefer the account root: a note URL is /user/profile/<uid>/<noteId>, drop the note part.
    const uid = match[1]
    if (seen.has(uid)) continue
    seen.add(uid)
    const snippet = cleanText(source.snippet || source.summary || '', 260)
    const title = cleanText(source.title, 100)
    const name = nameFromSource(source, uid)
    const profileUrl = 'https://www.xiaohongshu.com/user/profile/' + uid
    const fansText = (snippet.match(/([\d.]+\s*[万wW千kK]?\+?)\s*粉丝/) || [])[1] || ''
    const likesText = (snippet.match(/([\d.]+\s*[万wW千kK]?\+?)\s*获赞/) || [])[1] || ''
    candidates.push({
      id: 'xhs-' + uid,
      uid,
      name,
      type: creatorType([name, title, snippet].join(' ')),
      profileUrl,
      snippet,
      sourceTitle: title === name ? '' : title,
      sales: null,
      rating: null,
      reviews: null,
      fans: parseCount(fansText),
      likes: parseCount(likesText),
      fansText,
      likesText,
      source: '小红书公开搜索',
    })
  }
  return candidates.slice(0, 10)
}

export function apply(ctx) {
  const port = Number(process.env.ORG_TALENT_XHS_PORT) || DEFAULT_PORT
  const sketch = createSketchHandler(ctx, port)
  const cache = new Map()
  const json = (res, status, body) => {
    const payload = JSON.stringify(body)
    res.writeHead(status, {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'access-control-allow-origin': '*',
      'access-control-allow-headers': 'content-type',
      'access-control-allow-methods': 'GET, OPTIONS',
    })
    res.end(payload)
  }
  const server = http.createServer(async (req, res) => {
    try {
      if (req.url === '/canvas/vision') { await sketch.handle(req, res); return }
      if (req.method === 'OPTIONS') { res.writeHead(204, { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'GET, OPTIONS' }); res.end(); return }
      const url = new URL(req.url || '/', 'http://127.0.0.1')
      if (url.pathname === '/xhs/health') { json(res, 200, { ok: true, port, service: 'org-talent-xhs-search' }); return }
      if (url.pathname !== '/xhs/search') { json(res, 404, { ok: false, error: 'not found' }); return }
      const q = cleanText(url.searchParams.get('q'), 120)
      if (!q) { json(res, 400, { ok: false, error: '请输入需求关键词。' }); return }
      const key = q.toLowerCase()
      const now = Date.now()
      const cached = cache.get(key)
      if (cached && now - cached.at < CACHE_TTL_MS && url.searchParams.get('refresh') !== '1') { json(res, 200, { ...cached.value, cached: true }); return }
      const web = ctx.get ? ctx.get('web') : ctx.web
      if (!web || typeof web.search !== 'function') { json(res, 503, { ok: false, error: 'DSH 网页搜索服务不可用，暂时无法检索小红书。' }); return }
      let result = null
      let lastSearchError = null
      const searchQuery = 'site:xiaohongshu.com/user/profile ' + q + ' 小红书号'
      // The host picks a search provider by model route; try the DeepSeek routes first, then the default.
      for (const route of ['deepseek-account', 'deepseek-official', undefined]) {
        try {
          const request = { query: searchQuery, maxResults: 12 }
          if (route) request.llmProvider = route
          const attempt = await web.search(request, AbortSignal.timeout(30000))
          if (!result || (attempt && attempt.sources && attempt.sources.length)) result = attempt
          if (attempt && attempt.sources && attempt.sources.length) break
        } catch (error) { lastSearchError = error }
      }
      if (!result) {
        json(res, 200, { ok: false, error: '小红书检索失败：' + (lastSearchError && lastSearchError.message || lastSearchError || '搜索服务没有返回结果'), query: q })
        return
      }
      const candidates = normalizeXhsSources(result && result.sources)
      if (!candidates.length) {
        const value = { ok: false, error: '小红书公开搜索暂未找到匹配的创作者主页，可换一个更具体的需求关键词再试。', query: q, candidates: [], searchedAt: new Date().toISOString(), debug: { total: (result && result.sources || []).length, urls: (result && result.sources || []).slice(0, 6).map(item => String(item.url || '').slice(0, 140)) } }
        cache.set(key, { at: now, value })
        json(res, 200, value)
        return
      }
      const value = {
        ok: true, query: q, source: 'xiaohongshu_public_search', candidates, searchedAt: new Date().toISOString(),
        note: '来自小红书公开搜索，仅展示公开主页；销量、评分未公开，不伪造数据。',
      }
      cache.set(key, { at: now, value })
      json(res, 200, value)
    } catch (error) {
      try { json(res, 500, { ok: false, error: '检索服务异常：' + (error && error.message || error) }) } catch {}
    }
  })
  server.on('error', error => { console.error('[org-talent] xhs search helper:', error && error.message || error) })
  ctx.effect(() => {
    server.listen(port, '127.0.0.1')
    return () => { sketch.stop(); try { server.close() } catch {} }
  })
}
