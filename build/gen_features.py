#!/usr/bin/env python3
"""Generates project/Calm-Features.dc.html: one order travels across four equal grey cards
(found everywhere, paid, delivered, comes back) so channels, payments, shipping and marketing read as one story."""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IC = json.load(open('/mnt/attach/project-files/salla-site-canvas/hugeicons/hugeicons-stroke-rounded.json'))

def icon(name, size=24, color='currentColor', sw=1.5):
    body = IC[name].replace('stroke-width="1.5"', 'stroke-width="%s"' % sw)
    return ('<svg aria-hidden="true" width="%d" height="%d" viewBox="0 0 24 24" fill="none" '
            'style="display:block;flex:none;color:%s">%s</svg>') % (size, size, color, body)

def sar(h='0.8em'):
    return ('<span role="img" aria-label="ريال سعودي" style="display:block;flex:none;height:%s;aspect-ratio:9 / 10;'
            'background:currentColor;-webkit-mask:url(/_blob/50476eae6b42f0b94778bfcd63ee50ad) center / contain no-repeat;'
            'mask:url(/_blob/50476eae6b42f0b94778bfcd63ee50ad) center / contain no-repeat"></span>') % h

def logo(bid, alt, h=16):
    return ('<img src="/_blob/%s" alt="%s" loading="lazy" decoding="async" '
            'style="display:block;flex:none;height:%dpx;width:auto">') % (bid, alt, h)

CHIP = 'display:inline-flex;align-items:center;height:32px;padding:0 12px;border-radius:9999px;background:#fff;color:#004956;font-size:13px;line-height:32px;font-weight:500;white-space:nowrap'

# what sits at the bottom of each card, flat on the grey (no card inside the card)
VIS = [
    # 1. found everywhere: the channels, as marks
    '''<span style="display:flex;flex-wrap:wrap;align-items:center;gap:20px 22px">''' + logo('632bd3eb305cf14e787e1758a0b0a1b6', 'محلي', 20) +
    icon('tiktok', 26, '#111') + icon('snapchat', 26, '#111') + icon('instagram', 26, '#D62976') +
    icon('google', 26, '#4285F4') + icon('whatsapp', 26, '#1DA851') + '''</span>''',
    # 2. paid: the amount, then the ways to pay
    '''<span class="nx-num" style="display:flex;direction:ltr;justify-content:flex-end;align-items:center;gap:6px;font-size:32px;line-height:40px;font-weight:700;color:#003C47">''' + sar() + '''189.00</span>
       <span style="display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin-top:16px">''' +
    logo('6028235d9cf720d7153dd6db564dd9f8', 'مدى') + logo('1c8dbbdae1d37e3f492196a778308527', 'Apple Pay') +
    logo('600c8bcfa7be72eb620cde15c5a5b53b', 'تابي') + logo('682a2922ae545c236e939ad88b4fed85', 'تمارا') + '''</span>''',
    # 3. delivered: the shipment's progress, then carriers
    '''<span style="display:flex;align-items:center;gap:6px"><span style="display:block;flex:1;height:6px;border-radius:9999px;background:#004956"></span><span style="display:block;flex:1;height:6px;border-radius:9999px;background:#004956"></span><span style="{{s3}}"></span></span>
       <span style="display:flex;justify-content:space-between;margin-top:8px;font-size:13px;line-height:20px;color:rgba(0,60,71,.68)"><span>تم الشحن</span><span>في الطريق</span><span>وصل</span></span>
       <span style="display:flex;flex-wrap:wrap;align-items:center;gap:14px;margin-top:16px">''' +
    logo('3dbaa45aa0d2371eb6572ebd034e3736', 'سمسا', 18) + logo('62b369a75ac7064e3287eb11f9051e15', 'أرامكس', 18) +
    logo('10c153037e9999b487e845a9ee68e162', 'ناقل إكسبرس', 18) + logo('d5929ea5fa08c7afcedbe9c14ffb1cc6', 'ريدبوكس', 18) + '''</span>''',
    # 4. comes back: what brought them back
    '''<span style="display:flex;flex-wrap:wrap;gap:8px"><span style="''' + CHIP + '''">كوبون 10%</span><span style="''' + CHIP + '''">نقاط ولاء</span><span style="''' + CHIP + '''">تذكير بالسلة</span></span>
       <span style="display:flex;align-items:center;gap:8px;margin-top:16px;font-size:14px;line-height:20px;color:rgba(0,60,71,.68)"><img src="/_blob/edfa17b4ab2a20e85fb4b45e27e8d1de" alt="" aria-hidden="true" width="20" height="20" style="display:block;flex:none;width:20px;height:20px">مشمّر يختار التوقيت</span>''',
]

STEPS = [
    ('يلقاك', 'عميلك يلقى منتجك في كل مكان', 'في متجرك، وفي محلي، وسناب وتيك توك وقوقل.'),
    ('يدفع', 'ويدفع بالطريقة اللي تريحه', 'مدى وApple Pay، أو تقسيط مع تابي وتمارا. وفلوسك توصلك بعد 24 ساعة.'),
    ('يستلم', 'ويستلم طلبه في أي مدينة', 'أكثر من 307 شركات شحن، والبوالص والتتبع من لوحتك.'),
    ('يرجع', 'ويرجع يطلب مرة ثانية', 'كوبونات، ونقاط ولاء، وتذكير بالسلات المتروكة.'),
]

MORE = [
    ['متجر جاهز بدون برمجة', 'منتجاتك تظهر في قوقل وتيك توك وسناب', 'متجرك بأكثر من 40 لغة'],
    ['دفع كزائر بدون تسجيل حساب', 'الدفع عند الاستلام', 'تقسيط على 4 دفعات'],
    ['بوليصة الشحن بضغطة من لوحتك', 'تتبع الشحنة لك ولعميلك', 'أسعار شحن مخفضة مع شحن سلة'],
    ['حملات عبر واتساب والرسائل', 'تقييمات العملاء على منتجاتك', 'مشمّر يرسل العرض في وقته'],
]

def more(i):
    items = ''.join('<li style="display:flex;align-items:center;gap:8px;margin:%s 0 0">%s<span>%s</span></li>'
                    % ('0' if j == 0 else '8px', icon('tick-02', 18, '#005232', 2), t) for j, t in enumerate(MORE[i]))
    return ('<div class="ft-more"><div><ul style="list-style:none;margin:0;padding:20px 0 0;font-size:14px;line-height:20px;color:#003C47">%s</ul></div></div>' % items)

def cards(c=False):
    out = []
    for i, (eb, title, desc) in enumerate(STEPS):
        out.append('''      <li style="{{k%d.card}}">
        <span aria-hidden="true" style="{{k%d.dot}}"></span>
        <span style="{{k%d.eb}}">%s</span>
        <h3 style="{{h3}}">%s</h3>
        <p style="{{pp}}">%s</p>%s
        <span style="{{k%d.vis}}">%s</span>
      </li>''' % (i, i, i, eb, title, desc, '' if c else '\n        ' + more(i), i, VIS[i]))
    return '\n'.join(out)

CHIPS = [('shopping-bag-check', 'طلب جديد من سناب شات'), ('credit-card', 'تم الدفع'),
         ('delivery-truck-01', 'في الطريق إلى جدة'), ('repeat', 'طلب ثاني من نفس العميل')]

TRACK = '''<div aria-hidden="true" style="position:relative;height:56px;margin-top:40px;border-radius:9999px;background:#F5F5F5">
      <span class="ft-chip" style="{{chip}}">''' + ''.join(
    '<sc-if value="{{c%d}}" hint-placeholder-val="{{ %s }}">%s<span>%s</span></sc-if>' % (i, 'true' if i == 0 else 'false', icon(n, 18, '#005232'), t)
    for i, (n, t) in enumerate(CHIPS)) + '''</span>
    </div>'''

TPL = '''<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<title>سلة · الهدوء · طلب واحد</title>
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
@keyframes ftChip{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
.ft-chip>*{animation:ftChip .4s cubic-bezier(.2,.7,.2,1) both}
@media (prefers-reduced-motion:reduce){.ft-chip>*{animation:none!important}}
/* desktop: the card under the pointer widens to 30% of the row and shows its extra lines; hover changes size, never lifts */
.ft-row>li{flex:1 1 0;transition:flex-grow .5s cubic-bezier(.2,.7,.2,1)}
.ft-row>li:hover,.ft-row>li:focus-within{flex-grow:1.37}
.ft-more{display:grid;grid-template-rows:0fr;opacity:0;transition:grid-template-rows .5s cubic-bezier(.2,.7,.2,1),opacity .3s}
.ft-more>div{overflow:hidden;min-height:0}
.ft-row>li:hover .ft-more,.ft-row>li:focus-within .ft-more{grid-template-rows:1fr;opacity:1;transition-delay:0s,.15s}
.ft-row>li:hover>span:last-child,.ft-row>li:focus-within>span:last-child{opacity:1!important}
@media (prefers-reduced-motion:reduce){.ft-row>li,.ft-more{transition:none!important}}
</style>
</helmet>
<div dir="rtl" ref="{{secRef}}" style="font-family:'Salla Ping',system-ui,sans-serif;color:rgba(0,60,71,.88);direction:rtl;background:#fff;font-size:16px;line-height:24px">

<!-- One order walks through four equal grey cards. The track above shows where it is now. -->
<sc-if value="{{wide}}" hint-placeholder-val="{{ true }}">
<section aria-labelledby="calm-feat-title" style="padding:96px 0 64px">
  <div style="max-width:1200px;margin:0 auto;padding:0 32px">
    <h2 id="calm-feat-title" style="margin:0;font-size:40px;line-height:48px;font-weight:700;color:#003C47"><span style="display:inline-block">طلب واحد،</span> <span style="display:inline-block">وسلة معك في كل خطوة منه</span></h2>
    <p style="margin:12px 0 0;max-width:56ch;font-size:18px;line-height:28px;color:rgba(0,60,71,.68)">من أول ما يشوف عميلك منتجك، إلى ما يرجع يطلب مرة ثانية.</p>
    ''' + TRACK + '''
    <ol class="ft-row" style="list-style:none;margin:16px 0 0;padding:0;display:flex;gap:16px">
''' + cards() + '''
    </ol>
  </div>
</section>
</sc-if>

<!-- Phone: the same four cards stacked, with the order's path down their start side -->
<sc-if value="{{compact}}" hint-placeholder-val="{{ false }}">
<section aria-labelledby="calm-feat-title-c" style="padding:64px 0 32px">
  <div style="padding:0 20px">
    <h2 id="calm-feat-title-c" style="margin:0;font-size:32px;line-height:40px;font-weight:700;color:#003C47"><span style="display:inline-block">طلب واحد،</span> <span style="display:inline-block">وسلة معك في كل خطوة منه</span></h2>
    <p style="margin:12px 0 0;font-size:16px;line-height:24px;color:rgba(0,60,71,.68)">من أول ما يشوف عميلك منتجك، إلى ما يرجع يطلب مرة ثانية.</p>
  </div>
  <ol style="position:relative;list-style:none;margin:32px 0 0;padding:0 8px 0 8px;display:flex;flex-direction:column;gap:12px">
''' + cards(True) + '''
  </ol>
</section>
</sc-if>

</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1440,"height":760},"compact":{"editor":"boolean","default":false}}'>
''' + open(os.path.join(ROOT, 'build', 'features_logic.js'), encoding='utf-8').read() + '''
</script>
</body>
</html>
'''

open(os.path.join(ROOT, 'project', 'Calm-Features.dc.html'), 'w', encoding='utf-8').write(TPL)
print('ok', len(TPL))
