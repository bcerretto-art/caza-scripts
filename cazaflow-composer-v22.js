/* cazaflow-composer-v22.js
 * v22: corrige o pisca-pisca das abas: só mexe em classe e estilo quando muda de verdade
 *      (antes regravava a cada 400ms e o tema repintava tudo).
 * v21: abas sem duplicar ao mudar de tamanho (zoom), rolagem lateral das abas no computador e no celular;
 *      menu do "+ Adicionar" (Reuniões recomendado, Locações apagada) alinhado abaixo do botão.
 * v20: aba Agendar volta a abrir direto o modal "Agendar compromisso" (sem selo Recomendado).
 * v19: simplificado: aba Agendar só abre a área de Compromissos (sem quadro de escolha, sem selo Recomendado,
 *      sem abrir modal sozinho).
 * v18: aba Agendar abre a área de Compromissos com a escolha (Calendário padrão recomendado ou Personalizado);
 *      ao escolher, abre o modal já no modo certo. Não abre mais o modal direto.
 * v17: rótulo sem quebra no mobile.
 * v16: Agendar compromisso: etiqueta "Recomendado" em Localização da reunião > Calendário padrão.
 * v15: Instagram: o áudio/vídeo também é salvo na Mídia da subconta e o link aponta para lá
 *      (o anexo da conversa que não vira mensagem é apagado pelo GHL depois de um tempo).
 * v13/v14: ícones das abas novas no computador (tamanho fixo no próprio ícone).
 * v12: computador: Tags, Agendar, Tarefas e Venda na barra Conversas/Atividade (mesma ordem do celular).
 *      Tags no computador abre os Detalhes do contato e já abre a escolha de tags.
 * v11: botão Tags visível em todas as conversas (antes era branco e sumia no cabeçalho claro do Instagram);
 *      Tags (celular) abre os Detalhes do contato já na aba do contato (antes podia abrir vazio
 *      se a última aba usada fosse Agendar/Tarefas). Não abre mais o seletor de tags sozinho.
 * v10: áudio gravado no Instagram vira MP3 e sempre vai como link de áudio (antes podia ir como vídeo);
 *      celular: campo de mensagem e buscas com fonte 16px, sem o zoom automático do iPhone ao tocar.
 * v9: aba Agendar (celular) não fecha o painel de compromissos quando ele já está aberto.
 * Botões das Conversas (desktop e celular), áudio e vídeo no Instagram por link, Tags e abas rápidas no celular.
 *
 * 1) Canal ativo: marca html[data-cz-ch="whatsapp|sms|instagram|facebook|..."].
 * 2) WhatsApp oficial: esconde o áudio do Stevo e mostra o áudio do GHL como botão "Áudio".
 *    WhatsApp não oficial (SMS): o botão do Stevo vira o mesmo "Áudio". Clipe vira "Foto e vídeo".
 *    Enviar verde cheio e borda da caixa no verde do cabeçalho (roxo no Instagram).
 * 3) Celular: "Áudio" e clipe fora do menu de três pontinhos. O clipe abre direto a galeria.
 * 4) Instagram: botões "Áudio" (grava no navegador) e "Vídeo" (escolhe o arquivo).
 *    Na hora de enviar, áudio e vídeo viram link do player (CONFIG.audio / CONFIG.video). Imagem continua nativa.
 * 5) Celular: botão "Tags" no cabeçalho e abas Conversas, Agendar, Tarefas, Venda, Atividade.
 * 6) Celular: rodapé dos modais (ex.: Agendar compromisso) com botões inteiros, um embaixo do outro.
 *
 * Depende do cazaflow-mobile-v8.js (ou superior) e do cazaflow-midia-v7.js (conversão do áudio do WhatsApp para MP3) (cabeçalho #cz-mbar e nome da subconta em localStorage).
 * Instalação: <script src="https://cdn.jsdelivr.net/gh/bcerretto-art/caza-scripts@main/cazaflow-composer-v22.js"></script>
 * Para desligar: tire a linha do JS personalizado. Não altera nenhum outro script.
 */
(function () {
  if (window.__czComposer) return;
  window.__czComposer = true;

  var CONFIG = {
    // Página do player (funil no GHL). Se der problema, volte para o teste:
    // audio: 'https://go.cazamarketing.com/a', video: 'https://go.cazamarketing.com/v'
    audio: 'https://audio.cazaflow.com/',
    video: 'https://video.cazaflow.com/',
    debug: false
  };
  window.__czComposerConfig = CONFIG;

  var D = document, H = D.documentElement;
  function $(id) { return D.getElementById(id); }
  function log() { if (CONFIG.debug) console.log.apply(console, ['[cz-composer]'].concat([].slice.call(arguments))); }
  function mob() { return window.innerWidth <= 900; }
  function locId() { var m = location.pathname.match(/\/location\/([A-Za-z0-9]+)/); return m ? m[1] : ''; }
  function convId() { var m = location.pathname.match(/\/conversations\/conversations\/([A-Za-z0-9]+)/); return m ? m[1] : ''; }
  function locName() {
    try { var n = localStorage.getItem('cz_locname_' + locId()); if (n) return n; } catch (e) {}
    var el = D.querySelector('.hl_switcher-loc-name, [data-testid="location-name"]');
    return el ? el.textContent.trim() : '';
  }
  function locLogo() {
    try { var u = localStorage.getItem('cz_loclogo_' + locId()); if (u) return u; } catch (e) {}
    var im = D.querySelector('#location-switcher-sidbar-v2 img, .hl_switcher-loc-logo img, [class*="location-switcher"] img');
    var src = im && im.src || '';
    if (/^https:\/\//.test(src)) { try { localStorage.setItem('cz_loclogo_' + locId(), src); } catch (e) {} return src; }
    return '';
  }

  /* ------------------------------------------------------------------ */
  /* CSS                                                                 */
  /* ------------------------------------------------------------------ */
  var IG = 'linear-gradient(135deg,#A033FF 0%,#6A3CF5 50%,#3D7BFA 100%)';
  var CSS = ''
    // WhatsApp oficial: só o áudio do GHL
    + 'html[data-cz-ch="whatsapp"] #ghl-audio-btn,html[data-cz-ch="whatsapp"] #ghl-audio-ui:not(:empty){display:none!important}'
    // Botões em pílula
    + 'html body [data-cz-pill]{display:inline-flex!important;align-items:center!important;gap:6px!important;height:32px!important;width:auto!important;min-width:0!important;max-width:none!important;padding:0 12px 0 10px!important;border-radius:16px!important;font-size:12.5px!important;font-weight:600!important;cursor:pointer!important;white-space:nowrap!important;border:1px solid transparent!important;flex-shrink:0!important;line-height:1!important;box-shadow:none!important}'
    + 'html body [data-cz-pill] svg{width:16px!important;height:16px!important;display:block!important;flex-shrink:0!important}'
    + 'html body [data-cz-pill="audio"]{background:#00A884!important;color:#fff!important}'
    + 'html body [data-cz-pill="audio"] svg,html body [data-cz-pill="audio"] svg *{color:#fff!important;stroke:#fff!important}'
    + 'html body [data-cz-pill="anexo"]{background:#F0F2F5!important;color:#3b4a54!important;border-color:#e2e5e8!important}'
    + 'html body [data-cz-pill="anexo"] svg,html body [data-cz-pill="anexo"] svg *{color:#3b4a54!important}'
    + 'html body [data-cz-pill="audio"]:not(.cz-mpill)::after,html body .cz-mpill[data-cz-pill="audio"]::after{content:"Áudio"}'
    + 'html body [data-cz-pill="anexo"]:not(.cz-mpill)::after{content:"Foto e vídeo"}'
    + 'html[data-cz-ch] body #ghl-audio-btn#ghl-audio-btn[data-cz-pill]{background:#00A884!important}'
    + 'html body #ghl-audio-btn#ghl-audio-btn[data-cz-pill]{aspect-ratio:auto!important;overflow:visible!important;border-radius:16px!important;width:auto!important;min-width:max-content!important;max-width:none!important;height:32px!important;padding:0 12px 0 10px!important;flex:0 0 auto!important;text-indent:0!important;font-size:12.5px!important}'
    + '#conv-composer-toolbar > [data-cz-pw]{width:auto!important;min-width:0!important;max-width:none!important;flex-shrink:0!important;overflow:visible!important}'
    // Instagram
    + 'html body .cz-ig{display:inline-flex!important;align-items:center;gap:6px;height:32px;padding:0 12px 0 10px;border-radius:16px;font-size:12.5px;font-weight:600;border:1px solid transparent;flex-shrink:0;white-space:nowrap;cursor:pointer;line-height:1}'
    + 'html body .cz-ig svg{width:16px;height:16px;flex-shrink:0}'
    + 'html body .cz-ig.a{background:' + IG + '!important;color:#fff!important}'
    + 'html body .cz-ig.a *,html body .cz-ig.a svg *{color:#fff!important;stroke:#fff!important}'
    + 'html body .cz-ig.v{background:#F0F2F5!important;color:#3b4a54!important;border-color:#e2e5e8!important}'
    + 'html body .cz-ig.v svg,html body .cz-ig.v svg *{color:#3b4a54!important}'
    // Gravação no Instagram
    + '#cz-rec{margin:6px 12px 4px;border-radius:12px;overflow:hidden;border:1px solid #e6dcff;font-family:inherit}'
    + '#cz-rec .r1{display:flex;align-items:center;gap:10px;padding:8px 12px;background:#faf7ff}'
    + '#cz-rec .dot{width:9px;height:9px;border-radius:50%;background:#e5484d;animation:czpulse 1s infinite}'
    + '@keyframes czpulse{50%{opacity:.3}}'
    + '#cz-rec .t{font-size:13px;font-weight:700;color:#2a2340;font-variant-numeric:tabular-nums}'
    + '#cz-rec .w{display:flex;align-items:center;gap:2px;flex:1;height:24px;overflow:hidden}'
    + '#cz-rec .w i{display:block;width:3px;border-radius:2px;background:#7A3CF5;flex-shrink:0}'
    + '#cz-rec button{border:0;border-radius:8px;padding:6px 12px;font-size:12.5px;font-weight:600;cursor:pointer}'
    + '#cz-rec .c{background:#eee;color:#444}#cz-rec .s{background:' + IG + ';color:#fff}'
    + '#cz-rec.wa{border-color:#cdeee4}#cz-rec.wa .r1{background:#f2fbf8}#cz-rec.wa .w i{background:#00A884}#cz-rec.wa .s{background:#00A884}'
    + '#cz-rec .r2{font-size:11.5px;color:#5b5670;padding:6px 12px;background:#fff;border-top:1px solid #efe9ff;line-height:1.4}'
    // Enviar
    + 'html[data-cz-ch] body:not(#cz) [data-cz-sendwrap]{opacity:1!important}'
    + 'html[data-cz-ch="whatsapp"] body:not(#cz) #composer-textarea [data-cz-sendwrap] .bg-primary-600,html[data-cz-ch="sms"] body:not(#cz) #composer-textarea [data-cz-sendwrap] .bg-primary-600{background:#00A884!important;background-image:none!important;border-radius:999px!important;height:38px!important}'
    + 'html[data-cz-ch="whatsapp"] body:not(#cz) #composer-textarea [data-cz-sendwrap].opacity-50 .bg-primary-600,html[data-cz-ch="sms"] body:not(#cz) #composer-textarea [data-cz-sendwrap].opacity-50 .bg-primary-600{background:#8FD9C6!important}'
    + 'html[data-cz-ch="instagram"] [data-cz-sendwrap] .bg-primary-600{height:38px!important;border-radius:999px!important}'
    + 'html[data-cz-ch="instagram"] [data-cz-sendwrap].opacity-50 .bg-primary-600{opacity:.55!important}'
    + '[data-cz-sendwrap] #conv-send-button-simple{width:44px!important;height:38px!important;opacity:1!important}'
    + '[data-cz-sendwrap] #conv-send-options-dropdown-arrow{height:38px!important;padding:0 8px!important;opacity:1!important}'
    + '[data-cz-sendwrap] .w-px{background:rgba(255,255,255,.45)!important}'
    // v3: o hover/clique do botão de enviar (primary-700, laranja) não pinta mais por cima da cor do canal
    + 'html body [data-cz-sendwrap] #conv-send-button-simple,html body [data-cz-sendwrap] #conv-send-button-simple:hover,html body [data-cz-sendwrap] #conv-send-button-simple:active,html body [data-cz-sendwrap] #conv-send-button-simple:focus,html body [data-cz-sendwrap] #conv-send-button-simple:focus-visible,html body [data-cz-sendwrap] #conv-send-options-dropdown-arrow,html body [data-cz-sendwrap] #conv-send-options-dropdown-arrow:hover,html body [data-cz-sendwrap] #conv-send-options-dropdown-arrow:active,html body [data-cz-sendwrap] #conv-send-options-dropdown-arrow:focus{background:transparent!important;background-color:transparent!important;background-image:none!important;outline:none!important;box-shadow:none!important}'
    + 'html body [data-cz-sendwrap] .bg-primary-600:active{filter:brightness(.92)}'
    // v3: aviso do vídeo no Instagram (mesmo visual do aviso do áudio)
    + '#cz-vnote{margin:6px 12px 4px;border-radius:12px;border:1px solid #e6dcff;background:#fff;font-family:inherit;font-size:11.5px;line-height:1.4;color:#5b5670;padding:7px 12px}'
    // Celular
    + '@media (max-width:900px){'
    +   'html body [data-cz-pill],html body .cz-ig,html[data-cz-ch] body #ghl-audio-btn#ghl-audio-btn[data-cz-pill]{height:36px!important;font-size:13px!important}'
    +   'html body .cz-mpill[data-cz-pill="anexo"],html body .cz-ig.v{width:36px!important;padding:0!important;justify-content:center!important;font-size:0!important;gap:0!important}'
    +   '#conv-composer-enter-key-button,[data-cz-hidem]{display:none!important}'
    +   '#conv-composer-toolbar{gap:6px!important}'
    // Tags no cabeçalho
    +   '#cz-mbar .cz-tagbtn{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 12px;border-radius:16px;border:1px solid #E3DDD6;background:#fff;color:#3A332C;font-size:13px;font-weight:600;margin-right:6px;cursor:pointer;flex-shrink:0}'
    +   'html[data-cz-wa] #cz-mbar .cz-tagbtn{border-color:rgba(255,255,255,.35);background:rgba(255,255,255,.12);color:#fff}'
    +   '#cz-mbar .cz-tagbtn svg{width:16px;height:16px}'
    // Abas rápidas
    +   '.cz-tabrow{display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr))!important;padding:0 2px!important}'
    +   '.cz-tabrow>button{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:3px!important;padding:8px 0 7px!important;font-size:11.5px!important;font-weight:500!important;margin:0!important;min-width:0!important;background:none;border:0;border-bottom:2px solid transparent}'
    +   '.cz-tabrow>button svg{width:18px!important;height:18px!important;display:block!important}'
    +   '.cz-tabrow>.cz-tab{color:#5f5a54}'
    +   '.cz-dtab svg{width:16px!important;height:16px!important;min-width:16px!important;flex-shrink:0}'
    // Rodapé de modais
    +   'html body .hl-modal .n-card__footer{height:auto!important;flex-shrink:0!important}'
    +   'html body .hl-modal .n-card__footer .action-right{flex-direction:column-reverse!important;gap:8px!important;width:100%!important;display:flex!important}'
    +   'html body .hl-modal .n-card__footer .action-right .n-button{width:100%!important;--n-height:42px!important;min-height:42px!important;margin:0!important;border-radius:12px!important}'
    // Menus que abrem para fora da tela
    +   '.n-dropdown-menu{max-width:calc(100vw - 16px)!important}'
    + '}';

  // v21: abas e menu do Adicionar (fica depois do CSS principal para valer por cima)
  var EXTRA = ''
    + '@media (min-width:901px){.cz-tabrow>.cz-tab{display:none!important}.cz-drow{overflow-x:auto!important;overflow-y:hidden!important;scrollbar-width:none;flex-wrap:nowrap!important}.cz-drow::-webkit-scrollbar{display:none}.cz-drow>*{flex-shrink:0!important;white-space:nowrap!important}}'
    + '@media (max-width:900px){.cz-tabrow>.cz-dtab{display:none!important}.cz-tabrow{overflow-x:auto!important;scrollbar-width:none;grid-template-columns:repeat(5,minmax(68px,1fr))!important}.cz-tabrow::-webkit-scrollbar{display:none}}'
    + '.hr-dropdown-menu.cz-agmenu{border:1px solid #E6DED5!important;box-shadow:0 10px 28px rgba(43,38,34,.14)!important}'
    + '.hr-popover-arrow-wrapper:has(.cz-agarrow){display:none!important}'
    + '#cz-agarrow{position:fixed;width:12px;height:12px;background:#fff;border-left:1px solid #E6DED5;border-top:1px solid #E6DED5;transform:rotate(45deg);pointer-events:none;display:none}';

  function injectCSS() {
    if ($('cz-composer-css')) return;
    var s = D.createElement('style');
    s.id = 'cz-composer-css';
    s.textContent = CSS + EXTRA + '@media (max-width:900px){#conv-composer-textarea-input,#conv-composer-textarea-input *,textarea,input[type=text],input[type=search],input:not([type]),[contenteditable=true]{font-size:16px!important}}';
    D.head.appendChild(s);
    // iPhone: impede o zoom automático ao tocar num campo, sem bloquear o zoom com dois dedos
    if (/iPhone|iPad|iPod/.test(navigator.userAgent)) {
      var vp = D.querySelector('meta[name=viewport]');
      if (!vp) { vp = D.createElement('meta'); vp.name = 'viewport'; D.head.appendChild(vp); }
      var c = vp.getAttribute('content') || 'width=device-width, initial-scale=1';
      if (!/maximum-scale/.test(c)) vp.setAttribute('content', c + ', maximum-scale=1');
    }
  }

  /* ------------------------------------------------------------------ */
  /* Ícones                                                              */
  /* ------------------------------------------------------------------ */
  var SV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">';
  var ICO = {
    mic: SV + '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v4"/></svg>',
    clip: SV + '<path d="M21 12.5l-8.5 8.5a6 6 0 0 1-8.5-8.5l9-9a4 4 0 0 1 5.7 5.7l-9 9a2 2 0 0 1-2.8-2.8l8.5-8.5"/></svg>',
    cam: SV + '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="M16 10l6-3v10l-6-3z"/></svg>',
    tag: SV + '<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/></svg>',
    chat: SV + '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    cal: SV + '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
    task: SV + '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
    money: SV + '<path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',
    clock: SV + '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>'
  };

  // v22: só grava se mudar (gravar igual também dispara o observador do tema e faz piscar)
  function addCls(e, c) { if (e && !e.classList.contains(c)) e.classList.add(c); }
  function sty(e, p, v) { if (e && e.style[p] !== v) e.style[p] = v; }

  function el(tag, cls, html) {
    var e = D.createElement(tag);
    if (cls) e.className = cls;
    if (html) e.innerHTML = html;
    e.setAttribute('data-cz-noskin', '');
    return e;
  }

  /* ------------------------------------------------------------------ */
  /* Canal                                                               */
  /* ------------------------------------------------------------------ */
  function channel() {
    var t = $('conv-channel-bar-provider-trigger');
    var ch = t ? (t.textContent || '').trim().toLowerCase().split(/\s/)[0] : '';
    if (H.getAttribute('data-cz-ch') !== ch) {
      if (ch) H.setAttribute('data-cz-ch', ch); else H.removeAttribute('data-cz-ch');
    }
    return ch;
  }

  function pickFile() {
    var i = D.querySelector('input.hr-upload-file-input');
    if (i) i.click();
  }

  // Abre o menu de três pontinhos e clica no item de gravar áudio do WhatsApp.
  // O item "Voice Note" é só o pai do submenu: o clique que grava é no filho
  // "Record WhatsApp Voice Note" (ou "Gravar ..." se a interface estiver em português).
  function openMore(label) {
    var m = $('more-options-dropdown-trigger') || $('conv-composer-more-options-button');
    if (!m) return;
    m.click();
    var n = 0, abriuPai = false;
    var iv = setInterval(function () {
      n++;
      var opts = [].slice.call(D.querySelectorAll('.n-dropdown-option, [role="menuitem"]'));
      function txt(e) { return (e.textContent || '').trim().toLowerCase(); }
      var filho = opts.find(function (e) { return /^(record|gravar)\b.*(voice|voz|áudio|audio)/.test(txt(e)); });
      if (filho) { clearInterval(iv); filho.click(); return; }
      if (!abriuPai) {
        var pai = opts.find(function (e) { return txt(e).indexOf(label) === 0 || /^(nota|mensagem) de voz/.test(txt(e)); });
        if (pai) {
          abriuPai = true;
          pai.click();
          pai.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
          pai.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
        }
      }
      if (n > 40) clearInterval(iv);
    }, 80);
  }

  /* ------------------------------------------------------------------ */
  /* Composer                                                            */
  /* ------------------------------------------------------------------ */
  function composer(ch) {
    var ct = $('composer-textarea');
    if (ct && ct.parentElement) {
      var bx = ct.parentElement;
      var c = ch === 'instagram' ? '#8A4DF7' : (ch === 'whatsapp' || ch === 'sms') ? '#00A884' : '';
      if (c && bx.getAttribute('data-cz-bx') !== c) {
        bx.style.setProperty('border-color', c, 'important');
        bx.style.setProperty('border-radius', '14px', 'important');
        bx.setAttribute('data-cz-bx', c);
      } else if (!c && bx.hasAttribute('data-cz-bx')) {
        bx.style.removeProperty('border-color'); bx.style.removeProperty('border-radius'); bx.removeAttribute('data-cz-bx');
      }
    }
    var sb = $('conv-send-button-simple');
    if (sb) {
      var w = sb.closest('.bg-primary-600');
      if (w && w.parentElement && !w.parentElement.hasAttribute('data-cz-sendwrap')) w.parentElement.setAttribute('data-cz-sendwrap', '');
    }

    var tb = $('conv-composer-toolbar');
    if (!tb) return;
    var cl = $('conv-composer-clear-button-mobile');
    if (cl) { var cw = cl.closest('#conv-composer-toolbar > *'); if (cw && !cw.hasAttribute('data-cz-hidem')) cw.setAttribute('data-cz-hidem', ''); }

    var wa = ch === 'whatsapp' || ch === 'sms';
    // Botões nativos em pílula (desktop)
    [].slice.call(tb.querySelectorAll('svg path')).forEach(function (p) {
      var d = p.getAttribute('d') || '';
      var btn = p.closest('button') || p.closest('[role="button"]');
      if (!btn || btn.classList.contains('cz-mpill') || btn.classList.contains('cz-ig')) return;
      var kind = d.indexOf('M20 12v1a8') === 0 ? 'audio' : (d.indexOf('M17.5 5.256') === 0 ? 'anexo' : '');
      if (kind === 'anexo' && !wa) kind = '';
      if (kind) { if (btn.getAttribute('data-cz-pill') !== kind) { btn.setAttribute('data-cz-pill', kind); btn.setAttribute('data-cz-noskin', ''); } }
      else if (btn.hasAttribute('data-cz-pill') && !btn.classList.contains('cz-mpill')) btn.removeAttribute('data-cz-pill');
    });
    [].slice.call(tb.querySelectorAll('[data-cz-pill]')).forEach(function (p) {
      var c2 = p.closest('#conv-composer-toolbar > *');
      if (c2 && c2 !== p && !c2.hasAttribute('data-cz-pw')) c2.setAttribute('data-cz-pw', '');
    });
    var s = $('ghl-audio-btn');
    if (s) {
      if (ch === 'sms') {
        if (s.getAttribute('data-cz-pill') !== 'audio') { s.setAttribute('data-cz-pill', 'audio'); s.setAttribute('data-cz-noskin', ''); }
        var fx = { 'width': 'auto', 'min-width': 'max-content', 'height': '32px', 'aspect-ratio': 'auto', 'border-radius': '16px', 'overflow': 'visible', 'padding': '0 12px 0 10px', 'flex': '0 0 auto' };
        for (var k in fx) { if (s.style.getPropertyValue(k) !== fx[k] || s.style.getPropertyPriority(k) !== 'important') s.style.setProperty(k, fx[k], 'important'); }
        var sw = s.parentElement; if (sw && sw !== tb && !sw.hasAttribute('data-cz-pw')) sw.setAttribute('data-cz-pw', '');
      } else if (s.hasAttribute('data-cz-pill')) { s.removeAttribute('data-cz-pill'); ['width','min-width','height','aspect-ratio','border-radius','overflow','padding','flex'].forEach(function (k) { s.style.removeProperty(k); }); }
    }

    var anchor = tb.firstElementChild;
    if (anchor && (anchor.classList.contains('cz-ig') || anchor.classList.contains('cz-mpill'))) anchor = null;

    // Instagram
    [].slice.call(tb.querySelectorAll('.cz-ig')).forEach(function (x) { if (ch !== 'instagram') x.remove(); });
    if (ch === 'instagram' && anchor && !tb.querySelector('.cz-ig')) {
      var a = el('button', 'cz-ig a', ICO.mic + '<span>Áudio</span>'); a.type = 'button';
      var v = el('button', 'cz-ig v', ICO.cam + '<span>Vídeo</span>'); v.type = 'button';
      a.addEventListener('click', function (e) { e.preventDefault(); recStart(); });
      v.addEventListener('click', function (e) { e.preventDefault(); pickFile(); });
      anchor.after(a); a.after(v);
    }

    // Celular: Áudio e clipe fora do menu
    [].slice.call(tb.querySelectorAll('.cz-mpill')).forEach(function (x) {
      if (!mob() || !wa || (x.getAttribute('data-cz-pill') === 'audio' && ch !== 'whatsapp')) x.remove();
    });
    if (mob() && wa && anchor) {
      var na = tb.querySelector('.cz-mpill[data-cz-pill="anexo"]');
      if (!na) {
        na = el('button', 'cz-mpill', ICO.clip); na.type = 'button'; na.setAttribute('data-cz-pill', 'anexo'); na.setAttribute('aria-label', 'Anexar foto ou vídeo');
        na.addEventListener('click', function (e) { e.preventDefault(); pickFile(); });
      }
      if (ch === 'whatsapp') {
        var ma = tb.querySelector('.cz-mpill[data-cz-pill="audio"]');
        if (!ma) {
          ma = el('button', 'cz-mpill', ICO.mic); ma.type = 'button'; ma.setAttribute('data-cz-pill', 'audio');
          ma.addEventListener('click', function (e) { e.preventDefault(); recStart(true); });
        }
        if (anchor.nextElementSibling !== ma) anchor.after(ma);
        if (ma.nextElementSibling !== na) ma.after(na);
      } else if (s && s.parentElement === tb) {
        if (anchor.nextElementSibling !== s) anchor.after(s);
        var ui = $('ghl-audio-ui');
        var ref = (ui && ui.parentElement === tb) ? ui : s;
        if (ref.nextElementSibling !== na) ref.after(na);
      }
    }
  }

  /* ------------------------------------------------------------------ */
  /* Instagram: gravação                                                 */
  /* ------------------------------------------------------------------ */
  var REC = null;
  function recMime() {
    var opts = ['audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/webm;codecs=opus', 'audio/webm'];
    for (var i = 0; i < opts.length; i++) if (window.MediaRecorder && MediaRecorder.isTypeSupported(opts[i])) return opts[i];
    return '';
  }
  function fmt(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }

  function recUI(wa) {
    var ta = $('conv-composer-textarea-input');
    var host = ta;
    while (host && host.parentElement && host.getBoundingClientRect().height < 50) host = host.parentElement;
    var box = el('div', '', '<div class="r1"><span class="dot"></span><span class="t">0:00</span><div class="w"></div>'
      + '<button type="button" class="c">Cancelar</button><button type="button" class="s">Enviar</button></div>'
      + (wa ? '' : '<div class="r2">No Instagram o áudio chega como um card com prévia, em qualidade original, e o cliente toca para ouvir. Se quiser conferir, veja a conversa no próprio Instagram.</div>'));
    box.id = 'cz-rec';
    if (wa) box.className = 'wa';
    if (host) host.before(box); else document.body.appendChild(box);
    return box;
  }

  function recStart(wa) {
    if (REC) return;
    if (!navigator.mediaDevices || !window.MediaRecorder) { alert('Este navegador não permite gravar áudio.'); return; }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      var mime = recMime();
      var mr = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      var chunks = [];
      var box = recUI(wa);
      var t0 = Date.now();
      var w = box.querySelector('.w'), t = box.querySelector('.t');
      var ctx, an, data;
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        an = ctx.createAnalyser(); an.fftSize = 256;
        ctx.createMediaStreamSource(stream).connect(an);
        data = new Uint8Array(an.fftSize);
      } catch (e) {}
      REC = { mr: mr, stream: stream, box: box, ctx: ctx, cancel: false, wa: !!wa };
      REC.iv = setInterval(function () {
        t.textContent = fmt((Date.now() - t0) / 1000);
        var lvl = 0.15;
        if (an) { an.getByteTimeDomainData(data); var m = 0; for (var i = 0; i < data.length; i++) m = Math.max(m, Math.abs(data[i] - 128)); lvl = Math.min(1, 0.12 + m / 70); }
        var b = D.createElement('i'); b.style.height = Math.round(4 + lvl * 20) + 'px'; w.appendChild(b);
        if (w.children.length > 80) w.removeChild(w.firstChild);
      }, 120);
      mr.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      mr.onstop = function () {
        var cancel = REC && REC.cancel;
        var isWa = REC && REC.wa;
        recClean();
        if (cancel || !chunks.length) return;
        var type = (mr.mimeType || mime || 'audio/webm').split(';')[0];
        var ext = type.indexOf('mp4') > -1 ? 'm4a' : (type.indexOf('ogg') > -1 ? 'ogg' : 'webm');
        var file = new File(chunks, 'audio-' + Date.now() + '.' + ext, { type: type });
        PENDING_SEND = !isWa;
        PENDING_WA = !!isWa;
        if (isWa) {
          // No WhatsApp o arquivo só sobe na hora do envio: depois de anexar, toca em enviar sozinho
          var enviarWa = function () {
            setTimeout(function () {
              if (!PENDING_WA) return;
              PENDING_WA = false;
              if (channel() !== 'whatsapp') return;
              var b = $('conv-send-button-simple'); if (b) b.click();
            }, 1200);
          };
          toMp3(new Blob(chunks, { type: type })).then(function (mp3) {
            attach(new File([mp3], 'audio-' + Date.now() + '.mp3', { type: 'audio/mpeg' }));
            enviarWa();
          }).catch(function () { attach(file); enviarWa(); });
        } else {
          // Instagram: MP3 abre em qualquer celular e nunca é confundido com vídeo
          PENDING_AUDIO = true;
          toMp3(new Blob(chunks, { type: type })).then(function (mp3) {
            attach(new File([mp3], 'audio-' + Date.now() + '.mp3', { type: 'audio/mpeg' }));
          }).catch(function () { attach(file); });
        }
      };
      box.querySelector('.c').addEventListener('click', function () { REC.cancel = true; mr.stop(); });
      box.querySelector('.s').addEventListener('click', function () { mr.stop(); });
      mr.start(250);
    }).catch(function () { alert('Libere o microfone no navegador para gravar áudio.'); });
  }
  // WhatsApp oficial não aceita o formato que o navegador grava (mp4 fragmentado / webm).
  // Converte para MP3 (usa o compressor do script de mídia); se não conseguir, envia o original.
  function toMp3(blob) {
    var m = window.__cazaMidia;
    if (!m || !m.converterAudioMp3) return Promise.reject(new Error('sem conversor'));
    return m.converterAudioMp3(blob);
  }
  function recClean() {
    if (!REC) return;
    clearInterval(REC.iv);
    try { REC.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
    try { REC.ctx && REC.ctx.close(); } catch (e) {}
    if (REC.box) REC.box.remove();
    REC = null;
  }

  function attach(file) {
    var inp = D.querySelector('input.hr-upload-file-input');
    if (!inp) return;
    var dt = new DataTransfer();
    dt.items.add(file);
    inp.files = dt.files;
    inp.dispatchEvent(new Event('change', { bubbles: true }));
  }

  /* ------------------------------------------------------------------ */
  /* Instagram: na hora de enviar, áudio e vídeo viram link              */
  /* ------------------------------------------------------------------ */
  var KIND = {};            // url enviada -> 'a' | 'v'
  var PENDING_WA = false;   // gravação feita no WhatsApp oficial (celular)
  var PENDING_SEND = false; // áudio gravado: envia sozinho quando terminar o upload
  var PENDING_AUDIO = false; // o próximo upload é o áudio gravado (Instagram)

  function kindOf(url) {
    if (KIND[url]) return KIND[url];
    var ext = (url.split('?')[0].split('.').pop() || '').toLowerCase();
    if (/^(png|jpe?g|gif|webp|heic|pdf)$/.test(ext)) return '';
    if (/^(mp4|mov|m4v|3gp)$/.test(ext)) return 'v';
    if (/^(wav|mp3|m4a|aac|ogg|oga|opus|webm)$/.test(ext)) return 'a';
    return '';
  }
  function playerLink(url, kind, perm) {
    var n = locName(), g = locLogo();
    if (perm) {
      return (kind === 'v' ? CONFIG.video : CONFIG.audio)
        + '?m=' + encodeURIComponent(perm).replace(/%2F/g, '/')
        + (n ? '&n=' + encodeURIComponent(n) : '') + (g ? '&g=' + encodeURIComponent(g) : '');
    }
    var m = url.match(/\/location\/([A-Za-z0-9]+)\/conversations\/([A-Za-z0-9]+)\/([A-Za-z0-9-]+\.[A-Za-z0-9]+)/);
    if (!m) return url;
    return (kind === 'v' ? CONFIG.video : CONFIG.audio)
      + '?l=' + m[1] + '&c=' + m[2] + '&f=' + m[3]
      + (n ? '&n=' + encodeURIComponent(n) : '') + (g ? '&g=' + encodeURIComponent(g) : '');
  }

  var oOpen = XMLHttpRequest.prototype.open, oSend = XMLHttpRequest.prototype.send, oHdr = XMLHttpRequest.prototype.setRequestHeader;
  var HDR = {};   // cabeçalhos da sessão do próprio app (para salvar na Mídia)
  var PERM = {};  // url do anexo -> Promise(url permanente na Mídia)
  XMLHttpRequest.prototype.setRequestHeader = function (k, v) {
    try { if (/services\.leadconnectorhq\.com/.test(this.__czU || '') && /^(token-id|version|channel|source)$/i.test(k)) HDR[k.toLowerCase()] = v; } catch (e) {}
    return oHdr.apply(this, arguments);
  };
  function midia(file) {
    if (!HDR['token-id'] || !locId()) return Promise.reject(new Error('sem sessao'));
    var api = 'https://services.leadconnectorhq.com/medias/files/';
    var h = { 'Accept': 'application/json', 'Content-Type': 'application/json' };
    Object.keys(HDR).forEach(function (k) { h[k] = HDR[k]; });
    var nome = file.name || ('arquivo-' + Date.now());
    return fetch(api, { method: 'POST', headers: h, body: JSON.stringify({ name: nome, contentType: file.type || 'application/octet-stream', parentId: '', altType: 'location', altId: locId(), size: file.size, mode: 'public' }) })
      .then(function (r) { if (!r.ok) throw new Error('files ' + r.status); return r.json(); })
      .then(function (j) {
        return fetch(j.url, { method: 'PUT', headers: { 'Content-Type': file.type || 'application/octet-stream' }, body: file })
          .then(function (r) { if (!r.ok) throw new Error('put ' + r.status); return j.aknId; });
      })
      .then(function (id) {
        return fetch(api + 'verify', { method: 'POST', headers: h, body: JSON.stringify({ altId: locId(), altType: 'location', id: id, mode: 'public' }) });
      })
      .then(function (r) { if (!r.ok) throw new Error('verify ' + r.status); return r.json(); })
      .then(function (j) {
        var m = String(j.url || '').match(/^https:\/\/files\.leadconnectorhq\.com\/file\/([a-f0-9]{20,})\/([^\/?#]+)$/i);
        if (!m) throw new Error('url');
        return m[1] + '/' + m[2];
      });
  }
  XMLHttpRequest.prototype.open = function (m, u) { this.__czM = m; this.__czU = String(u || ''); return oOpen.apply(this, arguments); };
  XMLHttpRequest.prototype.send = function (body) {
    var x = this, u = x.__czU || '';
    try {
      // Upload: guarda o tipo de cada arquivo e envia sozinho o áudio gravado
      if (x.__czM === 'POST' && /\/conversations\/messages\/upload/.test(u) && body instanceof FormData) {
        var types = {}, ordem = [], arqs = {}, lista = [];
        body.forEach(function (v, k) { if (v && v.type) { ordem.push(v.type); lista.push(v); if (v.name) { types[v.name] = v.type; arqs[v.name] = v; } if (k) types[k] = v.type; } });
        var gravado = PENDING_AUDIO; PENDING_AUDIO = false;
        x.addEventListener('loadend', function () {
          try {
            var j = JSON.parse(x.responseText || '{}'), up = j.uploadedFiles || {};
            Object.keys(up).forEach(function (name, i) {
              var t = types[name] || ordem[i] || '';
              if (gravado || /^audio\//.test(t)) KIND[up[name]] = 'a';
              else if (/^video\//.test(t)) KIND[up[name]] = 'v';
              // Instagram: guarda uma cópia permanente na Mídia da subconta
              var arq = arqs[name] || lista[i];
              if (KIND[up[name]] && arq && channel() === 'instagram') {
                PERM[up[name]] = midia(arq).catch(function (e) { log('midia falhou', e); return ''; });
              }
            });
          } catch (e) {}
          if (PENDING_SEND && channel() === 'instagram') {
            PENDING_SEND = false;
            setTimeout(function () { var b = $('conv-send-button-simple'); if (b) b.click(); }, 900);
          }
        });
      }
      // Envio no Instagram: troca anexo de áudio/vídeo por link do player
      if (x.__czM === 'POST' && /\/conversations\/messages(\?|$)/.test(u) && typeof body === 'string') {
        var j2 = JSON.parse(body);
        if (j2 && (j2.type === 'IG' || j2.channel === 'instagram') && Array.isArray(j2.attachments) && j2.attachments.length) {
          var midiaUrls = j2.attachments.filter(function (url) { return kindOf(String(url)); });
          if (midiaUrls.length) {
            var esperas = midiaUrls.map(function (url) {
              var p = PERM[url] || Promise.resolve('');
              return Promise.race([p, new Promise(function (r) { setTimeout(function () { r(''); }, 45000); })]);
            });
            Promise.all(esperas).then(function (perms) {
              var keep = [], links = [], n = 0;
              j2.attachments.forEach(function (url) {
                var k = kindOf(String(url));
                if (k) links.push(playerLink(String(url), k, perms[n++])); else keep.push(url);
              });
              j2.attachments = keep;
              j2.message = [String(j2.message || '').trim()].concat(links).filter(Boolean).join('\n');
              log('instagram: link do player', links);
              oSend.call(x, JSON.stringify(j2));
            });
            return;
          }
        }
      }
    } catch (e) { log('erro no envio', e); }
    return oSend.call(this, body);
  };

  /* ------------------------------------------------------------------ */
  /* Celular: Tags no cabeçalho                                          */
  /* ------------------------------------------------------------------ */
  function tagsBtn() {
    var bar = $('cz-mbar');
    if (!bar) return;
    var det = bar.querySelector('[data-a="det"]');
    var b = bar.querySelector('.cz-tagbtn');
    var showing = mob() && det && det.style.visibility !== 'hidden' && det.getAttribute('data-icon') === 'info';
    if (!showing) { sty(b, 'display', 'none'); return; }
    if (!b) {
      b = el('button', 'cz-tagbtn', ICO.tag + '<span>Tags</span>');
      b.type = 'button';
      b.setAttribute('aria-label', 'Tags');
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        e.preventDefault();
        var H = document.documentElement;
        var abrir = function () { if (H.getAttribute('data-cz-view') !== 'details') det.click(); };
        abrir();
        var n = 0, tentou = false;
        var iv = setInterval(function () {
          n++;
          // Se o painel não abriu (clique perdido durante a troca de tela), tenta uma vez de novo
          if (!tentou && n === 6 && H.getAttribute('data-cz-view') !== 'details') { tentou = true; abrir(); }
          if (H.getAttribute('data-cz-view') !== 'details') { if (n > 30) clearInterval(iv); return; }
          // Garante a aba do contato (onde ficam as tags), sem fechar se já estiver ativa
          var ic = document.getElementById('sidebar-contact-icon');
          var ativo = ic && ic.parentElement && /(^|\s)text-blue-600(\s|$)/.test(ic.parentElement.className || '');
          if (ic && !ativo) { ic.click(); return; }
          var add = document.getElementById('add-tag-button-default');
          if (ativo && add && add.getBoundingClientRect().width > 0) {
            clearInterval(iv);
            try { add.scrollIntoView({ block: 'center' }); } catch (x) {}
          }
          if (n > 30) clearInterval(iv);
        }, 150);
      });
      det.before(b);
    }
    sty(b, 'display', '');
  }

  /* ------------------------------------------------------------------ */
  /* Celular: abas Conversas, Agendar, Tarefas, Venda, Atividade         */
  /* ------------------------------------------------------------------ */
  function openPane(icon, pick) {
    var bar = $('cz-mbar');
    var det = bar && bar.querySelector('[data-a="det"]');
    var m = mob();
    if (m && det && det.getAttribute('data-icon') === 'info') det.click();
    setTimeout(function () {
      var ic = $(icon);
      // já aberto: clicar de novo fecharia o painel (bug: Agendar abria vazio)
      var aberto = ic && ic.parentElement && /(^|\s)text-blue-600(\s|$)/.test(ic.parentElement.className || '');
      if (ic && !aberto) ic.click();
      if (pick) {
        var n = 0, iv = setInterval(function () {
          var b = pick(); n++;
          if (b && b.getBoundingClientRect().width > 0) { clearInterval(iv); try { b.scrollIntoView({ block: 'center' }); } catch (x) {} b.click(); }
          else if (n > 25) clearInterval(iv);
        }, 120);
      }
    }, m ? 450 : 50);
  }
  function mkTab(ic, label, fn) { var b = el('button', 'cz-tab', ic + '<span>' + label + '</span>'); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function tabs() {
    if (!mob()) return;
    var act = [].slice.call(D.querySelectorAll('button')).find(function (b) {
      return (b.textContent || '').trim() === 'Atividade' && b.parentElement && b.getBoundingClientRect().width > 0
        && [].slice.call(b.parentElement.children).some(function (s) { return (s.textContent || '').trim() === 'Conversas'; });
    });
    if (!act) return;
    var row = act.parentElement;
    if (row.querySelector('.cz-tab') && row.lastElementChild === act) return;
    var conv = [].slice.call(row.children).find(function (s) { return (s.textContent || '').trim() === 'Conversas'; });
    if (!conv) return;
    row.classList.add('cz-tabrow');
    [conv, act].forEach(function (b, i) {
      if (b.hasAttribute('data-cz-ico')) return;
      [].slice.call(b.querySelectorAll('svg')).forEach(function (s) { s.remove(); });
      b.insertAdjacentHTML('afterbegin', i ? ICO.clock : ICO.chat);
      b.setAttribute('data-cz-ico', '');
    });
    if (!conv) return;
    if (!row.querySelector('.cz-tab')) {
      var a = mkTab(ICO.cal, 'Agendar', function () { openPane('sidebar-appointments-icon', function () { return $('addAppointmentButton'); }); });
      var t = mkTab(ICO.task, 'Tarefas', function () {
        openPane('sidebar-tasks-icon', function () {
          return [].slice.call(D.querySelectorAll('button')).find(function (x) { return /^Adicionar tarefa$/.test((x.textContent || '').trim()); });
        });
      });
      var v = mkTab(ICO.money, 'Venda', function () { openPane('sidebar-opportunities-icon', null); });
      conv.after(a); a.after(t); t.after(v);
    }
    if (row.lastElementChild !== act) row.appendChild(act);
  }

  // Computador: Tags antes de Conversas; Agendar, Tarefas e Venda entre Conversas e Atividade
  function tabsDesk() {
    if (mob()) return;
    var act = [].slice.call(D.querySelectorAll('button')).find(function (b) {
      return (b.textContent || '').trim() === 'Atividade' && b.parentElement && b.getBoundingClientRect().width > 0
        && [].slice.call(b.parentElement.children).some(function (s) { return (s.textContent || '').trim() === 'Conversas'; });
    });
    if (!act) return;
    var row = act.parentElement;
    addCls(row, 'cz-drow');
    if (row.querySelector('.cz-dtab')) return;
    var conv = [].slice.call(row.children).find(function (s) { return (s.textContent || '').trim() === 'Conversas'; });
    if (!conv) return;
    var base = String(act.className).replace(/(^|\s)(text-blue-600|border-blue-600)(?=\s|$)/g, ' ');
    function mk(ic, label, fn) {
      var b = D.createElement('button'); b.type = 'button';
      b.className = base + ' cz-dtab';
      b.innerHTML = ic + '<span>' + label + '</span>';
      var sv = b.querySelector('svg');
      if (sv) { sv.setAttribute('width', '16'); sv.setAttribute('height', '16'); sv.style.cssText = 'width:16px!important;height:16px!important;min-width:16px;flex-shrink:0'; }
      b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); fn(); });
      return b;
    }
    var tg = mk(ICO.tag, 'Tags', function () { openPane('sidebar-contact-icon', function () { return $('add-tag-button-default'); }); });
    var a = mk(ICO.cal, 'Agendar', function () { openPane('sidebar-appointments-icon', function () { return $('addAppointmentButton'); }); });
    var t = mk(ICO.task, 'Tarefas', function () {
      openPane('sidebar-tasks-icon', function () {
        return [].slice.call(D.querySelectorAll('button')).find(function (x) { return /^Adicionar tarefa$/.test((x.textContent || '').trim()) && x.getBoundingClientRect().width > 0; });
      });
    });
    var v = mk(ICO.money, 'Venda', function () { openPane('sidebar-opportunities-icon', null); });
    conv.before(tg); conv.after(a); a.after(t); t.after(v);
  }

  // Aba Agendar: mostra a escolha dentro da área de Compromissos e abre o modal no modo escolhido
  function escolhaAgenda() {
    var n = 0, iv = setInterval(function () {
      var add = $('addAppointmentButton'); n++;
      if (add && add.getBoundingClientRect().width > 0) { clearInterval(iv); montaEscolha(add); }
      else if (n > 40) clearInterval(iv);
    }, 120);
  }
  function montaEscolha(add) {
    var head = add.parentElement && add.parentElement.parentElement;
    if (!head || !head.parentElement) return;
    var old = $('cz-agchoice'); if (old) old.remove();
    var box = D.createElement('div'); box.id = 'cz-agchoice';
    box.style.cssText = 'margin:8px 12px 10px;padding:12px;border:1px solid #E3DDD6;border-radius:12px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.06);font-family:inherit';
    function opc(id, tit, sub, rec) {
      return '<button type="button" data-loc="' + id + '" style="display:block;width:100%;text-align:left;margin-top:8px;padding:10px 12px;border:1px solid ' + (rec ? 'rgba(224,123,34,.55)' : '#E3DDD6') + ';border-radius:10px;background:' + (rec ? 'rgba(224,123,34,.06)' : '#fff') + ';cursor:pointer;font:inherit;color:#3A332C">'
        + '<span style="display:flex;align-items:center;flex-wrap:wrap;gap:6px;font-size:14px;font-weight:600">' + tit
        + (rec ? '<span style="display:inline-flex;padding:1px 7px;border-radius:99px;font-size:10.5px;font-weight:600;line-height:16px;white-space:nowrap;background:rgba(224,123,34,.12);color:#B85F10;border:1px solid rgba(224,123,34,.4)">Recomendado</span>' : '')
        + '</span><span style="display:block;margin-top:2px;font-size:12px;color:#7A7068">' + sub + '</span></button>';
    }
    box.innerHTML = '<div style="display:flex;align-items:center;justify-content:space-between"><span style="font-size:13px;font-weight:600;color:#3A332C">Novo agendamento: localização da reunião</span>'
      + '<button type="button" data-x style="border:0;background:none;font-size:18px;line-height:1;color:#7A7068;cursor:pointer;padding:0 2px" aria-label="Fechar">&times;</button></div>'
      + opc('location-default', 'Calendário padrão', 'Conforme configurado no calendário', true)
      + opc('location-custom', 'Personalizado(a)', 'Definir especificamente para este compromisso', false);
    head.after(box);
    box.querySelector('[data-x]').addEventListener('click', function () { box.remove(); });
    [].slice.call(box.querySelectorAll('[data-loc]')).forEach(function (b) {
      b.addEventListener('click', function () {
        var alvo = b.getAttribute('data-loc');
        box.remove();
        var bt = $('addAppointmentButton'); if (bt) bt.click();
        var k = 0, iv = setInterval(function () {
          var l = $(alvo); k++;
          if (l && l.getBoundingClientRect().width > 0) {
            clearInterval(iv);
            if (!/n-radio--checked/.test(l.className)) { var inp = l.querySelector('input'); (inp || l).click(); }
          } else if (k > 50) clearInterval(iv);
        }, 120);
      });
    });
  }

  // Agendar compromisso: marca "Calendário padrão" como recomendado
  function recomendado() {
    var ld = $('location-default');
    if (!ld || ld.querySelector('.cz-recom')) return;
    var lbl = ld.querySelector('.n-radio__label');
    if (!lbl) return;
    var b = D.createElement('span');
    b.className = 'cz-recom';
    b.textContent = 'Recomendado';
    b.style.cssText = 'display:inline-flex;align-items:center;margin-left:6px;padding:1px 7px;border-radius:99px;font-size:10.5px;font-weight:600;line-height:16px;vertical-align:middle;white-space:nowrap;flex-shrink:0;max-width:none;background:rgba(224,123,34,.12);color:#B85F10;border:1px solid rgba(224,123,34,.4)';
    var p = lbl.querySelector('p');
    if (p) lbl.insertBefore(b, p); else lbl.appendChild(b);
  }

  /* ------------------------------------------------------------------ */
  /* Instagram: aviso do vídeo antes de enviar                           */
  /* ------------------------------------------------------------------ */
  var VNOTE = null; // pathname da conversa em que o aviso está ativo
  function vnoteShow() {
    if (channel() !== 'instagram' || $('cz-vnote')) return;
    var ta = $('conv-composer-textarea-input');
    var host = ta;
    while (host && host.parentElement && host.getBoundingClientRect().height < 50) host = host.parentElement;
    var box = el('div', '', 'No Instagram o vídeo chega como um card com prévia, em qualidade original, e o cliente toca para assistir.');
    box.id = 'cz-vnote';
    if (host) host.before(box); else return;
    VNOTE = location.pathname;
    VNOTE_T = Date.now();
  }
  var VNOTE_T = 0;
  function vnoteHide() { var b = $('cz-vnote'); if (b) b.remove(); VNOTE = null; }
  D.addEventListener('change', function (e) {
    var i = e.target;
    if (!i || i.tagName !== 'INPUT' || i.type !== 'file' || !i.files) return;
    for (var k = 0; k < i.files.length; k++) {
      var f = i.files[k];
      if (/^video\//.test(f.type) || /\.(mp4|mov|m4v|3gp)$/i.test(f.name)) { vnoteShow(); return; }
    }
  }, true);
  D.addEventListener('click', function (e) {
    var t = e.target;
    if (t && t.closest && t.closest('#conv-send-button-simple, #conv-composer-clear-button, #conv-composer-clear-button-mobile')) setTimeout(vnoteHide, 300);
  }, true);

  /* ------------------------------------------------------------------ */
  /* Loop leve                                                           */
  /* ------------------------------------------------------------------ */
  injectCSS();
  setInterval(function () {
    if (location.pathname.indexOf('/conversations') < 0) return;
    var ch = channel();
    try { composer(ch); } catch (e) { log('composer', e); }
    try { tagsBtn(); } catch (e) { log('tags', e); }
    try { tabs(); } catch (e) { log('abas', e); }
    try { tabsDesk(); } catch (e) { log('abas desk', e); }
    if (REC && ((REC.wa && ch !== 'whatsapp') || (!REC.wa && ch !== 'instagram'))) { REC.cancel = true; try { REC.mr.stop(); } catch (e) {} }
    if ($('cz-vnote') && (ch !== 'instagram' || VNOTE !== location.pathname)) vnoteHide();
    // tirou o vídeo no X: some o aviso
    if ($('cz-vnote') && Date.now() - VNOTE_T > 2500 && !D.querySelector('#conv-attachments-list .attachment-item')) vnoteHide();
  }, 400);

  // v21: menu do "+ Adicionar" (subcontas com Reuniões e Rentals do GHL)
  function agMenu() {
    if (!D.querySelector('.hr-dropdown-option-title')) { var a0 = $('cz-agarrow'); sty(a0, 'display', 'none'); return; }
    [].slice.call(D.querySelectorAll('.hr-dropdown-option-title')).forEach(function (t) {
      var txt = (t.textContent || '').trim(), body = t.closest('.hr-dropdown-option-body');
      if (!body || body.getAttribute('data-cz')) return;
      if (/^Reuni/.test(txt)) {
        body.setAttribute('data-cz', '1');
        var b = el('span', '', 'Recomendado');
        b.style.cssText = 'display:inline-flex;margin-left:6px;padding:1px 7px;border-radius:99px;font-size:10.5px;font-weight:600;line-height:16px;white-space:nowrap;background:rgba(224,123,34,.12);color:#B85F10;border:1px solid rgba(224,123,34,.4)';
        t.appendChild(b); t.style.display = 'flex'; t.style.alignItems = 'center';
        var s1 = el('div', '', 'Visitas, reuniões e atendimentos'); s1.style.cssText = 'font-size:11.5px;color:#8A7F76;margin-top:2px'; t.after(s1);
      } else if (/^(Rentals|Locações)$/.test(txt)) {
        body.setAttribute('data-cz', '1');
        var p = t.querySelector('p'); if (p) p.textContent = 'Locações';
        var s2 = el('div', '', 'Reserva de espaços e equipamentos'); s2.style.cssText = 'font-size:11.5px;color:#8A7F76;margin-top:2px'; t.after(s2);
        body.style.opacity = '.55';
      }
    });
    var btn = $('addAppointmentButton'), shown = null;
    [].slice.call(D.querySelectorAll('.hr-dropdown-menu')).forEach(function (m) {
      if (!m.querySelector('.hr-dropdown-option-body[data-cz]')) return;
      addCls(m, 'cz-agmenu');
      var aw = m.parentElement && m.parentElement.querySelector('.hr-popover-arrow'); if (aw) addCls(aw, 'cz-agarrow');
      var w = Math.min(248, innerWidth - 20); sty(m, 'width', w + 'px'); sty(m, 'maxWidth', w + 'px');
      if (!btn) return;
      var b = btn.getBoundingClientRect(), cur = parseFloat(m.style.marginLeft) || 0, r = m.getBoundingClientRect();
      var base = r.left - cur, left = b.right + 2 - w; if (left < 10) left = 10;
      sty(m, 'marginLeft', Math.round(left - base) + 'px');
      if (r.width > 0) shown = m;
    });
    var ar = $('cz-agarrow');
    if (!ar) { ar = el('div', ''); ar.id = 'cz-agarrow'; D.body.appendChild(ar); }
    if (!shown || !btn) { sty(ar, 'display', 'none'); return; }
    var b2 = btn.getBoundingClientRect(), r2 = shown.getBoundingClientRect();
    sty(ar, 'display', 'block'); sty(ar, 'left', Math.round(b2.left + b2.width / 2 - 6) + 'px'); sty(ar, 'top', Math.round(r2.top - 6) + 'px');
    sty(ar, 'zIndex', String((parseInt(getComputedStyle(shown.parentElement).zIndex, 10) || 3000) + 1));
  }
  setInterval(function () { if (location.pathname.indexOf('/conversations') < 0) return; try { agMenu(); } catch (e) { log('menu agendar', e); } }, 120);

  window.__czComposerDebug = function () {
    CONFIG.debug = true;
    console.table({ canal: H.getAttribute('data-cz-ch'), subconta: locName(), celular: mob(), audio: CONFIG.audio, video: CONFIG.video, logo: locLogo() });
  };
})();
