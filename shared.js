/* ─────────────────────────────────────────
   shared.js: builds the vault around each page
   (sidebar, breadcrumbs, local graph, linked notes, lightbox)
   and runs the graph view. Data comes from vault.js.
   ───────────────────────────────────────── */

(function () {
  'use strict';

  var V = window.VAULT;
  if (!V) return;

  // Every URL in vault.js is relative to the site root; shared.js lives at the root.
  var ROOT = new URL('.', document.currentScript.src).href;
  function href(path) { return ROOT + path; }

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
    menu:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>'
  };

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

  var P = V.profile;
  var side = el('nav', { 'class': 'sidebar', 'aria-label': 'Site' });
  var prof = el('a', { 'class': 'profile', href: href('index.html') });
  prof.innerHTML = '<img alt="" src="' + href(P.photo) + '"><div><div class="profile-name"></div><div class="profile-sub"></div></div>';
  prof.querySelector('img').alt = 'Photo of ' + P.name;
  prof.querySelector('.profile-name').textContent = P.name;
  prof.querySelector('.profile-sub').textContent = P.sub;
  side.appendChild(prof);

  var scroll = el('div', { 'class': 'side-scroll' });
  var gl = el('a', { 'class': 'graph-link' + (isGraphPage ? ' active' : ''), href: href('index.html') }, ICON.graph + '<span>Graph view</span>');
  scroll.appendChild(gl);
  scroll.appendChild(el('div', { 'class': 'side-label' }, 'Files'));
  V.notes.filter(function (n) { return !n.parent; }).forEach(function (n) { scroll.appendChild(treeItem(n)); });
  side.appendChild(scroll);

  var foot = el('div', { 'class': 'side-foot' });
  P.socials.forEach(function (s) {
    var a = el('a', { href: s.href });
    if (/^https?:/.test(s.href)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    a.textContent = s.label;
    foot.appendChild(a);
  });
  side.appendChild(foot);
  body.insertBefore(side, body.firstChild);

  var scrim = el('div', { 'class': 'scrim' });
  scrim.addEventListener('click', function () { body.classList.remove('side-open'); });
  body.insertBefore(scrim, side.nextSibling);

  /* ═════════ TOP BAR ═════════ */

  var top = el('header', { 'class': 'topbar' });
  var menuBtn = el('button', { 'class': 'icon-btn menu-btn', 'aria-label': 'Open files' }, ICON.menu);
  menuBtn.addEventListener('click', function () { body.classList.toggle('side-open'); });
  top.appendChild(menuBtn);

  var crumbs = el('div', { 'class': 'crumbs' });
  if (isGraphPage) {
    crumbs.innerHTML = '<span class="here">Graph view</span>';
  } else if (currentId && byId[currentId]) {
    ancestors(currentId).forEach(function (a) {
      var link = el('a', { href: href(a.url) }); link.textContent = a.title;
      crumbs.appendChild(link);
      crumbs.appendChild(el('span', { 'class': 'sep' }, '/'));
    });
    var here = el('span', { 'class': 'here' }); here.textContent = byId[currentId].title;
    crumbs.appendChild(here);
  }
  top.appendChild(crumbs);
  if (!isGraphPage) top.appendChild(el('a', { 'class': 'icon-btn', href: href('index.html'), 'aria-label': 'Graph view', title: 'Graph view' }, ICON.graph));
  body.insertBefore(top, scrim.nextSibling);

  /* ═════════ GRAPH DATA ═════════ */

  function buildGraph(withTags) {
    var nodes = [], links = [], idx = {};
    function add(n) { idx[n.id] = n; nodes.push(n); }
    V.notes.forEach(function (n) { add({ id: n.id, label: n.title, url: n.url, kind: 'note' }); });
    if (withTags) V.tags.forEach(function (t) { add({ id: 'tag:' + t, label: '#' + t, url: 'index.html#tag:' + t, kind: 'tag' }); });

    var seen = {};
    function link(a, b, kind) {
      if (!idx[a] || !idx[b] || a === b) return;
      var key = a < b ? a + '|' + b : b + '|' + a;
      if (seen[key]) return;
      seen[key] = 1;
      links.push({ source: idx[a], target: idx[b], kind: kind });
    }
    V.notes.forEach(function (n) {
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

    function nodeAt(px, py) {
      var p = toWorld(px, py), best = null, bd = Infinity;
      nodes.forEach(function (n) {
        var dx = n.x - p.x, dy = n.y - p.y, d = Math.sqrt(dx * dx + dy * dy);
        var hit = radius(n) + 6 / view.k;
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

    /* interaction */
    function pos(e) { var r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    var down = null;

    canvas.addEventListener('pointerdown', function (e) {
      var p = pos(e), n = nodeAt(p.x, p.y);
      down = { x: p.x, y: p.y, node: n, moved: false, type: e.pointerType };
      if (e.pointerType !== 'mouse' && !opts.touchPan && !n) { down = null; return; }   // let the page scroll
      canvas.setPointerCapture(e.pointerId);
      if (n) { drag = n; n.fx = n.x; n.fy = n.y; }
      else { pan = { x: p.x - view.x, y: p.y - view.y }; }
      canvas.classList.add('dragging');
    });

    canvas.addEventListener('pointermove', function (e) {
      var p = pos(e);
      if (down && (Math.abs(p.x - down.x) > 4 || Math.abs(p.y - down.y) > 4)) {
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

    function release(e) {
      if (!down) return;
      var wasClick = !down.moved, n = down.node;
      if (drag) { drag.fx = drag.fy = null; drag = null; alphaTarget = 0; }
      pan = null; down = null;
      canvas.classList.remove('dragging');
      if (wasClick && n && e.type === 'pointerup') {
        if (n.id === opts.current) return;
        if (n.kind === 'tag' && opts.onTag) { opts.onTag(n); return; }
        window.location.href = href(n.url);
      }
    }
    canvas.addEventListener('pointerup', release);
    canvas.addEventListener('pointercancel', release);
    canvas.addEventListener('pointerleave', function () { if (hover && !drag) { hover = null; dirty = true; canvas.style.cursor = ''; } });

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
        onTag: function (n) { g.focus(n.id); history.replaceState(null, '', '#' + n.id); }
      });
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
    // tags under the title
    if (me.tags && me.tags.length) {
      var tagRow = el('div', { 'class': 'tags' });
      me.tags.forEach(function (t) {
        var a = el('a', { 'class': 'tag', href: href('index.html#tag:' + t), title: 'Show in graph' });
        a.textContent = '#' + t;
        tagRow.appendChild(a);
      });
      var after = note.querySelector('.meta') || note.querySelector('h1');
      if (after) after.insertAdjacentElement('afterend', tagRow);
    }

    // right panel
    var right = el('aside', { 'class': 'rightbar', 'aria-label': 'Local graph and linked notes' });
    var lbl = el('div', { 'class': 'panel-label' }, '<span>Local graph</span>');
    lbl.appendChild(el('a', { href: href('index.html') }, 'open graph ↗'));
    right.appendChild(lbl);
    var lc = el('canvas', { 'class': 'local-graph', 'aria-label': 'Graph of notes connected to this one' });
    right.appendChild(lc);

    var linked = V.notes.filter(function (n) {
      return n.id !== me.id && (n.parent === me.id || me.parent === n.id ||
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

    // spread bigger local graphs out (labels stay a fixed size, so more room means less overlap)
    var lg = localGraph(me.id), spread = Math.max(1, Math.sqrt(lg.nodes.length / 5));
    Graph(lc, lg, { current: me.id, charge: -280 * spread * spread, linkDist: 44 * spread, fontSize: 11, pad: 18, labelPad: 30, maxFit: 1.3, alwaysLabels: true });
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
