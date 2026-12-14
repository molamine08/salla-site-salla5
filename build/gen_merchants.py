#!/usr/bin/env python3
"""Generates project/Calm-Merchants.dc.html: 70,000 grey squircle dots, one per merchant, filling the whole grey tray.
Fields of trade form organic districts; zoom in and each dot opens into a white squircle with a real merchant logo.
The big stores stay popped above their dots. Logic in build/merchants_logic.js."""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IC = json.load(open('/mnt/attach/project-files/salla-site-canvas/hugeicons/hugeicons-stroke-rounded.json'))

def icon(name, size=20, color='currentColor'):
    return ('<svg aria-hidden="true" width="%d" height="%d" viewBox="0 0 24 24" fill="none" '
            'style="display:block;flex:none;color:%s">%s</svg>') % (size, size, color, IC[name])

LOGOS = [('adf11b3bd441d930be91918fe55d70a5', 'البداح للعود', 44, 56), ('22343facc8338e0c1223a14d05fceebb', 'مفارش العييري', 83, 54),
         ('8837bf6bb7424d7ec8679c0eb4fc4466', 'أسناس', 106, 40), ('26af3dd8918c7fecd53f0cc338eb5332', 'BAZIL', 94, 48),
         ('27f55a470d64dcb650697ac6456bba59', 'BLANCO', 85, 52), ('716e4bbbbb0d431a1485fff1fe9e854a', 'CVALEY', 124, 36),
         ('ab9ec4da618832d8aabb73f57351bd66', 'Gaudy', 132, 32), ('74f36fdf0c3da11ed752e1f38b4b730c', 'كينزا', 66, 56),
         ('5a6156e4d64f85ef3b2354a52f52a1e9', 'مكعب', 109, 42), ('21ef2c93b2c328a1f31fbd57faeab4a4', 'Team Saudi', 120, 38)]
# popped stores: (logo index, field, offset across and down in field radii)
BIG = [(4, 0, 0, .55), (0, 0, 0, -.5), (3, 1, -.6, .25), (2, 1, .45, .6), (6, 2, 0, -.35), (1, 4, 0, .55), (8, 5, 0, .55), (9, 6, 0, .6)]
BIG_C = [(0, 0, 0, .5), (6, 2, 0, .5), (1, 4, 0, .5), (9, 6, 0, .5)]

def tiles(c):
    k, tw, th, r = (0.6, 92, 54, 16) if c else (0.78, 132, 74, 20)
    out = []
    for n, (li, s, du, dv) in enumerate(BIG_C if c else BIG):
        bid, alt, w, h = LOGOS[li]
        out.append('<li data-i="%d" data-s="%d" data-du="%s" data-dv="%s" data-big="1" ref="{{tileRef}}" onClick="{{openBig}}" style="position:absolute;left:0;top:0;display:flex;align-items:center;justify-content:center;'
                   'width:%dpx;height:%dpx;border-radius:%dpx;corner-shape:squircle;background:#fff;'
                   'opacity:0;transition:opacity .5s;pointer-events:auto;cursor:pointer;will-change:transform">'
                   '<img src="/_blob/%s" alt="%s" data-name="%s" width="%d" height="%d" decoding="async" style="display:block;width:%dpx;height:%dpx"></li>'
                   % (n, s, du, dv, tw, th, r, bid, alt, alt, round(w * k), round(h * k), round(w * k), round(h * k)))
    return '\n'.join(out)

# the logos the canvas stamps into the cells once you are close
POOL = ''.join('<img data-i="%d" ref="{{logoRef}}" src="/_blob/%s" alt="" data-name="%s" aria-hidden="true" decoding="async" style="display:none">' % (n, b, a) for n, (b, a, w, h) in enumerate(LOGOS))

# the card that opens on a shop: its logo, name, field and a visit button, pointing at the shop
POP = '''<div ref="{{popRef}}" role="dialog" aria-label="{{popName}}" style="{{popStyle}}">
        <span aria-hidden="true" style="{{popArrow}}"></span>
        <div style="position:relative;display:flex;align-items:center;gap:12px">
          <span style="display:flex;flex:none;align-items:center;justify-content:center;width:56px;height:56px;border-radius:18px;corner-shape:squircle;background:#F5F5F5"><img src="{{popLogo}}" alt="" style="display:block;max-width:40px;max-height:32px;width:auto;height:auto"></span>
          <span style="display:flex;flex-direction:column;min-width:0"><strong style="font-size:16px;line-height:24px;font-weight:600;color:#003C47;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">{{popName}}</strong>
          <span style="font-size:13px;line-height:20px;color:rgba(0,60,71,.68)">{{popField}} · يبيع على سلة</span></span>
        </div>
        <a href="#" class="mx-visit" style="position:relative;display:flex;align-items:center;justify-content:center;gap:8px;height:40px;margin-top:14px;border-radius:14px;corner-shape:squircle;background:#004956;color:#fff;font-size:14px;line-height:40px;font-weight:600;text-decoration:none">زيارة المتجر''' + icon('arrow-up-left-01', 16) + '''</a>
      </div>'''

BTN = ('display:flex;align-items:center;justify-content:center;width:40px;height:40px;padding:0;border:0;border-radius:9999px;'
       'background:transparent;color:#004956;cursor:pointer')

def controls(c):
    btns = ''.join('<button type="button" class="mx-btn" aria-label="%s" onClick="{{%s}}" style="%s">%s</button>' % (lab, fn, BTN, icon(ic))
                   for lab, fn, ic in [('تقريب', 'zoomIn', 'zoom-in'), ('تبعيد', 'zoomOut', 'zoom-out'), ('عرض الكل', 'zoomReset', 'reload')])
    hint = 'قرّب بإصبعين لتكتشف المتاجر' if c else 'قرّب واكتشف المتاجر، واسحب للتنقّل'
    return ('<div ref="{{ctrlRef}}"><div style="position:absolute;left:%dpx;bottom:%dpx;display:flex;gap:2px;padding:4px;border-radius:9999px;background:#fff;box-shadow:0 0 1px rgba(0,0,0,.1),0 4px 12px rgba(0,30,36,.08)">%s</div>'
            '%s</div>' % (16 if c else 28, 16 if c else 28, btns,
                    '' if c else '<span aria-hidden="true" style="position:absolute;right:28px;bottom:28px;display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 12px;border-radius:9999px;background:#fff;color:rgba(0,60,71,.75);font-size:13px;line-height:32px;pointer-events:none">%s%s</span>' % (icon('search-01', 16), hint)))

def cnt(c):
    return '<div ref="{{cntRef}}" aria-hidden="true" style="position:absolute;left:50%%;bottom:%s;transform:translateX(-50%%);display:inline-flex;align-items:baseline;gap:8px;padding:10px 20px;border-radius:9999px;background:#fff;color:#003C47;opacity:0;transition:opacity .4s;pointer-events:none;white-space:nowrap"><span data-n class="nx-num" style="font-size:%s;line-height:1.2;font-weight:700">0</span><span style="font-size:15px;font-weight:500;color:rgba(0,60,71,.68)">تاجر</span></div>' % ('24px' if c else '40px', '24px' if c else '32px')

def section(c):
    sid = 'calm-merch-title' + ('-c' if c else '')
    pill = '<span style="display:inline-flex;flex:none;height:32px;padding:0 14px;border-radius:9999px;background:#fff;color:#005232;font-size:13px;line-height:32px;font-weight:600">الأكبر في السعودية</span>'
    lead = 'كل نقطة هنا متجر، وكل مجال في حيّه. قرّب وتعرّف عليهم.'
    h2 = 'أكثر من <span class="nx-num" style="color:#004956">70,000</span> تاجر وثقوا في&nbsp;سلة'
    if c:
        head = ('<div ref="{{headRef}}" style="position:absolute;top:0;right:0;left:0;padding:24px 20px 0;pointer-events:none">%s<h2 id="%s" style="margin:16px 0 0;font-size:24px;line-height:32px;font-weight:700;color:#003C47">%s</h2>'
                '<p style="margin:8px 0 0;font-size:16px;line-height:24px;color:rgba(0,60,71,.68)">%s</p></div>' % (pill, sid, h2, lead))
        mask = 'linear-gradient(180deg,transparent 0,transparent 150px,#000 250px)'
    else:
        head = ('<div ref="{{headRef}}" style="position:absolute;top:0;right:0;left:0;display:flex;align-items:flex-end;justify-content:space-between;gap:24px;padding:48px 56px 0;pointer-events:none"><div><h2 id="%s" style="margin:0;font-size:32px;line-height:40px;font-weight:700;color:#003C47">%s</h2>'
                '<p style="margin:8px 0 0;font-size:18px;line-height:28px;color:rgba(0,60,71,.68)">%s</p></div>%s</div>' % (sid, h2, lead, pill))
        mask = 'linear-gradient(180deg,transparent 0,transparent 120px,#000 240px)'
    H = 600 if c else 660
    vh = 'svh' if c else 'vh'
    return ('''<section aria-labelledby="%s" style="padding:%s">
  <div ref="{{runRef}}" style="position:relative;height:calc(''' + str(H) + '''px + 120''' + vh + ''')">
  <div ref="{{stickRef}}" style="position:sticky;top:max(''' + ('76' if c else '88') + '''px,calc((100''' + vh + ''' - ''' + str(H) + '''px) / 2 + ''' + ('30' if c else '36') + '''px));%s">
    <div role="group" aria-label="خريطة لأكثر من 70 ألف متجر على سلة مجمّعة حسب المجال، مع شعارات بعض التجار" style="position:relative;height:min(%dpx,calc(100''' + vh + ''' - ''' + ('100' if c else '120') + '''px));background:#F5F5F5;border-radius:%dpx;corner-shape:squircle;overflow:hidden">
      <canvas ref="{{cvRef}}" aria-hidden="true" style="position:absolute;inset:0;display:block;width:100%%;height:100%%;touch-action:pan-y;cursor:zoom-in;-webkit-mask-image:%s;mask-image:%s"></canvas>
      <ul aria-label="من تجار سلة" style="position:absolute;inset:0;margin:0;padding:0;list-style:none;pointer-events:none">
%s
      </ul>
      %s
      %s
      %s
      %s
      <span hidden>%s</span>
    </div>
  </div>
  </div>
</section>''') % (sid, '16px 0 48px' if c else '32px 0 64px',
                 'padding:0 8px' if c else 'max-width:1200px;margin:0 auto;padding:0 32px',
                 H, 48 if c else 80, mask, mask, tiles(c), head, controls(c), POP, cnt(c), POOL)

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
.mx-btn{transition:background-color .2s}
.mx-btn:hover{background:#F0F0F0!important}
.mx-btn:focus-visible,.mx-visit:focus-visible{outline:2px solid #004956;outline-offset:2px}
.mx-visit{transition:background-color .2s}
.mx-visit:hover{background:#00363F!important}
</style>
</helmet>
<div dir="rtl" style="font-family:'Salla Ping',system-ui,sans-serif;color:rgba(0,60,71,.88);direction:rtl;background:#fff;font-size:16px;line-height:24px">

<!-- 70,000 dots, one per merchant, across the whole tray and fading under the heading. Zoom in to meet the shops. -->
<sc-if value="{{wide}}" hint-placeholder-val="{{ true }}">
''' + section(False) + '''
</sc-if>

<sc-if value="{{compact}}" hint-placeholder-val="{{ false }}">
''' + section(True) + '''
</sc-if>

</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1440,"height":800},"compact":{"editor":"boolean","default":false}}'>
''' + open(os.path.join(ROOT, 'build', 'merchants_logic.js'), encoding='utf-8').read() + '''</script>
</body>
</html>
'''
open(os.path.join(ROOT, 'project', 'Calm-Merchants.dc.html'), 'w', encoding='utf-8').write(TPL)
print('ok', len(TPL))
