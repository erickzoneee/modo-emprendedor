/* ==========================================================================
   HOME — «La calle»: la ruta del emprendedor como una calle que sube la loma
   (docs/plan-interfaz.md, 3.1). El dibujo (filas, fachadas, cruceros) está en
   js/screens/calle-dibujo.js; aquí se arma con los datos de verdad:
   Engine.pathState(), CONFIG.LEVELS y CONFIG.BOSSES, y viven las hojas.
   ========================================================================== */
(function (w, d) {
  'use strict';

  var UI = w.UI, el = UI.el, C = w.CONFIG;

  /* Quién es el anfitrión de cada cuadra que todavía no tiene vecinos en sus
     lecciones (niveles 2 a 8). Es solo decoración: el local de la primera
     parada de la cuadra. Nadie habla por ellos. */
  var ANFITRION = { 2: 'mau', 3: 'beto', 4: 'lupe', 5: 'ramiro', 6: 'vale', 7: 'beto', 8: 'ramiro' };
  var ESTADO = { done: 'hecho', active: 'hoy', unlocked: 'abierto', locked: 'cerrado' };

  /* Lo que se recuerda entre repintados (el HUD repinta cada minuto, y la
     calle cuando cambia algo): dónde iba la calle y qué parada eligió en el
     panel de la compu. */
  var calleScroll = 0;
  var elegida = null;
  var observador = null;
  var modeloActual = null;

  function ico(n) { return (w.IcoCalle && w.IcoCalle[n]) || ''; }
  function D() { return w.CalleDibujo; }

  /* ------------------------- El modelo de la calle -------------------------
     Engine.pathState() es la única fuente de estados. Aquí solo se traduce a
     lo que necesita el dibujo (número de la parada en su nivel, vecino,
     estrellas, tramo de la huella) y se arman las filas en zigzag. */

  function nombreDe(v) { return v && w.Elenco ? w.Elenco.nombre(v) : ''; }
  function vecinoDe(data) {
    var c = data && data.intro && data.intro.con;
    return c && w.Elenco && w.Elenco.existe(c) ? c : null;
  }
  function estrellasDe(rec) {
    if (!rec) return 0;
    if (rec.stars) return Math.max(1, Math.min(3, rec.stars));
    var sc = rec.score || 0;
    return sc >= 90 ? 3 : sc >= 70 ? 2 : 1;
  }

  function modelo() {
    var ps = w.Engine.pathState();
    var S = w.Store.state;
    var paradas = [], hoy = -1, porNivel = {};

    ps.forEach(function (item, i) {
      var n = item.node, esReto = n.kind === 'boss';
      var lv = w.Engine.levelInfo(n.level);
      var est = ESTADO[item.state] || 'cerrado';
      if (item.state === 'active') hoy = i;
      var num = 0;
      if (!esReto) num = porNivel[n.level] = (porNivel[n.level] || 0) + 1;
      var vec = esReto ? null : vecinoDe(n.data);
      var m = !esReto && n.data.mission;
      var p = {
        i: i, id: n.id, tipo: esReto ? 'reto' : 'leccion', nivel: n.level, num: num,
        titulo: n.data.title, estado: est, opcional: !!item.optional,
        estrellas: est === 'hecho' && !esReto ? estrellasDe(S.lessons[n.id]) : 0,
        vecino: vec, vecinoNombre: nombreDe(vec),
        anfitrion: !vec && !esReto && num === 1 ? (ANFITRION[n.level] || null) : null,
        misionPendiente: !!(m && est === 'hecho' && !(S.missions[m.id] && S.missions[m.id].done)),
        lv: { color: lv.color, dark: lv.dark }, data: n.data, item: item
      };
      paradas.push(p);
    });

    var todo = hoy < 0 && paradas.every(function (p) { return p.estado === 'hecho'; });
    paradas.forEach(function (p) {
      if (hoy < 0) p.tramo = p.estado === 'hecho' ? 'hecho' : 'cerrado';
      else p.tramo = p.i < hoy ? 'hecho' : (p.i === hoy ? 'va' : 'cerrado');
      p.aria = ariaDe(p);
    });

    /* Las filas, de abajo hacia arriba: tu puesto → cuadras → tu local. Cada
       fila entra por un lado y sale por el otro (zigzag). */
    var filas = [], lado = 'der', k = 0;
    filas.push({ tipo: 'inicio', entrada: 'izq', salida: 'der' });
    C.LEVELS.forEach(function (lv) {
      var dela = paradas.filter(function (p) { return p.nivel === lv.n; });
      var lec = dela.filter(function (p) { return p.tipo === 'leccion'; });
      var reto = dela.filter(function (p) { return p.tipo === 'reto'; })[0];
      var info = { color: lv.color, dark: lv.dark };
      for (var j = 0; j < lec.length; j += 2) {
        filas.push({ tipo: 'fila', nivel: lv.n, lv: info, entrada: lado, salida: opuestoDe(lado), paradas: lec.slice(j, j + 2), n: k++ });
        lado = opuestoDe(lado);
      }
      if (reto) {
        filas.push({ tipo: 'crucero', nivel: lv.n, lv: info, entrada: lado, salida: opuestoDe(lado), reto: reto,
          hechas: dela.filter(function (p) { return p.estado === 'hecho' && p.tipo === 'leccion'; }).length });
        lado = opuestoDe(lado);
      }
    });
    filas.push({ tipo: 'meta', entrada: lado });
    /* a dónde lleva cada salida: a la primera parada de la fila de arriba */
    filas.forEach(function (f, i) {
      var sig = filas[i + 1], destino = sig && (sig.paradas ? sig.paradas[0] : sig.reto);
      f.sale = destino ? destino.tramo : (todo ? 'hecho' : 'cerrado');
    });

    return {
      paradas: paradas, filas: filas, hoy: hoy >= 0 ? paradas[hoy] : null, todo: todo,
      hechas: paradas.filter(function (p) { return p.estado === 'hecho'; }).length
    };
  }

  function opuestoDe(l) { return l === 'izq' ? 'der' : 'izq'; }

  /** «Lección 5, Precio justo, hoy, con Beto»: lo que oye quien usa lector. */
  function ariaDe(p) {
    if (p.tipo === 'reto') {
      return 'Reto real del nivel ' + p.nivel + ', ' + p.titulo + ', ' +
        ({ hecho: 'superado', hoy: 'hoy te toca', abierto: 'abierto', cerrado: 'se abre al terminar la cuadra' }[p.estado]);
    }
    var est = { hecho: 'hecha, ' + p.estrellas + ' de 3 estrellas', hoy: 'hoy', abierto: 'abierta', cerrado: 'cerrada' }[p.estado];
    return 'Lección ' + p.num + ', ' + p.titulo + ', ' + est +
      (p.opcional && p.estado !== 'hecho' ? ', opcional' : '') +
      (p.vecinoNombre ? ', con ' + p.vecinoNombre : '') +
      (p.misionPendiente ? ', con misión real pendiente' : '');
  }

  function paradaPorId(id) {
    var M = modeloActual || modelo();
    for (var i = 0; i < M.paradas.length; i++) if (M.paradas[i].id === id) return M.paradas[i];
    return null;
  }

  function negocioCorto() {
    try {
      var t = w.Venture.terms();
      return t.tiene && t.tiene.nombre ? t.negocio : 'tu idea';
    } catch (e) { return 'tu idea'; }
  }

  /* ------------------------- La pantalla ------------------------- */

  function render() {
    /* ¿Entrar o repintar? render corre antes de que el router limpie #view:
       si la calle ya está ahí, es un repintado y se guarda dónde iba. */
    var vieja = d.querySelector('#view .ua-calle');
    var repinta = !!vieja;
    if (vieja) calleScroll = vieja.scrollTop;
    if (observador) { observador.disconnect(); observador = null; }

    var root = el('div', { class: 'ua-vista' });
    root.appendChild(el('h1', { class: 'sr-only', text: 'Tu calle de emprendimiento' }));

    var M;
    try {
      M = modelo();
      modeloActual = M;
    } catch (e) {
      if (w.console) console.error(e);
      root.appendChild(errorCalle());
      return root;
    }

    var ancho = UI.esAncho && UI.esAncho();
    if (ancho) root.classList.add('ua-vista--ancho');
    if (!ancho) elegida = null;

    var aviso = avisoJuegos(M, root);

    if (ancho) {
      /* El panel va ANTES que la calle en el DOM: su ¡A JUGAR! es lo primero
         que se alcanza con el teclado; la rejilla lo pone a la derecha. */
      var panel = el('aside', { class: 'ua-panel', 'aria-label': 'La parada elegida' });
      root.appendChild(panel);
      pintaPanel(panel, M, aviso);
    } else {
      root.appendChild(tarjetaHoy(M));
      if (aviso) root.appendChild(aviso);
    }

    var marco = el('div', { class: 'ua-marco' });
    var calle;
    try {
      marco.innerHTML = '<div class="ua-cielo" aria-hidden="true"><div class="vj-esc__cielo"><i class="vj-esc__astro"></i></div></div>';
      calle = el('div', { class: 'ua-calle', tabindex: '-1' });
      calle.innerHTML = '<div class="ua-ruta">' + htmlCalle(M, { ancho: ancho, llega: !repinta }) + '</div>';
      marco.appendChild(calle);
    } catch (e2) {
      if (w.console) console.error(e2);
      root.appendChild(errorCalle());
      return root;
    }

    /* El anuncio de la calle va al final, debajo de tu puesto: fuera de la
       vista al llegar. Devuelve null casi siempre —sin red configurada, con
       Impulso, sin haber contestado o en la primera lección. */
    if (w.Anuncios) {
      var anuncio = w.Anuncios.bloque('ruta');
      if (anuncio) calle.appendChild(anuncio);
    }
    root.appendChild(marco);

    calle.addEventListener('click', alTocarCalle);

    /* Las fachadas lejanas se dibujan al acercarse (4.5). */
    observador = D().perezosa(calle);

    /* Llegar a hoy: al entrar, la parada de hoy al 58 % del alto, sin animar;
       al repintar, donde iba. Después de que el router inserte el nodo. */
    var guardado = calleScroll;
    requestAnimationFrame(function () {
      if (!calle.isConnected && !d.body.contains(calle)) return;
      if (repinta) calle.scrollTop = guardado;
      else irAHoy(calle);
    });

    pedirConsentimientoUnaVez();
    return root;
  }

  function errorCalle() {
    return UI.vacio('calle', 'No pude dibujar la calle', 'Toca para intentarlo otra vez.',
      UI.btn('Intentarlo otra vez', { variant: 'brand', onClick: function () { UI.Router.refresh(); } }));
  }

  /** La parada de hoy (o el reto de hoy) al 58 % del alto visible. */
  function irAHoy(calle) {
    calle = calle || d.querySelector('#view .ua-calle');
    if (!calle) return;
    var hoy = calle.querySelector('.ua-parada.is-hoy, .ua-reto.is-hoy');
    if (!hoy) { calle.scrollTop = 0; return; }
    var rc = calle.getBoundingClientRect(), rh = hoy.getBoundingClientRect();
    calle.scrollTop += (rh.top + rh.height / 2) - (rc.top + rc.height * 0.58);
  }

  /* ------------------------- La calle (cadena HTML) ------------------------- */

  function htmlCalle(M, opc) {
    var Dib = D();
    var hoy = M.hoy;
    var nivelHoy = hoy ? hoy.nivel : C.LEVELS.length;
    var esc = Dib.esc;

    /* el tablero en la calle: solo en teléfono y si hay parada de hoy */
    var tableroEn = -1, tableroHTML = '';
    if (!opc.ancho && hoy) {
      tableroHTML = Dib.tablero(datosTablero());
      var iHoy = -1;
      M.filas.forEach(function (f, i) {
        if ((f.paradas && f.paradas.indexOf(hoy) >= 0) || f.reto === hoy) iHoy = i;
      });
      if (hoy.tipo === 'reto') tableroEn = iHoy;
      else {
        var mejor = -1;
        M.filas.forEach(function (f, i) {
          if (f.tipo === 'fila' && f.nivel === nivelHoy && f.paradas.length < 2) {
            if (mejor < 0 || Math.abs(i - iHoy) < Math.abs(mejor - iHoy)) mejor = i;
          }
        });
        tableroEn = mejor >= 0 ? mejor : iHoy;
      }
    }
    /* primera vez y la parada de hoy es la primera de la calle: Chispa espera en tu puesto */
    var primeraVez = M.hechas === 0 && !!hoy && hoy.i === 0;

    var porNivel = {};
    M.filas.forEach(function (f, i) { f.idx = i; if (f.nivel) (porNivel[f.nivel] = porNivel[f.nivel] || []).push(f); });

    var meta = M.filas[M.filas.length - 1];
    var h = Dib.metaFinal(M.todo
      ? 'Tienes idea validada, oferta, precios, identidad, estrategia y primeros clientes. Revisa tu expediente.'
      : 'Al terminar tendrás: idea validada, oferta, precios, identidad básica, estrategia de ventas y tus primeros clientes.',
      { negocio: negocioCorto() === 'tu idea' ? 'TU LOCAL' : negocioCorto(), entra: meta.entrada, tramo: M.todo ? 'hecho' : 'cerrado',
        titulo: M.todo ? '¡Llegaste! · Tu local' : 'Meta final · Tu local' });

    for (var n = C.LEVELS.length; n >= 1; n--) {
      var lv = w.Engine.levelInfo(n);
      var fs = porNivel[n] || [];
      var dela = M.paradas.filter(function (p) { return p.nivel === n; });
      var hechas = dela.filter(function (p) { return p.estado === 'hecho'; }).length;
      var cerrada = dela.every(function (p) { return p.estado === 'cerrado'; });
      var completa = Math.abs(n - nivelHoy) <= 1;
      h += '<section class="ua-cuadra' + (cerrada ? ' is-cerrada' : '') + '" data-nivel="' + n + '">';
      h += '<div class="ua-placa" style="--lv:' + lv.dark + ';--lv-s:' + sombra(lv.dark) + '">' +
        '<h2 class="ua-placa__t"><span class="ua-placa__k">Nivel ' + n + ' · ' + esc(lv.title) + '</span>' +
        '<span class="ua-placa__h">Calle ' + esc(lv.title) + '</span>' +
        '<span class="vj-oculto"> · ' + hechas + ' de ' + dela.length + '</span></h2>' +
        '<span class="ua-placa__av" aria-hidden="true">' + hechas + '/' + dela.length + '</span>' +
        '<button type="button" class="ua-placa__i" data-accion="nivel" data-n="' + n + '" aria-label="Qué logras en el nivel ' + n + '">' + ico('info') + '</button></div>';
      for (var j = fs.length - 1; j >= 0; j--) {
        var f = fs[j];
        var tab = f.idx === tableroEn ? tableroHTML : '';
        if (f.tipo === 'crucero') {
          h += Dib.crucero(f, { completa: completa, actual: n === nivelHoy, tablero: tab, llega: opc.llega, sinChispa: primeraVez });
        } else {
          h += Dib.fila(f, { completa: completa, tablero: tab, llega: opc.llega, sinChispa: primeraVez });
        }
      }
      h += '</section>';
    }
    h += Dib.inicio(negocioCorto(), { sale: M.filas[0].sale, chispa: primeraVez });
    return h;
  }

  /* una sombra más oscura para la placa (el color «dark» del nivel con menos luz) */
  function sombra(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
    if (!m) return '#1c6a2c';
    var v = parseInt(m[1], 16);
    var r = Math.round(((v >> 16) & 255) * 0.62), g = Math.round(((v >> 8) & 255) * 0.62), b = Math.round((v & 255) * 0.62);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  function datosTablero() {
    var list = w.Engine.weeklyList();
    var semana = null;
    var p = w.Plan ? w.Plan.semana() : null;
    if (p && p.tareas && p.tareas.length) semana = { hechas: p.hechas, total: p.tareas.length };
    return {
      retos: list.filter(function (x) { return x.complete; }).length,
      total: list.length,
      premios: list.filter(function (x) { return x.complete && !x.claimed; }).length,
      semana: semana
    };
  }

  /* Un solo oyente para toda la calle: paradas, retos, placas, tablero,
     tu puesto y la meta. */
  function alTocarCalle(ev) {
    var t = ev.target;
    var b = t && t.closest ? t.closest('[data-parada],[data-accion]') : null;
    if (!b) return;
    var id = b.getAttribute('data-parada');
    if (id) {
      var p = paradaPorId(id);
      if (!p) return;
      if (p.estado === 'cerrado') {
        w.Sound.wrong();
        var disco = b.querySelector('.ua-parada__disco, .ua-reto__disco') || b;
        if (w.FX && w.FX.shake) w.FX.shake(disco);
        UI.toast('Completa la misión anterior para desbloquear', 'red', '🔒');
        return;
      }
      w.Sound.tap();
      w.Sound.buzz(12);
      openNode(id);
      return;
    }
    var a = b.getAttribute('data-accion');
    w.Sound.tap();
    if (a === 'nivel') {
      var n = +b.getAttribute('data-n');
      levelSheet(w.Engine.levelInfo(n), w.Engine.levelProgress(n));
    } else if (a === 'puesto') UI.Router.go('venture');
    else if (a === 'meta') UI.Router.go('business');
    else if (a === 'tablero') abrirTablero();
  }

  /* ------------------------- La tarjeta Hoy (teléfono) ------------------------- */

  function caraDe(p) {
    var v = p && p.vecino;
    var cara = el('span', { class: 'ua-toldo', 'aria-hidden': 'true' });
    if (v && w.Elenco && w.Elenco.nodo) cara.appendChild(w.Elenco.nodo(v, 'reposo', 'avatar'));
    else cara.appendChild(el('span', { class: 'mascot ua-toldo__chispa', html: w.Mascot.svg(p ? 'happy' : 'party') }));
    return cara;
  }

  /* El botón de la tarjeta lleva dos rótulos: el largo y uno corto para el
     teléfono bajito (css/calle.css elige cuál se ve). El aria-label dice el largo. */
  function rotulos(largo, corto) {
    return [el('span', { class: 'ua-hoy__ir-l', text: largo }),
      el('span', { class: 'ua-hoy__ir-c', 'aria-hidden': 'true', text: corto })];
  }

  function tarjetaHoy(M) {
    var s = w.Store.state;
    var hoy = M.hoy;
    var goal = s.dailyGoal || 1;
    var frac = Math.max(0, Math.min(1, (s.xpToday || 0) / goal));
    var doneToday = (s.xpToday || 0) >= goal;
    var dt = datosTablero();

    var titulo, sub, boton;
    if (hoy) {
      var dm = w.Engine.dailyMission();
      titulo = hoy.titulo;
      sub = dm ? w.Personalize.dailyLine(dm, dm.sub) : '';
      var esReto = hoy.tipo === 'reto';
      boton = el('button', {
        class: 'vj-btn ' + (esReto ? 'vj-btn--morado' : 'vj-btn--ok') + ' ua-hoy__ir', type: 'button',
        /* el nombre incluye también el rótulo corto que se ve en teléfonos bajitos («¡Al reto!»),
           para quien maneja el teléfono con la voz y dice lo que lee */
        'aria-label': (esReto ? '¡Al reto! Ver el reto: ' : 'A jugar: ') + hoy.titulo,
        onclick: function () {
          w.Sound.tap(); w.Sound.buzz(8);
          openNode(hoy.id);
        }
      }, rotulos(esReto ? 'Ver el reto' : '¡A jugar!', esReto ? '¡Al reto!' : '¡A jugar!'));
    } else {
      titulo = '¡Terminaste la calle!';
      sub = 'Sigue tu plan de 90 días';
      boton = el('button', {
        class: 'vj-btn vj-btn--ok ua-hoy__ir', type: 'button', 'aria-label': '¡Míralo! Ver lo que lograste',
        onclick: function () { w.Sound.tap(); UI.Router.go('business'); }
      }, rotulos('Ver lo que lograste', '¡Míralo!'));
    }

    var regalo = el('button', {
      class: 'vj-ficha vj-ficha--boton ua-regalo', type: 'button',
      'aria-label': 'Tablero del barrio' + (dt.premios ? ': ' + dt.premios + (dt.premios === 1 ? ' premio por reclamar' : ' premios por reclamar') : ''),
      html: ico('regalo') + (dt.premios ? '<span class="ua-regalo__n" aria-hidden="true">' + dt.premios + '</span>' : ''),
      onclick: function () { w.Sound.tap(); abrirTablero(); }
    });

    var tarjeta = el('section', { class: 'ua-hoy', 'aria-label': 'Misión del día' }, [
      caraDe(hoy),
      el('div', { class: 'ua-hoy__txt' }, [
        el('span', { class: 'ua-hoy__k', text: doneToday ? 'Meta diaria cumplida' : 'Misión del día' }),
        el('h2', { class: 'ua-hoy__t', text: titulo }),
        sub ? el('p', { class: 'ua-hoy__p', text: sub }) : null,
        metaBarra(s.xpToday || 0, goal, frac, ' XP hoy')
      ]),
      boton,
      regalo
    ]);
    if (hoy) tarjeta.style.setProperty('--lv', hoy.lv.color);
    return tarjeta;
  }

  function metaBarra(v, de, frac, sufijo) {
    return el('div', { class: 'ua-meta' }, [
      el('span', { class: 'ua-meta__barra', 'aria-hidden': 'true' }, [
        el('i', { style: { transform: 'scaleX(' + frac + ')' } })
      ]),
      el('b', { text: v + '/' + de + (sufijo || '') })
    ]);
  }

  /* ------------------------- Consentimiento de anuncios ------------------------- */

  var consentimientoPedido = false;

  function pedirConsentimientoUnaVez() {
    if (consentimientoPedido || !w.Anuncios) return;
    if (!w.Anuncios.hayRed()) return;
    if (w.Anuncios.consentimiento() !== null) return;
    if (w.Impulso && w.Impulso.activo()) return;
    // No antes de la primera lección terminada: la misma regla que los huecos.
    if ((w.Store.state.stats.lessons || 0) < 1) return;

    consentimientoPedido = true;
    setTimeout(function () {
      // Si mientras tanto se abrió otra cosa, se deja para la próxima vez.
      var modal = d.getElementById('modal-layer');
      var hoja = d.getElementById('sheet-layer');
      if ((modal && !modal.hidden) || (hoja && !hoja.hidden)) {
        consentimientoPedido = false;
        return;
      }
      w.Anuncios.preguntar();
    }, 1400);
  }

  /* ------------------------- Las lecciones que ahora se juegan -------------------------

     Una lección «convertida» es la que trae `intro` (js/screens/lesson.js):
     se juega con los vecinos del barrio en lugar de leerse. Quien ya había
     hecho alguna de ellas no tiene por qué enterarse sola, así que Chispa se
     lo cuenta una vez, entre la tarjeta Hoy y la calle (en la compu, arriba
     del panel).

     LAS TRES REGLAS
     · Mientras ninguna lección tenga `intro`, esto no existe.
     · A quien empieza no le sale nunca: si no ha hecho ninguna convertida se
       apunta la marca en silencio.
     · Quien sí tenía alguna hecha la ve hasta que toca algo: «Jugar la
       primera» o la ✕.

     La marca vive en `settings` (es de la persona, no del emprendimiento). */

  var MARCA_JUEGOS = 'juegosAvisado';

  function avisoJuegos(M, root) {
    var conv = M.paradas.filter(function (p) { return p.tipo === 'leccion' && p.data && !!p.data.intro; });
    if (!conv.length) return null;

    var s = w.Store.state;
    if (s.settings && s.settings[MARCA_JUEGOS]) return null;

    function apuntar() {
      w.Store.set(function (st) { st.settings[MARCA_JUEGOS] = true; }, 'ui');
    }

    var alguna = conv.some(function (p) { return p.estado === 'hecho'; });
    if (!alguna) { apuntar(); return null; }

    var primera = conv[0].id;
    var nota = el('section', { class: 'vj-nota ua-aviso-juegos', 'aria-label': 'Novedad en tu calle' });

    /** Con la ✕ el foco pasa a lo siguiente de la pantalla; con «Jugar la
        primera» no: ahí se abre la hoja de la lección. */
    function quitar(moverFoco) {
      var conFoco = nota.contains(d.activeElement);
      apuntar();
      if (nota.parentNode) nota.parentNode.removeChild(nota);
      if (moverFoco && conFoco) {
        var sig = root.querySelector('button');
        if (sig) sig.focus();
      }
    }

    nota.appendChild(el('div', { class: 'ua-aviso-juegos__txt' }, [
      el('p', { class: 'ua-aviso-juegos__t', text: 'El nivel 1 ahora se juega.' }),
      el('p', { class: 'ua-aviso-juegos__p', text: 'Las mismas lecciones, con los vecinos del barrio. ¿Va de nuez?' })
    ]));
    nota.appendChild(el('button', {
      class: 'vj-btn vj-btn--ok vj-btn--chico ua-aviso-juegos__ir', type: 'button', text: 'Jugar la primera',
      onclick: function () { w.Sound.tap(); quitar(false); openNode(primera); }
    }));
    nota.appendChild(el('button', {
      class: 'vj-btn vj-btn--sec vj-btn--icono ua-aviso-juegos__x', type: 'button',
      'aria-label': 'Cerrar la novedad', html: ico('x'),
      onclick: function () { w.Sound.tap(); quitar(true); }
    }));
    return nota;
  }

  /* ------------------------- El plan de la semana -------------------------
     Solo con Impulso. `Plan.semana()` devuelve null si no lo tiene, y esa es
     la única puerta. Sin cambios de lógica: solo cambia de sitio (el tablero). */

  function planSemana() {
    var p = w.Plan ? w.Plan.semana() : null;
    if (!p || !p.tareas.length) return null;

    var card = el('div', { class: 'card ua-plan' });
    var todas = p.hechas >= p.tareas.length;

    card.appendChild(el('div', { class: 'row', style: { gap: '10px', alignItems: 'flex-start' } }, [
      el('div', { class: 'mascot mascot--sm', html: w.Mascot.svg(todas ? 'party' : 'think') }),
      el('div', { class: 'speech' }, [
        el('div', { class: 'small', text: todas
          ? 'Hiciste las tres. La semana que viene te pongo otras.'
          : cabeceraPlan(p) })
      ])
    ]));

    var lista = el('div', { style: { marginTop: '6px' } });
    p.tareas.forEach(function (tarea, i) { lista.appendChild(filaPlan(tarea, i + 1)); });
    card.appendChild(lista);

    card.appendChild(el('div', { style: { marginTop: '12px' } }, [
      UI.pbar(w.Plan.progreso(p), todas ? 'green' : 'brand', true)
    ]));
    card.appendChild(el('div', { class: 'tiny', style: { marginTop: '8px' },
      text: 'Se actualiza sola cuando avanzas. Si esta semana no puedes, la muevo.' }));
    return card;
  }

  function cabeceraPlan(p) {
    var quedan = p.tareas.length - p.hechas;
    if (p.hechas === 0) return 'Esta semana, estas tres. Empieza por la primera.';
    if (quedan === 1) return 'Te queda una. Es la que más pesa de las tres.';
    return 'Llevas ' + p.hechas + '. Quedan ' + quedan + ', y hay semana de sobra.';
  }

  function filaPlan(tarea, n) {
    return el('button', {
      class: 'imp-plan__t' + (tarea.hecho ? ' is-hecha' : ''),
      type: 'button',
      onclick: function () {
        w.Sound.tap();
        UI.closeSheet();
        UI.Router.go(tarea.ir.pantalla, tarea.ir.params || {});
      }
    }, [
      el('span', { class: 'imp-plan__n', text: tarea.hecho ? '✓' : String(n) }),
      el('span', { class: 'grow', style: { minWidth: '0' } }, [
        el('span', { class: 'imp-plan__q', text: tarea.titulo }),
        el('span', { class: 'imp-plan__pq', text: tarea.porque })
      ])
    ]);
  }

  /* ------------------------- Tu emprendimiento -------------------------
     La calle no es un temario: es la de SU negocio. Esta baldosa lo recuerda
     y lleva al perfil del emprendimiento. */

  function ventureStrip() {
    var t = w.Venture.terms();
    var comp = w.Venture.completeness();
    var enfoque = w.Personalize.focus();

    return el('button', {
      class: 'ua-tile ua-tile--puesto', type: 'button',
      onclick: function () { w.Sound.tap(); UI.closeSheet(); UI.Router.go('venture'); }
    }, [
      el('span', { class: 'ua-tile__ico', html: ico(comp.esenciales.length ? 'brujula' : 'negocio') }),
      el('span', { class: 'ua-tile__t' }, [
        el('small', { text: t.negocio + ' · ' + t.etapaCorta }),
        el('span', { text: enfoque || 'Registra tu idea para personalizar la calle' })
      ]),
      el('span', { class: 'ua-tile__mas', 'aria-hidden': 'true', text: '›' })
    ]);
  }

  /* ------------------------- Retos semanales -------------------------

     En la hoja del tablero: la sección se pliega (la preferencia se guarda en
     settings.retosAbiertos) y dentro va el carrusel. En el panel de la compu:
     las mismas baldosas en columna. Reclamar es lo mismo en los dos sitios.

     POR QUÉ LA ALTURA SE ANIMA EN PÍXELES MEDIDOS
     `max-height` con un número inventado hace que el cierre empiece tarde y la
     apertura acabe pronto. Aquí se mide la altura real, se interpola, y al
     terminar de abrir se devuelve a `auto`. */

  /* Tiene pareja: la transición de .acc__body en css/screens.css. */
  var RETOS_MS = 260;
  var CHEVRON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" ' +
    'stroke="currentColor" stroke-width="3.2" stroke-linecap="round" ' +
    'stroke-linejoin="round" aria-hidden="true" focusable="false">' +
    '<path d="M6 9l6 6 6-6"/></svg>';

  /** ¿El usuario pidió menos movimiento? Se consulta en cada toque. */
  function quieto() {
    try { return !!(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches); }
    catch (e) { return false; }
  }

  /** El estado de reposo del cuerpo: `visibility: hidden` para que lo cerrado
      salga también del camino del teclado y del lector de pantalla. */
  function reposo(cuerpo, abierto) {
    if (abierto) {
      cuerpo.style.visibility = '';
      cuerpo.style.overflow = '';
      cuerpo.style.height = 'auto';
    } else {
      cuerpo.style.visibility = 'hidden';
      cuerpo.style.overflow = 'hidden';
      cuerpo.style.height = '0px';
    }
  }

  function animarPliegue(cuerpo, abre) {
    if (cuerpo.__plegando) { clearTimeout(cuerpo.__plegando); cuerpo.__plegando = null; }
    if (abre) cuerpo.style.visibility = '';
    if (quieto()) { reposo(cuerpo, abre); return; }
    var desde = cuerpo.getBoundingClientRect().height;
    cuerpo.style.overflow = 'hidden';
    cuerpo.style.height = desde + 'px';
    void cuerpo.offsetHeight;                 // fuerza el reflujo
    cuerpo.style.height = (abre ? cuerpo.scrollHeight : 0) + 'px';
    // Un temporizador y no `transitionend`: el evento no siempre llega.
    cuerpo.__plegando = setTimeout(function () {
      cuerpo.__plegando = null;
      reposo(cuerpo, abre);
    }, RETOS_MS + 60);
  }

  /** Una baldosa de reto semanal. `alCambiar` repinta el módulo tras reclamar. */
  function retoTile(item, alCambiar) {
    var listo = item.complete && !item.claimed;
    var tile = el('button', {
      class: 'ua-tile ua-reto-tile' + (listo ? ' is-listo' : ''), type: 'button',
      onclick: function () {
        w.Sound.tap();
        if (listo) {
          if (w.Engine.claimWeekly(item.ch.id)) {
            if (w.FX && w.FX.stars) w.FX.stars(tile, 22);
            UI.toast('+' + item.ch.xp + ' XP · +' + item.ch.coins + ' monedas', 'gold', '🎁');
            UI.Router.refresh();
            if (alCambiar) alCambiar();
          }
        } else {
          UI.toast(item.claimed ? 'Ya reclamado' : 'Progreso: ' + item.progress + '/' + item.ch.goal, 'blue', item.ch.icon);
        }
      }
    }, [
      el('span', { class: 'ua-tile__ico', text: item.claimed ? '✅' : item.ch.icon }),
      el('span', { class: 'ua-tile__t' }, [
        el('span', { text: w.Personalize.weeklyTitle(item.ch) }),
        metaBarra(item.progress, item.ch.goal, Math.max(0, Math.min(1, item.pct / 100)), ''),
        listo ? el('span', { class: 'vj-chip vj-chip--oro ua-reto-tile__cobra', text: '🎁 Reclamar' }) : null
      ])
    ]);
    return tile;
  }

  function weeklyStrip() {
    var list = w.Engine.weeklyList();
    var sec;
    function rehacer() {
      var nuevo = weeklyStrip();
      if (sec && sec.parentNode) sec.parentNode.replaceChild(nuevo, sec);
    }
    var strip = el('div', { class: 'hscroll ua-retos' });
    list.forEach(function (item) { strip.appendChild(retoTile(item, rehacer)); });

    var hechos = list.filter(function (x) { return x.complete; }).length;
    var premios = list.filter(function (x) { return x.complete && !x.claimed; }).length;
    var abierto = w.Store.state.settings.retosAbiertos !== false;

    var cuerpo = el('div', { class: 'acc__body', id: 'retos-cuerpo' }, [strip]);
    if (!abierto) reposo(cuerpo, false);

    var head = el('button', {
      class: 'acc__head', type: 'button',
      'aria-expanded': abierto ? 'true' : 'false',
      'aria-controls': 'retos-cuerpo'
    }, [
      el('span', { class: 'acc__meta' }, [
        el('h3', { class: 'acc__t', text: 'Retos de la semana' }),
        el('span', { class: 'acc__s', text: hechos + ' de ' + list.length + ' completados' })
      ]),
      premios
        ? el('span', {
            class: 'chip chip--gold acc__premio',
            'aria-label': premios + (premios === 1 ? ' reto por reclamar' : ' retos por reclamar')
          }, [
            el('span', { text: '🎁 ' + premios }),
            el('span', { class: 'acc__premio-txt', text: ' por reclamar' })
          ])
        : null,
      el('span', { class: 'acc__arrow', html: CHEVRON })
    ]);

    sec = el('section', { class: 'acc' + (abierto ? ' is-open' : '') }, [head, cuerpo]);

    head.addEventListener('click', function () {
      w.Sound.tap();
      var abre = !sec.classList.contains('is-open');
      w.Store.set(function (s) { s.settings.retosAbiertos = abre; }, 'ui');
      sec.classList.toggle('is-open', abre);
      head.setAttribute('aria-expanded', abre ? 'true' : 'false');
      animarPliegue(cuerpo, abre);
    });
    return sec;
  }

  /** Los retos en columna, para el panel de la compu. */
  function weeklyTiles() {
    var list = w.Engine.weeklyList();
    var caja = el('div', { class: 'ua-tiles' });
    list.forEach(function (item) { caja.appendChild(retoTile(item, null)); });
    return caja;
  }

  /* Los módulos del tablero, en el orden que decide js/core/persona.js para
     su negocio. Se reordena, nunca se quita. */
  function modulos(enPanel) {
    var MODULOS = [
      { id: 'venture', build: ventureStrip },
      { id: 'plan',    build: planSemana },
      { id: 'weekly',  build: enPanel ? weeklyTiles : weeklyStrip }
    ];
    var orden = w.Persona ? w.Persona.ordenPanel(MODULOS) : MODULOS;
    var out = [];
    orden.forEach(function (m) { var n = m.build(); if (n) out.push(n); });
    return out;
  }

  function abrirTablero() {
    UI.sheet([el('div', { class: 'ua-tablero-hoja' }, modulos(false))], { titulo: 'Tablero del barrio' });
  }

  /* ------------------------- El nivel ------------------------- */

  function levelSheet(lv, prog) {
    UI.sheet([
      el('div', { class: 'ua-nivel-hoja', style: { '--lv': lv.color, '--lv-s': lv.dark } }, [
        el('div', { class: 'ua-nivel-hoja__placa' }, [
          el('span', { class: 'ua-nivel-hoja__ico', text: lv.icon }),
          el('span', { class: 'ua-nivel-hoja__t' }, [
            el('span', { class: 'ua-nivel-hoja__k', text: 'Nivel ' + lv.n }),
            el('span', { class: 'ua-nivel-hoja__h', text: 'Calle ' + lv.title })
          ])
        ]),
        el('p', { class: 'ua-encargo__nota', text: lv.outcome }),
        metaBarra(prog.done, prog.total, prog.total ? prog.done / prog.total : 0, ' paradas')
      ])
    ], {
      titulo: 'Qué logras aquí',
      pie: [el('button', { class: 'vj-btn vj-btn--sec', type: 'button', text: 'Entendido',
        onclick: function () { w.Sound.tap(); UI.closeSheet(); } })]
    });
  }

  /* ------------------------- Abrir una parada ------------------------- */

  function openNode(id) {
    var lesson = w.Engine.lessonById(id);
    var boss = w.Engine.bossById(id);
    if (!lesson && !boss) return;
    /* En la compu, con la calle a la vista, la parada se abre en el panel. */
    var panel = d.querySelector('#view .ua-vista--ancho > .ua-panel');
    if (panel && UI.esAncho && UI.esAncho()) {
      elegida = id;
      pintaPanel(panel, modeloActual || modelo(), panel.querySelector('.ua-aviso-juegos'));
      var f = panel.querySelector('.ua-panel__pie .vj-btn');
      if (f && d.activeElement && d.activeElement.closest && d.activeElement.closest('.ua-calle')) {
        try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); }
      }
      return;
    }
    if (lesson) return lessonSheet(lesson);
    return bossSheet(boss);
  }

  /** «Se juega · con Doña Lupe»; sin vecino, «Se juega». */
  function marcaJuego(lesson) {
    var con = lesson.intro && lesson.intro.con;
    var nombre = (con && w.Elenco && w.Elenco.nombre) ? w.Elenco.nombre(con) : '';
    return nombre ? 'Se juega · con ' + nombre : 'Se juega';
  }

  /** El texto del bloque «Incluye un paso aplicado a tu idea», o null. */
  function pasoAplicado(lesson) {
    if (!lesson.intro) {
      var ej = w.Personalize.example(lesson);
      return ej ? ej.text : null;
    }
    var elige = null;
    (lesson.steps || []).some(function (st) {
      if (st && st.type === 'elige') { elige = st; return true; }
      return false;
    });
    if (!elige) return null;
    var P = w.Personalize;
    var partes = [elige.q, elige.sub].filter(function (s) { return typeof s === 'string' && s; });
    var texto = partes.map(function (s) { return P && P.text ? P.text(s) : s; }).join(' ');
    return texto || null;
  }

  /* la primera parte de una idea clave: «Alcanzables, no teóricos» */
  function corta(k) { return String(k || '').split(/\s+=\s+|:\s/)[0].replace(/\.$/, ''); }

  function chipV(texto, icono, extra) {
    return el('span', { class: 'vj-chip' + (extra ? ' ' + extra : '') }, [
      icono ? el('span', { class: 'ua-chip__ico', html: ico(icono) }) : null,
      el('span', { text: texto })
    ]);
  }

  /** La mini escena: el local del vecino, el vecino en su puerta y Chispa. */
  function miniEscena(p, lesson, enPanel) {
    var Dib = D();
    var mini = el('div', { class: 'ua-mini', 'aria-hidden': 'true' });
    var esReto = p.tipo === 'reto';
    var quien = p.vecino || p.anfitrion;
    var dib = esReto ? Dib.cruceroMini(p.estado !== 'cerrado')
      : quien ? Dib.fachada(quien, p.estado === 'cerrado' ? 'cerrado' : 'abierto', p.num)
      : Dib.casitas(p.estado === 'cerrado' ? 'cerrado' : 'abierto', p.num || 1);
    mini.innerHTML = '<div class="vj-esc__cielo"><i class="vj-esc__astro"></i></div>' +
      '<div class="ua-mini__lote">' + dib + '</div><div class="ua-mini__piso"></div>';
    if (enPanel) {
      mini.appendChild(el('span', { class: 'vj-rotulo', text: esReto ? 'Reto real · nivel ' + p.nivel
        : (p.vecinoNombre ? 'Encargo de ' + p.vecinoNombre : 'Lección ' + p.num + ' · nivel ' + p.nivel) }));
    }
    if (p.vecino && p.estado !== 'cerrado' && w.Elenco && w.Elenco.nodo) {
      var cv = el('div', { class: 'ua-mini__vecino' });
      cv.appendChild(w.Elenco.nodo(p.vecino, p.estado === 'hecho' ? 'acierto' : 'reposo'));
      mini.appendChild(cv);
    }
    var ch = el('div', { class: 'ua-mini__chispa' + (p.vecino ? '' : ' is-sola') });
    ch.appendChild(w.Mascot.node(p.estado === 'cerrado' ? 'think' : (p.estado === 'hecho' ? 'party' : 'happy')));
    mini.appendChild(ch);
    return mini;
  }

  /** El encargo: lo mismo en la hoja del teléfono y en el panel de la compu. */
  function encargoLeccion(p, lesson, enPanel) {
    var done = p.estado === 'hecho';
    var rec = w.Store.state.lessons[lesson.id];
    var sinEnergia = w.Engine.sinEnergia() && !done;
    var lv = w.Engine.levelInfo(lesson.level);

    var hijos = [miniEscena(p, lesson, enPanel), el('h3', { class: 'ua-encargo__h', text: lesson.title })];

    /* la nota del encargo: la frase de la lección y, si las tiene, tres ideas clave */
    var keys = (lesson.concept && lesson.concept.keys) || [];
    var frase = lesson.intro && lesson.intro.frase ? lesson.intro.frase : (lesson.concept && lesson.concept.title);
    if (frase) {
      var nota = el('div', { class: 'vj-nota' }, [
        p.estado === 'hoy' ? el('span', { class: 'vj-nota__nueva', text: '¡Hoy!' }) : null,
        el('span', { class: 'vj-nota__tag', text: p.vecinoNombre ? 'Encargo de ' + p.vecinoNombre : lv.title }),
        el('p', { class: 'vj-nota__t', text: frase })
      ]);
      if (keys.length) {
        var ol = el('ol', { class: 'vj-nota__lista' });
        keys.slice(0, 3).forEach(function (k, i) {
          ol.appendChild(el('li', { class: 'vj-obj' + (done ? ' is-hecho' : '') }, [
            el('span', { class: 'vj-obj__s', text: done ? '✓' : String(i + 1) }),
            el('span', { text: corta(k) })
          ]));
        });
        nota.appendChild(ol);
      }
      hijos.push(nota);
    }

    hijos.push(el('div', { class: 'vj-chips' }, [
      lesson.intro ? chipV(marcaJuego(lesson), 'juego') : null,
      chipV(lesson.min + ' min', 'reloj'),
      chipV('+' + lesson.xp + ' XP', 'xp', 'vj-chip--oro'),
      chipV(lesson.steps.length + ' ejercicios', 'pasos'),
      lesson.mission ? chipV('Misión real', 'diana', 'ua-chip--morado') : null,
      done ? chipV('Completada · ' + (rec ? rec.score : 0) + '%', 'check', 'ua-chip--hecha') : null
    ]));

    if (done) {
      var est = el('div', { class: 'vj-estrellas', 'aria-label': p.estrellas + ' de 3 estrellas' });
      for (var k = 0; k < 3; k++) {
        est.insertAdjacentHTML('beforeend', ico('estrella').replace('class="vj-estrella"', 'class="vj-estrella' + (k < p.estrellas ? ' is-ganada' : '') + '"'));
      }
      hijos.push(est);
      if (p.misionPendiente) {
        hijos.push(el('p', { class: 'ua-encargo__nota' }, [
          el('b', { text: 'Te falta la misión real: «' + lesson.mission.title + '».' }),
          el('span', { text: ' Se juega afuera, con gente de verdad.' })
        ]));
      }
    }

    if (lesson.intro && lesson.concept && lesson.concept.title) {
      hijos.push(el('p', { class: 'ua-encargo__nota', text: lesson.concept.title }));
    }

    /* El paso de la lección que habla de SU negocio, adelantado aquí. Sale
       con la misma condición con la que buildSequence() añade el paso. */
    var texto = pasoAplicado(lesson);
    if (texto) {
      hijos.push(el('div', { class: 'ua-aplica' }, [
        el('b', { text: 'Incluye un paso aplicado a tu idea' }),
        el('p', { text: texto })
      ]));
    }

    /* Sin energía la lección SE PUEDE EMPEZAR igual: la energía marca el
       ritmo —los puntos valen la mitad— y no cierra nada. */
    if (sinEnergia) {
      hijos.push(el('div', { class: 'ua-sin-energia' }, [
        el('span', { class: 'ua-sin-energia__ico', text: '🔋' }),
        el('div', { class: 'grow', style: { minWidth: '0' } }, [
          el('b', { text: 'Sin energía' }),
          el('p', { text: 'Puedes hacerla igual; los puntos valen la mitad. La siguiente energía llega en ' + (w.Engine.heartsETA() || '—') + '.' })
        ])
      ]));
    }

    if (p.opcional && !done) {
      hijos.push(el('p', { class: 'ua-encargo__nota', text: 'Es opcional: tu punto de partida fue más adelante. Si la juegas, también suma.' }));
    }
    return el('div', { class: 'ua-encargo' }, hijos);
  }

  /** Los botones del pie según el estado (misma lógica que antes). */
  function pieLeccion(p, lesson, enPanel) {
    var done = p.estado === 'hecho';
    var V = w.CONFIG.VIDAS;
    var sinEnergia = w.Engine.sinEnergia() && !done;
    var out = [];
    out.push(el('button', {
      class: 'vj-btn ' + (done ? 'vj-btn--sec' : 'vj-btn--ok vj-btn--grande' + (p.estado === 'hoy' && !enPanel ? ' vj-late' : '')), type: 'button',
      text: done ? 'Repasar' : '¡A jugar!',
      onclick: function () { w.Sound.tap(); w.Sound.buzz(8); UI.closeSheet(); UI.Router.go('lesson', { id: lesson.id }); }
    }));
    if (done && p.misionPendiente) {
      out.push(el('button', {
        class: 'vj-btn vj-btn--morado', type: 'button', text: 'Ir a la misión real',
        onclick: function () { w.Sound.tap(); UI.closeSheet(); UI.Router.go('mission', { id: lesson.id }); }
      }));
    }
    if (sinEnergia) {
      var pobre = w.Store.state.coins < V.recarga;
      out.push(el('button', {
        class: 'vj-btn vj-btn--sec', type: 'button', disabled: pobre ? true : null,
        text: 'Recargar por ' + V.recarga + ' 🪙',
        onclick: function () {
          if (w.Store.state.coins < V.recarga) { UI.toast('No tienes suficientes monedas', 'red', '🪙'); return; }
          w.Sound.tap();
          w.Engine.addCoins(-V.recarga); w.Engine.refillHearts();
          UI.closeSheet(); UI.toast('¡Vidas recargadas!', 'green', '❤️');
          w.App.renderChrome();
          if (UI.esAncho && UI.esAncho()) UI.Router.refresh();
        }
      }));
    }
    return out;
  }

  function lessonSheet(lesson) {
    var p = paradaPorId(lesson.id) || paradaSuelta(lesson.id);
    UI.sheet([encargoLeccion(p, lesson, false)], {
      titulo: p.vecinoNombre ? 'Encargo de ' + p.vecinoNombre : 'Lección ' + p.num + ' · nivel ' + p.nivel,
      pie: pieLeccion(p, lesson)
    });
  }

  /* Por si se abre una parada sin la calle pintada (openNode desde fuera). */
  function paradaSuelta(id) {
    modeloActual = modelo();
    return paradaPorId(id);
  }

  function encargoReto(p, boss, enPanel) {
    var done = p.estado === 'hecho';
    return el('div', { class: 'ua-encargo ua-encargo--reto' }, [
      miniEscena(p, null, enPanel),
      el('div', { class: 'ua-encargo__fila' }, [
        el('span', { class: 'ua-encargo__icono', text: boss.icon }),
        el('div', { class: 'grow', style: { minWidth: '0' } }, [
          el('h3', { class: 'ua-encargo__h', text: boss.title }),
          el('p', { class: 'ua-encargo__nota', text: boss.subtitle })
        ])
      ]),
      el('p', { class: 'ua-encargo__nota', text: w.Personalize.mission(boss).brief || boss.brief }),
      el('div', { class: 'vj-chips' }, [
        chipV('+' + boss.xp + ' XP', 'xp', 'vj-chip--oro'),
        chipV('+' + boss.coins + ' monedas', 'moneda'),
        chipV('Fuera de la app', 'diana', 'ua-chip--morado'),
        done ? chipV('Superado', 'check', 'ua-chip--hecha') : null
      ]),
      el('div', { class: 'ua-sin-energia ua-sin-energia--aviso' }, [
        el('p', { text: '⚠️ Este reto se hace en el mundo real. Vuelve cuando lo hayas hecho y reporta el resultado: el mentor lo revisará.' })
      ]),
      el('p', { class: 'tiny t-center', text: w.Engine.levelInfo(boss.level).outcome })
    ]);
  }

  function pieReto(p, boss) {
    var done = p.estado === 'hecho';
    return [el('button', {
      class: 'vj-btn vj-btn--morado' + (done ? '' : ' vj-btn--grande'), type: 'button',
      text: done ? 'Ver mi reporte' : 'Aceptar el reto',
      onclick: function () { w.Sound.tap(); UI.closeSheet(); UI.Router.go('mission', { id: boss.id, boss: true }); }
    })];
  }

  function bossSheet(boss) {
    var p = paradaPorId(boss.id) || paradaSuelta(boss.id);
    var r = UI.sheet([encargoReto(p, boss, false)], { titulo: 'Reto real · nivel ' + boss.level, pie: pieReto(p, boss) });
    if (r && r.box) {
      r.box.classList.add('ua-hoja--reto');
      var tit = r.box.querySelector('.ua-hoja__titulo');
      if (tit) tit.classList.add('vj-letrero--oro');
    }
  }

  /* ------------------------- El panel (compu) ------------------------- */

  function pintaPanel(panel, M, aviso) {
    var hoyId = M.hoy ? M.hoy.id : null;
    var id = elegida || hoyId;
    var p = id ? paradaPorId(id) : null;
    if (!p || p.estado === 'cerrado') { p = M.hoy; elegida = null; }

    while (panel.firstChild) panel.removeChild(panel.firstChild);
    var cuerpo = el('div', { class: 'ua-panel__cuerpo' });
    var pie = el('div', { class: 'ua-panel__pie' });

    if (aviso) cuerpo.appendChild(aviso);

    if (p) {
      var esHoy = p.id === hoyId;
      cuerpo.appendChild(el('div', { class: 'ua-panel__k', text: esHoy
        ? 'Misión del día · ' + negocioCorto()
        : (p.tipo === 'reto' ? 'Reto real · nivel ' + p.nivel : 'Parada ' + p.num + ' · nivel ' + p.nivel) }));
      var botones;
      if (p.tipo === 'reto') {
        var boss = w.Engine.bossById(p.id);
        cuerpo.appendChild(encargoReto(p, boss, true));
        botones = pieReto(p, boss);
      } else {
        var lesson = w.Engine.lessonById(p.id);
        cuerpo.appendChild(encargoLeccion(p, lesson, true));
        botones = pieLeccion(p, lesson, true);
      }
      botones.forEach(function (b) { pie.appendChild(b); });
      if (!esHoy && hoyId) {
        pie.appendChild(el('button', {
          class: 'vj-btn vj-btn--fantasma vj-btn--chico', type: 'button', text: 'Volver a la de hoy',
          onclick: function () {
            w.Sound.tap();
            elegida = null;
            pintaPanel(panel, modeloActual || modelo(), panel.querySelector('.ua-aviso-juegos'));
            irAHoy();
          }
        }));
      }
    } else {
      /* todo hecho */
      cuerpo.appendChild(el('div', { class: 'ua-panel__k', text: 'Misión del día · ' + negocioCorto() }));
      cuerpo.appendChild(el('h3', { class: 'ua-encargo__h', text: '¡Terminaste la calle!' }));
      cuerpo.appendChild(el('p', { class: 'ua-encargo__nota', text: 'Sigue tu plan de 90 días' }));
      pie.appendChild(el('button', { class: 'vj-btn vj-btn--ok', type: 'button', text: 'Ver lo que lograste',
        onclick: function () { w.Sound.tap(); UI.Router.go('business'); } }));
    }

    var s = w.Store.state, goal = s.dailyGoal || 1;
    cuerpo.appendChild(el('div', { class: 'ua-panel__k', text: 'Hoy' }));
    cuerpo.appendChild(el('div', { class: 'ua-tiles' }, [
      el('div', { class: 'ua-tile' }, [
        el('span', { class: 'ua-tile__ico ua-tile__ico--oro', html: ico('xp') }),
        el('span', { class: 'ua-tile__t' }, [
          el('span', { text: (s.xpToday || 0) >= goal ? 'Meta diaria cumplida' : 'Meta diaria' }),
          metaBarra(s.xpToday || 0, goal, Math.max(0, Math.min(1, (s.xpToday || 0) / goal)), ' XP')
        ])
      ])
    ]));
    cuerpo.appendChild(el('div', { class: 'ua-panel__k', text: 'Tablero del barrio' }));
    modulos(true).forEach(function (m) { cuerpo.appendChild(m); });

    /* el pie va primero en el DOM (lo primero con el teclado) y la rejilla
       lo pone abajo, pegado: nunca hay que buscar el botón de jugar */
    panel.appendChild(pie);
    panel.appendChild(cuerpo);
  }

  UI.Router.register('home', render);
  w.HomeScreen = { openNode: openNode, irAHoy: irAHoy };
})(window, document);
