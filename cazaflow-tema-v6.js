/* cazaflow-tema-v5.js (igual ao v4 + repintor ignora os botões do composer)
 * Tema "DNA" do CazaFlow (paleta Caza Nexo), claro por padrão e escuro opcional.
 * 1) Carrega o CSS do tema (cazaflow-tema-v1.css, mesmo repositório).
 * 2) Liga a classe html.cz-dna (claro) e html.cz-dark (escuro, se escolhido).
 * 3) Coloca o botão sol/lua no topo, ao lado dos ícones do cabeçalho.
 * 4) Lembra a escolha no navegador (localStorage). Claro é o padrão, no computador e no celular.
 * 5) Repintor: troca os azuis e cinzas fixos do GHL pela paleta do tema.
 * 6) v3: marca html[data-cz-ig] em conversa de Instagram/Facebook (visual estilo Instagram).
 */
(function () {
  if (window.__czTema) return;
  window.__czTema = true;

  // v6: o ?v= força o navegador a buscar o CSS novo (sem ele, o navegador usa a cópia antiga por dias).
  // Sempre que mudar o cazaflow-tema-v4.css, subir este número numa versão nova deste arquivo.
  var CSS_URL = 'https://cdn.jsdelivr.net/gh/bcerretto-art/caza-scripts@main/cazaflow-tema-v4.css?v=37';
  var KEY = 'cz-theme';
  var html = document.documentElement;

  function lerTema() { try { return localStorage.getItem(KEY) === 'dark' ? 'dark' : 'light'; } catch (e) { return 'light'; } }
  function salvarTema(t) { try { localStorage.setItem(KEY, t); } catch (e) {} }
  function celular() { return window.innerWidth <= 900; }
  function aplicar() { html.classList.toggle('cz-dark', lerTema() === 'dark'); }

  // ---------- CSS do tema ----------
  var pronto = false;
  function ligar() { pronto = true; html.classList.add('cz-dna'); aplicar(); }
  // Ao trocar de subconta o GHL apaga as classes do <html>: religa o tema na hora
  new MutationObserver(function () {
    if (pronto && !html.classList.contains('cz-dna')) { html.classList.add('cz-dna'); aplicar(); }
  }).observe(html, { attributes: true, attributeFilter: ['class'] });
  if (!document.getElementById('cz-tema-css')) {
    var link = document.createElement('link');
    link.id = 'cz-tema-css';
    link.rel = 'stylesheet';
    link.href = CSS_URL;
    link.onload = ligar;
    link.onerror = function () { console.warn('[CazaFlow tema] CSS não carregou'); };
    document.head.appendChild(link);
  } else ligar();
  window.addEventListener('resize', aplicar);

  // ---------- Botão sol/lua ----------
  var ICONES =
    '<svg class="cz-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>' +
    '<svg class="cz-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';

  function criarBotao() {
    var b = document.createElement('button');
    b.id = 'cz-theme-btn';
    b.type = 'button';
    b.title = 'Alternar modo claro / escuro';
    b.setAttribute('aria-label', 'Alternar modo claro / escuro');
    b.innerHTML = ICONES;
    b.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      salvarTema(lerTema() === 'dark' ? 'light' : 'dark');
      aplicar();
    });
    return b;
  }
  // O GHL redesenha o cabeçalho ao trocar de página: recoloca o botão se sumir
  function garantirBotao() {
    var ctr = celular() ? null : document.querySelector('.hl_header--controls');
    var b = document.getElementById('cz-theme-btn');
    if (celular()) {
      // v4: no celular o botão fica solto no topo (o cabeçalho do GHL esconde os ícones)
      if (!b) b = criarBotao();
      if (b.parentNode !== document.body) document.body.appendChild(b);
    } else if (ctr) {
      if (!b) b = criarBotao();
      if (b.parentNode !== ctr) ctr.insertBefore(b, ctr.firstChild);
    } else if (!b) {
      document.body.appendChild(criarBotao()); // reserva: fica fixo no topo
    }
  }
  // ---------- Canal Instagram / Facebook ----------
  var IG_PATHS = ['M10.6008'];   // ícone do Instagram usado pelo GHL no seletor e nas mensagens
  function canalSocial() {
    if (location.pathname.indexOf('/conversations') < 0) return false;
    if (html.hasAttribute('data-cz-wa')) return false;
    var t = document.getElementById('conv-channel-bar-provider-trigger');
    if (t) {
      var x = (t.textContent || '').trim();
      if (/^(instagram|facebook|messenger)/i.test(x)) return true;
      if (/^(sms|whatsapp|email|e-mail)/i.test(x)) return false;
    }
    var p = document.querySelector('#conv-provider-select-trigger svg path');
    if (p) {
      var d = p.getAttribute('d') || '';
      for (var i = 0; i < IG_PATHS.length; i++) if (d.indexOf(IG_PATHS[i]) === 0) return true;
      return false;
    }
    var v = document.getElementById('conversations-central-panel-viewer');
    return !!(v && v.querySelector('svg path[d^="M10.6008"]') && !v.querySelector('.whatsapp-message'));
  }
  function marcarCanal() {
    var on = canalSocial();
    if (on && !html.hasAttribute('data-cz-ig')) html.setAttribute('data-cz-ig', '');
    else if (!on && html.hasAttribute('data-cz-ig')) html.removeAttribute('data-cz-ig');
  }

  var tBtn = null;
  new MutationObserver(function () {
    if (tBtn) return;
    tBtn = setTimeout(function () { tBtn = null; garantirBotao(); marcarCanal(); }, 250);
  }).observe(document.body, { childList: true, subtree: true });
  garantirBotao();
  marcarCanal();
  // Quando o mobile v8 marca/desmarca WhatsApp/SMS, reavalia na hora
  new MutationObserver(marcarCanal).observe(html, { attributes: true, attributeFilter: ['data-cz-wa'] });
})();

/* cazaflow-tema-repintor.js
 * Lê a cor real de cada elemento e marca os que usam a paleta do GHL
 * (azuis e cinzas frios) para o CSS do tema trocar pela paleta CazaFlow.
 * Marcas: data-cz-c (texto/ícone), data-cz-bg (fundo), data-cz-bd (borda),
 *         data-cz-f / data-cz-s (fill / stroke de SVG).
 * Valores: acc, accs (laranja suave), t1, t2, t3 (texto), s0, s1, s2, s3 (superfícies), ln (linha).
 */
(function () {
  if (window.__czRepintor) return;
  window.__czRepintor = true;
  var html = document.documentElement;

  // Azuis do GHL (fortes viram laranja, claros viram laranja suave)
  var BLUE = {
    '21,94,239': 'acc', '0,78,235': 'acc', '41,112,255': 'acc', '37,99,235': 'acc',
    '59,130,246': 'acc', '24,139,246': 'acc', '82,139,255': 'acc', '46,144,250': 'acc',
    '23,92,211': 'acc', '0,64,193': 'acc', '21,112,239': 'acc', '23,138,246': 'acc',
    '83,177,253': 'acc', '41,128,255': 'acc', '96,165,250': 'acc', '29,78,216': 'acc', '24,100,171': 'acc',
    '132,173,255': 'accs', '178,204,255': 'accs', '209,224,255': 'accs',
    '239,244,255': 'accs', '245,248,255': 'accs', '219,234,254': 'accs', '239,246,255': 'accs'
  };
  // Cinzas frios do GHL
  var TEXT = {
    '16,24,40': 't1', '29,41,57': 't1', '52,64,84': 't1', '17,24,39': 't1', '31,41,55': 't1', '26,26,26': 't1',
    '71,84,103': 't2', '102,112,133': 't2', '96,113,121': 't2', '75,85,99': 't2', '55,65,81': 't2',
    '152,162,179': 't3', '107,114,128': 't3', '156,163,175': 't3'
  };
  var SURF = {
    '255,255,255': 's0',
    '249,250,251': 's1', '247,249,253': 's1', '252,252,253': 's1', '248,250,252': 's1', '250,250,250': 's1',
    '242,244,247': 's2', '243,244,246': 's2', '247,247,250': 's2', '240,242,245': 's2', '236,238,242': 's3',
    '234,236,240': 's2', '228,231,236': 's2'
  };
  var LINE = {
    '234,236,240': 'ln', '228,231,236': 'ln', '208,213,221': 'ln', '229,231,235': 'ln',
    '209,213,219': 'ln', '226,232,240': 'ln', '242,244,247': 'ln', '224,230,241': 'ln'
  };

  var SKIP = '#sidebar-v2, .hl_v2-location_switcher, img, video, canvas, iframe, [class*="avatar"], .hr-avatar, ' +
             '#cz-mbar, #cz-loc, #cz-theme-btn, .chat-bubble-inbound, .chat-bubble-outbound, [data-cz-noskin], #cz-rec';
  var WA_ZONE = '#conversations-central-panel-viewer .conversation-panel, #composer-textarea, #composer-deferred-footer, ' +
                '#conversations-central-panel-viewer .border-b.justify-between';
  var ATTRS = ['data-cz-c', 'data-cz-bg', 'data-cz-bd', 'data-cz-f', 'data-cz-s', 'data-cz-pa', 'data-cz-pb'];

  function key(c) {
    if (!c || c === 'none' || c.indexOf('rgb') !== 0) return null;
    var m = c.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    var p = m[1].split(',');
    if (p.length > 3 && parseFloat(p[3]) < 0.2) return null;
    return p[0].trim() + ',' + p[1].trim() + ',' + p[2].trim();
  }
  // Classificação genérica pela tonalidade (pega tons que não estão nas listas)
  function hsl(k) {
    var p = k.split(','), r = p[0] / 255, g = p[1] / 255, b = p[2] / 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), h = 0, s = 0, l = (mx + mn) / 2;
    if (mx !== mn) {
      var d = mx - mn;
      s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
      h *= 60;
    }
    return { h: h, s: s, l: l };
  }
  function blueish(k) {
    if (BLUE[k]) return BLUE[k];
    var x = hsl(k);
    if (x.h >= 200 && x.h <= 290 && x.s > 0.45) {
      if (x.l >= 0.3 && x.l <= 0.8) return 'acc';
      if (x.l > 0.86) return 'accs';
    }
    return null;
  }
  // Tons quentes já são da paleta CazaFlow: não mexe (evita repintar o próprio tema)
  function warm(k) { var p = k.split(','); return p[0] - p[2] > 4; }
  function grayText(k) {
    if (TEXT[k]) return TEXT[k];
    if (warm(k)) return null;
    var x = hsl(k);
    if (x.s > 0.3) return null;
    if (x.l < 0.3) return 't1';
    if (x.l < 0.5) return 't2';
    if (x.l < 0.68) return 't3';
    return null;
  }
  function graySurf(k, e) {
    if (SURF[k]) return SURF[k];
    if (warm(k)) return null;
    var x = hsl(k);
    if (x.s > 0.35 || x.l < 0.9) return null;
    var r = e.getBoundingClientRect();
    if (r.width < 20 && r.height < 20) return null;
    return x.l > 0.985 ? 's0' : x.l > 0.95 ? 's1' : 's2';
  }
  function grayLine(k) {
    if (LINE[k]) return LINE[k];
    if (warm(k)) return null;
    var x = hsl(k);
    return x.s < 0.3 && x.l > 0.78 && x.l < 0.97 ? 'ln' : null;
  }

  function hasText(e) {
    for (var n = e.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && n.nodeValue.trim()) return true;
    return false;
  }
  function set(e, a, v) { if (v) { if (e.getAttribute(a) !== v) e.setAttribute(a, v); } else if (e.hasAttribute(a)) e.removeAttribute(a); }

  function paint(e) {
    if (e.nodeType !== 1 || e.closest(SKIP)) return;
    if (e === document.body || e.id === 'app') return;
    var wa = (html.hasAttribute('data-cz-wa') || html.hasAttribute('data-cz-ig')) && e.closest(WA_ZONE);
    var cs = getComputedStyle(e);
    var c = key(cs.color), bg = key(cs.backgroundColor);
    var isSvg = e instanceof SVGElement;

    // Cor de texto/ícone (svg com currentColor herda daqui)
    var bc = c && blueish(c);
    var vc = c && (bc === 'acc' ? 'acc' : (!wa && grayText(c)));
    if (isSvg || hasText(e) || e.tagName === 'I' || e.querySelector && e.querySelector(':scope > svg')) set(e, 'data-cz-c', vc || null);
    else if (bc === 'acc') set(e, 'data-cz-c', 'acc');

    // Fundo
    var vb = bg && (blueish(bg) || (!wa && graySurf(bg, e)));
    set(e, 'data-cz-bg', vb || null);

    // Borda (pega o primeiro lado com borda)
    var vd = null;
    if (parseFloat(cs.borderTopWidth) || parseFloat(cs.borderBottomWidth) || parseFloat(cs.borderLeftWidth) || parseFloat(cs.borderRightWidth)) {
      var sides = ['Top', 'Bottom', 'Left', 'Right'];
      for (var i = 0; i < 4 && !vd; i++) {
        if (!parseFloat(cs['border' + sides[i] + 'Width'])) continue;
        var bk = key(cs['border' + sides[i] + 'Color']);
        vd = bk && (blueish(bk) ? 'acc' : (!wa && grayLine(bk)));
      }
    }
    set(e, 'data-cz-bd', vd || null);

    // Pseudo-elementos (sublinhado de aba ativa, bolinhas etc.)
    ['::after', '::before'].forEach(function (ps) {
      var pc = getComputedStyle(e, ps);
      var hit = null;
      if (pc.content && pc.content !== 'none' && pc.content !== 'normal') {
        var pbg = key(pc.backgroundColor), pbd = key(pc.borderBottomColor), pcl = key(pc.color);
        if ((pbg && blueish(pbg) === 'acc') || (parseFloat(pc.borderBottomWidth) && pbd && blueish(pbd) === 'acc') || (pcl && blueish(pcl) === 'acc')) hit = 'acc';
      }
      set(e, ps === '::after' ? 'data-cz-pa' : 'data-cz-pb', hit);
    });

    if (isSvg) {
      // Cores fixas no próprio desenho (bandeiras, logos) ficam como estão
      var fa = e.getAttribute('fill') || '', sa = e.getAttribute('stroke') || '';
      var f = /^#|^rgb/i.test(fa) ? null : key(cs.fill), s = /^#|^rgb/i.test(sa) ? null : key(cs.stroke);
      set(e, 'data-cz-f', f && blueish(f) === 'acc' ? 'acc' : null);
      set(e, 'data-cz-s', s && blueish(s) === 'acc' ? 'acc' : null);
    }
  }

  function clear(root) {
    ATTRS.forEach(function (a) { if (root.hasAttribute && root.hasAttribute(a)) root.removeAttribute(a); });
    if (root.querySelectorAll) root.querySelectorAll('[data-cz-c],[data-cz-bg],[data-cz-bd],[data-cz-f],[data-cz-s],[data-cz-pa],[data-cz-pb]').forEach(function (e) {
      ATTRS.forEach(function (a) { e.removeAttribute(a); });
    });
  }
  function scan(root) {
    if (!html.classList.contains('cz-dna') || !root || root.nodeType !== 1) return;
    paint(root);
    var all = root.getElementsByTagName('*');
    for (var i = 0; i < all.length; i++) paint(all[i]);
  }

  // Fila de reprocessamento: nós novos e nós que mudaram de classe
  var queue = new Set(), timer = null;
  function flush() {
    timer = null;
    var roots = Array.from(queue); queue.clear();
    // Remove marcas antes de ler de novo (senão lemos a nossa própria cor)
    roots.forEach(clear);
    roots.forEach(scan);
    // Segunda passada: pega transições de cor e CSS que chegou depois do HTML
    setTimeout(function () { roots.forEach(function (r) { if (r.isConnected) { clear(r); scan(r); } }); }, 600);
  }
  function enqueue(n) {
    if (!n || n.nodeType !== 1) return;
    for (var q of queue) if (q.contains(n)) return;
    queue.add(n);
    if (!timer) timer = setTimeout(flush, 120);
  }
  new MutationObserver(function (ms) {
    for (var i = 0; i < ms.length; i++) {
      var m = ms[i];
      if (m.type === 'childList') m.addedNodes.forEach(enqueue);
      else enqueue(m.target);
    }
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] });

  // Troca de tema ou de página: varre tudo de novo
  window.czRepaint = function () { clear(document.body); scan(document.body); };
  new MutationObserver(function () { setTimeout(window.czRepaint, 50); })
    .observe(html, { attributes: true, attributeFilter: ['class', 'data-cz-wa', 'data-cz-ig'] });

  // CSS dos módulos (calendário, pagamentos, marketing) entra no <head> depois do HTML
  var full = null;
  function fullSoon(ms) { clearTimeout(full); full = setTimeout(window.czRepaint, ms || 400); }
  new MutationObserver(function () { fullSoon(400); })
    .observe(document.head, { childList: true });
  window.addEventListener('popstate', function () { fullSoon(1500); });
  ['pushState', 'replaceState'].forEach(function (f) {
    var o = history[f];
    history[f] = function () { var r = o.apply(this, arguments); fullSoon(1500); return r; };
  });

  window.czRepaint();
})();
