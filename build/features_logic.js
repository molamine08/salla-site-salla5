class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { act: 1, t: 0 };
    this._el = null; this._seen = true; this._timer = 0; this._io = null; this._manual = false; this._last = 0;
    this.secRef = (el) => { this._el = el; };
    this._go = [0, 1, 2].map((i) => () => { this._manual = true; this.setState({ act: i }); });
  }
  _rm() { try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } }
  componentDidMount() {
    if (typeof IntersectionObserver !== 'undefined' && this._el) {
      this._io = new IntersectionObserver((es) => { this._seen = es[0].isIntersecting; }, { threshold: 0 });
      this._io.observe(this._el);
    }
    this._timer = setInterval(() => {
      if (!this._seen || this._rm() || document.hidden) return;
      const t = this.state.t + 100;
      let act = this.state.act;
      if (!this._manual && t - this._last >= 8000) { act = (act + 1) % 3; this._last = t; }
      this.setState({ t, act });
    }, 100);
  }
  componentWillUnmount() { clearInterval(this._timer); if (this._io) this._io.disconnect(); }

  renderVals() {
    const c = this.props.compact ?? false;
    const rm = this._rm();
    const t = this.state.t, act = this.state.act;
    const ease = 'cubic-bezier(.2,.7,.2,1)';
    const lift = '0 0 1px rgba(0,0,0,.08),0 8px 24px rgba(0,30,36,.08)';
    const H = c ? 360 : 440;

    // ---------- card 1: storefront edited with one sentence ----------
    const L1 = 7000, p = rm ? 9999 : t % L1;
    const ask = 'خلّ الواجهة تعرض تشكيلة القهوة';
    const typing = p >= 700 && p < 2900, busy = p >= 2900 && p < 3900, done = p >= 3900;
    const typed = typing ? ask.slice(0, Math.max(1, Math.round(ask.length * (p - 700) / 2000))) : '';
    const W1 = c ? 320 : 440;
    const v1 = {
      screen: 'position:absolute;top:32px;right:' + (c ? 'calc(50% - ' + (W1 / 2) + 'px)' : 'max(24px, calc(50% - ' + (W1 / 2) + 'px))') + ';width:' + W1 + 'px;height:' + H + 'px;display:block;background:#fff;border-radius:24px;corner-shape:squircle;box-shadow:' + lift,
      hero: 'position:relative;display:block;margin:0 12px;height:' + (c ? 272 : 344) + 'px;border-radius:16px;corner-shape:squircle;overflow:hidden;isolation:isolate',
      imA: 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 30%;transition:opacity .7s ' + ease + ';opacity:' + (done ? 0 : 1),
      imB: 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:45% 40%;transition:opacity .7s ' + ease + ';opacity:' + (done ? 1 : 0),
      sel: 'position:absolute;right:16px;bottom:' + (c ? 68 : 76) + 'px;display:block;padding:10px 12px;border:2px solid #A4FFE5;border-radius:10px',
      shim: 'position:absolute;inset:0;display:block;border-radius:8px;pointer-events:none;background:linear-gradient(100deg,rgba(164,255,229,0) 30%,rgba(164,255,229,.55) 50%,rgba(164,255,229,0) 70%);background-size:220% 100%;transition:opacity .3s;opacity:' + (busy ? 1 : 0) + (busy ? ';animation:ftShim 1s linear infinite' : ''),
      title: 'position:relative;display:block;font-size:' + (c ? 22 : 26) + 'px;line-height:' + (c ? 30 : 34) + 'px;font-weight:700;color:#fff',
      titleTxt: done ? 'قهوة مختصة' : 'عطور الشتاء',
      bar: 'position:absolute;left:12px;right:12px;bottom:12px;display:flex;align-items:center;gap:8px;height:44px;padding:0 12px 0 8px;box-sizing:border-box;background:#fff;border-radius:14px;corner-shape:squircle',
      prompt: 'display:block;flex:1;min-width:0;font-size:13px;line-height:20px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:' + (typing ? '#003C47' : done ? '#005232' : 'rgba(0,60,71,.5)'),
      promptTxt: typing ? typed : busy ? 'مشمّر يعدّل الواجهة…' : done ? 'تم، الواجهة الحين تعرض القهوة' : 'اطلب من مشمّر أي تعديل…',
      caret: 'display:' + (typing ? 'inline-block' : 'none') + ';width:1.5px;height:14px;margin-inline-start:2px;vertical-align:-2px;background:#004956',
      send: 'display:flex;align-items:center;justify-content:center;flex:none;width:28px;height:28px;border-radius:9999px;transition:background-color .2s,color .2s;background:' + (typing ? '#004956' : '#EEEEEE') + ';color:' + (typing ? '#fff' : 'rgba(0,60,71,.45)')
    };

    // ---------- card 2: one dashboard, everything around it ----------
    const R = c ? 136 : 168;
    const k = rm ? 0 : Math.floor(t / 2600) % 3;
    const names = ['المدفوعات', 'الشحن', 'المخزون', 'العملاء', 'التسويق', 'التقارير'];
    const ring = (r) => 'position:absolute;left:50%;top:50%;width:' + (2 * r) + 'px;height:' + (2 * r) + 'px;margin:-' + r + 'px 0 0 -' + r + 'px;border:1px solid rgba(0,73,86,.09);border-radius:50%;box-sizing:border-box;pointer-events:none';
    const v2 = {
      ring1: ring(R - 84), ring2: ring(R), ring3: ring(R + 84),
      orb: 'position:absolute;left:50%;top:50%;width:' + (2 * R) + 'px;height:' + (2 * R) + 'px;margin:-' + R + 'px 0 0 -' + R + 'px;display:block',
      pills: names.map((n, i) => {
        const a = (-90 + i * 60) * Math.PI / 180;
        const on = i === k;
        return {
          t: n,
          pos: 'position:absolute;left:' + (R + R * Math.cos(a)).toFixed(1) + 'px;top:' + (R + R * Math.sin(a)).toFixed(1) + 'px;transform:translate(-50%,-50%);display:block',
          st: 'display:block;white-space:nowrap;height:32px;padding:0 14px;border-radius:9999px;font-size:13px;line-height:32px;font-weight:500;transition:background-color .35s,color .35s;box-shadow:0 0 1px rgba(0,0,0,.1);background:' + (on ? '#004956' : '#fff') + ';color:' + (on ? '#fff' : '#004956')
        };
      }),
      mid: 'position:absolute;left:50%;top:50%;width:' + (c ? 200 : 224) + 'px;height:150px;margin:-75px 0 0 -' + (c ? 100 : 112) + 'px;display:block'
    };
    for (let i = 0; i < 3; i++) {
      const on = i === k;
      v2['k' + i] = 'position:absolute;left:0;right:0;top:0;display:block;padding:16px;box-sizing:border-box;background:#fff;border-radius:24px;corner-shape:squircle;box-shadow:' + lift + ';transition:opacity .5s ' + ease + ',transform .6s ' + ease + ';opacity:' + (on ? 1 : 0) + ';transform:' + (on ? 'none' : 'translateY(8px) scale(.96)');
    }

    // ---------- card 3: one product, every channel ----------
    const j = rm ? 0 : Math.floor(t / 2200) % 6;
    const s = c ? 0.74 : (act === 2 ? 1 : 0.62);
    const spots = [[-175, -128], [168, -140], [-208, 34], [198, 26], [-132, 152], [142, 156]];
    const chans = ['محلي', 'تيك توك', 'سناب شات', 'إنستغرام', 'قوقل', 'واتساب'];
    const v3 = {
      ring1: ring(c ? 96 : 124), ring2: ring(c ? 150 : 204),
      tiles: spots.map((d, i) => {
        const on = i === j, img = i === 0;
        const tile = {
          isImg: img, i0: i === 1, i1: i === 2, i2: i === 3, i3: i === 4, i4: i === 5,
          pos: 'position:absolute;left:calc(50% + ' + Math.round(d[0] * s) + 'px);top:calc(50% + ' + Math.round(d[1] * s) + 'px);transform:translate(-50%,-50%);display:block;transition:left .7s ' + ease + ',top .7s ' + ease,
          st: 'display:flex;align-items:center;justify-content:center;width:' + (img ? 92 : 56) + 'px;height:56px;border-radius:18px;corner-shape:squircle;background:' + (i === 2 ? '#FFFC00' : '#fff') + ';animation-delay:-' + (i * 0.8).toFixed(1) + 's;transition:box-shadow .35s;box-shadow:' + (on ? '0 0 0 3px #A4FFE5,' : '') + lift
        };
        return tile;
      }),
      mid: 'position:absolute;left:50%;top:50%;width:184px;margin:-104px 0 0 -92px;display:block',
      prod: 'display:block;padding:8px;background:#fff;border-radius:24px;corner-shape:squircle;box-shadow:' + lift,
      toasts: chans.map((n, i) => {
        const on = i === j;
        return {
          t: n,
          st: 'position:absolute;top:-46px;left:50%;display:inline-flex;align-items:center;gap:6px;white-space:nowrap;height:32px;padding:0 12px;border-radius:9999px;background:#fff;box-shadow:' + lift + ';font-size:12px;line-height:32px;font-weight:500;color:#003C47;transition:opacity .35s ' + ease + ',transform .45s ' + ease + ';opacity:' + (on ? 1 : 0) + ';transform:translate(-50%,' + (on ? '0' : '8px') + ')'
        };
      })
    };

    const card = (i) => ({
      on: i === act ? 'true' : 'false',
      go: this._go[i],
      col: c ? 'display:block;min-width:0' : 'min-width:0;display:flex;flex-direction:column;transition:flex-grow .7s ' + ease + ';flex:' + (i === act ? '1.9' : '1') + ' 1 0%',
      vis: 'position:relative;display:block;width:100%;height:' + H + 'px;margin:0;padding:0;border:0;box-sizing:border-box;border-radius:' + (c ? 32 : 36) + 'px;corner-shape:squircle;background:#F5F5F5;overflow:hidden;isolation:isolate;font:inherit;color:inherit;text-align:start' + (c ? '' : ';cursor:pointer')
    });

    return {
      secRef: this.secRef, wide: !c, compact: c,
      hid: c ? 'calm-feat-title-c' : 'calm-feat-title',
      h2: 'margin:0;font-size:' + (c ? 32 : 40) + 'px;line-height:' + (c ? 40 : 48) + 'px;font-weight:700;color:#003C47',
      lead: 'margin:12px 0 0;max-width:56ch;font-size:' + (c ? 16 : 18) + 'px;line-height:' + (c ? 24 : 28) + 'px;color:rgba(0,60,71,.68)',
      c0: card(0), c1: card(1), c2: card(2),
      v1, v2, v3,
      txt: 'margin-top:' + (c ? 16 : 20) + 'px' + (c ? ';padding:0 12px' : ''),
      h3: 'margin:0;font-size:20px;line-height:28px;font-weight:600;color:#003C47',
      pp: 'margin:6px 0 0;max-width:44ch;font-size:16px;line-height:24px;color:rgba(0,60,71,.68)'
    };
  }
}
