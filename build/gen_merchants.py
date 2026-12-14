#!/usr/bin/env python3
"""Generates project/Calm-Merchants.dc.html (under Calm-Proof): a grey tray holding a field of exactly 70,000 dots,
one per merchant. The field fills in the first time it is seen, then dots keep lighting up in mint like orders coming in.
A few real merchant logos sit on white tiles over the field."""
import os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOGOS = [('adf11b3bd441d930be91918fe55d70a5', 'البداح للعود', 44, 56), ('22343facc8338e0c1223a14d05fceebb', 'مفارش العييري', 83, 54),
         ('8837bf6bb7424d7ec8679c0eb4fc4466', 'أسناس', 106, 40), ('26af3dd8918c7fecd53f0cc338eb5332', 'BAZIL', 94, 48),
         ('27f55a470d64dcb650697ac6456bba59', 'BLANCO', 85, 52), ('716e4bbbbb0d431a1485fff1fe9e854a', 'CVALEY', 124, 36),
         ('ab9ec4da618832d8aabb73f57351bd66', 'Gaudy', 132, 32), ('74f36fdf0c3da11ed752e1f38b4b730c', 'كينزا', 66, 56),
         ('5a6156e4d64f85ef3b2354a52f52a1e9', 'مكعب', 109, 42), ('21ef2c93b2c328a1f31fbd57faeab4a4', 'Team Saudi', 120, 38)]
# where the tiles sit on the field (percent of width, percent of height)
SPOTS_W = [(9, 22, 3), (27, 70, 0), (44, 30, 6), (62, 76, 9), (79, 26, 2), (93, 68, 4), (17, 46, 8), (71, 50, 1)]
SPOTS_C = [(22, 20, 3), (74, 36, 0), (30, 74, 6), (78, 82, 9)]

def tiles(c):
    k, tw, th, r = (0.6, 96, 56, 16) if c else (0.8, 136, 76, 20)
    out = []
    for n, (x, y, i) in enumerate(SPOTS_C if c else SPOTS_W):
        bid, alt, w, h = LOGOS[i]
        out.append('<li style="position:absolute;left:%d%%;top:%d%%;transform:translate(-50%%,-50%%);display:flex;align-items:center;justify-content:center;'
                   'width:%dpx;height:%dpx;border-radius:%dpx;corner-shape:squircle;background:#fff;box-shadow:0 0 1px rgba(0,0,0,.08),0 8px 24px rgba(0,30,36,.08);'
                   '{{tileFx}}transition-delay:%dms">'
                   '<img src="/_blob/%s" alt="%s" width="%d" height="%d" loading="lazy" decoding="async" style="display:block;width:%dpx;height:%dpx"></li>'
                   % (x, y, tw, th, r, n * 90, bid, alt, round(w * k), round(h * k), round(w * k), round(h * k)))
    return '\n'.join(out)

def section(c):
    sid = 'calm-merch-title' + ('-c' if c else '')
    pill = '<span style="display:inline-flex;flex:none;height:32px;padding:0 14px;border-radius:9999px;background:#fff;color:#005232;font-size:13px;line-height:32px;font-weight:600">الأكبر في السعودية</span>'
    if c:
        head = ('<div style="padding:0 20px">%s<h2 id="%s" style="margin:16px 0 0;font-size:24px;line-height:32px;font-weight:700;color:#003C47">كل نقطة هنا تاجر يبيع على&nbsp;سلة</h2>'
                '<p style="margin:8px 0 0;font-size:16px;line-height:24px;color:rgba(0,60,71,.68)">أكثر من <span class="nx-num">70,000</span> تاجر، من محل صغير في حيّك إلى أكبر العلامات في المملكة.</p></div>' % (pill, sid))
    else:
        head = ('<div style="display:flex;align-items:flex-end;justify-content:space-between;gap:24px"><div><h2 id="%s" style="margin:0;font-size:32px;line-height:40px;font-weight:700;color:#003C47">كل نقطة هنا تاجر يبيع على&nbsp;سلة</h2>'
                '<p style="margin:8px 0 0;font-size:18px;line-height:28px;color:rgba(0,60,71,.68)">أكثر من <span class="nx-num">70,000</span> تاجر، من محل صغير في حيّك إلى أكبر العلامات في المملكة.</p></div>%s</div>' % (sid, pill))
    return '''<section aria-labelledby="%s" style="padding:%s">
  <div style="%s">
    <div style="background:#F5F5F5;border-radius:%dpx;corner-shape:squircle;padding:%s;overflow:hidden">
      %s
      <div style="position:relative;margin:%s;height:%dpx">
        <canvas ref="{{cvRef}}" aria-hidden="true" style="position:absolute;inset:0;display:block;width:100%%;height:100%%"></canvas>
        <ul aria-label="من تجار سلة" style="margin:0;padding:0;list-style:none">
%s
        </ul>
      </div>
    </div>
  </div>
</section>''' % (sid, '16px 0 48px' if c else '32px 0 64px',
                 'padding:0 8px' if c else 'max-width:1200px;margin:0 auto;padding:0 32px',
                 32 if c else 48, '24px 0 12px' if c else '48px', head,
                 '24px 12px 0' if c else '40px 0 0', 320 if c else 440, tiles(c))

JS = r'''class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.N = 70000;
    this.state = { tiles: false };
    this._cv = null; this._g = null; this._base = null; this._fl = []; this._p = 0; this._t0 = 0;
    this._seen = false; this._raf = 0; this._last = 0;
    this.cvRef = (el) => { if (el === this._cv) return; this._cv = el; if (el && this._mounted) this._setup(); };
  }
  _rm() { try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } }
  componentDidMount() { this._mounted = true; this._setup(); }
  componentWillUnmount() { cancelAnimationFrame(this._raf); if (this._ro) this._ro.disconnect(); if (this._io) this._io.disconnect(); }
  _setup() {
    const cv = this._cv; if (!cv || this._ready) return; this._ready = true;
    // the order dots appear in is fixed but scattered, so the field fills like rain, not row by row
    this._th = new Float32Array(this.N);
    for (let i = 0; i < this.N; i++) { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; this._th[i] = x - Math.floor(x); }
    if (this._rm() || typeof IntersectionObserver === 'undefined') { this._p = 1; this.setState({ tiles: true }); }
    if (typeof ResizeObserver !== 'undefined') { this._ro = new ResizeObserver(() => this._layout()); this._ro.observe(cv); }
    if (typeof IntersectionObserver !== 'undefined') {
      this._io = new IntersectionObserver((es) => {
        this._seen = es[0].isIntersecting;
        if (this._seen && !this._t0 && this._p < 1) this._t0 = performance.now();
        if (this._seen) this._kick();
      }, { threshold: 0.2 });
      this._io.observe(cv);
    }
    this._layout();
  }
  _layout() {
    const cv = this._cv; if (!cv) return;
    const d = window.devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    cv.width = Math.round(w * d); cv.height = Math.round(h * d);
    const W = cv.width, H = cv.height;
    // 70,000 = cols x rows exactly, so the grid has no half row; pick the shape nearest the box
    const shapes = [[500, 140], [400, 175], [350, 200], [280, 250], [250, 280]];
    let best = shapes[0];
    for (const sh of shapes) if (Math.abs(Math.log((sh[0] / sh[1]) / (W / H))) < Math.abs(Math.log((best[0] / best[1]) / (W / H)))) best = sh;
    const cols = best[0], rows = best[1];
    // whole device pixels per dot, so every dot and gap is identical (no stripes)
    // on screens without many pixels a whole-pixel step would shrink the field, so keep the step and round each dot instead
    const f = Math.min(W / cols, H / rows), p = Math.floor(f) / f >= 0.9 ? Math.floor(f) : f;
    const sz = Math.max(1, Math.round(p * 0.6));
    this._g = { W, H, cols, px: p, s: sz, ox: Math.floor((W - cols * p) / 2), oy: Math.floor((H - rows * p) / 2) };
    this._base = null; this._paint(performance.now());
  }
  _dots(ctx, p) {
    const { cols, px, s, ox, oy } = this._g, th = this._th;
    ctx.fillStyle = 'rgba(0,73,86,.32)';
    for (let i = 0; i < this.N; i++) { if (th[i] > p) continue; const c = i % cols, r = (i / cols) | 0; ctx.fillRect(Math.round(ox + c * px), Math.round(oy + r * px), s, s); }
  }
  _kick() { if (!this._raf) this._raf = requestAnimationFrame((t) => this._frame(t)); }
  _frame(t) {
    this._raf = 0;
    if (!this._seen || document.hidden) return;
    if (t - this._last >= 33) { this._last = t; this._paint(t); }
    if (!this._rm()) this._kick();
  }
  _paint(t) {
    const g = this._g, cv = this._cv; if (!g || !cv) return;
    const ctx = cv.getContext('2d');
    if (this._p < 1) {
      if (this._t0) { const q = Math.min(1, (t - this._t0) / 2200); this._p = 1 - Math.pow(1 - q, 3); }
      ctx.clearRect(0, 0, g.W, g.H); this._dots(ctx, this._p);
      if (this._p >= 1 && !this.state.tiles) this.setState({ tiles: true });
      return;
    }
    if (!this._base) {
      const b = document.createElement('canvas'); b.width = g.W; b.height = g.H; this._dots(b.getContext('2d'), 1); this._base = b;
    }
    ctx.clearRect(0, 0, g.W, g.H); ctx.drawImage(this._base, 0, 0);
    if (this._rm()) return;
    // a few merchants make a sale every frame
    for (let k = 0; k < 4; k++) this._fl.push({ i: (Math.random() * this.N) | 0, t0: t });
    const life = 1400, keep = [];
    for (const f of this._fl) {
      const a = (t - f.t0) / life; if (a >= 1) continue; keep.push(f);
      const al = a < 0.15 ? a / 0.15 : 1 - (a - 0.15) / 0.85, c = f.i % g.cols, r = (f.i / g.cols) | 0;
      ctx.fillStyle = 'rgba(0,178,128,' + (al * 0.95).toFixed(3) + ')';
      ctx.fillRect(Math.round(g.ox + c * g.px) - 1, Math.round(g.oy + r * g.px) - 1, g.s + 2, g.s + 2);
    }
    this._fl = keep;
  }
  renderVals() {
    const c = this.props.compact ?? false;
    return {
      wide: !c, compact: c, cvRef: this.cvRef,
      tileFx: 'transition:opacity .6s cubic-bezier(.2,.7,.2,1),transform .6s cubic-bezier(.2,.7,.2,1);opacity:' + (this.state.tiles ? 1 : 0) + ';'
    };
  }
}
'''

TPL = '''<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<title>سلة · الهدوء · التجار</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<style>
@font-face{font-family:"Salla Ping";src:url(/_blob/4e0a2def4b59356e34937b1d83e857ce) format("woff2");font-weight:400}
@font-face{font-family:"Salla Ping";src:url(/_blob/9bc661881d9318a8c5aae63d6e2e93f4) format("woff2");font-weight:500}
@font-face{font-family:"Salla Ping";src:url(/_blob/347a6179fb9a380f787361459042d623) format("woff2");font-weight:700}
body{margin:0}
</style>
</helmet>
<div dir="rtl" style="font-family:'Salla Ping',system-ui,sans-serif;color:rgba(0,60,71,.88);direction:rtl;background:#fff;font-size:16px;line-height:24px">

<!-- 70,000 dots, one per merchant, in a grey tray. Mint dots are sales happening now. -->
<sc-if value="{{wide}}" hint-placeholder-val="{{ true }}">
''' + section(False) + '''
</sc-if>

<sc-if value="{{compact}}" hint-placeholder-val="{{ false }}">
''' + section(True) + '''
</sc-if>

</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1440,"height":720},"compact":{"editor":"boolean","default":false}}'>
''' + JS + '''</script>
</body>
</html>
'''
open(os.path.join(ROOT, 'project', 'Calm-Merchants.dc.html'), 'w', encoding='utf-8').write(TPL)
print('ok', len(TPL))
