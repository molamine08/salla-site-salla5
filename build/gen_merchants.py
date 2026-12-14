#!/usr/bin/env python3
"""Generates project/Calm-Merchants.dc.html: a map of 70,000 cells, one per merchant, grouped by field of trade.
Zoom in to find each shop's (made-up) logo; the big stores stay popped above their cells. Logic in build/merchants_logic.js."""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IC = json.load(open('/mnt/attach/project-files/salla-site-canvas/hugeicons/hugeicons-stroke-rounded.json'))

def icon(name, size=20, color='currentColor'):
    return ('<svg aria-hidden="true" width="%d" height="%d" viewBox="0 0 24 24" fill="none" '
            'style="display:block;flex:none;color:%s">%s</svg>') % (size, size, color, IC[name])

# real logos: (blob, alt, w, h, field index, place across the field 0..1 from its right edge, row 0..1)
BIG = [('27f55a470d64dcb650697ac6456bba59', 'BLANCO', 85, 52, 0, .5, .26),
       ('adf11b3bd441d930be91918fe55d70a5', 'البداح للعود', 44, 56, 0, .5, .72),
       ('26af3dd8918c7fecd53f0cc338eb5332', 'BAZIL', 94, 48, 1, .45, .24),
       ('8837bf6bb7424d7ec8679c0eb4fc4466', 'أسناس', 106, 40, 1, .55, .74),
       ('ab9ec4da618832d8aabb73f57351bd66', 'Gaudy', 132, 32, 2, .5, .42),
       ('22343facc8338e0c1223a14d05fceebb', 'مفارش العييري', 83, 54, 4, .5, .26),
       ('5a6156e4d64f85ef3b2354a52f52a1e9', 'مكعب', 109, 42, 5, .5, .74),
       ('21ef2c93b2c328a1f31fbd57faeab4a4', 'Team Saudi', 120, 38, 6, .5, .3)]
BIG_C = [0, 4, 5, 7]

def tiles(c):
    k, tw, th, r = (0.6, 92, 54, 16) if c else (0.78, 132, 74, 20)
    out = []
    for n, idx in enumerate(BIG_C if c else range(len(BIG))):
        bid, alt, w, h, s, f, row = BIG[idx]
        out.append('<li data-i="%d" data-s="%d" data-f="%s" data-r="%s" ref="{{tileRef}}" style="position:absolute;left:0;top:0;display:flex;align-items:center;justify-content:center;'
                   'width:%dpx;height:%dpx;border-radius:%dpx;corner-shape:squircle;background:#fff;box-shadow:0 0 1px rgba(0,0,0,.08),0 10px 28px rgba(0,30,36,.12);'
                   'opacity:0;transition:opacity .5s;pointer-events:none;will-change:transform">'
                   '<img src="/_blob/%s" alt="%s" width="%d" height="%d" loading="lazy" decoding="async" style="display:block;width:%dpx;height:%dpx"></li>'
                   % (n, s, f, row, tw, th, r, bid, alt, round(w * k), round(h * k), round(w * k), round(h * k)))
    return '\n'.join(out)

BTN = ('display:flex;align-items:center;justify-content:center;width:40px;height:40px;padding:0;border:0;border-radius:9999px;'
       'background:transparent;color:#004956;cursor:pointer')

def controls(c):
    btns = ''.join('<button type="button" class="mx-btn" aria-label="%s" onClick="{{%s}}" style="%s">%s</button>' % (lab, fn, BTN, icon(ic))
                   for lab, fn, ic in [('تقريب', 'zoomIn', 'zoom-in'), ('تبعيد', 'zoomOut', 'zoom-out'), ('عرض الكل', 'zoomReset', 'reload')])
    hint = 'قرّب بإصبعين لتكتشف المتاجر' if c else 'قرّب واكتشف المتاجر، واسحب للتنقّل'
    return ('<div style="position:absolute;left:12px;bottom:12px;display:flex;gap:2px;padding:4px;border-radius:9999px;background:#fff;box-shadow:0 0 1px rgba(0,0,0,.1),0 4px 12px rgba(0,30,36,.08)">%s</div>'
            '<span aria-hidden="true" style="position:absolute;right:12px;bottom:12px;display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 12px;border-radius:9999px;background:rgba(255,255,255,.94);color:rgba(0,60,71,.75);font-size:13px;line-height:32px;pointer-events:none">%s%s</span>'
            % (btns, icon('search-01', 16), hint))

def section(c):
    sid = 'calm-merch-title' + ('-c' if c else '')
    pill = '<span style="display:inline-flex;flex:none;height:32px;padding:0 14px;border-radius:9999px;background:#fff;color:#005232;font-size:13px;line-height:32px;font-weight:600">الأكبر في السعودية</span>'
    lead = 'أكثر من <span class="nx-num">70,000</span> تاجر، كل مجال في حيّه. قرّب وتعرّف عليهم.'
    if c:
        head = ('<div style="padding:0 20px">%s<h2 id="%s" style="margin:16px 0 0;font-size:24px;line-height:32px;font-weight:700;color:#003C47">كل خلية هنا متجر يبيع على&nbsp;سلة</h2>'
                '<p style="margin:8px 0 0;font-size:16px;line-height:24px;color:rgba(0,60,71,.68)">%s</p></div>' % (pill, sid, lead))
    else:
        head = ('<div style="display:flex;align-items:flex-end;justify-content:space-between;gap:24px"><div><h2 id="%s" style="margin:0;font-size:32px;line-height:40px;font-weight:700;color:#003C47">كل خلية هنا متجر يبيع على&nbsp;سلة</h2>'
                '<p style="margin:8px 0 0;font-size:18px;line-height:28px;color:rgba(0,60,71,.68)">%s</p></div>%s</div>' % (sid, lead, pill))
    return '''<section aria-labelledby="%s" style="padding:%s">
  <div style="%s">
    <div style="background:#F5F5F5;border-radius:%dpx;corner-shape:squircle;padding:%s;overflow:hidden">
      %s
      <div ref="{{boxRef}}" role="img" aria-label="خريطة لأكثر من 70 ألف متجر على سلة مجمّعة حسب المجال، مع شعارات بعض التجار" style="position:relative;margin:%s;height:%dpx;border-radius:%dpx;corner-shape:squircle;overflow:hidden;background:#EDEDED">
        <canvas ref="{{cvRef}}" style="position:absolute;inset:0;display:block;width:100%%;height:100%%;touch-action:pan-y;cursor:zoom-in"></canvas>
        <ul aria-label="من تجار سلة" style="margin:0;padding:0;list-style:none">
%s
        </ul>
        %s
      </div>
    </div>
  </div>
</section>''' % (sid, '16px 0 48px' if c else '32px 0 64px',
                 'padding:0 8px' if c else 'max-width:1200px;margin:0 auto;padding:0 32px',
                 32 if c else 48, '24px 0 12px' if c else '48px', head,
                 '24px 12px 0' if c else '40px 0 0', 360 if c else 480, 20 if c else 28, tiles(c), controls(c))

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
.mx-btn:focus-visible{outline:2px solid #004956;outline-offset:2px}
</style>
</helmet>
<div dir="rtl" style="font-family:'Salla Ping',system-ui,sans-serif;color:rgba(0,60,71,.88);direction:rtl;background:#fff;font-size:16px;line-height:24px">

<!-- 70,000 cells, one per merchant, grouped by field of trade. Zoom in to find each shop; big stores stay popped. -->
<sc-if value="{{wide}}" hint-placeholder-val="{{ true }}">
''' + section(False) + '''
</sc-if>

<sc-if value="{{compact}}" hint-placeholder-val="{{ false }}">
''' + section(True) + '''
</sc-if>

</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1440,"height":760},"compact":{"editor":"boolean","default":false}}'>
''' + open(os.path.join(ROOT, 'build', 'merchants_logic.js'), encoding='utf-8').read() + '''</script>
</body>
</html>
'''
open(os.path.join(ROOT, 'project', 'Calm-Merchants.dc.html'), 'w', encoding='utf-8').write(TPL)
print('ok', len(TPL))
