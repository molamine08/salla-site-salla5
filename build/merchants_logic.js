class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.N = 70000;
    // fields of trade: name, share (illustrative), seed position (0..1 across, 0..1 down; right side first for RTL)
    this.SEC = [['عطور وبخور', 60, .86, .58], ['أزياء', 70, .67, .42], ['تجميل وعناية', 50, .72, .82], ['قهوة وحلويات', 45, .50, .64],
                ['منزل ومفروشات', 45, .33, .44], ['إلكترونيات', 40, .17, .64], ['رياضة', 30, .10, .32], ['هدايا وورد', 30, .50, .30], ['أطفال', 30, .30, .84]];
    this.DOT = '#D4D4D4';
    this.state = { pop: null };
    this._cv = null; this._tiles = []; this._logos = []; this._popEl = null;
    this.popRef = (el) => { this._popEl = el; };
    this._head = null; this._ctrl = null; this._cnt = null; this._intro = null; this._vig = 0; this._introDone = false;
    this.headRef = (el) => { this._head = el; };
    this.ctrlRef = (el) => { this._ctrl = el; };
    this.cntRef = (el) => { this._cnt = el; };
    this._run = null; this._stick = null; this._q = 0; this._inIntro = false;
    this.runRef = (el) => { this._run = el; };
    this.stickRef = (el) => { this._stick = el; };
    this.openBig = (e) => { const el = e.currentTarget; this._openBig(+el.getAttribute('data-i')); };
    this.closePop = (e) => { if (e) e.preventDefault(); this._close(); };
    this._k = 1; this._tx = 0; this._ty = 0; this._anim = null; this._spr = new Map();
    this._p = 0; this._t0 = 0; this._seen = false; this._raf = 0; this._last = 0; this._fl = []; this._labels = [];
    this.cvRef = (el) => { if (el === this._cv) return; this._cv = el; if (el && this._mounted) this._setup(); };
    this.tileRef = (el) => { if (el) this._tiles[+el.getAttribute('data-i')] = el; };
    this.logoRef = (el) => { if (el) this._logos[+el.getAttribute('data-i')] = el; };
    this.zoomIn = () => this._zoomBy(2.2);
    this.zoomOut = () => this._zoomBy(1 / 2.2);
    this.zoomReset = () => this._zoomTo(1, null, null);
  }
  _rm() { try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } }
  componentDidMount() { this._mounted = true; this._setup(); }
  componentWillUnmount() { if (this._scrollFn) { document.removeEventListener('scroll', this._scrollFn, true); window.removeEventListener('resize', this._scrollFn); } if (this._outside) document.removeEventListener('pointerdown', this._outside, true); cancelAnimationFrame(this._raf); if (this._ro) this._ro.disconnect(); if (this._io) this._io.disconnect(); }

  _setup() {
    const cv = this._cv; if (!cv || this._ready) return; this._ready = true;
    // the opening move replaces the fill: start close on the big stores, then pull back to all 70,000
    this._p = 1;
    if (this._rm() || typeof IntersectionObserver === 'undefined') this._introDone = true;
    this._chrome(this._introDone ? 1 : 0);
    if (typeof ResizeObserver !== 'undefined') { this._ro = new ResizeObserver(() => this._layout()); this._ro.observe(cv); }
    if (typeof IntersectionObserver !== 'undefined') {
      this._io = new IntersectionObserver((es) => {
        this._seen = es[0].isIntersecting;
        this._onScroll();
        if (this._seen) this._kick();
      }, { threshold: 0.2 });
      this._io.observe(cv);
    }
    this._bind(cv);
    // the section pins in the middle of the screen and the scroll drives the pull-back
    if (!this._introDone) {
      this._scrollFn = () => this._onScroll();
      document.addEventListener('scroll', this._scrollFn, { capture: true, passive: true });
      window.addEventListener('resize', this._scrollFn, { passive: true });
    }
    this._layout();
    this._onScroll();
  }
  _onScroll() {
    const run = this._run, st = this._stick; if (!run || !st || this._introDone && !this._inIntro) return;
    let sc = run.parentNode, vt = 0;
    for (; sc && sc.nodeType === 1; sc = sc.parentNode) { const o = getComputedStyle(sc).overflowY; if ((o === 'auto' || o === 'scroll') && sc.scrollHeight > sc.clientHeight + 1) break; }
    if (sc && sc.nodeType === 1) vt = sc.getBoundingClientRect().top;
    const r = run.getBoundingClientRect(), top = parseFloat(getComputedStyle(st).top) || 0, span = r.height - st.offsetHeight;
    const q = span > 0 ? Math.min(1, Math.max(0, (vt + top - r.top) / span)) : 1;
    if (q !== this._q) { this._q = q; this._kick(); }
  }

  _h(i) { let h = (i + 1) * 2654435761 >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13; return h >>> 0; }
  _r01(i) { return (this._h(i) % 100000) / 100000; }
  _noise(x, y, s) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const n = (a, b) => this._r01((a * 73856093) ^ (b * 19349663) ^ (s * 83492791));
    return (n(xi, yi) * (1 - u) + n(xi + 1, yi) * u) * (1 - v) + (n(xi, yi + 1) * (1 - u) + n(xi + 1, yi + 1) * u) * v;
  }

  _layout() {
    const cv = this._cv; if (!cv) return;
    const d = window.devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    cv.width = Math.round(w * d); cv.height = Math.round(h * d);
    const Wd = cv.width, Hd = cv.height, A = w / h;
    // a little more room than dots, for the quiet lanes between fields
    const C = this.N / 0.86, cols = Math.round(Math.sqrt(C * A)), rows = Math.round(C / cols), P = Wd / cols;
    const tot = this.SEC.reduce((a, s) => a + s[1], 0);
    const wt = this.SEC.map((s) => Math.sqrt(s[1] / tot));
    const fld = new Int8Array(cols * rows);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const u = (c + 0.5) / cols, v = (r + 0.5) / rows, x = u * A;
      // organic borders: distance to each field's centre, bent by soft noise
      const nz = (this._noise(u * 5, v * 5, 1) - 0.5) * 0.5 + (this._noise(u * 13, v * 13, 2) - 0.5) * 0.18;
      let best = 0, bd = 1e9;
      for (let j = 0; j < this.SEC.length; j++) {
        const dx = x - this.SEC[j][2] * A, dy = v - this.SEC[j][3];
        const dj = Math.sqrt(dx * dx + dy * dy) / (wt[j] * 2.2) + nz * (j % 2 ? 1 : -1) * 0.35;
        if (dj < bd) { bd = dj; best = j; }
      }
      fld[r * cols + c] = best;
    }
    // a one-cell lane wherever two fields meet
    const occ = new Int8Array(cols * rows), lane = new Int8Array(cols * rows); let M = 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const i = r * cols + c, f = fld[i];
      const edge = (c + 1 < cols && fld[i + 1] !== f) || (r + 1 < rows && fld[i + cols] !== f);
      occ[i] = edge ? 0 : 1; lane[i] = edge ? 1 : 0; if (!edge) M++;
    }
    // keep exactly 70,000 dots: the extra comes off the top, under the heading, along a soft edge
    if (M > this.N) {
      const sc = [];
      for (let i = 0; i < cols * rows; i++) if (occ[i]) { const u = (i % cols + .5) / cols - .5, v = ((i / cols) | 0) / rows - .5; sc.push([-v + this._noise(u * 7 + 9, v * 7 + 9, 3) * 0.12, i]); }
      sc.sort((a, b) => b[0] - a[0]);
      for (let n = 0; n < M - this.N; n++) occ[sc[n][1]] = 0;
      M = this.N;
    }
    // centre and size of each field, for its label and its popped stores
    const cx = new Float64Array(9), cy = new Float64Array(9), cn = new Float64Array(9);
    for (let i = 0; i < cols * rows; i++) if (occ[i]) { const f = fld[i]; cx[f] += i % cols; cy[f] += (i / cols) | 0; cn[f]++; }
    const cen = this.SEC.map((s, j) => [cx[j] / Math.max(1, cn[j]), cy[j] / Math.max(1, cn[j]), Math.sqrt(cn[j] / Math.PI)]);
    this._g = { d, w, h, Wd, Hd, cols, rows, P, fld, occ, lane, M, cen };
    this._th = new Float32Array(cols * rows); for (let i = 0; i < this._th.length; i++) this._th[i] = this._r01(i * 7 + 3);
    // anchor each popped store to a dot inside its own field
    this._anch = this._tiles.map((el) => {
      if (!el) return null;
      const j = +el.getAttribute('data-s'), du = +el.getAttribute('data-du'), dv = +el.getAttribute('data-dv'), ce = cen[j];
      const tc = ce[0] + du * ce[2], tr = ce[1] + dv * ce[2]; let bi = -1, bd = 1e9;
      for (let i = 0; i < cols * rows; i++) if (occ[i] && fld[i] === j) { const e = (i % cols - tc) ** 2 + (((i / cols) | 0) - tr) ** 2; if (e < bd) { bd = e; bi = i; } }
      return bi < 0 ? null : [bi % cols, (bi / cols) | 0];
    });
    this._k = 1; this._tx = 0; this._ty = 0; this._anim = null; this._base = null; this._spr.clear();
    this._inIntro = false; this._applyScroll();
    this._paint(performance.now());
  }
  /* ---------- opening move ---------- */
  _introStart() {
    const g = this._g, p = g.P / g.d, k = Math.min(this._max(), 64 / p);
    const a = (this._anch && (this._anch[2] || this._anch.find(Boolean))) || [g.cols / 2, g.rows / 2];
    let tx = g.w / 2 - (a[0] + .5) * p * k, ty = g.h * 0.58 - (a[1] + .5) * p * k;
    const save = [this._k, this._tx, this._ty]; this._k = k; this._tx = tx; this._ty = ty; this._clamp(); const out = [this._k, this._tx, this._ty];
    [this._k, this._tx, this._ty] = save; return out;
  }
  // heading, controls and hint show once the field is whole
  _chrome(v) {
    [this._head, this._ctrl].forEach((el) => { if (!el) return; el.style.transition = 'opacity .7s cubic-bezier(.2,.7,.2,1)'; el.style.opacity = String(v); el.style.pointerEvents = v ? '' : 'none'; });
  }
  // q: 0 at the pin, 1 when the section lets go. Hold close, pull back, then the words.
  _applyScroll() {
    if (this._introDone || !this._g) return;
    const q = this._q, zq = Math.min(1, Math.max(0, (q - 0.08) / 0.7)), e = zq < .5 ? 4 * zq * zq * zq : 1 - Math.pow(-2 * zq + 2, 3) / 2;
    if (zq < 1) {
      if (!this._inIntro) { this._inIntro = true; this._from = this._introStart(); this._chrome(0); this._close(); this._cv.style.pointerEvents = 'none'; }
      const f = this._from;
      this._k = Math.exp(Math.log(f[0]) * (1 - e)); this._tx = f[1] * (1 - e); this._ty = f[2] * (1 - e);
      this._vig = 1 - Math.min(1, e * 1.3);
      if (this._cnt) {
        const n = Math.min(this.N, Math.round(this.N / (this._k * this._k)));
        this._cnt.style.opacity = zq > 0.02 ? '1' : '0';
        const t = this._cnt.querySelector('[data-n]'); if (t) t.textContent = n.toLocaleString('en-US');
      }
    } else if (this._inIntro) {
      this._inIntro = false; this._vig = 0; this._k = 1; this._tx = 0; this._ty = 0;
      this._chrome(1); this._cv.style.pointerEvents = '';
      if (this._cnt) { const t = this._cnt.querySelector('[data-n]'); if (t) t.textContent = this.N.toLocaleString('en-US'); this._cnt.style.opacity = '0'; }
    }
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
        this._tx += cur[0] - prev[0]; this._ty += cur[1] - prev[1]; this._clamp(); this._anim = null; if (moved) this._close(); this._paint(performance.now());
      }
    });
    const up = (e) => {
      const was = pts.has(e.pointerId); pts.delete(e.pointerId); if (pts.size < 2) pinch = null;
      if (was && !moved && e.type === 'pointerup') this._tap(local(e));
    };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('dblclick', (e) => { const [x, y] = local(e); this._zoomTo(this._k * 2.2, x, y); });
    cv.addEventListener('wheel', (e) => {
      const [x, y] = local(e);
      if (e.ctrlKey || e.metaKey) { e.preventDefault(); this._setView(this._k * Math.exp(-e.deltaY * 0.01), x, y); return; }
      if (this._k > 1.001) { e.preventDefault(); this._close(); this._tx -= e.deltaX; this._ty -= e.deltaY; this._clamp(); this._paint(performance.now()); }
    }, { passive: false });
  }
  _hit(pt) { return this._labels.find((l) => pt[0] >= l.x && pt[0] <= l.x + l.w && pt[1] >= l.y && pt[1] <= l.y + l.h); }
  _tap(pt) {
    const hit = this._hit(pt), g = this._g; if (!g) return;
    if (!hit) {
      const p = g.P / g.d * this._k, c = Math.floor((pt[0] - this._tx) / p), r = Math.floor((pt[1] - this._ty) / p);
      let best = -1, bd = 1e9;
      // the nearest shop within a dot's reach, so small dots are still easy to hit
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        const cc = c + dc, rr = r + dr; if (cc < 0 || rr < 0 || cc >= g.cols || rr >= g.rows) continue;
        const i = rr * g.cols + cc; if (!g.occ[i]) continue;
        const e = ((cc + .5) * p + this._tx - pt[0]) ** 2 + ((rr + .5) * p + this._ty - pt[1]) ** 2; if (e < bd) { bd = e; best = i; }
      }
      if (best < 0) { this._close(); return; }
      const L = this._logos.filter(Boolean), im = L.length ? L[this._h(best) % L.length] : null;
      this._open((best % g.cols + .5) * p + this._tx, (((best / g.cols) | 0) + .5) * p + this._ty, Math.max(3, p * 0.3), im, g.fld[best]);
      return;
    }
    const ce = g.cen[hit.j], p = g.P / g.d, k = Math.min(g.h / (ce[2] * 2.4 * p), g.w / (ce[2] * 2.4 * p));
    this._zoomTo(Math.max(2, Math.min(k, this._max())), null, null, [(ce[0] + .5) * p, (ce[1] + .5) * p], true);
  }
  _openBig(n) {
    const el = this._tiles[n], a = this._anch && this._anch[n], g = this._g; if (!el || !a || !g) return;
    const p = g.P / g.d * this._k, im = el.querySelector('img');
    this._open((a[0] + .5) * p + this._tx, (a[1] + .5) * p + this._ty, el.offsetHeight / 2, im, +el.getAttribute('data-s'));
  }
  _open(x, y, gap, im, j) {
    const g = this._g; if (!im) return;
    const W = 248, below = y < 260, left = Math.max(12, Math.min(g.w - W - 12, x - W / 2));
    this.setState({ pop: { x, y, gap, below, left, logo: im.getAttribute('src'), name: im.getAttribute('data-name') || im.getAttribute('alt') || '', field: this.SEC[j] ? this.SEC[j][0] : '' } });
    if (!this._outside) {
      this._outside = (e) => { if (!this.state.pop) return; if (this._popEl && this._popEl.contains(e.target)) return; if (e.target === this._cv || (e.target.closest && e.target.closest('[data-big]'))) return; this._close(); };
      document.addEventListener('pointerdown', this._outside, true);
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') this._close(); });
    }
  }
  _hover(pt) { this._cv.style.cursor = this._hit(pt) ? 'pointer' : (this._k > 1.001 ? 'grab' : 'zoom-in'); }
  _max() { const g = this._g; return g ? Math.max(2, 72 / (g.P / g.d)) : 10; }
  _clamp() {
    const g = this._g, cw = g.w * this._k, ch = g.h * this._k;
    this._tx = Math.min(0, Math.max(g.w - cw, this._tx)); this._ty = Math.min(0, Math.max(g.h - ch, this._ty));
  }
  _close() { if (this.state.pop) this.setState({ pop: null }); }
  _setView(k, x, y) {
    if (!this._g) return; this._close();
    k = Math.max(1, Math.min(this._max(), k)); this._p = 1;
    const wx = (x - this._tx) / this._k, wy = (y - this._ty) / this._k;
    this._k = k; this._tx = x - wx * k; this._ty = y - wy * k; this._clamp(); this._anim = null;
    this._cv.style.touchAction = k > 1.001 ? 'none' : 'pan-y';
    this._paint(performance.now()); this._kick();
  }
  _zoomBy(f) { if (this._g) this._zoomTo(this._k * f, this._g.w / 2, this._g.h * 0.6); }
  _zoomTo(k, x, y, world) {
    const g = this._g; if (!g) return; this._close();
    k = Math.max(1, Math.min(this._max(), k)); this._p = 1;
    let tx, ty;
    if (world) { tx = g.w / 2 - world[0] * k; ty = g.h * 0.6 - world[1] * k; }
    else if (x == null) { tx = 0; ty = 0; }
    else { const wx = (x - this._tx) / this._k, wy = (y - this._ty) / this._k; tx = x - wx * k; ty = y - wy * k; }
    const from = [this._k, this._tx, this._ty], save = from.slice();
    this._k = k; this._tx = tx; this._ty = ty; this._clamp();
    const to = [this._k, this._tx, this._ty]; [this._k, this._tx, this._ty] = save;
    this._cv.style.touchAction = to[0] > 1.001 ? 'none' : 'pan-y';
    if (this._rm()) { [this._k, this._tx, this._ty] = to; this._paint(performance.now()); return; }
    this._anim = { from, to, t0: performance.now(), dur: 450 }; this._kick();
  }

  /* ---------- drawing ---------- */
  _kick() { if (!this._raf) this._raf = requestAnimationFrame((t) => this._frame(t)); }
  _frame(t) {
    this._raf = 0;
    if (!this._introDone) {
      const was = this._inIntro; this._applyScroll();
      if (this._inIntro || was) { this._paint(t); if (!this._seen) return; }
    }
    if (this._anim) {
      const a = this._anim, q = Math.min(1, (t - a.t0) / a.dur), e = 1 - Math.pow(1 - q, 3);
      this._k = Math.exp(Math.log(a.from[0]) + (Math.log(a.to[0]) - Math.log(a.from[0])) * e);
      this._tx = a.from[1] + (a.to[1] - a.from[1]) * e; this._ty = a.from[2] + (a.to[2] - a.from[2]) * e;
      if (q >= 1) { [this._k, this._tx, this._ty] = a.to; this._anim = null; }
      this._paint(t); this._kick(); return;
    }
    if (!this._seen || document.hidden) return;
    if (t - this._last >= 33) { this._last = t; this._paint(t); }
    if (!this._rm() || this._p < 1) this._kick();
  }
  _sq(ctx, x, y, w, h) {
    const cx = x + w / 2, cy = y + h / 2, a = w / 2, b = h / 2, n = 4, N = 40;
    ctx.beginPath();
    for (let k = 0; k <= N; k++) {
      const t = k / N * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
      const px = cx + a * Math.sign(c) * Math.pow(Math.abs(c), 2 / n), py = cy + b * Math.sign(s) * Math.pow(Math.abs(s), 2 / n);
      if (k) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    }
    ctx.closePath();
  }
  // one squircle drawn once per size and colour, then stamped
  _sprite(z, col, shadow) {
    z = Math.max(1, Math.round(z)); const key = z + col + (shadow ? 's' : '');
    let c = this._spr.get(key); if (c) return c;
    if (this._spr.size > 80) this._spr.clear();
    const pad = shadow ? Math.ceil(z * 0.2) : 0;
    c = document.createElement('canvas'); c.width = c.height = z + pad * 2; const x = c.getContext('2d');
    if (shadow) { x.shadowColor = 'rgba(0,30,36,.10)'; x.shadowBlur = z * 0.12; x.shadowOffsetY = z * 0.04; }
    x.fillStyle = col; if (z <= 2) x.fillRect(pad, pad, z, z); else { this._sq(x, pad, pad, z, z); x.fill(); }
    c._pad = pad; this._spr.set(key, c); return c;
  }
  _dots(ctx, p, k, tx, ty, c0, c1, r0, r1, alpha) {
    const g = this._g, s = g.P * k, z = Math.max(1, Math.round(s * 0.5)), spr = this._sprite(z, this.DOT), o = (s - z) / 2;
    if (alpha != null) ctx.globalAlpha = alpha; ctx.fillStyle = this.DOT;
    const base = ctx.globalAlpha;
    for (let pass = 0; pass < 2; pass++) {
    ctx.globalAlpha = base * (pass ? 0.4 : 1);
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
      const i = r * g.cols + c; if ((pass ? !g.lane[i] : !g.occ[i]) || this._th[i] > p) continue;
      if (z <= 2) ctx.fillRect(Math.round(tx + c * s + o), Math.round(ty + r * s + o), z, z);
      else ctx.drawImage(spr, Math.round(tx + c * s + o), Math.round(ty + r * s + o));
    }
    }
    ctx.globalAlpha = 1;
  }
  _paint(t) {
    const g = this._g, cv = this._cv; if (!g || !cv) return;
    const ctx = cv.getContext('2d'), d = g.d, k = this._k;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, g.Wd, g.Hd);
    if (this._p < 1 && this._t0) { const q = Math.min(1, (t - this._t0) / 2200); this._p = 1 - Math.pow(1 - q, 3); }
    const s = g.P * k, tx = this._tx * d, ty = this._ty * d, css = s / d;
    const c0 = Math.max(0, Math.floor(-tx / s)), c1 = Math.min(g.cols - 1, Math.ceil((g.Wd - tx) / s));
    const r0 = Math.max(0, Math.floor(-ty / s)), r1 = Math.min(g.rows - 1, Math.ceil((g.Hd - ty) / s));
    if (k <= 1.001 && this._p >= 1) {
      if (!this._base) { const b = document.createElement('canvas'); b.width = g.Wd; b.height = g.Hd; this._dots(b.getContext('2d'), 1, 1, 0, 0, 0, g.cols - 1, 0, g.rows - 1); this._base = b; }
      ctx.drawImage(this._base, 0, 0);
    } else {
      // dots open into white squircles holding a shop's logo once there is room for one
      const a = Math.min(1, Math.max(0, (css - 34) / 16));
      if (a < 1) this._dots(ctx, this._p, k, tx, ty, c0, c1, r0, r1, 1 - a);
      if (a > 0) {
        const z = s * (0.5 + 0.38 * a), o = (s - z) / 2, spr = this._sprite(z, '#FFFFFF', true), pad = spr._pad, L = this._logos.filter(Boolean);
        ctx.globalAlpha = a;
        for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
          const i = r * g.cols + c; if (!g.occ[i]) continue;
          const x = tx + c * s + o, y = ty + r * s + o;
          ctx.drawImage(spr, Math.round(x - pad), Math.round(y - pad));
          const im = L.length ? L[this._h(i) % L.length] : null;
          if (im && im.complete && im.naturalWidth) {
            const bw = z * 0.64, bh = z * 0.5, f = Math.min(bw / im.naturalWidth, bh / im.naturalHeight), iw = im.naturalWidth * f, ih = im.naturalHeight * f;
            ctx.drawImage(im, x + (z - iw) / 2, y + (z - ih) / 2, iw, ih);
          }
        }
        ctx.globalAlpha = 1;
      }
    }
    // a few shops make a sale every frame
    if (!this._rm() && this._p >= 1 && this._seen) if (Math.random() < 0.35) { const i = (Math.random() * g.cols * g.rows) | 0; if (g.occ[i]) this._fl.push({ i, t0: t }); }
    const keep = [];
    for (const f of this._fl) {
      const q = (t - f.t0) / 1400; if (q >= 1) continue; keep.push(f);
      const al = q < 0.15 ? q / 0.15 : 1 - (q - 0.15) / 0.85, c = f.i % g.cols, r = (f.i / g.cols) | 0;
      const z = Math.max(3 * g.d, s * (css >= 34 ? 0.9 : 0.6)), x = tx + c * s + (s - z) / 2, y = ty + r * s + (s - z) / 2;
      if (x < -s || y < -s || x > g.Wd || y > g.Hd) continue;
      ctx.globalAlpha = al * (css >= 34 ? 0.35 : 0.95); ctx.drawImage(this._sprite(z, '#00B280'), Math.round(x), Math.round(y)); ctx.globalAlpha = 1;
    }
    this._fl = keep;
    if (this._vig > 0.001) {
      const cx = g.Wd / 2, cy = g.Hd * 0.58, R = Math.hypot(g.Wd, g.Hd) / 2;
      const gr = ctx.createRadialGradient(cx, cy, R * 0.18, cx, cy, R * 0.62);
      gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,' + (1 - this._vig).toFixed(3) + ')');
      ctx.globalCompositeOperation = 'destination-in'; ctx.fillStyle = gr; ctx.fillRect(0, 0, g.Wd, g.Hd); ctx.globalCompositeOperation = 'source-over';
    }
    // field names sit in the middle of each field
    this._labels = [];
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.font = '600 12px "Salla Ping", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (this._p >= 1 && !this._inIntro) g.cen.forEach((ce, j) => {
      const p = g.P / d, x = this._tx + (ce[0] + .5) * p * k, y = this._ty + (ce[1] + .5) * p * k, wT = ctx.measureText(this.SEC[j][0]).width + 20;
      if (x < 0 || x > g.w || y < 0 || y > g.h) return;
      ctx.fillStyle = 'rgba(255,255,255,.95)'; this._sq(ctx, x - wT / 2, y - 13, wT, 26); ctx.fill();
      ctx.fillStyle = '#004956'; ctx.fillText(this.SEC[j][0], x, y + 0.5);
      this._labels.push({ j, x: x - wT / 2, y: y - 13, w: wT, h: 26 });
    });
    this._place();
  }
  // the big stores stay popped above their own dot, the same size at every zoom
  _place() {
    const g = this._g, k = this._k, on = this._p >= 1, p = g.P / g.d;
    this._tiles.forEach((el, n) => {
      const a = this._anch && this._anch[n]; if (!el || !a) return;
      const x = this._tx + (a[0] + 0.5) * p * k, y = this._ty + (a[1] + 0.5) * p * k;
      const vis = on && x > -80 && y > -60 && x < g.w + 80 && y < g.h + 60;
      el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) translate(-50%,-50%)';
      el.style.opacity = vis ? '1' : '0';
    });
  }
  renderVals() {
    const c = this.props.compact ?? false;
    const P = this.state.pop, W = 248;
    const pop = P ? 'display:block;left:' + P.left.toFixed(1) + 'px;' + (P.below ? 'top:' + (P.y + P.gap + 14).toFixed(1) + 'px' : 'bottom:calc(100% - ' + (P.y - P.gap - 14).toFixed(1) + 'px)') : 'display:none';
    const ax = P ? Math.max(20, Math.min(W - 20, P.x - P.left)) : 0;
    return { runRef: this.runRef, stickRef: this.stickRef, headRef: this.headRef, ctrlRef: this.ctrlRef, cntRef: this.cntRef, wide: !c, compact: c, cvRef: this.cvRef, tileRef: this.tileRef, logoRef: this.logoRef, popRef: this.popRef, openBig: this.openBig, closePop: this.closePop,
      zoomIn: this.zoomIn, zoomOut: this.zoomOut, zoomReset: this.zoomReset,
      popStyle: 'position:absolute;z-index:3;width:' + W + 'px;box-sizing:border-box;padding:16px;background:#fff;border-radius:24px;corner-shape:squircle;' + pop,
      popArrow: 'position:absolute;left:' + ax + 'px;width:16px;height:16px;margin-left:-8px;background:#fff;border-radius:4px;transform:rotate(45deg);' + (P && P.below ? 'top:-6px' : 'bottom:-6px'),
      popName: P ? P.name : '', popField: P ? P.field : '', popLogo: P ? P.logo : '' };
  }
}
