/* Minimal standalone renderer for the exported .dc.html components.
   Written for this repository; it is not the Claude Design runtime.
   Templates: {{dotted.path}} holes, <sc-if value>, <sc-for list as>, <dc-import name ...props>.
   Logic: class Component extends DCLogic { renderVals() } with setState / props / refs / onX events. */
(function () {
  'use strict';
  var SRC = window.__DC_SRC || {};
  var defs = {};
  var styleRefs = {};
  var mountQueue = [];

  function DCLogic(props) { this.props = props || {}; this.state = {}; }
  DCLogic.prototype.renderVals = function () { return {}; };
  DCLogic.prototype.setState = function (u, cb) {
    var prev = this.state || {};
    var next = typeof u === 'function' ? u(prev, this.props) : u;
    this.state = Object.assign({}, prev, next || {});
    if (cb) (this.__cbs || (this.__cbs = [])).push(cb);
    schedule(this);
  };
  DCLogic.prototype.forceUpdate = function (cb) { if (cb) (this.__cbs || (this.__cbs = [])).push(cb); schedule(this); };
  window.DCLogic = DCLogic;

  var dirty = new Set(), pending = false;
  function schedule(inst) {
    dirty.add(inst);
    if (pending) return;
    pending = true;
    Promise.resolve().then(function () {
      pending = false;
      var list = Array.from(dirty); dirty.clear();
      list.forEach(function (i) { if (!i.__dead && i.__host) update(i); });
      flushMounts();
      list.forEach(function (i) { var cbs = i.__cbs; i.__cbs = null; if (cbs) cbs.forEach(function (f) { try { f(); } catch (e) { console.error(e); } }); });
    });
  }

  /* ---------- template parsing ---------- */
  function parseFile(name) {
    var text = SRC[name];
    if (text == null) throw new Error('Missing component ' + name);
    var doc = new DOMParser().parseFromString(text, 'text/html');
    var xdc = doc.querySelector('x-dc');
    var helmet = xdc.querySelector('helmet');
    var css = '';
    if (helmet) { helmet.querySelectorAll('style').forEach(function (s) { css += s.textContent + '\n'; }); helmet.remove(); }
    var script = doc.querySelector('script[data-dc-script]');
    var defaults = {};
    try {
      var dp = JSON.parse(script.getAttribute('data-props') || '{}');
      Object.keys(dp).forEach(function (k) { if (k[0] !== '$' && dp[k] && 'default' in dp[k]) defaults[k] = dp[k]['default']; });
    } catch (e) {}
    var pre = window.__DC_CLS && window.__DC_CLS[name];
    var Cls = pre ? pre(DCLogic) : new Function('DCLogic', script.textContent + '\n;return Component;')(DCLogic);
    return { name: name, css: css, cls: Cls, defaults: defaults, tpl: compileChildren(xdc) };
  }
  function getDef(name) { return defs[name] || (defs[name] = parseFile(name)); }

  function compileChildren(node) {
    var out = [];
    node.childNodes.forEach(function (n) { var c = compile(n); if (c) out.push(c); });
    return out;
  }
  function compile(n) {
    if (n.nodeType === 3) return { t: 'text', v: n.data };
    if (n.nodeType !== 1) return null;
    var tag = n.localName;
    if (tag === 'sc-if') return { t: 'if', v: n.getAttribute('value'), c: compileChildren(n) };
    if (tag === 'sc-for') return { t: 'for', v: n.getAttribute('list'), as: n.getAttribute('as'), c: compileChildren(n) };
    if (tag === 'dc-import') {
      var props = [];
      Array.prototype.forEach.call(n.attributes, function (a) {
        if (a.name === 'name' || a.name.indexOf('hint-') === 0) return;
        props.push([camel(a.name), a.value]);
      });
      return { t: 'imp', name: n.getAttribute('name'), p: props };
    }
    var attrs = [];
    Array.prototype.forEach.call(n.attributes, function (a) {
      if (a.name.indexOf('hint-') === 0) return;
      attrs.push([a.name, a.value]);
    });
    var kids = compileChildren(n.localName === 'template' ? n.content : n);
    return { t: 'el', tag: tag, ns: n.namespaceURI, a: attrs, c: kids };
  }
  function camel(s) { return s.replace(/-([a-z])/g, function (_, c) { return c.toUpperCase(); }); }

  /* ---------- evaluation ---------- */
  var HOLE = /\{\{\s*([^}]*?)\s*\}\}/g;
  var WHOLE = /^\s*\{\{\s*([^}]*?)\s*\}\}\s*$/;
  function look(expr, scope) {
    if (expr === 'true') return true;
    if (expr === 'false') return false;
    if (expr === 'null') return null;
    if (expr === 'undefined' || expr === '') return undefined;
    if (/^-?\d+(\.\d+)?$/.test(expr)) return Number(expr);
    var m = /^(['"])(.*)\1$/.exec(expr); if (m) return m[2];
    var parts = expr.split('.'), v = scope;
    for (var i = 0; i < parts.length; i++) { if (v == null) return undefined; v = v[parts[i]]; }
    return v;
  }
  function evalAttr(raw, scope) {
    var m = WHOLE.exec(raw);
    if (m) return look(m[1], scope);
    if (raw.indexOf('{{') < 0) return raw;
    return raw.replace(HOLE, function (_, e) { var v = look(e, scope); return v == null || v === false ? '' : String(v); });
  }

  /* ---------- render to virtual nodes ---------- */
  function render(tpl, scope, out) {
    for (var i = 0; i < tpl.length; i++) {
      var n = tpl[i];
      if (n.t === 'text') out.push({ text: evalAttr(n.v, scope) });
      else if (n.t === 'if') { if (evalAttr(n.v, scope)) render(n.c, scope, out); }
      else if (n.t === 'for') {
        var list = evalAttr(n.v, scope);
        if (list && list.length) for (var j = 0; j < list.length; j++) { var s = Object.create(scope); s[n.as] = list[j]; render(n.c, s, out); }
      }
      else if (n.t === 'imp') {
        var props = {};
        n.p.forEach(function (p) { props[p[0]] = evalAttr(p[1], scope); });
        out.push({ comp: n.name, props: props });
      }
      else {
        var v = { tag: n.tag, ns: n.ns, attrs: {}, ev: {}, ref: null, kids: [] };
        n.a.forEach(function (a) {
          var name = a[0], val = evalAttr(a[1], scope);
          if (name === 'ref') { v.ref = typeof val === 'function' ? val : null; return; }
          if (/^on[a-z]+$/.test(name) && (typeof val === 'function' || WHOLE.test(a[1]))) {
            var t = name.slice(2); if (t === 'focus') t = 'focusin'; if (t === 'blur') t = 'focusout';
            v.ev[t] = typeof val === 'function' ? val : null; return;
          }
          v.attrs[name] = val;
        });
        render(n.c, scope, v.kids);
        out.push(v);
      }
    }
    return out;
  }

  /* ---------- patch real DOM ---------- */
  function attrString(name, val) {
    if (val == null || val === false) return /^aria-/.test(name) && val === false ? 'false' : null;
    if (val === true) return /^(aria-|data-)/.test(name) ? 'true' : '';
    return String(val);
  }
  function setAttrs(el, attrs) {
    var last = el.__a || (el.__a = {});
    Object.keys(attrs).forEach(function (k) {
      var s = attrString(k, attrs[k]);
      if (last[k] === s) return;
      last[k] = s;
      if (s == null) el.removeAttribute(k); else el.setAttribute(k, s);
    });
    Object.keys(last).forEach(function (k) { if (!(k in attrs)) { delete last[k]; el.removeAttribute(k); } });
  }
  function setEvents(el, ev) {
    var cur = el.__ev || (el.__ev = {});
    Object.keys(ev).forEach(function (t) {
      if (!(t in cur)) el.addEventListener(t, function (e) { var f = el.__ev[t]; if (f) return f(e); });
      cur[t] = ev[t];
    });
    Object.keys(cur).forEach(function (t) { if (!(t in ev)) cur[t] = null; });
  }
  function create(v) {
    if ('text' in v) return document.createTextNode(v.text == null ? '' : String(v.text));
    if (v.comp) return mountComp(v.comp, v.props);
    var el = v.ns && v.ns !== 'http://www.w3.org/1999/xhtml' ? document.createElementNS(v.ns, v.tag) : document.createElement(v.tag);
    setAttrs(el, v.attrs); setEvents(el, v.ev);
    patchKids(el, v.kids);
    if (v.ref) { el.__ref = v.ref; v.ref(el); }
    return el;
  }
  function same(node, v) {
    if ('text' in v) return node.nodeType === 3;
    if (v.comp) return node.__inst && node.__inst.__name === v.comp;
    return node.nodeType === 1 && !node.__inst && node.localName === v.tag;
  }
  function patchNode(node, v) {
    if ('text' in v) { var s = v.text == null ? '' : String(v.text); if (node.data !== s) node.data = s; return; }
    if (v.comp) { var inst = node.__inst; inst.props = Object.assign({}, getDef(v.comp).defaults, v.props); update(inst); return; }
    setAttrs(node, v.attrs); setEvents(node, v.ev);
    patchKids(node, v.kids);
    if (v.ref !== node.__ref) { if (node.__ref) node.__ref(null); node.__ref = v.ref; if (v.ref) v.ref(node); }
  }
  function patchKids(parent, vs) {
    var nodes = parent.childNodes, i = 0;
    for (; i < vs.length; i++) {
      var node = nodes[i], v = vs[i];
      if (node && same(node, v)) patchNode(node, v);
      else {
        var fresh = create(v);
        if (node) { parent.replaceChild(fresh, node); teardown(node); } else parent.appendChild(fresh);
      }
    }
    while (nodes.length > vs.length) { var dead = parent.lastChild; parent.removeChild(dead); teardown(dead); }
  }
  function teardown(node) {
    if (node.nodeType !== 1) return;
    if (node.__inst) unmountComp(node.__inst);
    else { node.childNodes.forEach(teardown); if (node.__ref) { try { node.__ref(null); } catch (e) {} node.__ref = null; } }
  }

  /* ---------- components ---------- */
  function addStyle(def) {
    var r = styleRefs[def.name];
    if (r) { r.n++; return; }
    var st = document.createElement('style'); st.setAttribute('data-dc', def.name); st.textContent = def.css;
    document.head.appendChild(st);
    styleRefs[def.name] = { n: 1, el: st };
  }
  function dropStyle(name) {
    var r = styleRefs[name]; if (!r) return;
    if (--r.n <= 0) { r.el.remove(); delete styleRefs[name]; }
  }
  function mountComp(name, props) {
    var def = getDef(name);
    addStyle(def);
    var host = document.createElement('dc-c');
    host.setAttribute('data-name', name);
    host.style.display = 'contents';
    var inst = new def.cls(Object.assign({}, def.defaults, props || {}));
    if (!inst.state) inst.state = {};
    inst.__name = name; inst.__def = def; inst.__host = host; host.__inst = inst;
    update(inst);
    if (inst.componentDidMount) mountQueue.push(inst);
    return host;
  }
  function update(inst) {
    var vals;
    try { vals = inst.renderVals() || {}; } catch (e) { console.error('[' + inst.__name + ']', e); vals = {}; }
    patchKids(inst.__host, render(inst.__def.tpl, vals, []));
  }
  function unmountComp(inst) {
    if (inst.__dead) return;
    inst.__dead = true;
    inst.__host.childNodes.forEach(teardown);
    if (inst.componentWillUnmount) { try { inst.componentWillUnmount(); } catch (e) { console.error(e); } }
    dropStyle(inst.__name);
  }
  function flushMounts() {
    var q = mountQueue; mountQueue = [];
    q.forEach(function (i) { if (!i.__dead) { try { i.componentDidMount(); } catch (e) { console.error('[' + i.__name + ']', e); } } });
  }

  window.DC = {
    mount: function (el, name, props) {
      var host = mountComp(name, props); el.appendChild(host); flushMounts();
      return { unmount: function () { unmountComp(host.__inst); host.remove(); } };
    }
  };
})();
