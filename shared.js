/* ─────────────────────────────────────────
   shared.js: builds the vault around each page
   (sidebar, breadcrumbs, local graph, linked notes, lightbox)
   and runs the graph view. Data comes from vault.js.
   ───────────────────────────────────────── */

(function () {
  'use strict';

  var V = window.VAULT;
  if (!V) return;
  var docEl = document.documentElement;

  // Every URL in vault.js is relative to the site root; shared.js lives at the root.
  var ROOT = new URL('.', document.currentScript.src).href;
  function href(path) { return ROOT + path; }
  var HOME = href('');   // the home graph

  var body = document.body;
  var currentId = body.dataset.note || null;
  var isGraphPage = body.classList.contains('graph-page');

  var byId = {};
  V.notes.forEach(function (n) { byId[n.id] = n; n.children = []; });
  V.notes.forEach(function (n) { if (n.parent && byId[n.parent]) byId[n.parent].children.push(n); });

  function ancestors(id) {
    var out = [], n = byId[id];
    while (n && n.parent) { n = byId[n.parent]; if (n) out.unshift(n); }
    return out;
  }

  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    for (var k in attrs || {}) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  }

  var ICON = {
    chev:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 6 15 12 9 18"/></svg>',
    graph: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="6" cy="6" r="2.4"/><circle cx="18" cy="8" r="2.4"/><circle cx="9" cy="18" r="2.4"/><line x1="8.2" y1="6.8" x2="15.7" y2="7.6"/><line x1="7" y1="8.2" x2="8.4" y2="15.6"/><line x1="16.4" y1="9.9" x2="10.8" y2="16.4"/></svg>',
    menu:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>',
    home:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11.5 12 5l8 6.5"/><path d="M6 10v9h12v-9"/><path d="M10 19v-5h4v5"/></svg>',
    folder: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3.5 7.5V18a1.5 1.5 0 0 0 1.5 1.5h14a1.5 1.5 0 0 0 1.5-1.5V9.5A1.5 1.5 0 0 0 19 8h-7l-2-2.5H5A1.5 1.5 0 0 0 3.5 7z"/></svg>',
    panelL: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3.5" y="4.5" width="17" height="15" rx="2"/><line x1="9.5" y1="4.5" x2="9.5" y2="19.5"/></svg>',
    panelR: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3.5" y="4.5" width="17" height="15" rx="2"/><line x1="14.5" y1="4.5" x2="14.5" y2="19.5"/></svg>',
    email:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/></svg>',
    github: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5a9.5 9.5 0 0 0-3 18.5c.48.09.65-.2.65-.46v-1.6c-2.65.58-3.2-1.27-3.2-1.27-.44-1.1-1.06-1.4-1.06-1.4-.87-.59.06-.58.06-.58.96.07 1.46.99 1.46.99.85 1.46 2.23 1.04 2.78.8.08-.62.33-1.04.6-1.28-2.11-.24-4.33-1.06-4.33-4.7 0-1.04.37-1.89.98-2.55-.1-.24-.43-1.2.09-2.51 0 0 .8-.26 2.62.97a9.1 9.1 0 0 1 4.77 0c1.82-1.23 2.62-.97 2.62-.97.52 1.31.19 2.27.1 2.51.6.66.97 1.51.97 2.55 0 3.65-2.22 4.45-4.34 4.69.34.29.65.87.65 1.76v2.6c0 .26.17.56.66.46A9.5 9.5 0 0 0 12 2.5z"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5.2 3.5a1.9 1.9 0 1 1 0 3.8 1.9 1.9 0 0 1 0-3.8zM3.6 9h3.2v11.5H3.6zM9 9h3.07v1.57h.04c.43-.81 1.47-1.67 3.03-1.67 3.24 0 3.86 2.13 3.86 4.9v6.7h-3.2v-5.94c0-1.42-.03-3.24-1.97-3.24-1.98 0-2.28 1.54-2.28 3.14v6.04H9z"/></svg>',
    phone:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6.6 3.5h2.8l1.4 4-2 1.3a11 11 0 0 0 6.4 6.4l1.3-2 4 1.4v2.8a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"/></svg>'
  };
  // the sidebar socials in vault.js are matched to an icon by their label
  function socialIcon(label) { return ICON[(label || '').toLowerCase()] || ''; }

  /* ═════════ SIDEBAR ═════════ */

  var OPEN_KEY = 'vault-open-folders';
  var openFolders;
  try { openFolders = JSON.parse(localStorage.getItem(OPEN_KEY)) || ['work']; }
  catch (e) { openFolders = ['work']; }
  if (currentId) ancestors(currentId).forEach(function (a) {
    if (openFolders.indexOf(a.id) < 0) openFolders.push(a.id);
  });
  function saveOpen() { try { localStorage.setItem(OPEN_KEY, JSON.stringify(openFolders)); } catch (e) {} }

  function treeItem(n) {
    var item = el('div', { 'class': 'tree-item' });
    var row = el('div', { 'class': 'tree-row' + (n.id === currentId ? ' active' : '') });
    if (n.children.length) {
      var btn = el('button', { 'class': 'chev', 'aria-label': 'Toggle ' + n.title }, ICON.chev);
      btn.addEventListener('click', function () {
        item.classList.toggle('open');
        var i = openFolders.indexOf(n.id);
        if (item.classList.contains('open')) { if (i < 0) openFolders.push(n.id); }
        else if (i >= 0) openFolders.splice(i, 1);
        btn.setAttribute('aria-expanded', item.classList.contains('open'));
        saveOpen();
      });
      row.appendChild(btn);
      if (openFolders.indexOf(n.id) >= 0) item.classList.add('open');
      btn.setAttribute('aria-expanded', item.classList.contains('open'));
    } else {
      row.appendChild(el('span', { 'class': 'chev-spacer' }));
    }
    var a = el('a', { href: href(n.url) });
    a.textContent = n.title;
    if (n.id === currentId) a.setAttribute('aria-current', 'page');
    row.appendChild(a);
    item.appendChild(row);
    if (n.children.length) {
      var kids = el('div', { 'class': 'tree-children' });
      n.children.forEach(function (c) { kids.appendChild(treeItem(c)); });
      item.appendChild(kids);
    }
    return item;
  }

  // keyboard users can jump past the sidebar straight to the page
  var mainEl = document.querySelector('main');
  if (mainEl) {
    if (!mainEl.id) mainEl.id = 'content';
    mainEl.setAttribute('tabindex', '-1');
    var skip = el('a', { 'class': 'skip-link', href: '#' + mainEl.id }, 'Skip to content');
  }

  var P = V.profile;
  var side = el('nav', { 'class': 'sidebar', 'aria-label': 'Site' });
  var prof = el('a', { 'class': 'profile', href: HOME });
  prof.innerHTML = '<img alt="" width="36" height="36" decoding="async" src="' + href(P.photo) + '"><div><div class="profile-name"></div><div class="profile-sub"></div></div>';
  prof.querySelector('img').alt = 'Photo of ' + P.name;
  prof.querySelector('.profile-name').textContent = P.name;
  prof.querySelector('.profile-sub').textContent = P.sub;
  side.appendChild(prof);

  var scroll = el('div', { 'class': 'side-scroll' });
  var gl = el('a', { 'class': 'graph-link' + (isGraphPage ? ' active' : ''), href: HOME }, ICON.graph + '<span>Home graph</span>');
  if (isGraphPage) gl.setAttribute('aria-current', 'page');
  scroll.appendChild(gl);
  scroll.appendChild(el('div', { 'class': 'side-label' }, ICON.folder + '<span>Files</span>'));
  V.notes.filter(function (n) { return !n.parent; }).forEach(function (n) { scroll.appendChild(treeItem(n)); });
  side.appendChild(scroll);

  var foot = el('div', { 'class': 'side-foot' });
  function socialLinks(box) {
    P.socials.forEach(function (s) {
      var a = el('a', { href: s.href, 'aria-label': s.label, title: s.label });
      if (/^https?:/.test(s.href)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
      a.innerHTML = socialIcon(s.label) + '<span></span>';
      a.querySelector('span').textContent = s.label;
      box.appendChild(a);
    });
  }
  socialLinks(foot);
  side.appendChild(foot);
  body.insertBefore(side, body.firstChild);

  /* side panels can be hidden on desktop; the choice is remembered */
  var PANEL_KEY = 'vault-panels';
  var panels = {};
  try { panels = JSON.parse(localStorage.getItem(PANEL_KEY)) || {}; } catch (e) {}
  // photo pages start with the right panel hidden so the photos get the room
  var wide = !!document.querySelector('main.note.wide');
  function rightHidden() { return panels.right != null ? panels.right : wide; }
  if (panels.left) body.classList.add('side-collapsed');
  if (rightHidden()) body.classList.add('right-collapsed');
  function savePanels() { try { localStorage.setItem(PANEL_KEY, JSON.stringify(panels)); } catch (e) {} }
  var mqMobile = window.matchMedia('(max-width: 860px)');
  // canvases measure themselves on resize; panels slide for .2s, so measure again once they stop
  function relayout() {
    window.dispatchEvent(new Event('resize'));
    setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 240);
  }

  var scrim = el('div', { 'class': 'scrim' });
  scrim.addEventListener('click', function () { body.classList.remove('side-open'); });
  body.insertBefore(scrim, side.nextSibling);

  /* ═════════ TOP BAR ═════════ */

  var top = el('header', { 'class': 'topbar' });
  var menuBtn = el('button', { 'class': 'icon-btn menu-btn', type: 'button' });
  function syncMenuBtn() {
    var mobile = mqMobile.matches;
    var open = mobile ? body.classList.contains('side-open') : !body.classList.contains('side-collapsed');
    menuBtn.innerHTML = mobile ? ICON.menu : ICON.panelL;
    menuBtn.setAttribute('aria-label', mobile ? (open ? 'Close files' : 'Open files') : (open ? 'Hide sidebar' : 'Show sidebar'));
    menuBtn.title = menuBtn.getAttribute('aria-label');
    menuBtn.setAttribute('aria-expanded', open);
  }
  menuBtn.addEventListener('click', function () {
    if (mqMobile.matches) body.classList.toggle('side-open');
    else { body.classList.toggle('side-collapsed'); panels.left = body.classList.contains('side-collapsed'); savePanels(); }
    syncMenuBtn();
    relayout();
  });
  if (mqMobile.addEventListener) mqMobile.addEventListener('change', syncMenuBtn);
  syncMenuBtn();
  top.appendChild(menuBtn);

  var crumbs = el('nav', { 'class': 'crumbs', 'aria-label': 'Breadcrumb' });
  if (isGraphPage) {
    crumbs.appendChild(el('span', { 'class': 'crumb-home here', 'aria-hidden': 'true' }, ICON.home));
    crumbs.appendChild(el('span', { 'class': 'here' }, 'Home graph'));
  } else if (currentId && byId[currentId]) {
    crumbs.appendChild(el('a', { 'class': 'crumb-home', href: HOME, 'aria-label': 'Home graph', title: 'Home graph' }, ICON.home));
    crumbs.appendChild(el('span', { 'class': 'sep', 'aria-hidden': 'true' }, '/'));
    ancestors(currentId).forEach(function (a) {
      var link = el('a', { href: href(a.url) }); link.textContent = a.title;
      crumbs.appendChild(link);
      crumbs.appendChild(el('span', { 'class': 'sep', 'aria-hidden': 'true' }, '/'));
    });
    var here = el('span', { 'class': 'here' }); here.textContent = byId[currentId].title;
    crumbs.appendChild(here);
  }
  top.appendChild(crumbs);
  body.insertBefore(top, scrim.nextSibling);
  if (skip) body.insertBefore(skip, body.firstChild);

  /* ═════════ GRAPH DATA ═════════ */

  function buildGraph(withTags) {
    var nodes = [], links = [], idx = {};
    function add(n) { idx[n.id] = n; nodes.push(n); }
    var notes = V.notes.filter(function (n) { return !n.section; });
    notes.forEach(function (n) { add({ id: n.id, label: n.title, url: n.url, kind: 'note' }); });
    if (withTags) V.tags.forEach(function (t) { add({ id: 'tag:' + t, label: '#' + t, url: '#tag:' + t, kind: 'tag' }); });

    var seen = {};
    function link(a, b, kind) {
      if (!idx[a] || !idx[b] || a === b) return;
      var key = a < b ? a + '|' + b : b + '|' + a;
      if (seen[key]) return;
      seen[key] = 1;
      links.push({ source: idx[a], target: idx[b], kind: kind });
    }
    notes.forEach(function (n) {
      if (n.parent) link(n.parent, n.id, 'note');
      (n.links || []).forEach(function (l) { link(n.id, l, 'note'); });
      if (withTags) (n.tags || []).forEach(function (t) { link(n.id, 'tag:' + t, 'tag'); });
    });
    nodes.forEach(function (n) { n.deg = 0; n.nbrs = {}; });
    links.forEach(function (l) {
      l.source.deg++; l.target.deg++;
      l.source.nbrs[l.target.id] = 1; l.target.nbrs[l.source.id] = 1;
    });
    return { nodes: nodes, links: links, idx: idx };
  }

  // Local graph: notes within two steps along note links, plus the current note's tags.
  function localGraph(id) {
    var full = buildGraph(true);
    function reach(maxDepth) {
      var keep = {}; keep[id] = 1;
      var frontier = [id];
      for (var depth = 0; depth < maxDepth; depth++) {
        var next = [];
        frontier.forEach(function (f) {
          full.links.forEach(function (l) {
            if (l.kind !== 'note') return;
            var o = l.source.id === f ? l.target.id : l.target.id === f ? l.source.id : null;
            if (o && !keep[o]) { keep[o] = 1; next.push(o); }
          });
        });
        frontier = next;
      }
      return keep;
    }
    // two hops reads well for leaf notes; big hubs fall back to direct links only
    var keep = reach(2);
    if (Object.keys(keep).length > 10) keep = reach(1);
    (byId[id].tags || []).forEach(function (t) { keep['tag:' + t] = 1; });

    var nodes = [], links = [], idx = {};
    full.nodes.forEach(function (n) { if (keep[n.id]) { var c = { id: n.id, label: n.label, url: n.url, kind: n.kind }; idx[c.id] = c; nodes.push(c); } });
    full.links.forEach(function (l) {
      if (!idx[l.source.id] || !idx[l.target.id]) return;
      // tag edges only from the current note, so the local graph stays readable
      if (l.kind === 'tag' && l.source.id !== id && l.target.id !== id) return;
      links.push({ source: idx[l.source.id], target: idx[l.target.id], kind: l.kind });
    });
    nodes.forEach(function (n) { n.deg = 0; n.nbrs = {}; });
    links.forEach(function (l) {
      l.source.deg++; l.target.deg++;
      l.source.nbrs[l.target.id] = 1; l.target.nbrs[l.source.id] = 1;
    });
    return { nodes: nodes, links: links, idx: idx };
  }

  /* ═════════ GRAPH ENGINE ═════════ */

  var COL = {
    edge: 'rgba(120, 108, 82, 0.35)',
    edgeHi: 'rgba(201, 168, 76, 0.85)',
    note: '#c9a84c',
    tag: '#6f6754',
    current: '#f3d98a',
    label: '#a39d8e',
    labelHi: '#efeadd'
  };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function Graph(canvas, data, opts) {
    opts = opts || {};
    var ctx = canvas.getContext('2d');
    var nodes = data.nodes, links = data.links;
    var W = 0, H = 0, dpr = 1;
    var view = { x: 0, y: 0, k: opts.zoom || 1 };
    var alpha = 1, alphaTarget = 0;
    var hover = null, sticky = opts.focus || null, drag = null, pan = null, touched = false;
    var fade = {};   // per-node highlight amount, eased each frame
    var dirty = true, alive = true;

    var charge = opts.charge || -220, linkDist = opts.linkDist || 60;

    // seed positions on a small spiral so the graph "blooms" outward on load
    nodes.forEach(function (n, i) {
      var a = i * 2.39996, r = 6 + 5 * Math.sqrt(i);
      n.x = Math.cos(a) * r; n.y = Math.sin(a) * r; n.vx = 0; n.vy = 0;
      if (opts.current && n.id === opts.current) { n.x = 0; n.y = 0; }
      fade[n.id] = 1;
    });

    function radius(n) {
      var r = n.kind === 'tag' ? 3.5 + Math.sqrt(n.deg) * 0.9 : 4.5 + Math.sqrt(n.deg) * 1.9;
      if (n.id === opts.current) r += 2;
      return r;
    }

    function tick() {
      var i, j, a, b, dx, dy, d2, w, l;
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        for (j = i + 1; j < nodes.length; j++) {
          b = nodes[j];
          dx = b.x - a.x; dy = b.y - a.y; d2 = dx * dx + dy * dy;
          if (d2 < 1) { dx = Math.random() - 0.5; dy = Math.random() - 0.5; d2 = 1; }
          w = charge * alpha / d2;
          a.vx += dx * w; a.vy += dy * w;
          b.vx -= dx * w; b.vy -= dy * w;
        }
      }
      for (i = 0; i < links.length; i++) {
        var s = links[i].source, t = links[i].target;
        var dist = links[i].kind === 'tag' ? linkDist * 1.6 : linkDist;
        var str = (links[i].kind === 'tag' ? 0.12 : 1) / Math.min(s.deg, t.deg);
        dx = t.x + t.vx - s.x - s.vx; dy = t.y + t.vy - s.y - s.vy;
        l = Math.sqrt(dx * dx + dy * dy) || 1;
        l = (l - dist) / l * alpha * str;
        dx *= l; dy *= l;
        var bias = s.deg / (s.deg + t.deg);
        t.vx -= dx * bias; t.vy -= dy * bias;
        s.vx += dx * (1 - bias); s.vy += dy * (1 - bias);
      }
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        // tags are only loosely linked, so give them extra pull toward the middle or they drift off-screen
        var grav = (a.kind === 'tag' ? 0.1 : 0.045) * alpha;
        a.vx -= a.x * grav; a.vy -= a.y * grav;
        if (a.fx != null) { a.x = a.fx; a.y = a.fy; a.vx = a.vy = 0; continue; }
        a.vx *= 0.6; a.vy *= 0.6;
        a.x += a.vx; a.y += a.vy;
      }
      alpha += (alphaTarget - alpha) * 0.02;
    }

    function resize() {
      var r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      dirty = true;
    }

    function toWorld(px, py) { return { x: (px - W / 2 - view.x) / view.k, y: (py - H / 2 - view.y) / view.k }; }

    // slop is in screen pixels: a fingertip needs a much bigger target than a mouse
    function nodeAt(px, py, slop) {
      var p = toWorld(px, py), best = null, bd = Infinity;
      nodes.forEach(function (n) {
        var dx = n.x - p.x, dy = n.y - p.y, d = Math.sqrt(dx * dx + dy * dy);
        var hit = radius(n) + (slop || 6) / view.k;
        if (d < hit && d < bd) { bd = d; best = n; }
      });
      return best;
    }

    function fitTarget() {
      var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      nodes.forEach(function (n) {
        minX = Math.min(minX, n.x); maxX = Math.max(maxX, n.x);
        minY = Math.min(minY, n.y); maxY = Math.max(maxY, n.y);
      });
      var pad = opts.pad || 60, padX = pad + (opts.labelPad || 40);   // labels stick out sideways
      if (W < 600) { pad = Math.min(pad, 30); padX = pad + 24; }
      var inset = opts.insetBottom ? opts.insetBottom() : 0;          // e.g. the intro card on phones
      var k = Math.min((W - padX * 2) / Math.max(maxX - minX, 1), (H - inset - pad * 2) / Math.max(maxY - minY, 1));
      k = Math.max(0.2, Math.min(k, opts.maxFit || 1.6));
      return { k: k, x: -(minX + maxX) / 2 * k, y: -(minY + maxY) / 2 * k - inset / 2 };
    }

    function fit(animate) {
      if (!nodes.length || !W) return;
      var target = fitTarget();
      if (!animate || reduceMotion) { view = target; dirty = true; return; }
      var from = { k: view.k, x: view.x, y: view.y }, t0 = performance.now();
      (function step(now) {
        var t = Math.min((now - t0) / 500, 1), e = 1 - Math.pow(1 - t, 3);
        view.k = from.k + (target.k - from.k) * e;
        view.x = from.x + (target.x - from.x) * e;
        view.y = from.y + (target.y - from.y) * e;
        dirty = true;
        if (t < 1) requestAnimationFrame(step);
      })(t0);
    }

    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.translate(W / 2 + view.x, H / 2 + view.y);
      ctx.scale(view.k, view.k);

      var focus = hover || sticky;

      // edges
      links.forEach(function (l) {
        var on = focus && (l.source === focus || l.target === focus);
        var dim = focus && !on;
        ctx.beginPath();
        ctx.moveTo(l.source.x, l.source.y);
        ctx.lineTo(l.target.x, l.target.y);
        ctx.strokeStyle = on ? COL.edgeHi : COL.edge;
        ctx.globalAlpha = dim ? 0.25 : 1;
        ctx.lineWidth = (on ? 1.4 : 1) / view.k;
        if (l.kind === 'tag' && !on) ctx.setLineDash([3 / view.k, 3 / view.k]); else ctx.setLineDash([]);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // nodes
      nodes.forEach(function (n) {
        var r = radius(n), f = fade[n.id];
        ctx.globalAlpha = 0.18 + 0.82 * f;
        if (n === focus || n.id === opts.current) {
          ctx.beginPath(); ctx.arc(n.x, n.y, r + 4, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(201,168,76,0.16)'; ctx.fill();
        }
        ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
        if (n.kind === 'tag') {
          ctx.fillStyle = '#0e0e0e'; ctx.fill();
          ctx.lineWidth = 1.4 / view.k; ctx.strokeStyle = n === focus ? COL.note : COL.tag; ctx.stroke();
        } else {
          ctx.fillStyle = n.id === opts.current || n === focus ? COL.current : COL.note;
          ctx.fill();
        }
      });

      // labels: fixed screen size, fade out when zoomed far out
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      var zoomFade = opts.alwaysLabels ? 1 : Math.max(0, Math.min(1, (view.k - 0.45) / 0.35));
      // place labels one at a time, most important first; if the spot under a node is taken,
      // try above, right, then left, so neighbouring labels don't print on top of each other
      var fs = opts.fontSize || 12, lh = fs + 2, placed = [];
      var order = nodes.slice().sort(function (p, q) {
        return ((q === focus) - (p === focus)) || ((q.id === opts.current) - (p.id === opts.current)) || (q.deg - p.deg);
      });
      function free(x, y, w) {
        if (x < 2 || x + w > W - 2 || y < 2 || y + lh > H - 2) return false;   // keep labels inside the canvas
        for (var i = 0; i < placed.length; i++) {
          var o = placed[i];
          if (x < o.x + o.w + 3 && x + w + 3 > o.x && y < o.y + lh && y + lh > o.y) return false;
        }
        return true;
      }
      order.forEach(function (n) {
        var f = fade[n.id];
        var isOn = focus && (n === focus || focus.nbrs[n.id]);
        // hubs keep their labels even when zoomed out, so the graph never goes anonymous
        var base = Math.max(zoomFade, n.deg >= 5 ? 1 : 0);
        var a = focus ? (isOn ? 1 : 0.12) : base * (n.kind === 'tag' ? 0.75 : 1);
        if (n.id === opts.current) a = Math.max(a, 0.9);
        if (a < 0.02) return;
        ctx.globalAlpha = a * (0.3 + 0.7 * f);
        ctx.font = (n === focus || n.id === opts.current ? '600 ' : '400 ') + fs + 'px Inter, system-ui, sans-serif';
        ctx.fillStyle = n === focus || isOn || n.id === opts.current ? COL.labelHi : COL.label;
        var w = ctx.measureText(n.label).width, r = radius(n) * view.k;
        var cx = W / 2 + view.x + n.x * view.k, cy = H / 2 + view.y + n.y * view.k;
        var spots = [[cx - w / 2, cy + r + 5], [cx - w / 2, cy - r - 4 - lh], [cx + r + 6, cy - lh / 2], [cx - r - 6 - w, cy - lh / 2]];
        var pick = null;
        for (var i = 0; i < spots.length && !pick; i++) if (free(spots[i][0], spots[i][1], w)) pick = spots[i];
        // nowhere free: fall back to below the node, nudged sideways so it stays inside the canvas
        if (!pick) pick = [Math.max(2, Math.min(W - 2 - w, spots[0][0])), spots[0][1]];
        placed.push({ x: pick[0], y: pick[1], w: w });
        // dark outline behind each label so it stays readable where it crosses edges
        ctx.lineJoin = 'round'; ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(14, 14, 14, 0.9)';
        ctx.strokeText(n.label, pick[0], pick[1]);
        ctx.fillText(n.label, pick[0], pick[1]);
      });
      ctx.globalAlpha = 1;
    }

    function frame() {
      if (!alive) return;
      if (alpha > 0.003 || alphaTarget > 0) { tick(); dirty = true; }
      // ease highlight fades toward their targets
      var focus = hover || sticky;
      nodes.forEach(function (n) {
        var target = !focus || n === focus || focus.nbrs[n.id] ? 1 : 0;
        var cur = fade[n.id];
        if (Math.abs(target - cur) > 0.01) { fade[n.id] = reduceMotion ? target : cur + (target - cur) * 0.18; dirty = true; }
        else fade[n.id] = target;
      });
      // keep the whole graph in frame while it settles, until someone grabs it
      if (!touched && alpha > 0.003 && nodes.length && W) {
        var ft = fitTarget(), e = reduceMotion ? 1 : 0.08;
        view.k += (ft.k - view.k) * e; view.x += (ft.x - view.x) * e; view.y += (ft.y - view.y) * e;
      }
      if (dirty) { draw(); dirty = false; }
      requestAnimationFrame(frame);
    }

    /* interaction
       mouse: hover shows a note's links, click opens it, drag moves it.
       touch: tap a note to show its links, tap it again to open, drag to move,
              two fingers to zoom and pan. */
    function pos(e) { var r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    var down = null, pointers = {}, pinch = null;
    function pointerCount() { return Object.keys(pointers).length; }
    function pinchState() {
      var ids = Object.keys(pointers), a = pointers[ids[0]], b = pointers[ids[1]];
      return { d: Math.max(Math.hypot(a.x - b.x, a.y - b.y), 1), mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } };
    }

    canvas.addEventListener('pointerdown', function (e) {
      var p = pos(e), isMouse = e.pointerType === 'mouse';
      if (!isMouse && !opts.touchPan) {
        // small embedded graphs: let the page scroll, only catch taps that land on a note
        var hitN = nodeAt(p.x, p.y, 20);
        if (!hitN) { if (sticky) { sticky = null; dirty = true; } down = null; return; }
      }
      pointers[e.pointerId] = p;
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
      if (pointerCount() === 2 && opts.touchPan) {
        // second finger: drop any drag and start a pinch
        if (drag) { drag.fx = drag.fy = null; drag = null; alphaTarget = 0; }
        pan = null; down = null; touched = true;
        var st = pinchState();
        pinch = { d0: st.d, k0: view.k, wx: (st.mid.x - W / 2 - view.x) / view.k, wy: (st.mid.y - H / 2 - view.y) / view.k };
        return;
      }
      if (pointerCount() > 1) return;
      var n = nodeAt(p.x, p.y, isMouse ? 6 : 20);
      down = { x: p.x, y: p.y, node: n, moved: false, type: e.pointerType };
      if (n) { drag = n; n.fx = n.x; n.fy = n.y; }
      else if (opts.touchPan || isMouse) { pan = { x: p.x - view.x, y: p.y - view.y }; }
      canvas.classList.add('dragging');
    });

    canvas.addEventListener('pointermove', function (e) {
      var p = pos(e);
      if (pointers[e.pointerId]) pointers[e.pointerId] = p;
      if (pinch && pointerCount() >= 2) {
        var st = pinchState();
        var k = Math.max(0.3, Math.min(4, pinch.k0 * st.d / pinch.d0));
        view.k = k;
        view.x = st.mid.x - W / 2 - pinch.wx * k;
        view.y = st.mid.y - H / 2 - pinch.wy * k;
        dirty = true; return;
      }
      var tol = down && down.type !== 'mouse' ? 8 : 4;
      if (down && (Math.abs(p.x - down.x) > tol || Math.abs(p.y - down.y) > tol)) {
        if (!down.moved) { down.moved = true; touched = true; if (drag) alphaTarget = 0.25; }
      }
      if (drag && down && down.moved) {
        var w = toWorld(p.x, p.y); drag.fx = w.x; drag.fy = w.y; dirty = true; return;
      }
      if (pan && down && down.moved) { view.x = p.x - pan.x; view.y = p.y - pan.y; dirty = true; return; }
      if (e.pointerType === 'mouse') {
        var n = nodeAt(p.x, p.y);
        if (n !== hover) { hover = n; dirty = true; canvas.style.cursor = n ? 'pointer' : ''; }
      }
    });

    function open(n) {
      if (n.id === opts.current) return;
      if (n.kind === 'tag' && opts.onTag) { opts.onTag(n); return; }
      window.location.href = href(n.url);
    }

    function release(e) {
      delete pointers[e.pointerId];
      if (pinch) { if (pointerCount() < 2) pinch = null; return; }
      if (!down) return;
      var wasClick = !down.moved, n = down.node, isMouse = down.type === 'mouse';
      if (drag) { drag.fx = drag.fy = null; drag = null; alphaTarget = 0; }
      pan = null; down = null;
      canvas.classList.remove('dragging');
      if (!wasClick || e.type !== 'pointerup') return;
      if (isMouse) { if (n) open(n); return; }
      // touch: first tap selects, a second tap on the same note opens it, a tap on empty space clears
      if (!n) { if (sticky) { sticky = null; dirty = true; } if (opts.onSelect) opts.onSelect(null); return; }
      if (sticky === n || n.id === opts.current) { open(n); return; }
      sticky = n; dirty = true;
      if (opts.onSelect) opts.onSelect(n);
    }
    canvas.addEventListener('pointerup', release);
    canvas.addEventListener('pointercancel', release);
    canvas.addEventListener('pointerleave', function (e) {
      if (e.pointerType === 'mouse' && hover && !drag) { hover = null; dirty = true; canvas.style.cursor = ''; }
    });

    if (opts.wheelZoom) {
      canvas.addEventListener('wheel', function (e) {
        e.preventDefault(); touched = true;
        var p = pos(e), k0 = view.k;
        var k = Math.max(0.3, Math.min(4, k0 * Math.exp(-e.deltaY * 0.0015)));
        var cx = p.x - W / 2, cy = p.y - H / 2;
        view.x = cx - (cx - view.x) * (k / k0);
        view.y = cy - (cy - view.y) * (k / k0);
        view.k = k; dirty = true;
      }, { passive: false });
    }

    resize();
    window.addEventListener('resize', resize);
    if (reduceMotion) { for (var i = 0; i < 300; i++) tick(); alpha = 0; fit(false); }
    requestAnimationFrame(frame);

    return {
      fit: function () { touched = true; fit(true); },
      focus: function (id) { sticky = data.idx[id] || null; dirty = true; },
      open: function () { if (sticky) open(sticky); },
      zoomBy: function (f) {
        touched = true;
        var k = Math.max(0.3, Math.min(4, view.k * f));
        view.x *= k / view.k; view.y *= k / view.k; view.k = k; dirty = true;
      },
      destroy: function () { alive = false; window.removeEventListener('resize', resize); }
    };
  }

  /* ═════════ FULL GRAPH (index) ═════════ */

  if (isGraphPage) {
    var canvas = document.getElementById('graph');
    var tagBox = document.getElementById('show-tags');
    var TAG_KEY = 'vault-graph-tags';
    var showTags = true;
    try { showTags = localStorage.getItem(TAG_KEY) !== '0'; } catch (e) {}
    if (tagBox) tagBox.checked = showTags;

    var g;
    function mount() {
      if (g) g.destroy();
      var fresh = canvas.cloneNode(false);           // drop old listeners
      canvas.parentNode.replaceChild(fresh, canvas);
      canvas = fresh;
      var data = buildGraph(showTags);
      var hashFocus = decodeURIComponent((location.hash || '').slice(1));
      g = Graph(canvas, data, {
        wheelZoom: true, touchPan: true, charge: -520, linkDist: 70, fontSize: 12.5, pad: 80,
        insetBottom: function () {
          var intro = document.querySelector('.graph-intro');
          return intro && window.innerWidth <= 860 ? intro.offsetHeight + 12 : 0;
        },
        focus: data.idx[hashFocus] ? data.idx[hashFocus] : null,
        onTag: function (n) { g.focus(n.id); history.replaceState(null, '', '#' + n.id); },
        onSelect: showSelected
      });
    }

    // on-screen help; on touch screens it turns into an "open" button for the tapped note
    var hint = document.getElementById('graph-hint');
    var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    var HINT = coarse ? 'tap a note to see its links · tap again to open · pinch to zoom'
                      : 'click a note to open it · drag to move · scroll to zoom';
    function showSelected(n) {
      if (!hint) return;
      hint.textContent = '';
      if (!n) { hint.textContent = HINT; hint.classList.remove('has-btn'); return; }
      var b = el('button', { type: 'button', 'class': 'hint-open' });
      b.textContent = (n.kind === 'tag' ? 'Show ' : 'Open ') + n.label + ' \u203A';
      b.addEventListener('click', function () { g.open(); });
      hint.appendChild(b);
      hint.classList.add('has-btn');
    }
    showSelected(null);

    // the intro card can be folded down to its name row, to give the graph more room
    var intro = document.querySelector('.graph-intro');
    var introBtn = intro && intro.querySelector('.intro-toggle');
    var INTRO_KEY = 'vault-intro-folded';
    function setFolded(f, refit) {
      intro.classList.toggle('folded', f);
      introBtn.setAttribute('aria-expanded', !f);
      introBtn.setAttribute('aria-label', f ? 'Show intro' : 'Hide intro');
      introBtn.title = introBtn.getAttribute('aria-label');
      try { localStorage.setItem(INTRO_KEY, f ? '1' : '0'); } catch (e) {}
      if (refit && g) setTimeout(function () { g.fit(); }, 30);
    }
    if (introBtn) {
      var folded = false;
      try { folded = localStorage.getItem(INTRO_KEY) === '1'; } catch (e) {}
      setFolded(folded, false);
      introBtn.addEventListener('click', function () { setFolded(!intro.classList.contains('folded'), true); });
    }
    mount();
    if (tagBox) tagBox.addEventListener('change', function () {
      showTags = tagBox.checked;
      try { localStorage.setItem(TAG_KEY, showTags ? '1' : '0'); } catch (e) {}
      mount();
    });
    var fitBtn = document.getElementById('fit-graph');
    if (fitBtn) fitBtn.addEventListener('click', function () { g.fit(); });
    var zIn = document.getElementById('zoom-in'), zOut = document.getElementById('zoom-out');
    if (zIn) zIn.addEventListener('click', function () { g.zoomBy(1.25); });
    if (zOut) zOut.addEventListener('click', function () { g.zoomBy(0.8); });
    canvas.parentNode.addEventListener('dblclick', function () { g.fit(); });
    window.addEventListener('hashchange', function () { g.focus(decodeURIComponent(location.hash.slice(1))); });
  }

  /* ═════════ NOTE PAGES: tags, local graph, linked notes ═════════ */

  var note = document.querySelector('main.note');
  var me = currentId && byId[currentId];

  if (note && me) {
    // tags sit to the right of the title
    var h1 = note.querySelector('h1');
    if (me.tags && me.tags.length && h1) {
      var tagRow = el('div', { 'class': 'tags' });
      me.tags.forEach(function (t) {
        var a = el('a', { 'class': 'tag', href: href('#tag:' + t), title: 'Show in graph' });
        a.textContent = '#' + t;
        tagRow.appendChild(a);
      });
      var titleRow = el('div', { 'class': 'title-row' });
      h1.parentNode.insertBefore(titleRow, h1);
      titleRow.appendChild(h1);
      titleRow.appendChild(tagRow);
    }

    // right panel
    var right = el('aside', { 'class': 'rightbar', 'aria-label': 'Local graph and linked notes' });
    var lbl = el('div', { 'class': 'panel-label' }, '<span>Local graph</span>');
    lbl.appendChild(el('a', { href: HOME }, 'home graph \u2197'));
    right.appendChild(lbl);
    var lc = el('canvas', { 'class': 'local-graph', 'aria-label': 'Graph of notes connected to this one' });
    right.appendChild(lc);

    var linked = V.notes.filter(function (n) {
      return n.id !== me.id && !n.section && (n.parent === me.id || me.parent === n.id ||
        (n.links || []).indexOf(me.id) >= 0 || (me.links || []).indexOf(n.id) >= 0);
    });
    if (linked.length) {
      right.appendChild(el('div', { 'class': 'panel-label', style: 'margin-top:20px' }, '<span>Linked notes</span>'));
      var ul = el('ul', { 'class': 'linked' });
      linked.forEach(function (n) {
        var li = el('li'), a = el('a', { href: href(n.url) });
        a.textContent = n.title;
        li.appendChild(a); ul.appendChild(li);
      });
      right.appendChild(ul);
    }
    note.insertAdjacentElement('afterend', right);

    // the right panel can be hidden on wide screens (a drawer), like the sidebar
    var rightBtn = el('button', { 'class': 'icon-btn right-btn', type: 'button' }, ICON.panelR);
    function syncRightBtn() {
      var open = !body.classList.contains('right-collapsed');
      rightBtn.setAttribute('aria-label', open ? 'Hide graph panel' : 'Show graph panel');
      rightBtn.title = rightBtn.getAttribute('aria-label');
      rightBtn.setAttribute('aria-expanded', open);
    }
    rightBtn.addEventListener('click', function () {
      body.classList.toggle('right-collapsed');
      panels.right = body.classList.contains('right-collapsed'); savePanels();
      syncRightBtn();
      relayout();
    });
    syncRightBtn();
    top.appendChild(rightBtn);

    // spread bigger local graphs out (labels stay a fixed size, so more room means less overlap)
    var lg = localGraph(me.id), spread = Math.max(1, Math.sqrt(lg.nodes.length / 5));
    Graph(lc, lg, { current: me.id, charge: -280 * spread * spread, linkDist: 44 * spread, fontSize: 11, pad: 18, labelPad: 30, maxFit: 1.3, alwaysLabels: true });
  }

  /* ═════════ FOOTER ═════════ */

  if (note) {
    var footer = el('footer', { 'class': 'site-footer' });
    var fl = el('div', { 'class': 'footer-links' });
    socialLinks(fl);
    footer.appendChild(fl);
    var fine = el('p', { 'class': 'footer-fine' });
    fine.textContent = '\u00A9 ' + new Date().getFullYear() + ' ' + P.name + ' \u00B7 Edmonton, Canada';
    footer.appendChild(fine);
    body.appendChild(footer);
  }

  /* ═════════ LIGHTBOX ═════════ */

  var imgs = Array.prototype.slice.call(document.querySelectorAll('.gallery img'));
  if (imgs.length) {
    var lb = el('div', { 'class': 'lightbox', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Image viewer' },
      '<button class="lb-close" aria-label="Close">×</button>' +
      '<button class="lb-prev" aria-label="Previous">‹</button>' +
      '<img alt=""><p></p>' +
      '<button class="lb-next" aria-label="Next">›</button>');
    body.appendChild(lb);
    var lbImg = lb.querySelector('img'), lbCap = lb.querySelector('p'), cur = 0;

    function caption(img) {
      var fig = img.closest('figure'), cap = fig && fig.querySelector('figcaption');
      if (cap) return cap.textContent;
      var d = img.closest('[data-desc]');
      return d ? d.getAttribute('data-desc') : '';
    }
    var group = imgs;   // arrows stay inside the album the photo came from
    function show(i) {
      cur = (i + group.length) % group.length;
      lbImg.src = group[cur].currentSrc || group[cur].src;
      lbImg.alt = group[cur].alt || '';
      lbCap.textContent = caption(group[cur]);
      lbCap.style.display = lbCap.textContent ? '' : 'none';
    }
    function close() { lb.classList.remove('open'); body.style.overflow = ''; }
    imgs.forEach(function (img, i) {
      img.addEventListener('click', function () {
        group = Array.prototype.slice.call(img.closest('.gallery').querySelectorAll('img'));
        show(group.indexOf(img)); lb.classList.add('open'); body.style.overflow = 'hidden'; lb.querySelector('.lb-close').focus(); });
    });
    lb.querySelector('.lb-prev').addEventListener('click', function (e) { e.stopPropagation(); show(cur - 1); });
    lb.querySelector('.lb-next').addEventListener('click', function (e) { e.stopPropagation(); show(cur + 1); });
    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'ArrowLeft') show(cur - 1);
      if (e.key === 'ArrowRight') show(cur + 1);
      if (e.key === 'Escape') close();
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') body.classList.remove('side-open');
  });
})();
