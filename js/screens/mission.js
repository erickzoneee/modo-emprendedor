/* ==========================================================================
   MISIÓN REAL — por pasos, en la esquina del vecino («La calle», v1.34.0)

   Cuatro pasos dentro de la misma pantalla (docs/plan-interfaz.md, 3.3):
     entrada  → el vecino (o Chispa) presenta el encargo, «Así lo revisa
                Chispa» y la bocina «Escuchar el desafío»;
     campo    → un campo por paso, con la voz del vecino (MISION_VOCES) o la
                de Chispa; LISTO nunca se desactiva (vacío dice SALTAR);
     revisión → Mentor.evaluate igual que antes, con la tabla de botones de
                siempre (ENTREGAR / PULIR / «Entregar de todas formas» /
                EDITAR / GUARDAR CAMBIOS) y cada respuesta con su lápiz;
     premio   → sustituye a la ventana de celebración de antes. La entrega
                se guarda al momento; las insignias esperan (UI.retenerAvisos)
                hasta «VOLVER A LA CALLE».
   Ruta, parámetros ({id} de lección o {id, boss:true}) y getMission() no
   cambian. Lo escrito y no entregado queda en memoria (borradores) mientras
   la app esté abierta: Store no cambia.
   ========================================================================== */
(function (w, d) {
  'use strict';

  var UI = w.UI, el = UI.el;

  /* Borradores en memoria del módulo: { [mision.id]: estado }. Viven mientras
     la app esté abierta; nunca se prometen para siempre. */
  var borradores = {};

  var COLORES = ['#d14e06', '#1376b0', '#239444', '#7e2fd1'];
  var SVG_ATRAS = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7" stroke="currentColor" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var SVG_LAPIZ = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 20l4.2-1L18.8 8.4a2 2 0 0 0 0-2.8l-.4-.4a2 2 0 0 0-2.8 0L5 15.8z" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linejoin="round"/><path d="M13.6 6.6l3.8 3.8" stroke="currentColor" stroke-width="2.4"/></svg>';

  function propio(o, k) { return !!o && typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k); }
  function ico(n) { return (w.IcoCalle && typeof w.IcoCalle.svg === 'function') ? w.IcoCalle.svg(n) : ''; }
  function quieto() { return !!(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function tactil() { return !!(w.matchMedia && w.matchMedia('(hover: none) and (pointer: coarse)').matches); }
  function suena(n) { try { if (w.Sound && typeof w.Sound[n] === 'function') w.Sound[n](); } catch (e) {} }

  function boton(clase, texto, fn) {
    var b = el('button', { type: 'button', class: clase, text: texto });
    b.addEventListener('click', function (e) { suena('tap'); fn(e); });
    return b;
  }

  /* «¿Dónde se juntan? (lugar real, grupo, evento)» → «¿Dónde se juntan?» */
  function corto(label) {
    var s = String(label || '').replace(/\s*\(.*$/, '').replace(/\?.*$/, '?').replace(/\s+[—–-]\s+.*$/, '');
    return s || String(label || '');
  }

  function getMission(params) {
    if (params.boss) {
      var b = w.Engine.bossById(params.id);
      if (!b) return null;
      return {
        id: b.id, boss: true, icon: b.icon, title: b.title, sub: b.subtitle,
        brief: b.brief, fields: b.fields, rubric: b.rubric,
        reward: { xp: b.xp, coins: b.coins }, dossier: b.dossier
      };
    }
    var lesson = w.Engine.lessonById(params.id);
    if (!lesson || !lesson.mission) return null;
    var m = lesson.mission;
    return {
      id: m.id, boss: false, icon: lesson.icon, title: m.title, sub: lesson.title,
      brief: m.brief, fields: m.fields, rubric: m.rubric,
      reward: m.reward, dossier: m.dossier
    };
  }

  /* El vecino de la misión: el que presenta su lección (intro.con). Los retos
     reales no tienen vecino: los acompaña Chispa en la plaza. */
  function vecinoDe(params, m) {
    if (m.boss) return null;
    var l = w.Engine.lessonById(params.id);
    var con = l && l.intro && l.intro.con;
    return (con && w.Elenco && w.Elenco.existe(con)) ? con : null;
  }

  function rinconDe(vecino) {
    var R = w.Barrio && w.Barrio.rincones, k;
    if (!vecino || !R) return 'plaza';
    for (k in R) if (propio(R, k) && R[k].vecino === vecino) return k;
    return 'plaza';
  }

  function vocesDe(m) {
    var V = w.MISION_VOCES;
    var v = propio(V, m.id) ? V[m.id] : null;
    if (!v || !w.Elenco || !w.Elenco.existe(v.quien)) return null;
    return v;
  }

  function nombreDe(quien) {
    if (quien && quien !== 'chispa' && w.Elenco) return w.Elenco.nombre(quien) || 'Chispa';
    return 'Chispa';
  }

  /* Misión no encontrada: el vacío de siempre, en voz de Chispa. */
  function pantallaError() {
    return el('div', { class: 'screen ua-mision-error' }, [
      el('h1', { class: 'vj-oculto', text: 'Misión real' }),
      UI.vacio('brujula', 'No encontré esta misión', 'Volvamos a la calle: ahí te espera la que sigue.',
        UI.btn('Volver a la calle', { variant: 'brand', onClick: function () { UI.Router.go('home', {}, 'back'); } }))
    ]);
  }

  /* ------------------------- La pantalla ------------------------- */

  function render(params) {
    params = params || {};
    var m = getMission(params);
    if (!m) return pantallaError();

    var saved = w.Store.state.missions[m.id];
    // El desafío se reescribe sobre el negocio del usuario ANTES de pintarlo.
    var P = w.Personalize.mission(m);
    var campos = P.fields || m.fields || [];
    var vecino = vecinoDe(params, m);
    var voces = vocesDe(m);
    var t = w.Venture.terms();

    /* El estado: el borrador en memoria si lo hay; si no, lo entregado. */
    var S = borradores[m.id];
    if (!S || S.n !== campos.length) {
      S = { n: campos.length, resp: {}, paso: 'entrada', i: 0, editando: false, tocado: false, silencio: false };
      if (saved && saved.answers) {
        campos.forEach(function (f) {
          if (saved.answers[f.key] != null) S.resp[f.key] = String(saved.answers[f.key]);
        });
      }
      if (saved && saved.done) { S.paso = 'revision'; S.silencio = true; }
    }

    function lleno(k) { return String(S.resp[k] || '').trim().length > 0; }
    function entregada() { var x = w.Store.state.missions[m.id]; return !!(x && x.done); }

    /* --- armazón --- */
    var root = el('div', { class: 'ua-mision', 'data-paso': S.paso });
    root.appendChild(el('h1', { class: 'vj-oculto', text: (m.boss ? 'Reto real: ' : 'Misión real: ') + m.title }));

    var salir = el('button', { type: 'button', class: 'vj-ficha vj-ficha--boton ua-msalir', 'aria-label': 'Salir de la misión', html: ico('x') });
    var camino = el('div', { class: 'vj-camino', role: 'progressbar', 'aria-label': 'Avance de la misión', 'aria-valuemin': '0' });
    var casillas = el('span', { class: 'vj-ficha ua-mcasillas', role: 'img', 'aria-label': 'Pasos contestados' });
    var fichaXp = el('span', { class: 'vj-ficha vj-ficha--xp', role: 'img', 'aria-label': 'En juego: ' + m.reward.xp + ' XP',
      html: ico('xp') + '<b>+' + m.reward.xp + '</b><small>XP</small>' });
    root.appendChild(el('header', { class: 'ua-mhud' }, [salir, camino, casillas, fichaXp]));

    var esc = null;
    try { esc = (w.Barrio && w.Barrio.escena) ? w.Barrio.escena(rinconDe(vecino), { quien: vecino, cara: 'happy' }) : null; }
    catch (e) { esc = null; }
    if (esc) esc.grupos(campos.length + 1);
    var letrero = el('div', { class: 'ua-mletrero', hidden: true });
    root.appendChild(el('div', { class: 'ua-msobre vj-escena', 'aria-hidden': 'true' }, [esc ? esc.node : null, letrero]));

    var placa = el('span', { class: 'vj-dialogo__placa', 'aria-hidden': 'true' });
    var fantasma = el('span', { class: 'vj-dialogo__fantasma', 'aria-hidden': 'true' });
    var ve = el('span', { class: 'vj-dialogo__ve', 'aria-hidden': 'true' });
    var leido = el('span', { class: 'vj-oculto' });
    var dialogo = el('section', { class: 'vj-dialogo', 'data-quien': 'chispa', 'aria-live': 'polite' },
      [placa, el('p', { class: 'vj-dialogo__t' }, [fantasma, ve, leido])]);
    var caja = el('div', { class: 'ua-mcaja' });
    var lado = el('div', { class: 'ua-mlado' }, [dialogo, caja]);
    root.appendChild(lado);

    /* El brief: el local ya personalizado; si la IA trae uno mejor, se cambia
       solo (estado «cargando»: mientras tanto se ve el local). */
    var briefEl = el('p', { class: 'ua-mnota__brief', text: S.brief || P.brief || m.brief });
    w.Personalize.upgrade(w.Personalize.missionAI(m), function (txt) {
      S.brief = txt;
      briefEl.textContent = txt;
    });

    function leerDesafio() {
      var partes = [m.title, briefEl.textContent];
      if (P.porque) partes.push('Por qué esto ahora: ' + P.porque);
      campos.forEach(function (f, i) { partes.push('Campo ' + (i + 1) + ': ' + f.label); });
      return partes;
    }

    /* --- quién habla: la caja de diálogo, con su letra que se escribe --- */
    var tecla = null;
    function di(quien, texto, cara) {
      quien = (quien && quien !== 'chispa' && w.Elenco && w.Elenco.existe(quien)) ? quien : 'chispa';
      dialogo.setAttribute('data-quien', quien);
      placa.textContent = nombreDe(quien);
      fantasma.textContent = texto;
      leido.textContent = nombreDe(quien) + ': ' + texto;
      if (esc && quien === 'chispa') esc.chispa(cara || 'happy');
      if (tecla) { w.clearTimeout(tecla); tecla = null; }
      if (quieto() || d.hidden) { ve.textContent = texto; return; }
      var i = 0;
      (function paso() {
        if (d.hidden || (i > 0 && !root.isConnected)) { ve.textContent = texto; return; }
        i = Math.min(texto.length, i + 2);
        ve.textContent = texto.slice(0, i);
        if (i < texto.length) tecla = w.setTimeout(paso, /[.,:;?!]/.test(texto.charAt(i - 1)) ? 70 : 16);
      })();
    }

    /* --- el marcador de la misión: camino y casillas --- */
    function hechos() {
      var N = campos.length + 1;
      if (S.paso === 'entrada') return 0;
      if (S.paso === 'revision') return campos.length;
      if (S.paso === 'premio') return N;
      return S.i;
    }
    function pintaCasillas() {
      var cs = el('span', { class: 'vj-casillas' });
      var n = 0;
      campos.forEach(function (f, i) {
        var ok = lleno(f.key);
        if (ok) n++;
        cs.appendChild(el('i', { class: 'vj-casilla' + (ok ? ' is-hecho' : ''), style: { '--c': COLORES[i % COLORES.length] }, text: ok ? '✓' : String(i + 1) }));
      });
      UI.clear(casillas);
      casillas.appendChild(cs);
      casillas.setAttribute('aria-label', 'Pasos contestados: ' + n + ' de ' + campos.length);
    }
    function pintaHud() {
      var N = campos.length + 1, h = hechos(), k;
      UI.clear(camino);
      camino.appendChild(el('div', { class: 'vj-camino__calle' }, [
        el('span', { class: 'vj-camino__hecho', style: { transform: 'scaleX(' + (h / N) + ')' } })
      ]));
      for (k = 1; k < N; k++) {
        camino.appendChild(el('span', { class: 'vj-camino__parada' + (k <= h ? ' is-llegada' : ''),
          style: { left: 'calc(.8rem + (100% - 1.6rem) * ' + (k / N) + ')' } }));
      }
      camino.appendChild(el('span', { class: 'vj-camino__meta' }));
      var ficha = el('span', { class: 'vj-camino__ficha' });
      try { if (w.Mascot && w.Mascot.node) ficha.appendChild(w.Mascot.node('happy')); } catch (e) {}
      camino.appendChild(el('div', { class: 'vj-camino__va', style: { transform: 'translateX(' + (100 * h / N) + '%)' } }, [ficha]));
      camino.setAttribute('aria-valuemax', String(N));
      camino.setAttribute('aria-valuenow', String(h));
      pintaCasillas();
      if (esc) esc.focos(h);
    }

    /* --- moverse entre pasos --- */
    function ir(paso, i) {
      S.paso = paso;
      if (typeof i === 'number') S.i = i;
      if (S.tocado) borradores[m.id] = S;
      pinta();
    }
    function enfoca(n) {
      // En teléfono no: abrir el teclado solo, sin pedirlo, estorba.
      if (!n || tactil()) return;
      w.setTimeout(function () { if (n.isConnected) { try { n.focus({ preventScroll: true }); } catch (e) { n.focus(); } } }, 60);
    }
    function pinta() {
      UI.clear(caja);
      UI.clear(letrero);
      letrero.hidden = true;
      root.setAttribute('data-paso', S.paso);
      if (esc) { esc.reacciona('calma'); esc.pon(vecino, 'reposo'); }
      pintaHud();
      if (S.paso === 'campo') pasoCampo();
      else if (S.paso === 'revision') pasoRevision();
      else if (S.paso === 'premio') pasoPremio();
      else pasoEntrada();
      lado.scrollTop = 0;
      caja.scrollTop = 0;
    }

    /* ---------- 1. entrada ---------- */
    function pasoEntrada() {
      S.paso = 'entrada';
      root.setAttribute('data-paso', 'entrada');
      var linea = m.boss
        ? 'Hazlo primero en la vida real con ' + t.tuProducto + '. Después regresa y repórtalo aquí con datos concretos: lo reviso y te digo qué falta.'
        : (voces && voces.entrada) || ('Contesta con datos reales de ' + t.negocio + '. Entre más concreto, mejor te puedo ayudar.');
      di(m.boss ? 'chispa' : (voces ? voces.quien : 'chispa'), linea, m.boss ? 'think' : 'happy');

      var lista = el('ol', { class: 'vj-nota__lista' });
      campos.forEach(function (f, i) {
        var ok = lleno(f.key);
        lista.appendChild(el('li', { class: 'vj-obj' + (ok ? ' is-hecho' : '') }, [
          el('span', { class: 'vj-obj__s', 'aria-hidden': 'true', text: ok ? '✓' : String(i + 1) }),
          el('span', { text: corto(f.label) })
        ]));
      });
      caja.appendChild(el('div', { class: 'ua-marriba ua-marriba--der' }, [
        el('div', { class: 'vj-nota ua-mnota' }, [
          entregada() ? null : el('span', { class: 'vj-nota__nueva', text: '¡Nueva!' }),
          el('span', { class: 'vj-nota__tag', text: m.boss ? 'Reto real' : 'Misión real' + (vecino ? ' · de ' + nombreDe(vecino) : '') }),
          el('h2', { class: 'vj-nota__t', text: m.title }),
          briefEl,
          P.porque ? el('p', { class: 'ua-mnota__porque' }, [el('b', { text: '¿Por qué esto ahora? ' }), P.porque]) : null,
          lista,
          el('p', { class: 'vj-nota__premio', text: entregada()
            ? 'Ya la entregaste: puedes editarla cuando quieras.'
            : 'Premio: +' + m.reward.xp + ' XP y ' + m.reward.coins + ' monedas' })
        ])
      ]));

      // Los criterios se anuncian ANTES de escribir, con su valor en puntos:
      // así la calificación nunca aparece como una sorpresa.
      var puntos = m.rubric.length ? Math.round(100 / m.rubric.length) : 0;
      caja.appendChild(el('section', { class: 'ua-mprevia' }, [
        el('h2', { class: 'ua-h', text: 'Así lo revisa Chispa' }),
        el('div', { class: 'ua-rubrica' }, m.rubric.map(function (r) {
          return el('div', { class: 'ua-rub is-previa' }, [
            el('span', { class: 'ua-rub__s', 'aria-hidden': 'true', text: '+' + puntos }),
            el('span', { class: 'ua-rub__t', text: r.label })
          ]);
        })),
        el('p', { class: 'ua-mprevia__p', text: 'Cada criterio cumplido suma ' + puntos + ' puntos. Necesitas ' +
          w.Mentor.PASS_MARK + ' de 100 para entregarla.' })
      ]));

      var pie = el('div', { class: 'vj-fila ua-mpie' });
      var hablar = (w.Speech && w.Speech.supported() && w.Store.state.settings.speech !== false)
        ? w.Speech.button(leerDesafio, { text: 'Escuchar el desafío', label: 'Escuchar el desafío' }) : null;
      if (hablar) {
        hablar.classList.add('vj-btn', 'vj-btn--sec', 'vj-btn--icono', 'ua-mbocina');
        if (hablar.lastChild && hablar.lastChild !== hablar.firstChild) hablar.lastChild.className = 'vj-oculto';
        pie.appendChild(hablar);
      }
      var empezar = boton('vj-btn vj-btn--grande vj-late', campos.some(function (f) { return lleno(f.key); }) ? 'Seguir' : 'Empezar',
        function () { ir('campo', 0); });
      pie.appendChild(empezar);
      caja.appendChild(pie);
      enfoca(empezar);
    }

    /* ---------- 2. un campo por paso ---------- */
    function pasoCampo() {
      var f = campos[S.i];
      if (!f) { revisar(); return; }
      var idT = 'ua-mcampo-t-' + S.i;
      caja.appendChild(el('div', { class: 'ua-marriba ua-tarea' }, [
        el('span', { class: 'ua-tarea__k' }, [m.boss ? 'Reto real · ' : 'Misión real · ',
          el('em', { text: 'paso ' + (S.i + 1) + ' de ' + campos.length })]),
        el('h2', { id: idT, text: f.label })
      ]));

      /* El vecino pregunta con su voz; si no tiene línea para este campo
         (p. ej. la personalización trajo otro key), pregunta Chispa. */
      var linea = (voces && voces.campos && propio(voces.campos, f.key)) ? voces.campos[f.key] : null;
      di(linea ? voces.quien : 'chispa', linea || ('Cuéntame: ' + f.label), 'think');

      /* Si hay ejemplo, va abajo en su nota «Un ejemplo»: el campo lleva una
         ayuda neutra para no leer la misma frase dos veces. */
      var ayuda = f.ph ? 'Escríbelo aquí…' : '';
      var input;
      if (f.type === 'area') {
        input = el('textarea', { class: 'ua-campo__in', placeholder: ayuda, rows: '4' });
      } else if (f.type === 'num') {
        input = el('input', { class: 'ua-campo__in', type: 'number', inputmode: 'decimal', placeholder: '0' });
      } else {
        input = el('input', { class: 'ua-campo__in', type: 'text', placeholder: ayuda });
      }
      input.setAttribute('aria-labelledby', idT);
      input.value = S.resp[f.key] || '';
      /* Contestar hablando; en los campos de número no: nadie dicta
         "cuatrocientos cincuenta". */
      var mic = (f.type !== 'num' && w.Captura && w.Captura.micro) ? w.Captura.micro(input) : null;
      caja.appendChild(el('div', { class: 'ua-campo' + (f.type === 'area' ? ' ua-campo--area' : '') }, [input, mic]));

      if (f.ph) {
        caja.appendChild(el('div', { class: 'ua-ideas' }, [
          el('p', { class: 'ua-idea' }, [el('b', { text: 'Un ejemplo: ' }), f.ph])
        ]));
      }

      function guarda() {
        var v = input.value;
        if (v !== (S.resp[f.key] || '')) {
          S.resp[f.key] = v;
          S.tocado = true;
          borradores[m.id] = S;
        }
      }
      var pie = el('div', { class: 'vj-fila ua-mpie' });
      var atras = boton('vj-btn vj-btn--sec vj-btn--icono', '', function () {
        guarda();
        if (S.i > 0) ir('campo', S.i - 1);
        else ir(entregada() ? 'revision' : 'entrada');
      });
      atras.innerHTML = SVG_ATRAS + '<span class="vj-oculto">' + (S.i > 0 ? 'Paso anterior' : 'Volver') + '</span>';
      // LISTO nunca se desactiva: vacío dice SALTAR y deja seguir.
      var listo = boton('vj-btn vj-btn--ok vj-btn--grande ua-mlisto', '', siguiente);
      function rotula() { listo.textContent = input.value.trim() ? 'Listo' : 'Saltar'; }
      function siguiente() {
        guarda();
        suena('tap');
        if (S.i < campos.length - 1) ir('campo', S.i + 1);
        else revisar();
      }
      input.addEventListener('input', function () { guarda(); rotula(); pintaCasillas(); });
      if (input.tagName === 'INPUT') {
        input.addEventListener('keydown', function (e) {
          if ((e.key === 'Enter' || e.keyCode === 13) && !e.isComposing) { e.preventDefault(); siguiente(); }
        });
      }
      /* Teléfono: el pie no es pegajoso (el teclado de iOS no cambia dvh y lo
         taparía); al enfocar se desplaza para que campo y botón se vean. */
      input.addEventListener('focus', function () {
        if (!w.visualViewport) return;
        w.setTimeout(function () { try { pie.scrollIntoView({ block: 'nearest' }); } catch (e) {} }, 350);
      });
      rotula();
      pie.appendChild(atras);
      pie.appendChild(listo);
      caja.appendChild(pie);
      enfoca(input);
    }

    function revisar() {
      var hay = campos.some(function (f) { return lleno(f.key); });
      if (!hay) {
        UI.toast('Llena al menos un campo para que pueda revisarlo', 'red', '✍️');
        ir('campo', 0);
        return;
      }
      S.silencio = false;
      ir('revision');
    }

    /* ---------- 3. revisión ---------- */
    function pasoRevision() {
      var silent = !!S.silencio;
      S.silencio = false;
      var answers = {};
      campos.forEach(function (f) { answers[f.key] = String(S.resp[f.key] || '').trim(); });
      var ev = w.Mentor.evaluate(m, answers);
      var b = ev.breakdown;
      var pasa = ev.score >= b.passMark;
      var already = entregada();
      var titulo = ev.verdict.title + (/[.!?]$/.test(ev.verdict.title) ? ' ' : '. ');

      if (already && !S.editando) di('chispa', 'Esta ya la entregaste. ' + titulo + ev.verdict.text + ' Si quieres, la editas.', ev.verdict.mood);
      else di('chispa', titulo + ev.verdict.text, ev.verdict.mood);
      if (esc && pasa && !silent) { esc.pon(vecino, 'acierto'); esc.onda(); esc.reacciona('festeja'); }

      caja.appendChild(el('div', { class: 'ua-marriba ua-tarea' }, [
        el('span', { class: 'ua-tarea__k' }, ['Revisión de Chispa · ', el('em', { text: m.boss ? 'reto real' : 'misión real' })]),
        el('h2', { text: m.title })
      ]));

      var n = el('b', { class: 'ua-mpuntos__n', text: silent || quieto() ? String(ev.score) : '0' });
      var puntaje = el('div', { class: 'ua-mpuntos' + (pasa ? ' is-pasa' : '') }, [
        n, el('span', { text: 'de 100' }),
        el('small', { text: pasa ? 'Ya se puede entregar' : 'Para entregarla: ' + b.passMark })
      ]);
      caja.appendChild(puntaje);
      if (!silent && !quieto()) w.setTimeout(function () { w.FX.count(n, 0, ev.score, 900); }, 120);

      var pts = b.perCriterion;
      caja.appendChild(el('div', { class: 'ua-rubrica' }, ev.results.map(function (r, i) {
        return el('div', { class: 'ua-rub' + (silent ? '' : ' is-sale') + (r.ok ? '' : ' is-pulir'), style: { '--t': (i * 0.3) + 's' } }, [
          el('span', { class: 'ua-rub__s', 'aria-hidden': 'true', text: '+' + pts }),
          el('span', { class: 'ua-rub__t' }, [
            el('span', { class: 'vj-oculto', text: r.ok ? 'Cumplido: ' : 'Por pulir: ' }),
            r.label,
            el('small', { text: (r.ok ? '¡Cumplido! ' : 'Por pulir · arreglarlo suma ' + pts + '. ') + (r.note || '') })
          ])
        ]);
      })));

      caja.appendChild(scoreCard(ev));

      if (ev.improved && ev.improved.template) {
        caja.appendChild(el('section', { class: 'ua-mplantilla' }, [
          el('h3', { class: 'ua-h', text: 'Plantilla sugerida' }),
          el('p', { class: 'ua-mplantilla__t', text: ev.improved.template }),
          boton('vj-btn vj-btn--sec vj-btn--chico', 'Copiar', function () { UI.copy(ev.improved.template); })
        ]));
      }

      /* Lo que escribió, renglón por renglón, con un lápiz que lleva a su paso.
         No se inventa qué criterio sale de qué campo: el mentor revisa todo junto. */
      var libreta = el('section', { class: 'ua-mrespuestas' }, [el('h3', { class: 'ua-h', text: 'Lo que escribiste' })]);
      campos.forEach(function (f, i) {
        var v = String(S.resp[f.key] || '').trim();
        var lapiz = el('button', { type: 'button', class: 'vj-btn vj-btn--sec vj-btn--icono ua-renglon__lapiz',
          'aria-label': 'Editar: ' + corto(f.label), html: SVG_LAPIZ });
        lapiz.addEventListener('click', function () {
          suena('tap');
          if (already) S.editando = true;
          ir('campo', i);
        });
        libreta.appendChild(el('div', { class: 'ua-renglon' }, [
          el('span', { class: 'ua-renglon__t' }, [corto(f.label),
            el('span', { class: 'ua-renglon__p' + (v ? '' : ' is-vacio'), text: v || 'Sin contestar' })]),
          lapiz
        ]));
      });
      caja.appendChild(libreta);

      /* Los botones, según el caso (plan 3.3) */
      var pie = el('div', { class: 'ua-mpie ua-mpie--col' });
      var principal;
      if (already && !S.editando) {
        principal = boton('vj-btn vj-btn--sec', 'Editar', function () { S.editando = true; ir('campo', 0); });
        pie.appendChild(el('div', { class: 'vj-fila' }, [principal, boton('vj-btn', 'Volver a la calle', vete)]));
      } else if (already) {
        principal = boton('vj-btn vj-btn--ok vj-btn--grande', 'Guardar cambios', function () { entregar(answers, ev, true); });
        pie.appendChild(principal);
        pie.appendChild(boton('vj-btn vj-btn--sec', 'Volver a la calle', function () { salirConAviso(); }));
      } else if (pasa) {
        principal = boton('vj-btn vj-btn--ok vj-btn--grande', 'Entregar (+' + m.reward.xp + ' XP)', function () { entregar(answers, ev, false); });
        pie.appendChild(principal);
        pie.appendChild(boton('vj-btn vj-btn--sec', 'Pulir', function () { ir('campo', 0); }));
        pie.appendChild(el('p', { class: 'ua-mpie__nota', text: m.dossier ? 'Se guarda en tu expediente.' : 'Se guarda en tu libreta.' }));
      } else {
        pie.appendChild(el('p', { class: 'ua-maviso', text: 'Pule los criterios marcados y vuelve a pedirme revisión. Necesitas ' +
          b.passMark + ' puntos para entregarla: no por exigencia, sino porque debajo de eso todavía no te sirve para vender.' }));
        principal = boton('vj-btn vj-btn--morado vj-btn--grande', 'Pulir', function () { ir('campo', 0); });
        pie.appendChild(principal);
        pie.appendChild(boton('vj-btn vj-btn--fantasma', 'Entregar de todas formas', function () { entregar(answers, ev, false); }));
      }
      caja.appendChild(pie);

      if (!silent) {
        if (ev.score >= 70) { suena('correct'); try { w.FX.burst(puntaje, { count: 22 }); } catch (e) {} }
        else suena('alert');
      }
      enfoca(principal);
    }

    /* ---------- entrega ---------- */
    function entregar(answers, ev, already) {
      // Las insignias y ascensos que encole Engine esperan al premio.
      UI.retenerAvisos();
      var first = w.Engine.completeMission(m.id, answers, ev, m.dossier);

      // Lo que acaba de escribir pasa al nivel 2 del perfil: a partir de ahora el
      // mentor lo da por sabido, los desafíos lo usan y el plan se recalcula.
      try {
        w.Venture.absorb(m.boss ? 'reto-real' : 'mision', answers, {
          id: m.id, dossier: m.dossier, title: m.title,
          score: ev.score, boss: !!m.boss
        });
      } catch (e) { console.warn('[venture] no se pudo absorber la misión:', e); }

      delete borradores[m.id];
      S.tocado = false;
      S.editando = false;

      if (first) {
        w.Engine.addXP(m.reward.xp);
        w.Engine.addCoins(m.reward.coins);
        suena('complete');
        try { w.FX.celebrate(); } catch (e) {}
        ir('premio');
      } else {
        UI.soltarAvisos();
        UI.toast('Cambios guardados', 'green', '💾');
        suena('coin');
        if (!already) { UI.Router.go('home', {}, 'back'); return; }
        S.silencio = true;
        ir('revision');
      }
    }

    /* ---------- 4. premio ---------- */
    function pasoPremio() {
      letrero.appendChild(el('span', { class: 'vj-letrero vj-letrero--oro is-salta', text: m.boss ? '¡Reto superado!' : '¡Misión cumplida!' }));
      letrero.hidden = false;
      if (esc) { esc.reacciona('fiesta'); esc.pon(vecino, 'acierto'); esc.onda(); }
      di('chispa', m.boss ? '¡Chispas! Lo llevaste al mundo real. Eso ya nadie te lo quita.' : '¡Chispas! Eso ya pasó en el mundo real. Lo hiciste tú.', 'party');

      var chipXp = el('span', { class: 'vj-chip vj-chip--oro', html: ico('xp') }, ['+' + m.reward.xp + ' XP']);
      var chipMon = el('span', { class: 'vj-chip vj-chip--oro', html: ico('moneda') }, ['+' + m.reward.coins]);
      chipMon.setAttribute('aria-label', '+' + m.reward.coins + ' monedas');
      var volver = boton('vj-btn vj-btn--grande', 'Volver a la calle', vete);
      caja.appendChild(el('div', { class: 'ua-premio' }, [
        /* «¡Misión cumplida!» ya lo dice el letrero de arriba: en la tarjeta van los premios */
        el('h2', { class: 'ua-premio__t', text: m.title }),
        el('div', { class: 'ua-premio__fila' }, [chipXp, chipMon,
          m.dossier ? el('span', { class: 'vj-chip ua-chip--morado', html: ico('libreta') }, ['Guardado en tu expediente']) : null]),
        el('p', { class: 'ua-premio__guarda', text: m.boss
          ? 'Acabas de hacer algo que la mayoría nunca hace: llevarlo al mundo real. Eso es lo que separa un curso de un negocio.'
          : 'Ya forma parte de tu expediente. Puedes editarlo cuando quieras.' }),
        el('div', { class: 'vj-fila ua-mpie' }, [volver])
      ]));
      if (!quieto()) {
        w.setTimeout(function () {
          try { w.FX.gain(chipXp, '+' + m.reward.xp + ' XP'); w.FX.gain(chipMon, '+' + m.reward.coins); } catch (e) {}
        }, 500);
      }
      enfoca(volver);
    }

    /* ---------- salir ---------- */
    function vete() {
      if (tecla) { w.clearTimeout(tecla); tecla = null; }
      UI.soltarAvisos();
      UI.Router.go('home', {}, 'back');
    }
    function salirConAviso() {
      if (S.paso !== 'premio' && S.tocado) {
        UI.confirm({
          title: '¿Sales de la misión?',
          text: 'Lo que escribiste te espera aquí mientras no cierres la app.',
          ok: 'Salir', cancel: 'Seguir aquí', mood: 'think'
        }).then(function (si) { if (si) vete(); });
      } else {
        vete();
      }
    }
    salir.addEventListener('click', function () { suena('tap'); salirConAviso(); });

    /* La guirnalda se mide contra la escena ya colgada, y otra vez si cambia la ventana. */
    function alMedir() {
      if (!root.isConnected) { w.removeEventListener('resize', alMedir); return; }
      if (esc) esc.guirnalda();
    }
    w.setTimeout(alMedir, 40);
    w.addEventListener('resize', alMedir);

    pinta();
    return root;
  }

  /* ------------------------- De dónde sale la nota ------------------------- */

  function scoreRow(k, v, hint, strong) {
    return el('div', { class: 'score-row' + (strong ? ' is-total' : '') }, [
      el('span', { class: 'score-row__k' }, [
        el('span', { text: k }),
        hint ? el('span', { class: 'score-row__hint', text: hint }) : null
      ]),
      el('span', { class: 'score-row__v', text: v })
    ]);
  }

  /** Muestra el cálculo completo: la nota nunca debe sentirse arbitraria. */
  function scoreCard(ev) {
    var b = ev.breakdown;
    var card = el('section', { class: 'score-card ua-mcuenta' });

    card.appendChild(el('h3', { class: 'ua-h', text: 'Cómo se calcula esta nota' }));

    var rows = el('div');
    rows.appendChild(scoreRow(
      'Criterios cumplidos',
      b.passed + ' de ' + b.total,
      b.total ? 'cada uno vale ' + b.perCriterion + ' puntos' : null
    ));
    if (b.bonus) {
      rows.appendChild(scoreRow('Bono por desarrollo', '+' + b.bonus,
        'escribiste más de ' + b.deepAt + ' palabras'));
    }
    if (b.brevity < 0) {
      rows.appendChild(scoreRow('Penalización por brevedad', String(b.brevity),
        'solo ' + UI.count(b.words, 'palabra', 'palabras') + '; el mínimo son ' + b.shortAt));
    } else if (b.brevity > 0) {
      // El "-15" tiene suelo: aquí no restó, sostuvo la nota en el mínimo.
      rows.appendChild(scoreRow('Nota mínima', String(b.floor),
        'ningún intento baja de ' + b.floor + ' puntos'));
    }
    rows.appendChild(scoreRow('Tu nota', ev.score + ' / 100', null, true));
    card.appendChild(rows);

    // Qué falta exactamente y cuánto sube arreglarlo
    if (ev.score < b.passMark) {
      var faltan = b.passMark - ev.score;
      var criterios = b.perCriterion ? Math.ceil(faltan / b.perCriterion) : 1;
      card.appendChild(el('div', { class: 'score-note score-note--warn' }, [
        el('b', { text: 'Para entregarla necesitas ' + b.passMark + '.' }),
        ' Te faltan ' + faltan + ' puntos: con ' +
        UI.count(Math.min(criterios, b.missing.length || criterios), 'criterio', 'criterios') +
        ' más de los marcados arriba ya la entregas.'
      ]));
    } else if (b.missing.length) {
      card.appendChild(el('div', { class: 'score-note' }, [
        el('b', { text: 'Ya puedes entregarla.' }),
        ' Si arreglas ' + UI.count(b.missing.length, 'criterio pendiente', 'criterios pendientes') +
        ' subes hasta ' + Math.min(100, ev.score + b.missing.length * b.perCriterion) + '.'
      ]));
    } else {
      card.appendChild(el('div', { class: 'score-note score-note--ok' }, [
        el('b', { text: 'Cumpliste todos los criterios.' }),
        ' No hay nada que corregir.'
      ]));
    }

    return card;
  }

  UI.Router.register('mission', render);
})(window, document);
