/* ==========================================================================
   Utilidades de interfaz — DOM, router, toasts, modales, formatos
   ========================================================================== */
(function (w, d) {
  'use strict';

  /* ---------------------------- DOM ---------------------------- */

  function el(tag, attrs, children) {
    var node = d.createElement(tag);
    // Admite también el('div', [hijos]) sin objeto de atributos. Sin esto el
    // array cae en la posición de atributos, el for-in lo recorre por índice
    // y los hijos se pierden en silencio (setAttribute('0', '[object …]')).
    if (attrs && (Array.isArray(attrs) || attrs.nodeType || typeof attrs === 'string')) {
      children = attrs;
      attrs = null;
    }
    if (attrs) {
      for (var k in attrs) {
        if (!Object.prototype.hasOwnProperty.call(attrs, k)) continue;
        var v = attrs[k];
        if (v == null || v === false) continue;
        if (k === 'class') node.className = v;
        else if (k === 'html') node.innerHTML = v;
        else if (k === 'text') node.textContent = v;
        else if (k === 'style' && typeof v === 'object') {
          for (var s in v) {
            // Las variables CSS necesitan setProperty; node.style['--x'] no funciona.
            if (s.charAt(0) === '-' && s.charAt(1) === '-') node.style.setProperty(s, v[s]);
            else node.style[s] = v[s];
          }
        }
        else if (k.slice(0, 2) === 'on' && typeof v === 'function') {
          node.addEventListener(k.slice(2).toLowerCase(), v);
        }
        else if (k === 'data' && typeof v === 'object') { for (var dk in v) node.dataset[dk] = v[dk]; }
        else node.setAttribute(k, v === true ? '' : v);
      }
    }
    append(node, children);
    return node;
  }

  function append(node, children) {
    if (children == null) return node;
    if (!Array.isArray(children)) children = [children];
    for (var i = 0; i < children.length; i++) {
      var c = children[i];
      if (c == null || c === false) continue;
      node.appendChild(typeof c === 'object' && c.nodeType ? c : d.createTextNode(String(c)));
    }
    return node;
  }

  function frag(children) {
    var f = d.createDocumentFragment();
    append(f, children);
    return f;
  }

  function qs(sel, root) { return (root || d).querySelector(sel); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || d).querySelectorAll(sel)); }

  function clear(node) { while (node && node.firstChild) node.removeChild(node.firstChild); return node; }

  /* ---------------------------- Formato ---------------------------- */

  function money(n, decimals) {
    var neg = n < 0;
    var v = Math.abs(n);
    var s = decimals ? v.toFixed(2) : Math.round(v).toLocaleString('es-MX');
    if (decimals) s = Number(v.toFixed(2)).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return (neg ? '-$' : '$') + s;
  }

  function num(n) { return Math.round(n).toLocaleString('es-MX'); }

  function pct(n) { return Math.round(n) + '%'; }

  function plural(n, one, many) { return n === 1 ? one : many; }

  /** "1 día" / "3 días". Evita el clásico "1 días". */
  function days(n) { return n + ' día' + (n === 1 ? '' : 's'); }

  /** Cuenta + sustantivo concordado: count(1,'lección','lecciones') -> "1 lección". */
  function count(n, one, many) { return n + ' ' + (n === 1 ? one : many); }

  function escapeHTML(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /** Convierte *negrita* y saltos de línea a HTML seguro. */
  function rich(s) {
    return escapeHTML(s)
      .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
      .replace(/\*(.+?)\*/g, '<b>$1</b>')
      .replace(/\n/g, '<br>');
  }

  /* ---------------------------- Chispa habla ----------------------------

     Dieciséis sitios repetían a mano la misma fila: la mascota a la izquierda,
     una burbuja a la derecha y un gap de 12px. Copiada, no compartida, así que
     cualquier cambio de tamaño o de composición había que hacerlo dieciséis
     veces y se desincronizaba a la primera.

     `momento` es el estado, no el ánimo: 'celebrando', 'explicando',
     'alertando'… Mascot lo traduce al gesto. Se pasa lo que ocurre y el
     personaje decide la cara.
     ------------------------------------------------------------------------ */

  /**
   * @param momento  estado o ánimo: celebrando, explicando, pensando, alertando…
   * @param cuerpo   nodo o array de nodos que va dentro de la burbuja
   * @param opts     { grande:bool, tono:'green'|'red', entrada:bool, etiqueta:string }
   */
  function chispaDice(momento, cuerpo, opts) {
    opts = opts || {};
    var mood = (w.Mascot && w.Mascot.estado) ? w.Mascot.estado(momento) : 'neutral';
    var tam = opts.grande ? 'md' : 'sm';

    var yo = el('div', {
      class: 'mascot mascot--' + tam + ' is-' + mood,
      html: w.Mascot ? w.Mascot.svg(mood, opts.etiqueta ? { etiqueta: opts.etiqueta } : null) : ''
    });

    // La entrada la lleva el contenedor: en la mascota sustituiría al gesto
    // del ánimo y Chispa no llegaría a celebrar.
    return el('div', { class: 'chispa-dice' + (opts.grande ? ' chispa-dice--grande' : '') +
                              (opts.entrada ? ' is-entrando' : '') }, [
      yo,
      el('div', { class: 'speech chispa-dice__voz' + (opts.tono ? ' speech--' + opts.tono : '') }, [
        // «La calle»: la placa CHISPA de la caja de diálogo (fuera de la lección).
        enLeccion() ? null : el('span', { class: 'vj-dialogo__placa ua-dice-placa', 'aria-hidden': 'true', text: 'Chispa' })
      ].concat(cuerpo == null ? [] : (Array.isArray(cuerpo) ? cuerpo : [cuerpo])))
    ]);
  }

  /* ---------------------------- Toasts ---------------------------- */

  function toast(msg, kind, icon, ms) {
    var layer = d.getElementById('toast-layer');
    if (!layer) return;
    var t = el('div', { class: 'toast' + (kind ? ' toast--' + kind : '') }, [
      icon ? el('span', { class: 'toast__ico', text: icon }) : null,
      el('span', { text: msg })
    ]);
    layer.appendChild(t);
    setTimeout(function () {
      t.classList.add('is-out');
      setTimeout(function () { t.remove(); }, 320);
    }, ms || 2400);
    return t;
  }

  /* ---------------------------- Modal ---------------------------- */

  var modalCloser = null;
  var modalQueue = [];
  var modalTimer = null;
  /* Avisos retenidos («La calle», v1.34.0): mientras la misión enseña su
     premio, las insignias y los ascensos esperan en la cola aunque la capa
     esté libre, y salen DESPUÉS, al soltarlos. app.js los suelta al entrar a
     cualquier pantalla que no sea la misión: nada se queda retenido por error. */
  var avisosRetenidos = false;

  /** Muestra un modal ahora, o lo encola si ya hay uno abierto.
      Sin esto, dos recompensas simultáneas (insignia + ascenso) se pisan. */
  function queueModal(fn) {
    var layer = d.getElementById('modal-layer');
    if (layer.hidden && !avisosRetenidos) fn();
    else modalQueue.push(fn);
  }

  function retenerAvisos() { avisosRetenidos = true; }

  function soltarAvisos() {
    if (!avisosRetenidos) return;
    avisosRetenidos = false;
    var layer = d.getElementById('modal-layer');
    if (layer && layer.hidden && modalQueue.length) {
      var primero = modalQueue.shift();
      if (primero) primero();
    }
  }

  /* ---------------------------- Foco de hojas y ventanas ----------------------------

     Una hoja o una ventana es un diálogo: role="dialog" y aria-modal en la
     caja, el foco entra al abrir (al ✕, o al título) y vuelve a quien la abrió
     al cerrar. Dentro de la lección no se mueve el foco: la lección y lo que
     abre se quedan exactamente como en la v1.33.0. */

  /* Router.current y no el atributo de <body>: la pantalla se pinta ANTES de
     que onRoute escriba data-pantalla, y chispaDice() se llama al pintar. */
  function enLeccion() { return Router.current === 'lesson'; }

  function quienAbrio() {
    var a = d.activeElement;
    return (a && a !== d.body && a.focus) ? a : null;
  }

  function enfocar(nodo) {
    if (!nodo || !nodo.focus) return;
    try { nodo.focus({ preventScroll: true }); } catch (e) { try { nodo.focus(); } catch (e2) { /* nada */ } }
  }

  function devolverFoco(nodo) {
    if (nodo && d.body.contains(nodo)) enfocar(nodo);
  }

  function marcarDialogo(box) {
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    /* Fuera de la lección, el Tab no se escapa de la hoja o la ventana: del
       último al primero y al revés. Sin inert a propósito (si fallara, la app
       se quedaría sin poder tocarse); la lección queda como en la v1.33.0. */
    if (!enLeccion()) box.addEventListener('keydown', trampaTab);
  }

  var ENFOCABLES = 'a[href], button, input, select, textarea, summary, [tabindex], [contenteditable="true"]';

  /** Lo que se alcanza con Tab dentro de la caja: visible y no deshabilitado. */
  function enfocablesDe(box) {
    var lista = [];
    var nodos = box.querySelectorAll(ENFOCABLES);
    for (var i = 0; i < nodos.length; i++) {
      var n = nodos[i];
      if (n.disabled || n.getAttribute('tabindex') === '-1' || n.getAttribute('aria-hidden') === 'true') continue;
      if (n.tagName === 'INPUT' && n.type === 'hidden') continue;
      if (!n.getClientRects().length) continue;
      var e = w.getComputedStyle(n);
      if (e.visibility === 'hidden' || e.display === 'none') continue;
      lista.push(n);
    }
    return lista;
  }

  function trampaTab(e) {
    if (e.key !== 'Tab' || e.altKey || e.ctrlKey || e.metaKey) return;
    var box = e.currentTarget;
    var lista = enfocablesDe(box);
    if (!lista.length) { e.preventDefault(); return; }
    var aqui = d.activeElement;
    var siguiente = null, anterior = null;
    // ¿Queda algo enfocable delante (o detrás) de donde está el foco, dentro de la caja?
    for (var i = 0; i < lista.length; i++) {
      if (lista[i] === aqui) continue;
      var pos = aqui.compareDocumentPosition(lista[i]);
      if ((pos & 4) && !(pos & 16)) { if (!siguiente) siguiente = lista[i]; }      // va después
      else if ((pos & 2) && !(pos & 8)) { anterior = lista[i]; }                  // va antes
    }
    if (e.shiftKey && !anterior) { e.preventDefault(); enfocar(lista[lista.length - 1]); }
    else if (!e.shiftKey && !siguiente) { e.preventDefault(); enfocar(lista[0]); }
  }

  /** Lo primero que se enfoca: el ✕, si no el primer título (con tabindex -1). */
  function focoInicial(box) {
    var x = box.querySelector('.ua-hoja-cierra');
    if (x) return x;
    var t = box.querySelector('h1, h2, h3, h4, .h1, .h2, .h3, .h4');
    if (t) {
      if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1');
      return t;
    }
    box.setAttribute('tabindex', '-1');
    return box;
  }

  var focoModal = null;
  var focoHoja = null;

  /** ¿Hay un aviso a la vista, o alguno esperando turno en la cola? Para quien
      quiere abrir el suyo sin pisar a nadie: con la capa recién escondida,
      el siguiente de la cola todavía no se ha pintado, pero ya viene. */
  function modalOcupado() {
    var layer = d.getElementById('modal-layer');
    return !!(layer && !layer.hidden) || modalQueue.length > 0;
  }

  function modal(content, opts) {
    opts = opts || {};
    var layer = d.getElementById('modal-layer');
    /* Igual que con las hojas: cerrar un aviso deja programado, a 240 ms,
       esconder la capa y vaciarla. Si en ese hueco se abre otro, ese
       temporizador se lo llevaba por delante y el aviso nuevo desaparecía
       solo. Se cancela; el onClose pendiente se ejecuta justo abajo, y lo que
       hubiera en la cola sigue ahí para cuando se cierre este. */
    if (modalTimer) { clearTimeout(modalTimer); modalTimer = null; }
    // Si se reemplaza un modal abierto, su onClose no debe quedarse colgado.
    if (!layer.hidden && modalCloser) {
      var anterior = modalCloser;
      modalCloser = null;
      try { anterior(); } catch (e) {}
    }
    clear(layer);
    layer.hidden = false;
    layer.classList.remove('is-closing');

    var scrim = el('div', { class: 'scrim' });
    if (opts.dismissible !== false) scrim.addEventListener('click', closeModal);
    var box = el('div', { class: 'modal' });
    marcarDialogo(box);
    append(box, content);
    layer.appendChild(scrim);
    layer.appendChild(box);

    modalCloser = opts.onClose || null;
    d.addEventListener('keydown', escHandler);
    if (!enLeccion()) {
      // Si ya había una ventana, quien la abrió sigue siendo el dueño del foco.
      if (!focoModal) focoModal = quienAbrio();
      enfocar(focoInicial(box));
    }
    return { box: box, close: closeModal };
  }

  function escHandler(e) { if (e.key === 'Escape') closeModal(); }

  function closeModal() {
    var layer = d.getElementById('modal-layer');
    if (!layer || layer.hidden) return;
    layer.classList.add('is-closing');
    d.removeEventListener('keydown', escHandler);
    // Un solo temporizador a la vez: es el que modal() sabe cancelar.
    if (modalTimer) clearTimeout(modalTimer);
    modalTimer = setTimeout(function () {
      modalTimer = null;
      layer.hidden = true;
      clear(layer);
      layer.classList.remove('is-closing');
      if (modalCloser) { var f = modalCloser; modalCloser = null; f(); }
      // El foco vuelve a quien abrió la ventana (si sigue en la pantalla).
      var volver = focoModal; focoModal = null;
      devolverFoco(volver);
      /* El siguiente sale de la cola al pintarse, no antes: mientras espera
         sus 160 ms sigue contando como «en la cola», y modalOcupado() no
         dice que la capa está libre justo cuando otro está por entrar.
         Con los avisos retenidos se quedan en la cola hasta soltarlos. */
      if (modalQueue.length && !avisosRetenidos) {
        setTimeout(function () {
          var siguiente = modalQueue.shift();
          if (siguiente) siguiente();
        }, 160);
      }
    }, 240);
  }

  /* ---------------------------- Sheet (panel inferior) ---------------------------- */

  var sheetCloser = null;
  var sheetTimer = null;

  function sheet(content, opts) {
    opts = opts || {};
    var layer = d.getElementById('sheet-layer');

    /* Cerrar una hoja no la oculta en el momento: deja programado un borrado a
       280 ms para que se vea la animación de salida. Si en ese hueco se abre
       otra —cerrar una y abrir la siguiente es un patrón normal aquí— ese
       temporizador la vaciaba y el usuario veía la hoja nueva aparecer y
       desvanecerse sola. Se cancela antes de pintar nada. */
    if (sheetTimer) { clearTimeout(sheetTimer); sheetTimer = null; }
    // Y el cierre pendiente se ejecuta ya, para no perder su callback. Con
    // try/catch, igual que modal(): si ese callback lanzara, la hoja nueva se
    // quedaría sin pintar y la capa colgada con el contenido viejo.
    if (sheetCloser) {
      var pendiente = sheetCloser;
      sheetCloser = null;
      try { pendiente(); } catch (e) { console.error(e); }
    }

    clear(layer);
    layer.hidden = false;
    layer.classList.remove('is-closing');

    var scrim = el('div', { class: 'scrim' });
    if (opts.dismissible !== false) scrim.addEventListener('click', closeSheet);

    /* «La calle» (v1.34.0): arriba, la agarradera, el letrero del título
       (opts.titulo) y el ✕ de 44 px; abajo, el pie pegado (opts.pie) para el
       botón principal. Dentro de la lección no se pone nada de esto: sus
       hojas se ven igual que en la v1.33.0. */
    var leccion = enLeccion();
    var conCierra = !leccion && opts.dismissible !== false && opts.cerrar !== false;
    var cabeza = [el('div', { class: 'sheet__grip' })];
    if (opts.titulo) cabeza.push(el('h2', { class: 'vj-letrero ua-hoja__titulo', text: opts.titulo }));
    if (conCierra) {
      cabeza.push(el('button', {
        class: 'vj-btn vj-btn--sec vj-btn--icono ua-hoja-cierra', type: 'button', 'aria-label': 'Cerrar',
        html: (w.IcoCalle && w.IcoCalle.x) ||
          '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" fill="none"/></svg>',
        onclick: function () { if (w.Sound) w.Sound.tap(); closeSheet(); }
      }));
    }
    var box = el('div', { class: 'sheet' + (cabeza.length > 1 ? ' ua-hoja' : '') },
      cabeza.length > 1 ? [el('div', { class: 'ua-hoja__cabeza' }, cabeza)] : cabeza);
    marcarDialogo(box);
    if (opts.titulo) box.setAttribute('aria-label', opts.titulo);
    append(box, content);
    if (opts.pie) box.appendChild(el('div', { class: 'vj-hoja__pie' }, opts.pie));
    layer.appendChild(scrim);
    layer.appendChild(box);
    sheetCloser = opts.onClose || null;
    d.addEventListener('keydown', sheetEsc);
    if (!leccion) {
      if (!focoHoja) focoHoja = quienAbrio();
      enfocar(focoInicial(box));
    }
    return { box: box, close: closeSheet };
  }

  /* Escape cierra la hoja, igual que cierra un aviso. Con un aviso encima
     —el aviso gana a la hoja— solo se cierra el de arriba: mientras la capa
     de avisos esté a la vista, también el cuarto de segundo que tarda en
     irse, esta tecla es suya y aquí no se hace nada. */
  function sheetEsc(e) {
    if (e.key !== 'Escape') return;
    var avisos = d.getElementById('modal-layer');
    if (avisos && !avisos.hidden) return;
    closeSheet();
  }

  function closeSheet() {
    var layer = d.getElementById('sheet-layer');
    if (!layer || layer.hidden) return;
    layer.classList.add('is-closing');
    d.removeEventListener('keydown', sheetEsc);
    if (sheetTimer) clearTimeout(sheetTimer);
    sheetTimer = setTimeout(function () {
      sheetTimer = null;
      layer.hidden = true;
      clear(layer);
      layer.classList.remove('is-closing');
      if (sheetCloser) { var f = sheetCloser; sheetCloser = null; f(); }
      // Si el cierre abrió otra hoja o una ventana, el foco ya es suyo.
      var volver = focoHoja; focoHoja = null;
      if (layer.hidden && d.getElementById('modal-layer').hidden) devolverFoco(volver);
    }, 280);
  }

  /* ---------------------------- Diálogo de confirmación ---------------------------- */

  function confirm(opts) {
    return new Promise(function (resolve) {
      var m = modal([
        el('div', { class: 'mascot mascot--lg', style: { margin: '0 auto' }, html: w.Mascot.svg(opts.mood || 'think') }),
        el('h3', { class: 'h3', text: opts.title || '¿Seguro?' }),
        el('p', { class: 'p', html: rich(opts.text || '') }),
        el('button', {
          class: 'btn btn--block ' + (opts.danger ? 'btn--red' : 'btn--brand'),
          text: opts.ok || 'Sí, continuar',
          onclick: function () { closeModal(); resolve(true); }
        }),
        el('button', {
          class: 'btn btn--flat btn--block',
          text: opts.cancel || 'Cancelar',
          onclick: function () { closeModal(); resolve(false); }
        })
      ], { onClose: function () { resolve(false); } });
      return m;
    });
  }

  /* ---------------------------- Componentes reutilizables ---------------------------- */

  function btn(label, opts) {
    opts = opts || {};
    var classes = ['btn'];
    if (opts.variant) classes.push('btn--' + opts.variant);
    if (opts.block !== false) classes.push('btn--block');
    if (opts.size) classes.push('btn--' + opts.size);
    if (opts.shiny) classes.push('btn--shiny');
    var b = el('button', {
      class: classes.join(' '),
      type: 'button',
      // Para poder encontrarlo después sin depender de su posición en el DOM.
      id: opts.id || null,
      disabled: opts.disabled ? true : null,
      onclick: function (e) {
        if (b.disabled) return;
        if (opts.silent !== true) w.Sound.tap();
        w.Sound.buzz(8);
        if (opts.onClick) opts.onClick(e, b);
      }
    }, [opts.icon ? el('span', { text: opts.icon }) : null, el('span', { text: label })]);
    if (opts.shiny) b.appendChild(el('span', { class: 'btn__shine' }));
    return b;
  }

  function pbar(percent, kind, small) {
    var wrap = el('div', { class: 'pbar' + (kind ? ' pbar--' + kind : '') + (small ? ' pbar--sm' : '') });
    var fill = el('div', { class: 'pbar__fill' });
    wrap.appendChild(fill);
    requestAnimationFrame(function () { fill.style.width = Math.max(0, Math.min(100, percent)) + '%'; });
    wrap.setFill = function (p) { fill.style.width = Math.max(0, Math.min(100, p)) + '%'; };
    return wrap;
  }

  function chip(text, kind, icon) {
    return el('span', { class: 'chip' + (kind ? ' chip--' + kind : '') }, [
      icon ? el('span', { text: icon }) : null, el('span', { text: text })
    ]);
  }

  function metric(label, value, delta) {
    return el('div', { class: 'metric' }, [
      el('div', { class: 'metric__label', text: label }),
      el('div', { class: 'metric__value', text: value }),
      delta ? el('div', { class: 'metric__delta ' + (parseFloat(delta) >= 0 ? 'up' : 'down'), text: delta }) : null
    ]);
  }

  function backBtn(onClick) {
    return el('button', {
      class: 'icon-btn icon-btn--plain', 'aria-label': 'Volver',
      html: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 19l-7-7 7-7"/></svg>',
      onclick: function () { w.Sound.tap(); onClick(); }
    });
  }

  function closeBtn(onClick) {
    return el('button', {
      class: 'icon-btn icon-btn--plain', 'aria-label': 'Cerrar',
      html: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
      onclick: function () { w.Sound.tap(); onClick(); }
    });
  }

  /* ---------------------------- Desplazamiento ---------------------------- */

  /** Devuelve al inicio todo lo que pueda haber quedado desplazado.
      No basta con poner #view.scrollTop = 0:
      · .stage y .phone tienen overflow:hidden, pero el navegador SÍ los
        desplaza por su cuenta al enfocar un campo (el textarea del mentor,
        por ejemplo) y esa posición se conserva al cambiar de pantalla;
      · el anclaje de desplazamiento de Chrome puede restaurar la posición
        justo después de repintar.
      Por eso se aplica también en los dos cuadros siguientes. */
  function resetScroll(node) {
    var view = d.getElementById('view');
    var targets = [
      node && node !== view ? node : null,
      view,
      d.getElementById('phone'),
      qs('.stage'),
      d.scrollingElement || d.documentElement
    ];
    function apply() {
      for (var i = 0; i < targets.length; i++) {
        var n = targets[i];
        if (!n) continue;
        if (n.scrollTop) n.scrollTop = 0;
        if (n.scrollLeft) n.scrollLeft = 0;
      }
    }
    apply();
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(function () { apply(); requestAnimationFrame(apply); });
    }
  }

  /* ---------------------------- Router ---------------------------- */

  var Router = {
    current: null,
    params: null,
    routes: {},
    stack: [],

    register: function (name, renderFn) { Router.routes[name] = renderFn; },

    go: function (name, params, dir) {
      var view = d.getElementById('view');
      if (!Router.routes[name]) { console.warn('ruta desconocida:', name); return; }
      if (Router.current && Router.current !== name) {
        Router.stack.push({ name: Router.current, params: Router.params });
        if (Router.stack.length > 20) Router.stack.shift();   // el historial no debe crecer sin fin
      }
      Router.current = name;
      Router.params = params || {};

      var content = Router.routes[name](Router.params);
      clear(view);
      var cls = dir === 'back' ? 'anim-in-left' : (dir === 'none' ? '' : 'anim-in');
      if (content) {
        if (cls && content.classList) content.classList.add(cls);
        view.appendChild(content);
      }
      // Toda pantalla nueva empieza arriba, pase lo que pase con la anterior.
      resetScroll(view);
      if (w.App && w.App.onRoute) w.App.onRoute(name, Router.params);
      return content;
    },

    back: function (fallback) {
      var prev = Router.stack.pop();
      if (prev) {
        Router.current = null;   // evita que go() vuelva a apilar
        Router.go(prev.name, prev.params, 'back');
      } else {
        Router.current = null;
        Router.go(fallback || 'home', {}, 'back');
      }
    },

    /** Vuelve a pintar la ruta actual sin tocar el historial. */
    refresh: function () {
      if (!Router.current) return;
      var c = Router.current, p = Router.params;
      Router.current = null;
      Router.go(c, p, 'none');
    }
  };

  /* ---------------------------- Varios ---------------------------- */

  function shuffle(arr, seed) {
    var a = arr.slice();
    var rnd = seed != null ? mulberry(seed) : Math.random;
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function mulberry(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function delay(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  function copy(text) {
    if (navigator.clipboard) {
      return navigator.clipboard.writeText(text).then(function () { toast('Copiado', 'green', '📋'); });
    }
    var ta = d.createElement('textarea');
    ta.value = text; d.body.appendChild(ta); ta.select();
    try { d.execCommand('copy'); toast('Copiado', 'green', '📋'); } catch (e) {}
    ta.remove();
    return Promise.resolve();
  }

  function download(filename, text) {
    /* Dentro de la app de iPhone un <a download> no hace nada, ni siquiera
       fallar. Sale por la hoja de compartir: «Guardar en Archivos» está ahí. */
    if (w.Nativo && w.Nativo.es) {
      w.Nativo.guardar(filename, text).then(function (r) {
        if (r === 'fallo') toast('No pude guardarlo. Prueba a copiarlo.', 'red', '📄');
      });
      return;
    }
    var blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    var a = d.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    d.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  /* ---------------------------- «La calle»: piezas compartidas ----------------------------

     Las usa cada pantalla para lo mismo, con el mismo aspecto (css/vj-app.css).
     Los textos los pone quien llama, en voz de Chispa. */

  /** Un icono: SVG de IcoCalle por nombre, un <svg> ya hecho, o un emoji. */
  function icono(ico) {
    if (!ico) return null;
    if (typeof ico === 'object' && ico.nodeType) return el('span', [ico]);
    var s = String(ico);
    if (w.IcoCalle && w.IcoCalle[s] && typeof w.IcoCalle[s] === 'string') return el('span', { html: w.IcoCalle[s] });
    if (s.charAt(0) === '<') return el('span', { html: s });
    return el('span', { text: s });
  }

  /**
   * Cabecera de pantalla: letrero grande con el nombre, Chispa chiquita a un
   * lado y el botón de volver cuando toca.
   * @param titulo  texto del letrero (va en un h1)
   * @param opts    { sub: texto, atras: ruta (texto) o función, chispa: ánimo de Mascot.svg o true }
   */
  function cabecera(titulo, opts) {
    opts = opts || {};
    var atras = null;
    if (opts.atras) {
      atras = backBtn(typeof opts.atras === 'function' ? opts.atras : function () {
        Router.go(opts.atras, {}, 'back');
      });
      atras.className += ' ua-cabecera__atras';
    }
    var chispa = null;
    if (opts.chispa && w.Mascot) {
      chispa = el('div', {
        class: 'mascot ua-cabecera__chispa', 'aria-hidden': 'true',
        html: w.Mascot.svg(typeof opts.chispa === 'string' ? opts.chispa : 'happy')
      });
    }
    return el('header', { class: 'ua-cabecera' }, [
      atras,
      el('div', { class: 'ua-cabecera__txt' }, [
        el('h1', { class: 'ua-cabecera__t', text: titulo }),
        opts.sub ? el('p', { class: 'ua-cabecera__sub', text: opts.sub }) : null
      ]),
      chispa
    ]);
  }

  /** Estado vacío: icono, título, texto y (si hay) un botón. */
  function vacio(ico, titulo, texto, boton) {
    var i = icono(ico);
    if (i) { i.className = 'ua-vacio__ico'; i.setAttribute('aria-hidden', 'true'); }
    return el('div', { class: 'ua-vacio' }, [
      i,
      titulo ? el('h2', { class: 'ua-vacio__t', text: titulo }) : null,
      texto ? el('p', { class: 'ua-vacio__p', text: texto }) : null,
      boton || null
    ]);
  }

  /** Cargando: Chispa pensando y tres puntos (quietos con «reducir movimiento»). */
  function cargando(texto) {
    return el('div', { class: 'ua-cargando', role: 'status' }, [
      w.Mascot ? el('div', { class: 'mascot is-think ua-cargando__chispa', 'aria-hidden': 'true', html: w.Mascot.svg('think') }) : null,
      el('p', { class: 'ua-cargando__t', text: texto || 'Déjame pensarlo…' }),
      el('span', { class: 'ua-cargando__puntos', 'aria-hidden': 'true' }, [el('i'), el('i'), el('i')])
    ]);
  }

  /** La tira de «sin conexión». */
  function sinRed() {
    var i = icono('info');
    if (i) { i.className = 'ua-sinred__ico'; i.setAttribute('aria-hidden', 'true'); }
    return el('div', { class: 'ua-sinred', role: 'status' }, [
      i, el('span', { text: 'Sin conexión: lo tuyo sigue guardado en este aparato' })
    ]);
  }

  /* El ancho: UNA sola consulta, con el mismo texto que css/vj-app.css. */
  var CONSULTA_ANCHO = '(min-width: 700px) and (min-aspect-ratio: 1/1) and (min-height: 540px)';
  var mqAncho = null;
  function consultaAncho() {
    if (!mqAncho && w.matchMedia) mqAncho = w.matchMedia(CONSULTA_ANCHO);
    return mqAncho;
  }

  /** ¿Se ve con la barra a la izquierda (compu, tableta acostada)? */
  function esAncho() {
    var m = consultaAncho();
    return !!(m && m.matches);
  }

  /** Avisa con fn(esAncho) cuando se cruza la consulta. Devuelve cómo dejar de escuchar. */
  function alCambiarAncho(fn) {
    var m = consultaAncho();
    if (!m || typeof fn !== 'function') return function () {};
    var f = function () { fn(m.matches); };
    // Los Safari viejos solo conocen addListener en MediaQueryList: va de respaldo.
    if (m.addEventListener) m.addEventListener('change', f);
    else if (m.addListener) m.addListener(f);
    return function () {
      if (m.removeEventListener) m.removeEventListener('change', f);
      else if (m.removeListener) m.removeListener(f);
    };
  }

  w.UI = {
    cabecera: cabecera, vacio: vacio, cargando: cargando, sinRed: sinRed,
    esAncho: esAncho, alCambiarAncho: alCambiarAncho, CONSULTA_ANCHO: CONSULTA_ANCHO,
    retenerAvisos: retenerAvisos, soltarAvisos: soltarAvisos,
    el: el, append: append, frag: frag, qs: qs, qsa: qsa, clear: clear,
    money: money, num: num, pct: pct, plural: plural, days: days, count: count,
    escapeHTML: escapeHTML, rich: rich, resetScroll: resetScroll,
    toast: toast, modal: modal, queueModal: queueModal, closeModal: closeModal, modalOcupado: modalOcupado,
    sheet: sheet, closeSheet: closeSheet,
    confirm: confirm, btn: btn, pbar: pbar, chip: chip, metric: metric,
    chispaDice: chispaDice,
    backBtn: backBtn, closeBtn: closeBtn,
    Router: Router, shuffle: shuffle, mulberry: mulberry, delay: delay,
    copy: copy, download: download
  };
})(window, document);
