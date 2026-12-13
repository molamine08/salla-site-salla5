#!/usr/bin/env python3
"""Builds a standalone static copy of the design into docs/<secret>/ for GitHub Pages."""
import json, os, re, shutil, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
secret = sys.argv[1]
out = os.path.join(ROOT, 'docs', secret)
manifest = json.load(open(os.path.join(ROOT, 'assets', 'manifest.json')))
files = {m['id']: m['file'] for m in manifest}

def fix(text):
    text = re.sub(r"'/_blob/' \+ x\[(\d)\]", r"window.__blob(x[\1])", text)
    def rep(m):
        i = m.group(1)
        if i not in files: raise SystemExit('missing asset ' + i)
        return 'assets/' + files[i]
    text = re.sub(r'/_blob/([0-9a-f]{32})', rep, text)
    if '/_blob/' in text: raise SystemExit('unresolved /_blob/ reference')
    return text

src = {}
pdir = os.path.join(ROOT, 'project')
for f in sorted(os.listdir(pdir)):
    if f.endswith('.dc.html') and f != 'Main.dc.html':
        src[f[:-8]] = fix(open(os.path.join(pdir, f), encoding='utf-8').read())
src['Shell'] = fix(open(os.path.join(ROOT, 'build', 'Shell.dc.html'), encoding='utf-8').read())

if os.path.isdir(out): shutil.rmtree(out)
os.makedirs(os.path.join(out, 'assets'))
for m in manifest:
    shutil.copy(os.path.join(ROOT, 'assets', m['file']), os.path.join(out, 'assets', m['file']))
runtime = open(os.path.join(ROOT, 'build', 'runtime.js'), encoding='utf-8').read()
with open(os.path.join(out, 'app.js'), 'w', encoding='utf-8') as fh:
    fh.write('window.__DC_CLS={\n')
    for name, text in src.items():
        m = re.search(r'<script type="text/x-dc" data-dc-script[^>]*>(.*?)</script>', text, re.S)
        fh.write(json.dumps(name) + ':function(DCLogic){\n' + m.group(1) + '\n;return Component;},\n')
    fh.write('};\n')
    fh.write('window.__DC_SRC=' + json.dumps(src, ensure_ascii=False) + ';\n')
    fh.write('window.__DC_FILES=' + json.dumps(files) + ';\n')
    fh.write("window.__blob=function(id){return 'assets/'+(window.__DC_FILES[id]||id);};\n")
    fh.write(runtime)
import hashlib
_v = hashlib.sha1(open(os.path.join(out, 'app.js'), 'rb').read()).hexdigest()[:10]
_ix = open(os.path.join(ROOT, 'build', 'index.html'), encoding='utf-8').read().replace('src="app.js"', 'src="app.js?v=' + _v + '"')
open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(_ix)
print('built', out, len(src), 'components')
