#!/usr/bin/env python3
"""Generates project/Calm-Features.dc.html: three feature cards (store, one dashboard, sell everywhere)."""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IC = json.load(open('/mnt/attach/project-files/salla-site-canvas/hugeicons/hugeicons-stroke-rounded.json'))

def icon(name, size=24, color='currentColor', sw=1.5):
    body = IC[name].replace('stroke-width="1.5"', 'stroke-width="%s"' % sw)
    return ('<svg aria-hidden="true" width="%d" height="%d" viewBox="0 0 24 24" fill="none" '
            'style="display:block;flex:none;color:%s">%s</svg>') % (size, size, color, body)

SAR = ('<span role="img" aria-label="ريال سعودي" style="display:block;flex:none;height:0.8em;aspect-ratio:9 / 10;'
       'background:currentColor;-webkit-mask:url(/_blob/50476eae6b42f0b94778bfcd63ee50ad) center / contain no-repeat;'
       'mask:url(/_blob/50476eae6b42f0b94778bfcd63ee50ad) center / contain no-repeat"></span>')
MUSH = '/_blob/edfa17b4ab2a20e85fb4b45e27e8d1de'
IMG_A = '/_blob/280c359119fccc6d33264a1e755f5eea'   # perfume
IMG_B = '/_blob/4602e7b823e734f822cb120dd1899f15'   # coffee
LOGOS = [('6028235d9cf720d7153dd6db564dd9f8', 'مدى'), ('1c8dbbdae1d37e3f492196a778308527', 'Apple Pay'),
         ('600c8bcfa7be72eb620cde15c5a5b53b', 'تابي'), ('682a2922ae545c236e939ad88b4fed85', 'تمارا')]

LK = 'color:#004956;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:4px'

# ---------- visual 1: a storefront edited with a sentence ----------
V1 = '''<span style="{{v1.screen}}">
  <span style="display:flex;align-items:center;justify-content:space-between;height:44px;padding:0 16px">
    <span style="display:flex;align-items:center;gap:8px"><span style="display:block;width:20px;height:20px;border-radius:7px;corner-shape:squircle;background:#004956"></span><span style="display:block;width:44px;height:6px;border-radius:9999px;background:#E6E6E6"></span></span>
    <span style="display:flex;align-items:center;gap:10px"><span style="display:block;width:24px;height:6px;border-radius:9999px;background:#EEEEEE"></span><span style="display:block;width:24px;height:6px;border-radius:9999px;background:#EEEEEE"></span><span style="display:block;width:24px;height:6px;border-radius:9999px;background:#EEEEEE"></span>''' + icon('shopping-bag-01', 18, 'rgba(0,60,71,.6)') + '''</span>
  </span>
  <span style="{{v1.hero}}">
    <img src="''' + IMG_A + '''" alt="" aria-hidden="true" loading="lazy" decoding="async" style="{{v1.imA}}">
    <img src="''' + IMG_B + '''" alt="" aria-hidden="true" loading="lazy" decoding="async" style="{{v1.imB}}">
    <span aria-hidden="true" style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,24,28,0) 35%,rgba(0,24,28,.5))"></span>
    <span style="{{v1.sel}}">
      <span style="position:absolute;top:-11px;right:8px;height:20px;padding:0 8px;border-radius:6px;background:#A4FFE5;color:#004956;font-size:11px;line-height:20px;font-weight:600">العنوان</span>
      <span style="{{v1.shim}}"></span>
      <span style="{{v1.title}}">{{v1.titleTxt}}</span>
      <span style="display:block;margin-top:2px;font-size:12px;line-height:18px;color:rgba(255,255,255,.85)">تشكيلة جديدة وصلت</span>
    </span>
    <span style="{{v1.bar}}">
      <img src="''' + MUSH + '''" alt="" aria-hidden="true" width="22" height="22" style="display:block;flex:none;width:22px;height:22px">
      <span style="{{v1.prompt}}">{{v1.promptTxt}}<span class="ft-caret" style="{{v1.caret}}"></span></span>
      <span style="{{v1.send}}">''' + icon('arrow-up-02', 16, 'currentColor', 2) + '''</span>
    </span>
  </span>
</span>'''

# ---------- visual 2: everything around one dashboard ----------
V2 = '''<span aria-hidden="true" style="{{v2.ring1}}"></span><span aria-hidden="true" style="{{v2.ring2}}"></span><span aria-hidden="true" style="{{v2.ring3}}"></span>
<span class="ft-orb" style="{{v2.orb}}">
  <sc-for list="{{v2.pills}}" as="p" hint-placeholder-count="6"><span style="{{p.pos}}"><span class="ft-orbR" style="{{p.st}}">{{p.t}}</span></span></sc-for>
</span>
<span style="{{v2.mid}}">
  <span style="{{v2.k0}}">
    <span style="display:flex;align-items:center;gap:10px"><span style="display:flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:12px;corner-shape:squircle;background:#EFFBF6;color:#005232">''' + icon('credit-card', 20) + '''</span><span style="display:block;flex:1;min-width:0"><span style="display:block;font-size:14px;line-height:20px;font-weight:600;color:#003C47">تم الدفع</span><span style="display:block;font-size:12px;line-height:16px;color:rgba(0,60,71,.6)">طلب ‎#2041</span></span></span>
    <span class="nx-num" style="display:flex;direction:ltr;align-items:center;gap:6px;margin-top:14px;font-size:28px;line-height:32px;font-weight:700;color:#003C47">''' + SAR + '''189.00</span>
    <span style="display:flex;align-items:center;gap:8px;margin-top:14px">''' + ''.join(
        '<img src="/_blob/%s" alt="%s" loading="lazy" decoding="async" style="display:block;flex:none;height:14px;width:auto">' % l for l in LOGOS) + '''</span>
  </span>
  <span style="{{v2.k1}}">
    <span style="display:flex;align-items:center;gap:10px"><span style="display:flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:12px;corner-shape:squircle;background:#EFFBF6;color:#005232">''' + icon('delivery-truck-01', 20) + '''</span><span style="display:block;flex:1;min-width:0"><span style="display:block;font-size:14px;line-height:20px;font-weight:600;color:#003C47">شحنة ‎#2041</span><span style="display:block;font-size:12px;line-height:16px;color:rgba(0,60,71,.6)">في الطريق إلى جدة</span></span></span>
    <span style="display:flex;gap:4px;margin-top:16px"><span style="display:block;flex:1;height:6px;border-radius:9999px;background:#004956"></span><span style="display:block;flex:1;height:6px;border-radius:9999px;background:#004956"></span><span style="display:block;flex:1;height:6px;border-radius:9999px;background:#E6E6E6"></span></span>
    <span style="display:flex;justify-content:space-between;margin-top:8px;font-size:12px;line-height:16px;color:rgba(0,60,71,.6)"><span>تم الشحن</span><span>يصل غدًا</span></span>
  </span>
  <span style="{{v2.k2}}">
    <span style="display:flex;align-items:center;gap:10px"><img src="''' + IMG_A + '''" alt="" aria-hidden="true" loading="lazy" decoding="async" style="display:block;flex:none;width:40px;height:40px;border-radius:12px;corner-shape:squircle;object-fit:cover"><span style="display:block;flex:1;min-width:0"><span style="display:block;font-size:14px;line-height:20px;font-weight:600;color:#003C47">عطر عود ملكي</span><span style="display:block;font-size:12px;line-height:16px;color:rgba(0,60,71,.6)">المخزون</span></span></span>
    <span style="display:flex;align-items:baseline;gap:6px;margin-top:14px"><span class="nx-num" style="font-size:28px;line-height:32px;font-weight:700;color:#003C47">28</span><span style="font-size:14px;color:rgba(0,60,71,.68)">قطعة متوفرة</span></span>
    <span style="display:inline-flex;margin-top:12px;height:24px;padding:0 10px;border-radius:9999px;background:#EFFBF6;color:#005232;font-size:12px;line-height:24px;font-weight:500">يكفي 12 يومًا</span>
  </span>
</span>'''

# ---------- visual 3: one product, every channel ----------
V3 = '''<span aria-hidden="true" style="{{v3.ring1}}"></span><span aria-hidden="true" style="{{v3.ring2}}"></span>
<sc-for list="{{v3.tiles}}" as="t" hint-placeholder-count="6"><span style="{{t.pos}}"><span class="ft-bob" style="{{t.st}}"><sc-if value="{{t.isImg}}" hint-placeholder-val="{{ false }}"><img src="/_blob/632bd3eb305cf14e787e1758a0b0a1b6" alt="محلي" loading="lazy" decoding="async" style="display:block;height:18px;width:auto"></sc-if><sc-if value="{{t.i0}}" hint-placeholder-val="{{ false }}">''' + icon('tiktok', 26, '#111') + '''</sc-if><sc-if value="{{t.i1}}" hint-placeholder-val="{{ false }}">''' + icon('snapchat', 26, '#111') + '''</sc-if><sc-if value="{{t.i2}}" hint-placeholder-val="{{ false }}">''' + icon('instagram', 26, '#D62976') + '''</sc-if><sc-if value="{{t.i3}}" hint-placeholder-val="{{ false }}">''' + icon('google', 26, '#4285F4') + '''</sc-if><sc-if value="{{t.i4}}" hint-placeholder-val="{{ false }}">''' + icon('whatsapp', 26, '#1DA851') + '''</sc-if></span></span></sc-for>
<span style="{{v3.mid}}">
  <span style="{{v3.prod}}">
    <img src="''' + IMG_A + '''" alt="" aria-hidden="true" loading="lazy" decoding="async" style="display:block;width:100%;height:116px;border-radius:16px;corner-shape:squircle;object-fit:cover">
    <span style="display:block;margin-top:10px;padding:0 4px;font-size:14px;line-height:20px;font-weight:600;color:#003C47">عطر عود ملكي</span>
    <span class="nx-num" style="display:flex;direction:ltr;justify-content:flex-end;align-items:center;gap:4px;padding:0 4px 4px;font-size:14px;line-height:20px;color:rgba(0,60,71,.68)">''' + SAR + '''240</span>
  </span>
  <sc-for list="{{v3.toasts}}" as="q" hint-placeholder-count="5"><span style="{{q.st}}">''' + icon('shopping-bag-check', 16, '#005232') + '''<span>طلب جديد من {{q.t}}</span></span></sc-for>
</span>'''

CARDS = [
    ('متجر يبيع من أول يوم', V1,
     '<a href="#" style="%s">ابنِ متجرك مع مشمّر</a> أو اختر <a href="#" style="%s">ثيمًا جاهزًا</a>، وعدّل أي شيء فيه بكلمة.' % (LK, LK)),
    ('كل تجارتك من لوحة واحدة', V2,
     '<a href="#" style="%s">المدفوعات</a> و<a href="#" style="%s">الشحن</a> و<a href="#" style="%s">المخزون</a> و<a href="#" style="%s">التسويق</a>، تديرها كلها من لوحة سلة.' % (LK, LK, LK, LK)),
    ('بِع في كل مكان', V3,
     'اعرض منتجاتك في <a href="#" style="%s">محلي</a> وتيك توك وسناب شات وقوقل، وبِع <a href="#" style="%s">لدول ثانية</a> بأكثر من 40 لغة.' % (LK, LK)),
]

def cards(wide):
    out = []
    for i, (title, vis, desc) in enumerate(CARDS):
        if wide:
            box = ('<button type="button" aria-pressed="{{c%d.on}}" aria-label="%s" onClick="{{c%d.go}}" style="{{c%d.vis}}">%s</button>'
                   % (i, title, i, i, vis))
        else:
            box = '<span style="{{c%d.vis}}">%s</span>' % (i, vis)
        out.append('''  <div style="{{c%d.col}}">
    %s
    <div style="{{txt}}"><h3 style="{{h3}}">%s</h3><p style="{{pp}}">%s</p></div>
  </div>''' % (i, box, title, desc))
    return '\n'.join(out)

HEAD = '''<h2 id="{{hid}}" style="{{h2}}">تجارتك كاملة، في منصة&nbsp;واحدة</h2>
    <p style="{{lead}}">تبني متجرك، وتستقبل الدفع، وتشحن، وتبيع في كل مكان. ومشمّر معك في كل خطوة.</p>'''

TPL = '''<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<title>سلة · الهدوء · المزايا</title>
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
/* orbit turns slowly; each pill turns back so its text stays upright */
@keyframes ftOrb{to{transform:rotate(360deg)}}
@keyframes ftOrbR{to{transform:rotate(-360deg)}}
.ft-orb{animation:ftOrb 90s linear infinite}
.ft-orbR{animation:ftOrbR 90s linear infinite}
@keyframes ftBob{from{transform:translateY(-6px)}to{transform:translateY(6px)}}
.ft-bob{animation:ftBob 4.5s ease-in-out infinite alternate}
@keyframes ftCaret{0%,49%{opacity:1}50%,100%{opacity:0}}
.ft-caret{animation:ftCaret 1s steps(1) infinite}
@keyframes ftShim{from{background-position:150% 0}to{background-position:-50% 0}}
.ft-shim{animation:ftShim 1s linear infinite}
.ft-card:focus-visible{outline:2px solid #004956;outline-offset:4px}
@media (prefers-reduced-motion:reduce){.ft-orb,.ft-orbR,.ft-bob,.ft-caret,.ft-shim{animation:none!important}}
</style>
</helmet>
<div dir="rtl" ref="{{secRef}}" style="font-family:'Salla Ping',system-ui,sans-serif;color:rgba(0,60,71,.88);direction:rtl;background:#fff;font-size:16px;line-height:24px">

<!-- Desktop: three cards; the chosen one opens wider (by click or on its own every 8s; hover changes nothing, Salla 5 rule) -->
<sc-if value="{{wide}}" hint-placeholder-val="{{ true }}">
<section aria-labelledby="calm-feat-title" style="padding:128px 0 64px">
  <div style="max-width:1200px;margin:0 auto;padding:0 32px">
    ''' + HEAD + '''
    <div style="display:flex;gap:16px;margin-top:48px">
''' + cards(True) + '''
    </div>
  </div>
</section>
</sc-if>

<!-- Phone: the three cards stacked, each playing on its own -->
<sc-if value="{{compact}}" hint-placeholder-val="{{ false }}">
<section aria-labelledby="calm-feat-title-c" style="padding:64px 0 32px">
  <div style="padding:0 20px">
    ''' + HEAD + '''
  </div>
  <div style="display:flex;flex-direction:column;gap:32px;margin-top:32px;padding:0 8px">
''' + cards(False) + '''
  </div>
</section>
</sc-if>

</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1440,"height":820},"compact":{"editor":"boolean","default":false}}'>
''' + open(os.path.join(ROOT, 'build', 'features_logic.js'), encoding='utf-8').read() + '''
</script>
</body>
</html>
'''

open(os.path.join(ROOT, 'project', 'Calm-Features.dc.html'), 'w', encoding='utf-8').write(TPL)
print('ok', len(TPL))
