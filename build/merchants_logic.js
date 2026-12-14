class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.N = 70000;
    // fields of trade, right to left, with their share of the columns (illustrative, not real figures)
    this.SEC = [['عطور وبخور', 60], ['أزياء', 70], ['تجميل وعناية', 50], ['قهوة وحلويات', 45], ['منزل ومفروشات', 45],
                ['إلكترونيات', 40], ['رياضة', 30], ['هدايا وورد', 30], ['أطفال', 30]];
    // muted brand colours so a wall of shops still reads calm
    this.PAL = ['#C0705A', '#4E9A93', '#41566B', '#C79A55', '#6F9460', '#8A74A3', '#B46A76', '#3F8E84', '#C98A5E', '#5B5694', '#9E7D52', '#3E7462', '#A8657F', '#5A7FA8'];
    this.AR = 'ابتجحدرزسشصطعفقكلمنهوي';
    this.LA = 'ABCDEFGHKLMNOPRSTVZ';
    this._cv = null; this._box = null; this._tiles = [];
    this._k = 1; this._tx = 0; this._ty = 0; this._anim = null;
    this._p = 0; this._t0 = 0; this._seen = false; this._raf = 0; this._last = 0; this._fl = []; this._labels = [];
    this.cvRef = (el) => { if (el === this._cv) return; this._cv = el; if (el && this._mounted) this._setup(); };
    this.boxRef = (el) => { this._box = el; };
    this.tileRef = (el) => { if (el) this._tiles[+el.getAttribute('data-i')] = el; };
    this.zoomIn = () => this._zoomBy(2.5);
    this.zoomOut = () => this._zoomBy(1 / 2.5);
    this.zoomReset = () => this._zoomTo(1, null, null);
  }
  _rm() { try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } }
  componentDidMount() { this._mounted = true; this._setup(); }
  componentWillUnmount() { cancelAnimationFrame(this._raf); if (this._ro) this._ro.disconnect(); if (this._io) this._io.disconnect(); }

  _setup() {
    const cv = this._cv; if (!cv || this._ready) return; this._ready = true;
    this._th = new Float32Array(this.N);
    for (let i = 0; i < this.N; i++) { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; this._th[i] = x - Math.floor(x); }
    if (this._rm() || typeof IntersectionObserver === 'undefined') this._p = 1;
    if (typeof ResizeObserver !== 'undefined') { this._ro = new ResizeObserver(() => this._layout()); this._ro.observe(cv); }
    if (typeof IntersectionObserver !== 'undefined') {
      this._io = new IntersectionObserver((es) => {
        this._seen = es[0].isIntersecting;
        if (this._seen && !this._t0 && this._p < 1) this._t0 = performance.now();
        if (this._seen) this._kick();
      }, { threshold: 0.2 });
      this._io.observe(cv);
    }
    this._bind(cv);
    this._layout();
  }

  _layout() {
    const cv = this._cv; if (!cv) return;
    const d = window.devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    cv.width = Math.round(w * d); cv.height = Math.round(h * d);
    const Wd = cv.width, Hd = cv.height;
    // 70,000 = cols x rows exactly; pick the shape nearest the box
    const shapes = [[500, 140], [400, 175], [350, 200], [280, 250], [250, 280]];
    let best = shapes[0];
    for (const sh of shapes) if (Math.abs(Math.log((sh[0] / sh[1]) / (Wd / Hd))) < Math.abs(Math.log((best[0] / best[1]) / (Wd / Hd)))) best = sh;
    const cols = best[0], rows = best[1];
    const f = Math.min(Wd / cols, Hd / rows), P = Math.floor(f) / f >= 0.9 ? Math.floor(f) : f;
    // columns of each field, counted from the right
    const tot = this.SEC.reduce((a, s) => a + s[1], 0), bands = []; let acc = 0;
    this.SEC.forEach((s, j) => { const n = j === this.SEC.length - 1 ? cols - acc : Math.round(s[1] / tot * cols); bands.push([acc, acc + n]); acc += n; });
    const secOf = new Uint8Array(cols);
    bands.forEach((b, j) => { for (let r = b[0]; r < b[1]; r++) secOf[cols - 1 - r] = j; });
    this._g = { d, w, h, Wd, Hd, cols, rows, P, p0: P / d, sz: Math.max(1, Math.round(P * 0.6)),
                ox: Math.floor((Wd - cols * P) / 2), oy: Math.floor((Hd - rows * P) / 2), bands, secOf };
    this._g.gx0 = this._g.ox / d; this._g.gy0 = this._g.oy / d;
    this._k = 1; this._tx = this._g.gx0; this._ty = this._g.gy0; this._anim = null;
    this._base = null; this._icons = this._icons || {};
    this._paint(performance.now());
  }

  /* ---------- input ---------- */
  _bind(cv) {
    const pts = new Map(); let pinch = null, moved = false, downAt = null;
    const local = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener('pointerdown', (e) => {
      pts.set(e.pointerId, local(e)); moved = false; downAt = local(e);
      if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { dist: Math.hypot(a[0] - b[0], a[1] - b[1]), k: this._k }; }
      if (this._k > 1.001 || pts.size === 2) { try { cv.setPointerCapture(e.pointerId); } catch (x) {} }
    });
    cv.addEventListener('pointermove', (e) => {
      if (!pts.has(e.pointerId)) { this._hover(local(e)); return; }
      const prev = pts.get(e.pointerId), cur = local(e); pts.set(e.pointerId, cur);
      if (pts.size === 2 && pinch) {
        const [a, b] = [...pts.values()], dist = Math.hypot(a[0] - b[0], a[1] - b[1]);
        this._setView(pinch.k * dist / pinch.dist, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); moved = true; return;
      }
      if (this._k > 1.001) {
        if (Math.abs(cur[0] - downAt[0]) + Math.abs(cur[1] - downAt[1]) > 3) moved = true;
        this._tx += cur[0] - prev[0]; this._ty += cur[1] - prev[1]; this._clamp(); this._anim = null; this._paint(performance.now());
      }
    });
    const up = (e) => {
      const was = pts.has(e.pointerId); pts.delete(e.pointerId); if (pts.size < 2) pinch = null;
      if (was && !moved && e.type === 'pointerup') this._tap(local(e));
    };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('dblclick', (e) => { const [x, y] = local(e); this._zoomTo(this._k * 2.5, x, y); });
    cv.addEventListener('wheel', (e) => {
      const [x, y] = local(e);
      if (e.ctrlKey || e.metaKey) { e.preventDefault(); this._setView(this._k * Math.exp(-e.deltaY * 0.01), x, y); return; }
      if (this._k > 1.001) { e.preventDefault(); this._tx -= e.deltaX; this._ty -= e.deltaY; this._clamp(); this._paint(performance.now()); }
    }, { passive: false });
  }
  _tap(pt) {
    const hit = this._labels.find((l) => pt[0] >= l.x && pt[0] <= l.x + l.w && pt[1] >= l.y && pt[1] <= l.y + l.h);
    if (!hit || !this._g) return;
    // zoom so the whole field of trade fills the box
    const g = this._g, b = g.bands[hit.j], wC = (b[1] - b[0]) * g.p0, k = Math.min(g.w / (wC + 32), 40);
    const cx = g.gx0 + (g.cols - (b[0] + b[1]) / 2) * g.p0, cy = g.gy0 + g.rows * g.p0 / 2;
    this._zoomTo(Math.max(k, 2), null, null, [cx, cy]);
  }
  _hover(pt) {
    const on = this._labels.some((l) => pt[0] >= l.x && pt[0] <= l.x + l.w && pt[1] >= l.y && pt[1] <= l.y + l.h);
    this._cv.style.cursor = on ? 'pointer' : (this._k > 1.001 ? 'grab' : 'zoom-in');
  }
  _clamp() {
    const g = this._g, cw = g.cols * g.p0 * this._k, ch = g.rows * g.p0 * this._k, m = 24;
    this._tx = cw <= g.w ? (g.w - cw) / 2 : Math.min(m, Math.max(g.w - cw - m, this._tx));
    this._ty = ch <= g.h ? (g.h - ch) / 2 : Math.min(m, Math.max(g.h - ch - m, this._ty));
    if (this._k <= 1.001) { this._tx = g.gx0; this._ty = g.gy0; }
  }
  _setView(k, x, y) {
    if (!this._g) return;
    k = Math.max(1, Math.min(40, k)); this._p = 1;
    const wx = (x - this._tx) / this._k, wy = (y - this._ty) / this._k;
    this._k = k; this._tx = x - wx * k; this._ty = y - wy * k; this._clamp(); this._anim = null;
    this._cv.style.touchAction = k > 1.001 ? 'none' : 'pan-y';
    this._paint(performance.now()); this._kick();
  }
  _zoomBy(f) { if (this._g) this._zoomTo(this._k * f, this._g.w / 2, this._g.h / 2); }
  _zoomTo(k, x, y, centerOn) {
    const g = this._g; if (!g) return;
    k = Math.max(1, Math.min(40, k)); this._p = 1;
    let tx, ty;
    if (centerOn) { const wx = (centerOn[0] - this._tx) / this._k, wy = (centerOn[1] - this._ty) / this._k; tx = g.w / 2 - wx * k; ty = g.h / 2 - wy * k; }
    else if (x == null) { tx = g.gx0; ty = g.gy0; }
    else { const wx = (x - this._tx) / this._k, wy = (y - this._ty) / this._k; tx = x - wx * k; ty = y - wy * k; }
    const from = [this._k, this._tx, this._ty];
    const save = [this._k, this._tx, this._ty]; this._k = k; this._tx = tx; this._ty = ty; this._clamp();
    const to = [this._k, this._tx, this._ty]; [this._k, this._tx, this._ty] = save;
    this._cv.style.touchAction = to[0] > 1.001 ? 'none' : 'pan-y';
    if (this._rm()) { [this._k, this._tx, this._ty] = to; this._paint(performance.now()); return; }
    this._anim = { from, to, t0: performance.now(), dur: 450 }; this._kick();
  }

  /* ---------- drawing ---------- */
  _kick() { if (!this._raf) this._raf = requestAnimationFrame((t) => this._frame(t)); }
  _frame(t) {
    this._raf = 0;
    if (this._anim) {
      const a = this._anim, q = Math.min(1, (t - a.t0) / a.dur), e = 1 - Math.pow(1 - q, 3);
      // zoom in log space so it feels even
      const lk = Math.log(a.from[0]) + (Math.log(a.to[0]) - Math.log(a.from[0])) * e;
      this._k = Math.exp(lk); this._tx = a.from[1] + (a.to[1] - a.from[1]) * e; this._ty = a.from[2] + (a.to[2] - a.from[2]) * e;
      if (q >= 1) { [this._k, this._tx, this._ty] = a.to; this._anim = null; }
      this._paint(t); this._kick(); return;
    }
    if (!this._seen || document.hidden) return;
    if (t - this._last >= 33) { this._last = t; this._paint(t); }
    if (!this._rm() || this._p < 1) this._kick();
  }
  _hash(i) { let h = (i + 1) * 2654435761 >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13; return h >>> 0; }
  // plain grey dots; neighbouring fields differ by a shade so the districts still read
  _tone(j) { return j % 2 ? 'rgba(0,0,0,.26)' : 'rgba(0,0,0,.17)'; }
  // squircle (superellipse) path, same family as the CSS corner-shape used across the page
  _sq(ctx, x, y, w, h) {
    const cx = x + w / 2, cy = y + h / 2, a = w / 2, b = h / 2, n = 4, N = 36;
    ctx.beginPath();
    for (let k = 0; k <= N; k++) {
      const t = k / N * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
      const px = cx + a * Math.sign(c) * Math.pow(Math.abs(c), 2 / n), py = cy + b * Math.sign(s) * Math.pow(Math.abs(s), 2 / n);
      if (k) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    }
    ctx.closePath();
  }
  _baseDots(ctx, p) {
    const g = this._g, th = this._th;
    for (let pass = 0; pass < 2; pass++) {
      ctx.fillStyle = this._tone(pass);
      for (let i = 0; i < this.N; i++) {
        if (th[i] > p) continue; const c = i % g.cols, r = (i / g.cols) | 0; if (g.secOf[c] % 2 !== pass) continue;
        ctx.fillRect(Math.round(g.ox + c * g.P), Math.round(g.oy + r * g.P), g.sz, g.sz);
      }
    }
  }
  _rr(ctx, x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
  _logo(ctx, i, cx, cy, q, d) {
    const h = this._hash(i), col = this.PAL[h % this.PAL.length], st = (h >>> 5) % 5, ar = (h >>> 9) & 1;
    let txt = ar ? this.AR[(h >>> 10) % this.AR.length] : this.LA[(h >>> 10) % this.LA.length];
    if (!ar && ((h >>> 16) & 3) === 0) txt += this.LA[(h >>> 18) % this.LA.length];
    const R = q * 0.33;
    if (st === 0) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill(); }
    else if (st === 1) { ctx.fillStyle = col; this._sq(ctx, cx - R, cy - R, 2 * R, 2 * R); ctx.fill(); }
    else if (st === 3) { ctx.strokeStyle = col; ctx.lineWidth = Math.max(1, q * 0.055); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke(); }
    else if (st === 4) { const ga = ctx.globalAlpha; ctx.fillStyle = col; ctx.globalAlpha = ga * 0.16; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill(); ctx.globalAlpha = ga; }
    if (q < 30 * d) return;
    ctx.fillStyle = st === 0 || st === 1 ? '#fff' : col;
    const fs = (st === 2 ? 0.5 : 0.36) * q / (txt.length > 1 ? 1.35 : 1);
    ctx.font = '700 ' + fs.toFixed(1) + 'px "Salla Ping", system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(txt, cx, cy + fs * 0.06);
    if (st === 2) { ctx.fillStyle = col; this._rr(ctx, cx - q * 0.14, cy + fs * 0.62, q * 0.28, Math.max(1, q * 0.04), q * 0.02); ctx.fill(); }
  }
  _paint(t) {
    const g = this._g, cv = this._cv; if (!g || !cv) return;
    const ctx = cv.getContext('2d'), d = g.d, k = this._k;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, g.Wd, g.Hd);
    if (this._p < 1 && this._t0) { const q = Math.min(1, (t - this._t0) / 2200); this._p = 1 - Math.pow(1 - q, 3); }
    const s = g.P * k, tx = this._tx * d, ty = this._ty * d;   // device px
    if (k <= 1.001) {
      if (this._p < 1) this._baseDots(ctx, this._p);
      else {
        if (!this._base) { const b = document.createElement('canvas'); b.width = g.Wd; b.height = g.Hd; this._baseDots(b.getContext('2d'), 1); this._base = b; }
        ctx.drawImage(this._base, 0, 0);
      }
    } else {
      const c0 = Math.max(0, Math.floor(-tx / s)), c1 = Math.min(g.cols - 1, Math.ceil((g.Wd - tx) / s));
      const r0 = Math.max(0, Math.floor(-ty / s)), r1 = Math.min(g.rows - 1, Math.ceil((g.Hd - ty) / s));
      const css = s / d;
      if (css < 22) {
        // still just grey dots, growing as you come closer
        const z = Math.max(1, s * 0.5);
        for (let c = c0; c <= c1; c++) {
          ctx.fillStyle = this._tone(g.secOf[c]);
          for (let r = r0; r <= r1; r++) {
            const x = tx + c * s + (s - z) / 2, y = ty + r * s + (s - z) / 2;
            if (css < 6) ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(z)), Math.max(1, Math.round(z)));
            else { ctx.beginPath(); ctx.arc(x + z / 2, y + z / 2, z / 2, 0, 7); ctx.fill(); }
          }
        }
      } else {
        // close enough: each dot opens into a white squircle holding the shop's logo
        const a = Math.min(1, (css - 22) / 12), z = s * (0.5 + 0.36 * a);
        for (let c = c0; c <= c1; c++) for (let r = r0; r <= r1; r++) {
          const i = r * g.cols + c, x = tx + c * s + (s - z) / 2, y = ty + r * s + (s - z) / 2;
          if (a < 1) { ctx.fillStyle = this._tone(g.secOf[c]); ctx.globalAlpha = 1 - a; ctx.beginPath(); ctx.arc(x + z / 2, y + z / 2, z / 2, 0, 7); ctx.fill(); }
          ctx.globalAlpha = a; ctx.fillStyle = '#fff'; this._sq(ctx, x, y, z, z); ctx.fill();
          this._logo(ctx, i, x + z / 2, y + z / 2, z, d); ctx.globalAlpha = 1;
        }
      }
    }
    // a few shops make a sale every frame
    if (!this._rm() && this._p >= 1 && this._seen) for (let n = 0; n < 4; n++) this._fl.push({ i: (Math.random() * this.N) | 0, t0: t });
    const keep = [];
    for (const f of this._fl) {
      const a = (t - f.t0) / 1400; if (a >= 1) continue; keep.push(f);
      const al = a < 0.15 ? a / 0.15 : 1 - (a - 0.15) / 0.85, c = f.i % g.cols, r = (f.i / g.cols) | 0;
      const x = tx + c * s, y = ty + r * s; if (x < -s || y < -s || x > g.Wd || y > g.Hd) continue;
      if (s / d < 6) { ctx.fillStyle = 'rgba(0,178,128,' + (al * 0.95).toFixed(3) + ')'; const z = Math.max(1, Math.round(s * 0.6)); ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, z + 2, z + 2); }
      else { ctx.strokeStyle = 'rgba(0,178,128,' + al.toFixed(3) + ')'; ctx.lineWidth = Math.max(2, s * 0.06); const z = s * 0.92; this._sq(ctx, x + (s - z) / 2, y + (s - z) / 2, z, z); ctx.stroke(); }
    }
    this._fl = keep;
    // names of the fields of trade, pinned to the top of the box
    this._labels = [];
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.font = '600 12px "Salla Ping", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (this._p >= 1) g.bands.forEach((b, j) => {
      const xr = this._tx + (g.cols - b[0]) * g.p0 * k, xl = this._tx + (g.cols - b[1]) * g.p0 * k;
      const L = Math.max(xl, 0), Rr = Math.min(xr, g.w), wTxt = ctx.measureText(this.SEC[j][0]).width + 20;
      if (Rr - L < wTxt + 8) return;
      const cx = (L + Rr) / 2, y = Math.max(this._ty, 0) + 12;
      ctx.fillStyle = 'rgba(255,255,255,.94)'; this._rr(ctx, cx - wTxt / 2, y, wTxt, 26, 13); ctx.fill();
      ctx.fillStyle = '#004956'; ctx.fillText(this.SEC[j][0], cx, y + 13.5);
      this._labels.push({ j, x: cx - wTxt / 2, y, w: wTxt, h: 26 });
    });
    this._place();
  }
  // the big stores stay popped above their own cell, at the same size at every zoom
  _place() {
    const g = this._g, k = this._k, on = this._p >= 1;
    this._tiles.forEach((el) => {
      if (!el) return;
      const j = +el.getAttribute('data-s'), f = +el.getAttribute('data-f'), r = +el.getAttribute('data-r'), b = g.bands[j];
      const c = g.cols - 1 - Math.round(b[0] + (b[1] - b[0]) * f), row = Math.round(r * g.rows);
      const x = this._tx + (c + 0.5) * g.p0 * k, y = this._ty + (row + 0.5) * g.p0 * k;
      const vis = on && x > -80 && y > -60 && x < g.w + 80 && y < g.h + 60;
      el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) translate(-50%,-50%)';
      el.style.opacity = vis ? '1' : '0';
    });
  }
  renderVals() {
    const c = this.props.compact ?? false;
    return { wide: !c, compact: c, cvRef: this.cvRef, boxRef: this.boxRef, tileRef: this.tileRef, zoomIn: this.zoomIn, zoomOut: this.zoomOut, zoomReset: this.zoomReset };
  }
}
