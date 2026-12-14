#!/usr/bin/env python3
"""Generates project/Calm-Proof.dc.html: Salla as the largest platform. A big merchant count that counts up,
two rows of merchant logos in colour on grey tiles moving in opposite directions, then three grey stat cards."""
import os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

LOGOS = [('adf11b3bd441d930be91918fe55d70a5', 'البداح للعود', 44, 56), ('22343facc8338e0c1223a14d05fceebb', 'مفارش العييري', 83, 54),
         ('8837bf6bb7424d7ec8679c0eb4fc4466', 'أسناس', 106, 40), ('26af3dd8918c7fecd53f0cc338eb5332', 'BAZIL', 94, 48),
         ('27f55a470d64dcb650697ac6456bba59', 'BLANCO', 85, 52), ('716e4bbbbb0d431a1485fff1fe9e854a', 'CVALEY', 124, 36),
         ('ab9ec4da618832d8aabb73f57351bd66', 'Gaudy', 132, 32), ('74f36fdf0c3da11ed752e1f38b4b730c', 'كينزا', 66, 56),
         ('5a6156e4d64f85ef3b2354a52f52a1e9', 'مكعب', 109, 42), ('21ef2c93b2c328a1f31fbd57faeab4a4', 'Team Saudi', 120, 38)]
ROW2 = [5, 2, 8, 0, 9, 3, 6, 1, 7, 4]

SAR = ('<span role="img" aria-label="ريال سعودي" style="display:block;flex:none;height:0.8em;aspect-ratio:9 / 10;background:currentColor;'
       '-webkit-mask:url(/_blob/50476eae6b42f0b94778bfcd63ee50ad) center / contain no-repeat;mask:url(/_blob/50476eae6b42f0b94778bfcd63ee50ad) center / contain no-repeat"></span>')

def row(order, c, label, rev):
    k = 0.72 if c else 1
    tw, th, r, gap = (132, 76, 20, 8) if c else (184, 104, 28, 12)
    def lis(hidden):
        out = []
        for i in order:
            bid, alt, w, h = LOGOS[i]
            out.append('<li style="display:flex;align-items:center;justify-content:center;flex:none;width:%dpx;height:%dpx;margin-inline-end:%dpx;border-radius:%dpx;corner-shape:squircle;background:#F6F6F6">'
                       '<img src="/_blob/%s" alt="%s" width="%d" height="%d" loading="lazy" decoding="async" style="display:block;width:%dpx;height:%dpx"></li>'
                       % (tw, th, gap, r, bid, '' if hidden else alt, round(w * k), round(h * k), round(w * k), round(h * k)))
        return '\n'.join(out)
    return ('<div class="nx-marquee"><div class="nx-marquee-track%s" style="animation-duration:%ds">'
            '<ul %s style="margin:0;padding:0;list-style:none;display:flex;align-items:center">\n%s\n</ul>'
            '<ul aria-hidden="true" style="margin:0;padding:0;list-style:none;display:flex;align-items:center">\n%s\n</ul></div></div>'
            % (' pf-rev' if rev else '', 50 if c else 70, ('aria-label="%s"' % label) if label else 'aria-hidden="true"', lis(bool(not label)), lis(True)))

STATS = [('طلب عبر متاجر سلة', '<span class="nx-num">250</span> مليون'),
         ('إجمالي مبيعات المنصة', '<span class="nx-num" style="display:inline-flex;direction:ltr;unicode-bidi:isolate;align-items:center;gap:8px">' + SAR + '<span dir="rtl" style="unicode-bidi:isolate">65 مليار</span></span>'),
         ('في السعودية اشتروا من سلة', '<span class="nx-num">2</span> من كل <span class="nx-num">3</span>')]

def stats(c):
    if c:
        items = ''.join('<div style="margin:0;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 20px;border-radius:24px;corner-shape:squircle;background:#F6F6F6">'
                        '<dt style="color:rgba(0,60,71,.68)">%s</dt><dd style="margin:0;font-size:22px;line-height:28px;font-weight:600;color:#003C47;white-space:nowrap">%s</dd></div>' % s for s in STATS)
        return '<dl style="margin:24px 0 0;display:flex;flex-direction:column;gap:8px">%s</dl>' % items
    items = ''.join('<div style="margin:0;padding:32px 24px;border-radius:36px;corner-shape:squircle;background:#F6F6F6;display:flex;flex-direction:column-reverse;justify-content:flex-end;align-items:center;gap:8px">'
                    '<dt style="color:rgba(0,60,71,.68)">%s</dt><dd style="margin:0;font-size:40px;line-height:48px;font-weight:500;color:#003C47">%s</dd></div>' % s for s in STATS)
    return '<dl style="margin:16px 0 0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:1fr;gap:16px;text-align:center">%s</dl>' % items

def section(c):
    sid = 'calm-proof-title' + ('-c' if c else '')
    return '''<section aria-labelledby="%s" style="padding:%s">
  <div style="%s">
    <span style="display:inline-flex;height:32px;padding:0 14px;border-radius:9999px;background:#EFFBF6;color:#005232;font-size:13px;line-height:32px;font-weight:600">الأكبر في السعودية</span>
    <h2 id="%s" style="margin:16px 0 0;font-size:%s;font-weight:700;color:#003C47">أكبر منصة للتجارة الإلكترونية في&nbsp;السعودية</h2>
    <p ref="{{numRef}}" style="margin:%s 0 0">
      <span class="nx-num" aria-label="أكثر من 70,000 تاجر" style="display:block;font-size:%s;font-weight:700;color:#004956;letter-spacing:-0.02em">+{{n}}</span>
      <span aria-hidden="true" style="display:block;margin-top:%s;font-size:%s;font-weight:500;color:#003C47">تاجر يبيعون على سلة</span>
    </p>
  </div>
  <div style="%s">
    %s
    <div style="margin-top:%dpx">%s</div>
  </div>
  <div style="%s">
    %s
  </div>
</section>''' % (
        sid, '64px 0' if c else '128px 0 96px',
        'padding:0 20px;text-align:center' if c else 'max-width:1200px;margin:0 auto;padding:0 32px;text-align:center',
        sid, '28px;line-height:36px' if c else '40px;line-height:48px',
        '24px' if c else '40px', '72px;line-height:80px' if c else '128px;line-height:128px',
        '4px' if c else '12px', '18px;line-height:28px' if c else '24px;line-height:32px',
        'margin-top:32px' if c else 'max-width:1264px;margin:56px auto 0;padding:0 32px',
        row(range(10), c, 'متاجر على سلة', False), 8 if c else 12, row(ROW2, c, None, True),
        'padding:0 20px' if c else 'max-width:1200px;margin:0 auto;padding:0 32px', stats(c))

TPL = '''<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<title>سلة · الهدوء · الثقة</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<style>
@font-face{font-family:"Salla Ping";src:url(/_blob/4e0a2def4b59356e34937b1d83e857ce) format("woff2");font-weight:400}
@font-face{font-family:"Salla Ping";src:url(/_blob/9bc661881d9318a8c5aae63d6e2e93f4) format("woff2");font-weight:500}
@font-face{font-family:"Salla Ping";src:url(/_blob/347a6179fb9a380f787361459042d623) format("woff2");font-weight:700}
.nx-marquee{overflow:hidden;direction:ltr;-webkit-mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent);mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)}
.nx-marquee-track{display:flex;width:max-content;animation:nx-marquee 60s linear infinite}
.nx-marquee-track.pf-rev{animation-direction:reverse}
@keyframes nx-marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}
@media (prefers-reduced-motion:reduce){.nx-marquee-track{animation:none}}
body{margin:0}
</style>
</helmet>
<div dir="rtl" style="font-family:'Salla Ping',system-ui,sans-serif;color:rgba(0,60,71,.88);direction:rtl;background:#fff;font-size:16px;line-height:24px">

<!-- Salla is the largest: the merchant count leads, their logos follow in colour, then the other numbers -->
<sc-if value="{{wide}}" hint-placeholder-val="{{ true }}">
''' + section(False) + '''
</sc-if>

<sc-if value="{{compact}}" hint-placeholder-val="{{ false }}">
''' + section(True) + '''
</sc-if>

</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1440,"height":900},"compact":{"editor":"boolean","default":false}}'>
class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.N = 70000;
    this.state = { n: this.N };
    this._el = null; this._io = null; this._raf = 0; this._done = false;
    this.numRef = (el) => { this._el = el; };
  }
  _rm() { try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } }
  componentDidMount() {
    // the count runs once, the first time the number comes into view
    if (this._rm() || typeof IntersectionObserver === 'undefined' || !this._el) return;
    this.setState({ n: 0 });
    this._io = new IntersectionObserver((es) => {
      if (!es[0].isIntersecting || this._done) return;
      this._done = true; this._io.disconnect();
      const t0 = performance.now(), D = 1600;
      const tick = (now) => {
        const p = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - p, 3);
        this.setState({ n: Math.round(this.N * e) });
        if (p < 1) this._raf = requestAnimationFrame(tick);
      };
      this._raf = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    this._io.observe(this._el);
  }
  componentWillUnmount() { if (this._io) this._io.disconnect(); cancelAnimationFrame(this._raf); }
  renderVals() {
    const c = this.props.compact ?? false;
    return { wide: !c, compact: c, numRef: this.numRef, n: this.state.n.toLocaleString('en-US') };
  }
}
</script>
</body>
</html>
'''
open(os.path.join(ROOT, 'project', 'Calm-Proof.dc.html'), 'w', encoding='utf-8').write(TPL)
print('ok', len(TPL))
