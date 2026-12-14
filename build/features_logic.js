class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { k: 0 };
    this._el = null; this._seen = true; this._timer = 0; this._io = null;
    this.secRef = (el) => { this._el = el; };
  }
  _rm() { try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } }
  componentDidMount() {
    if (typeof IntersectionObserver !== 'undefined' && this._el) {
      this._io = new IntersectionObserver((es) => { this._seen = es[0].isIntersecting; }, { threshold: 0.2 });
      this._io.observe(this._el);
    }
    // the order moves one step every 3.2s while the section is on screen
    this._timer = setInterval(() => {
      if (!this._seen || this._rm() || document.hidden) return;
      this.setState({ k: (this.state.k + 1) % 4 });
    }, 3200);
  }
  componentWillUnmount() { clearInterval(this._timer); if (this._io) this._io.disconnect(); }

  renderVals() {
    const c = this.props.compact ?? false;
    const rm = this._rm();
    const k = rm ? 3 : this.state.k;
    const ease = 'cubic-bezier(.2,.7,.2,1)';
    const pos = (i) => (12.5 + 25 * i) + '%';
    const step = (i) => {
      const on = rm || i === k;
      return {
        card: 'display:flex;flex-direction:column;min-width:0;box-sizing:border-box;margin:0;padding:' + (c ? '24px' : '28px') + ';border-radius:' + (c ? 32 : 36) + 'px;corner-shape:squircle;background:#F5F5F5' + (c ? '' : ';min-height:380px'),
        dot: 'display:none',
        eb: 'display:inline-flex;align-self:flex-start;height:28px;padding:0 12px;border-radius:9999px;font-size:13px;line-height:28px;font-weight:600;transition:background-color .4s,color .4s;background:' + (on ? '#004956' : '#fff') + ';color:' + (on ? '#fff' : '#004956'),
        vis: 'display:block;margin-top:auto;padding-top:32px;transition:opacity .5s ' + ease + ';opacity:' + (on || c ? 1 : 0.7)
      };
    };
    return {
      secRef: this.secRef, wide: !c, compact: c,
      k0: step(0), k1: step(1), k2: step(2), k3: step(3),
      h3: 'margin:16px 0 0;font-size:' + (c ? 20 : 22) + 'px;line-height:' + (c ? 28 : 30) + 'px;font-weight:600;color:#003C47',
      pp: 'margin:8px 0 0;font-size:15px;line-height:24px;color:rgba(0,60,71,.68)',
      s3: 'display:block;flex:1;height:6px;border-radius:9999px;transition:background-color .6s;background:' + (k === 3 ? '#004956' : '#E6E6E6'),
      fill: 'position:absolute;top:23px;right:12.5%;height:2px;border-radius:9999px;background:#004956;transition:width .8s ' + ease + ';width:' + (25 * k) + '%',
      dots: [0, 1, 2, 3].map((i) => ({
        st: 'position:absolute;top:19px;right:' + pos(i) + ';width:10px;height:10px;margin-right:-5px;border-radius:50%;box-sizing:border-box;border:2px solid #fff;transition:background-color .4s;background:' + (i <= k ? '#004956' : '#E6E6E6')
      })),
      chip: 'position:absolute;top:24px;right:' + pos(k) + ';transform:translate(50%,-50%);display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 14px;border-radius:9999px;background:#fff;box-shadow:0 0 1px rgba(0,0,0,.1),0 6px 18px rgba(0,30,36,.08);font-size:13px;line-height:36px;font-weight:500;color:#003C47;white-space:nowrap;transition:right .8s ' + ease,
      c0: k === 0, c1: k === 1, c2: k === 2, c3: k === 3
    };
  }
}
