/* Magic canvas shared brush engine — desktop Electron renderer + mobile page.
   iPad-style brush groups: 素描 / 着墨 / 绘画 / 艺术效果. Pure Canvas 2D, no dependencies. */
(function (global) {
  'use strict'

  var BRUSHES = [
    { id: 'pencil', name: '铅笔', icon: '✏️', group: 'sketch', hint: '细颗粒 · 轻铅灰' },
    { id: 'ink', name: '钢笔', icon: '🖊️', group: 'ink', hint: '利落实线' },
    { id: 'marker', name: '马克笔', icon: '🖍️', group: 'ink', hint: '半透明宽笔' },
    { id: 'watercolor', name: '水彩', icon: '💧', group: 'paint', hint: '透明晕染' },
    { id: 'oil', name: '油画', icon: '🎨', group: 'paint', hint: '厚涂笔触' },
    { id: 'crayon', name: '蜡笔', icon: '🖍', group: 'fx', hint: '粗颗粒纹理' },
    { id: 'airbrush', name: '喷枪', icon: '💨', group: 'fx', hint: '柔边喷雾' },
  ]

  var BRUSH_GROUPS = [
    { id: 'sketch', name: '素描', ids: ['pencil'] },
    { id: 'ink', name: '着墨', ids: ['ink', 'marker'] },
    { id: 'paint', name: '绘画', ids: ['watercolor', 'oil'] },
    { id: 'fx', name: '艺术效果', ids: ['crayon', 'airbrush'] },
  ]

  function hexToRgb(hex) {
    var value = String(hex || '').trim().replace('#', '')
    if (value.length === 3) value = value[0] + value[0] + value[1] + value[1] + value[2] + value[2]
    if (!/^[0-9a-f]{6}$/i.test(value)) return [124, 92, 191]
    return [parseInt(value.slice(0, 2), 16), parseInt(value.slice(2, 4), 16), parseInt(value.slice(4, 6), 16)]
  }

  function rgba(hex, alpha) {
    var rgb = hexToRgb(hex)
    return 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + Math.max(0, Math.min(1, alpha)) + ')'
  }

  // amount > 0 lightens toward white; amount < 0 darkens toward near-black.
  function shade(hex, amount) {
    var rgb = hexToRgb(hex)
    var target = amount >= 0 ? 255 : 30
    var k = Math.min(1, Math.abs(amount))
    var mixed = rgb.map(function (channel) { return Math.round(channel + (target - channel) * k) })
    return '#' + mixed.map(function (channel) { return channel.toString(16).padStart(2, '0') }).join('')
  }

  function createBrushEngine(options) {
    var getCtx = options.getCtx
    var getState = options.getState
    var background = options.background || '#fffdf9'
    var stroke = null

    function rr(min, max) { return min + Math.random() * (max - min) }

    function line(ctx, x1, y1, x2, y2, width, style, alpha) {
      ctx.save()
      ctx.globalAlpha = alpha
      ctx.strokeStyle = style
      ctx.lineWidth = Math.max(0.6, width)
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.beginPath()
      ctx.moveTo(x1, y1)
      ctx.lineTo(x2, y2)
      ctx.stroke()
      ctx.restore()
    }

    function dot(ctx, x, y, radius, style, alpha) {
      ctx.save()
      ctx.globalAlpha = alpha
      ctx.fillStyle = style
      ctx.beginPath()
      ctx.arc(x, y, Math.max(0.3, radius), 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }

    function softDot(ctx, x, y, radius, color, alpha) {
      ctx.save()
      var g = ctx.createRadialGradient(x, y, 0, x, y, radius)
      g.addColorStop(0, rgba(color, alpha))
      g.addColorStop(0.55, rgba(color, alpha * 0.55))
      g.addColorStop(1, rgba(color, 0))
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(x, y, radius, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }

    function paintSegment(ctx, type, color, size, x1, y1, x2, y2) {
      var dx = x2 - x1
      var dy = y2 - y1
      var dist = Math.hypot(dx, dy) || 0.001
      var nx = -dy / dist
      var ny = dx / dist

      if (type === 'eraser') {
        line(ctx, x1, y1, x2, y2, Math.max(18, size * 2.2), background, 1)
        return
      }
      if (type === 'ink') {
        line(ctx, x1, y1, x2, y2, Math.max(1.3, size * 0.9), color, 1)
        return
      }
      if (type === 'pencil') {
        line(ctx, x1, y1, x2, y2, Math.max(1, size * 0.62), color, 0.78)
        var pn = Math.min(12, Math.max(2, Math.round(dist / 2.4)))
        for (var pi = 0; pi < pn; pi += 1) {
          var pt = Math.random()
          var poff = rr(-0.42, 0.42) * size
          dot(ctx, x1 + dx * pt + nx * poff + rr(-0.9, 0.9), y1 + dy * pt + ny * poff + rr(-0.9, 0.9), rr(0.35, 0.85) + size * 0.035, color, rr(0.12, 0.28))
        }
        return
      }
      if (type === 'marker') {
        var mw = Math.max(2, size * 1.85)
        line(ctx, x1, y1, x2, y2, mw, color, 0.55)
        line(ctx, x1 + nx * mw * 0.18, y1 + ny * mw * 0.18, x2 + nx * mw * 0.18, y2 + ny * mw * 0.18, mw * 0.42, shade(color, 0.3), 0.2)
        return
      }
      if (type === 'crayon') {
        var cw = Math.max(2, size * 1.15)
        line(ctx, x1, y1, x2, y2, cw * 0.8, color, 0.34)
        var cn = Math.min(30, Math.max(4, Math.round(dist / 1.7)))
        for (var ci = 0; ci < cn; ci += 1) {
          var ct = Math.random()
          var coff = rr(-0.55, 0.55) * cw
          var cr = cw * rr(0.12, 0.34)
          dot(ctx, x1 + dx * ct + nx * coff + rr(-0.8, 0.8), y1 + dy * ct + ny * coff + rr(-0.8, 0.8), cr, color, rr(0.22, 0.48))
        }
        line(ctx, x1 + nx * cw * 0.28, y1 + ny * cw * 0.28, x2 + nx * cw * 0.28, y2 + ny * cw * 0.28, Math.max(1, cw * 0.18), shade(color, 0.28), 0.26)
        return
      }
      if (type === 'watercolor') {
        line(ctx, x1, y1, x2, y2, Math.max(2, size * 1.25), color, 0.055)
        var ws = Math.max(2.2, size * 0.24)
        var wn = Math.min(20, Math.max(1, Math.ceil(dist / ws)))
        for (var wi = 1; wi <= wn; wi += 1) {
          var wt = wi / wn
          var wpx = x1 + dx * wt
          var wpy = y1 + dy * wt
          var woff = rr(-0.35, 0.35) * size
          var wr = size * rr(1.15, 1.85)
          softDot(ctx, wpx + nx * woff + rr(-0.15, 0.15) * size, wpy + ny * woff + rr(-0.15, 0.15) * size, wr, color, 0.105)
          softDot(ctx, wpx + rr(-0.2, 0.2) * size, wpy + rr(-0.2, 0.2) * size, wr * 0.52, color, 0.065)
        }
        return
      }
      if (type === 'airbrush') {
        var aw = Math.max(3, size * 2.2)
        var as = Math.max(1.5, size * 0.27)
        var an = Math.min(16, Math.max(1, Math.ceil(dist / as)))
        for (var ai = 1; ai <= an; ai += 1) {
          var at = ai / an
          var ax = x1 + dx * at + (Math.random() + Math.random() + Math.random() - 1.5) * aw * 0.42
          var ay = y1 + dy * at + (Math.random() + Math.random() + Math.random() - 1.5) * aw * 0.42
          softDot(ctx, ax, ay, aw * rr(0.5, 0.82), color, 0.075)
        }
        return
      }
      if (type === 'oil') {
        var ow = Math.max(3, size * 1.85)
        line(ctx, x1, y1, x2, y2, ow * 0.92, shade(color, -0.1), 0.93)
        for (var oj = -2; oj <= 2; oj += 1) {
          var ooff = oj * ow * 0.27 + rr(-0.05, 0.05) * ow
          var ocolor = shade(color, oj === 0 ? 0.24 : (oj % 2 === 0 ? 0.12 : -0.12))
          var owidth = Math.max(1.4, ow * (oj === 0 ? 0.34 : 0.23))
          line(ctx, x1 + nx * ooff, y1 + ny * ooff, x2 + nx * ooff, y2 + ny * ooff, owidth, ocolor, 0.84)
          var ot = Math.random()
          dot(ctx, x1 + dx * ot + nx * ooff, y1 + dy * ot + ny * ooff, Math.max(1, ow * 0.09), shade(color, 0.32), 0.32)
        }
        return
      }
      // Unknown brush id: fall back to crisp ink.
      line(ctx, x1, y1, x2, y2, Math.max(1.3, size * 0.9), color, 1)
    }

    function begin(point) {
      var state = getState()
      var type = state.eraser ? 'eraser' : (state.brushType || 'ink')
      var size = Math.max(2, Number(state.brush) || 10)
      var color = state.color || '#7c5cbf'
      stroke = { type: type, color: color, size: size, last: { x: point.x - 0.01, y: point.y - 0.01 } }
      movePoint(point)
    }

    function movePoint(point) {
      if (!stroke) return
      var ctx = getCtx()
      if (!ctx || !point) return
      var from = stroke.last
      var dx = point.x - from.x
      var dy = point.y - from.y
      if (Math.hypot(dx, dy) < 0.015) return
      ctx.save()
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1
      paintSegment(ctx, stroke.type, stroke.color, stroke.size, from.x, from.y, point.x, point.y)
      ctx.restore()
      stroke.last = { x: point.x, y: point.y }
    }

    function end() { stroke = null }

    return { begin: begin, move: movePoint, end: end, isActive: function () { return Boolean(stroke) } }
  }

  global.MagicBrush = {
    BRUSHES: BRUSHES,
    BRUSH_GROUPS: BRUSH_GROUPS,
    createBrushEngine: createBrushEngine,
    shade: shade,
  }
})(typeof window !== 'undefined' ? window : globalThis)
