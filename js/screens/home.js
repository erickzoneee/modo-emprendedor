/* ==========================================================================
   HOME — mapa de la ruta del emprendedor
   ========================================================================== */
(function (w, d) {
  'use strict';

  var UI = w.UI, el = UI.el, C = w.CONFIG;
  var WAVE = [0, 42, 66, 42, 0, -42, -66, -42];

  function render() {
    var root = el('div', { class: 'screen home' });
    var ps = w.Engine.pathState();

    // Encabezado de la pantalla para lectores de pantalla: visualmente el
    // título lo da el mapa, pero la jerarquía tiene que existir igual.
    root.appendChild(el('h1', { class: 'sr-only', text: 'Tu ruta de emprendimiento' }));

    /* La tarjeta de «el nivel 1 ahora se juega», antes que todo lo demás:
       es una noticia, y solo sale una vez. Casi siempre es null. */
    var aviso = avisoJuegos(ps, root);
    if (aviso) root.appendChild(aviso);

    /* El orden de estas tres tarjetas depende del negocio: quien todavía está
       definiendo su idea necesita el perfil delante; quien ya vende necesita
       la tarea del día. Lo decide js/core/persona.js, y si no hay nada que
       decidir devuelve la lista tal cual. Se reordena, nunca se filtra. */
    var MODULOS = [
      { id: 'venture', build: ventureStrip },
      { id: 'plan',    build: planSemana },
      { id: 'daily',   build: dailyCard },
      { id: 'weekly',  build: weeklyStrip }
    ];
    var orden = w.Persona ? w.Persona.ordenPanel(MODULOS) : MODULOS;
    orden.forEach(function (m) { root.appendChild(m.build()); });

    var currentLevel = -1;
    var container = el('div', { class: 'col', style: { gap: '0' } });

    ps.forEach(function (item, i) {
      if (item.node.level !== currentLevel) {
        currentLevel = item.node.level;
        container.appendChild(unitHeader(currentLevel));
      }
      container.appendChild(nodeRow(item, i));
      if (i < ps.length - 1 && ps[i + 1].node.level === currentLevel) {
        // El tramo sabe qué une: por eso puede pintarse como recorrido o
        // como camino por recorrer en vez de como dos puntos grises.
        container.appendChild(connector(i, item, ps[i + 1]));
      }
    });

    root.appendChild(container);

    /* El anuncio de la Ruta va al final del mapa, debajo de todo. Devuelve
       null casi siempre —sin red configurada, con Impulso, sin haber
       contestado o en la primera lección— y entonces esto no existe. */
    if (w.Anuncios) {
      var anuncio = w.Anuncios.bloque('ruta');
      if (anuncio) root.appendChild(anuncio);
    }

    root.appendChild(finale(ps));

    /* La pregunta de los anuncios, una sola vez y en el sitio más tranquilo
       que tiene la app: la Ruta, recién vuelto de una lección. No en el
       arranque, que ya tiene saludo y aviso de respaldo, y no dentro de la
       celebración, que es de él y no de esto. */
    pedirConsentimientoUnaVez();

    return root;
  }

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
     hecho alguna de ellas no tiene por qué enterarse sola —tendría que volver
     a una lección terminada y tocar «Repasar»—, así que Chispa se lo cuenta
     una vez, aquí arriba.

     LAS TRES REGLAS
     · Mientras ninguna lección tenga `intro`, esto no existe: ni tarjeta ni
       marca en el guardado. La app publicada hoy no nota nada.
     · A quien empieza no le sale nunca. La primera vez que el mapa se pinta
       con lecciones convertidas, si no ha hecho ninguna de ellas se apunta la
       marca en silencio: para esa persona no hay «ahora», siempre fue así. Y
       como la marca ya está, tampoco le sale después de su primera lección.
     · Quien sí tenía alguna hecha la ve hasta que toca algo: «Jugar la
       primera» o la ✕. Es una tarjeta que se queda en su sitio, no una
       ventana que haya que cerrar para seguir usando la Ruta.

     La marca vive en `settings` y no en el emprendimiento: es de la persona,
     y registrar otra idea no tiene que volver a contarle la noticia. No hace
     falta darla de alta en store.js: el guardado conserva las claves que no
     conoce (merge(), store.js). */

  var MARCA_JUEGOS = 'juegosAvisado';

  /** Las paradas de la ruta que son lecciones convertidas, en el orden del mapa. */
  function convertidas(ps) {
    return ps.filter(function (x) {
      return x.node.kind === 'lesson' && x.node.data && !!x.node.data.intro;
    });
  }

  function avisoJuegos(ps, root) {
    var conv = convertidas(ps);
    if (!conv.length) return null;

    var s = w.Store.state;
    if (s.settings && s.settings[MARCA_JUEGOS]) return null;

    function apuntar() {
      w.Store.set(function (st) { st.settings[MARCA_JUEGOS] = true; }, 'ui');
    }

    var alguna = conv.some(function (x) { return x.state === 'done'; });
    if (!alguna) { apuntar(); return null; }

    /* «La primera» es la primera que se juega, en el orden de la ruta. Con el
       nivel 1 entero convertido es n1-01. No puede estar cerrada: para haber
       hecho una convertida hubo que pasar por todas las de antes, o empezar
       la ruta más adelante, y eso deja abiertas las anteriores. */
    var primera = conv[0].node.id;

    var card = el('section', {
      class: 'card card--tight',
      'aria-label': 'Novedad en tu ruta',
      style: { position: 'relative' }
    });

    /** `moverFoco`: con la ✕, el foco pasa a lo siguiente de la pantalla,
        porque borrar la tarjeta con el foco dentro lo tiraría al principio.
        Con «Jugar la primera» no: ahí se abre la ficha de la lección, y el
        foco no tiene que irse detrás de ella. */
    function quitar(moverFoco) {
      var conFoco = card.contains(d.activeElement);
      apuntar();
      if (card.parentNode) card.parentNode.removeChild(card);
      if (moverFoco && conFoco) {
        var sig = root.querySelector('button');
        if (sig) sig.focus();
      }
    }

    // El hueco de la derecha es para la ✕, y solo en esta fila: sin él el
    // globo pasaría por debajo; en toda la tarjeta descentraría el botón.
    card.appendChild(el('div', { style: { paddingRight: '36px' } }, [
      UI.chispaDice('celebrando', [
        el('div', { class: 'small', style: { fontWeight: '800' }, text: 'El nivel 1 ahora se juega.' }),
        el('div', { class: 'small', text: 'Las mismas lecciones, con los vecinos del barrio. ¿Va de nuez?' })
      ])
    ]));

    card.appendChild(el('div', { style: { marginTop: '10px' } }, [
      UI.btn('Jugar la primera', {
        variant: 'brand',
        onClick: function () { quitar(false); openNode(primera); }
      })
    ]));

    // La ✕ de siempre (la de las hojas y las pantallas), con un nombre que
    // diga qué cierra: «Cerrar» a secas, en mitad de la Ruta, no se entiende.
    var cerrar = UI.closeBtn(function () { quitar(true); });
    cerrar.type = 'button';
    cerrar.setAttribute('aria-label', 'Cerrar la novedad');
    cerrar.style.position = 'absolute';
    cerrar.style.top = '4px';
    cerrar.style.right = '4px';
    card.appendChild(cerrar);

    return card;
  }

  /* ------------------------- El plan de la semana -------------------------

     Tres cosas y el porqué de cada una. El porqué es lo que la hace valer lo
     que cuesta: una lista de pendientes la hace cualquiera, y se pospone
     igual de fácil.

     Solo con Impulso. `Plan.semana()` devuelve null si no lo tiene, y esa es
     la única puerta — aquí no se comprueba nada más, para que no haya dos
     sitios que puedan decir cosas distintas. Quien no lo tiene ve la
     invitación pequeña justo debajo del mapa, no aquí: enseñar el plan
     tapado sería enseñarlo.
     ------------------------------------------------------------------------ */

  function planSemana() {
    var p = w.Plan ? w.Plan.semana() : null;
    if (!p || !p.tareas.length) return el('span', { style: { display: 'none' } });

    var card = el('div', { class: 'card' });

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
    p.tareas.forEach(function (tarea, i) {
      lista.appendChild(filaPlan(tarea, i + 1));
    });
    card.appendChild(lista);

    card.appendChild(el('div', { style: { marginTop: '12px' } }, [
      UI.pbar(w.Plan.progreso(p), todas ? 'green' : 'brand', true)
    ]));

    card.appendChild(el('div', { class: 'tiny', style: { textTransform: 'none', letterSpacing: '0', marginTop: '8px' },
      text: 'Se actualiza sola cuando avanzas. Si esta semana no puedes, la muevo.' }));

    return card;
  }

  /** Lo que dice Chispa encima del plan. Cambia con lo que ya lleva hecho,
      porque «esta semana lo importante es…» el jueves con dos hechas suena a
      que la app no se está enterando. */
  function cabeceraPlan(p) {
    var quedan = p.tareas.length - p.hechas;
    if (p.hechas === 0) return 'Esta semana, estas tres. Empieza por la primera.';
    if (quedan === 1) return 'Te queda una. Es la que más pesa de las tres.';
    return 'Llevas ' + p.hechas + '. Quedan ' + quedan + ', y hay semana de sobra.';
  }

  function filaPlan(tarea, n) {
    var fila = el('button', {
      class: 'imp-plan__t' + (tarea.hecho ? ' is-hecha' : ''),
      type: 'button',
      onclick: function () {
        w.Sound.tap();
        UI.Router.go(tarea.ir.pantalla, tarea.ir.params || {});
      }
    }, [
      el('span', { class: 'imp-plan__n', text: tarea.hecho ? '✓' : String(n) }),
      el('span', { class: 'grow', style: { minWidth: '0' } }, [
        el('span', { class: 'imp-plan__q', text: tarea.titulo }),
        el('span', { class: 'imp-plan__pq', text: tarea.porque })
      ])
    ]);
    return fila;
  }

  /* ------------------------- Encabezado del negocio -------------------------
     La ruta no es un temario: es la ruta de SU negocio. Esta tira lo recuerda
     y da acceso directo al perfil del emprendimiento.
     ------------------------------------------------------------------------ */

  function ventureStrip() {
    var t = w.Venture.terms();
    var comp = w.Venture.completeness();
    var enfoque = w.Personalize.focus();

    return el('button', {
      class: 'card card--tight', type: 'button',
      style: { display: 'flex', gap: '10px', alignItems: 'center', textAlign: 'left', width: '100%' },
      onclick: function () { w.Sound.tap(); UI.Router.go('venture'); }
    }, [
      el('span', { style: { fontSize: '22px', flex: 'none' }, text: comp.esenciales.length ? '🧭' : '🚀' }),
      el('span', { class: 'grow', style: { minWidth: '0' } }, [
        el('span', { class: 'tiny', style: { display: 'block' },
          text: t.negocio + ' · ' + t.etapaCorta }),
        el('span', { class: 'small', style: { display: 'block', fontWeight: '800', lineHeight: '1.35' },
          text: enfoque || 'Registra tu idea para personalizar la ruta' })
      ]),
      el('span', { style: { flex: 'none', fontSize: '18px' }, text: '›' })
    ]);
  }

  /* ------------------------- Misión del día ------------------------- */

  function dailyCard() {
    var dm = w.Engine.dailyMission();
    var s = w.Store.state;
    var pct = Math.min(100, (s.xpToday / s.dailyGoal) * 100);
    var doneToday = s.xpToday >= s.dailyGoal;

    var card = el('button', { class: 'daily-card', type: 'button', onclick: function () {
      w.Sound.tap();
      if (dm) openNode(dm.id);
    } }, [
      el('span', { class: 'daily-card__ico' + (doneToday ? '' : ' flame'), text: doneToday ? '✅' : (dm ? dm.icon : '🎉') }),
      // Columna propia: si estos tres textos se dejan en flujo en línea,
      // sus cajas de línea se solapan y el rótulo se encima con el título.
      el('span', { class: 'grow daily-card__body' }, [
        el('span', { class: 'daily-card__k',
          text: doneToday ? 'Meta diaria cumplida' : 'Misión del día' }),
        el('span', { class: 'daily-card__t', text: dm ? dm.title : 'Ruta completada' }),
        // El subtítulo describe lo que va a hacer con SU negocio, no el temario.
        el('span', { class: 'daily-card__s',
          text: dm ? w.Personalize.dailyLine(dm, dm.sub) : 'Sigue tu plan de 90 días' })
      ]),
      el('span', { style: { fontSize: '22px' }, text: '›' })
    ]);

    // Esta fila no tiene tarjeta debajo: se apoya en el telón de la Ruta. Por
    // eso el contador lleva clase propia y no el gris de --ink-3.
    var meta = el('div', { class: 'row', style: { gap: '10px', marginTop: '10px' } }, [
      el('span', { class: 'tiny nowrap daily-xp', text: s.xpToday + '/' + s.dailyGoal + ' XP' }),
      UI.pbar(pct, 'gold', true)
    ]);

    return el('div', { class: 'col', style: { gap: '0' } }, [card, meta]);
  }

  /* ------------------------- Retos semanales -------------------------

     La sección se pliega. Cerrada deja solo una barra: título, cuántos retos
     van y —si hay un premio ganado— una ficha dorada, porque esconder los
     retos no puede significar esconder una recompensa que el usuario ya se
     ganó y todavía no ha recogido.

     POR QUÉ LA ALTURA SE ANIMA EN PÍXELES MEDIDOS
     `max-height` con un número inventado hace que el cierre empiece tarde y la
     apertura acabe pronto; el truco de grid `0fr → 1fr` obliga a dejar el
     cuerpo recortado también cuando está abierto. Aquí se mide la altura real,
     se interpola, y al terminar de abrir se devuelve a `auto` con el recorte
     quitado: así el carrusel recupera su sangrado hasta el borde de la
     pantalla y la sombra de las tarjetas no queda cortada.

     Y mientras se mueve, el recorte no se nota porque el cuerpo ocupa el ancho
     completo del teléfono (margen negativo), que es justo donde el carrusel ya
     se cortaba antes.

     EL DESPLAZAMIENTO HORIZONTAL SOBREVIVE
     Abrir y cerrar no vuelve a pintar la pantalla: se guarda la preferencia
     con Store.set —que no redibuja— y se mueve el nodo que ya existe. Las
     tarjetas son las mismas de siempre, con su scroll donde el usuario lo
     dejó.
     ------------------------------------------------------------------ */

  /* Tiene pareja: la transición de .acc__body en css/screens.css. Es el plazo
     tras el que la altura vuelve a `auto`; si se cambia aquí hay que cambiarla
     allí, o el cuerpo se soltaría antes de terminar de crecer. */
  var RETOS_MS = 260;
  var CHEVRON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" ' +
    'stroke="currentColor" stroke-width="3.2" stroke-linecap="round" ' +
    'stroke-linejoin="round" aria-hidden="true" focusable="false">' +
    '<path d="M6 9l6 6 6-6"/></svg>';

  /** ¿El usuario pidió menos movimiento? Se consulta en cada toque y no una
      vez al cargar: la preferencia del sistema se puede cambiar con la app
      abierta. */
  function quieto() {
    try { return !!(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches); }
    catch (e) { return false; }
  }

  /** El estado de reposo del cuerpo, sin animación de por medio.

      `visibility: hidden` y no solo `height: 0`: un bloque recortado sigue
      siendo alcanzable con el tabulador y sigue existiendo para el lector de
      pantalla. Sin esto, cerrar los retos los escondía de los ojos y los
      dejaba en el camino del teclado —cinco tarjetas invisibles entre la
      misión del día y la primera parada de la Ruta. */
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

  /** Lleva el cuerpo del acordeón de su altura actual a la que toca. */
  function animarPliegue(cuerpo, abre) {
    if (cuerpo.__plegando) { clearTimeout(cuerpo.__plegando); cuerpo.__plegando = null; }

    // Al abrir se hace visible ya: lo que se anima es la altura, no la
    // aparición. Al cerrar se esconde al final, o el contenido desaparecería
    // de golpe mientras la caja todavía se está encogiendo.
    if (abre) cuerpo.style.visibility = '';

    if (quieto()) { reposo(cuerpo, abre); return; }

    // El punto de partida tiene que ser un número: desde `auto` no hay nada
    // que interpolar y el cambio saldría de golpe. Se mide antes de recortar.
    var desde = cuerpo.getBoundingClientRect().height;
    cuerpo.style.overflow = 'hidden';
    cuerpo.style.height = desde + 'px';
    void cuerpo.offsetHeight;                 // fuerza el reflujo: sin esto los dos valores se funden en uno
    cuerpo.style.height = (abre ? cuerpo.scrollHeight : 0) + 'px';

    // Un temporizador y no `transitionend`: el evento no llega si la
    // transición no llega a correr —altura idéntica, pestaña en segundo
    // plano—, y el cuerpo se quedaría clavado en píxeles para siempre.
    cuerpo.__plegando = setTimeout(function () {
      cuerpo.__plegando = null;
      reposo(cuerpo, abre);
    }, RETOS_MS + 60);
  }

  function weeklyStrip() {
    var list = w.Engine.weeklyList();
    var strip = el('div', { class: 'hscroll' });
    list.forEach(function (item) {
      var done = item.complete && !item.claimed;
      var chip = el('button', {
        class: 'tile', style: { width: '190px', padding: '12px' },
        type: 'button',
        onclick: function () {
          w.Sound.tap();
          if (done) {
            if (w.Engine.claimWeekly(item.ch.id)) {
              w.FX.stars(chip, 22);
              UI.toast('+' + item.ch.xp + ' XP · +' + item.ch.coins + ' monedas', 'gold', '🎁');
              UI.Router.refresh();
            }
          } else {
            UI.toast(item.claimed ? 'Ya reclamado' : 'Progreso: ' + item.progress + '/' + item.ch.goal, 'blue', item.ch.icon);
          }
        }
      }, [
        el('div', { class: 'row', style: { gap: '8px' } }, [
          el('span', { style: { fontSize: '20px' }, text: item.claimed ? '✅' : item.ch.icon }),
          el('span', { class: 'small', style: { fontWeight: '900', lineHeight: '1.15' },
            text: w.Personalize.weeklyTitle(item.ch) })
        ]),
        el('div', { class: 'row', style: { gap: '8px', marginTop: '10px' } }, [
          UI.pbar(item.pct, done ? 'gold' : 'blue', true),
          el('span', { class: 'tiny nowrap', text: item.progress + '/' + item.ch.goal })
        ]),
        done ? el('div', { class: 'chip chip--gold', style: { marginTop: '8px' }, text: '🎁 Reclamar' }) : null
      ]);
      if (done) chip.classList.add('glow-pulse');
      strip.appendChild(chip);
    });

    var hechos = list.filter(function (x) { return x.complete; }).length;
    var premios = list.filter(function (x) { return x.complete && !x.claimed; }).length;
    var abierto = w.Store.state.settings.retosAbiertos !== false;

    var cuerpo = el('div', { class: 'acc__body', id: 'retos-cuerpo' }, [strip]);
    // Abierto no lleva estilo en línea ninguno: manda la hoja de estilos y la
    // altura queda en `auto`, que es lo que deja crecer al carrusel si un
    // título ocupa dos líneas.
    if (!abierto) reposo(cuerpo, false);

    var head = el('button', {
      class: 'acc__head', type: 'button',
      'aria-expanded': abierto ? 'true' : 'false',
      'aria-controls': 'retos-cuerpo'
    }, [
      el('span', { class: 'acc__meta' }, [
        el('h2', { class: 'acc__t', text: 'Retos de la semana' }),
        el('span', { class: 'acc__s', text: hechos + ' de ' + list.length + ' completados' })
      ]),
      // El número y el gorro dorado caben siempre; las palabras se esconden por
      // CSS en pantallas estrechas para que el título nunca parta en dos líneas
      // y la barra cerrada mida siempre lo mismo. La etiqueta accesible lleva
      // la frase entera pase lo que pase.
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

    var sec = el('section', { class: 'acc' + (abierto ? ' is-open' : '') }, [head, cuerpo]);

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

  /* ------------------------- Encabezado de nivel ------------------------- */

  function unitHeader(levelN) {
    var lv = w.Engine.levelInfo(levelN);
    var prog = w.Engine.levelProgress(levelN);
    return el('div', { class: 'unit-head', style: { '--unit-c': lv.color } }, [
      el('div', { class: 'unit-head__meta' }, [
        el('div', { class: 'unit-head__k', text: 'Nivel ' + lv.n + ' · ' + prog.done + '/' + prog.total }),
        el('h2', { class: 'unit-head__t', text: lv.icon + '  ' + lv.title })
      ]),
      el('button', {
        class: 'unit-head__btn', type: 'button', 'aria-label': 'Ver detalles del nivel',
        text: 'ⓘ',
        onclick: function () { w.Sound.tap(); levelSheet(lv, prog); }
      })
    ]);
  }

  function levelSheet(lv, prog) {
    UI.sheet([
      el('div', { class: 'row', style: { gap: '12px' } }, [
        el('div', { style: { fontSize: '34px' }, text: lv.icon }),
        el('div', { class: 'grow' }, [
          el('div', { class: 'tiny', text: 'Nivel ' + lv.n }),
          el('h2', { class: 'h3', text: lv.title })
        ])
      ]),
      el('p', { class: 'p', text: lv.outcome }),
      el('div', { class: 'row', style: { gap: '10px' } }, [
        UI.pbar(prog.pct, 'brand'),
        el('span', { class: 'small nowrap', text: prog.done + '/' + prog.total })
      ]),
      UI.btn('Entendido', { variant: 'ghost', onClick: UI.closeSheet })
    ]);
  }

  /* ------------------------- Nodos ------------------------- */

  /* El tramo entre dos paradas.

     Antes eran dos puntos del color de una línea divisoria: sobre el telón de
     la Ruta no se veían, y el recorrido —que es de lo que va la pantalla—
     quedaba sin dibujar. Ahora el tramo dice por dónde va el usuario: dorado
     por donde ya pasó, del color del nivel en el tramo que lleva a la parada
     de hoy, y apagado en lo que todavía está cerrado.

     La caja mide exactamente lo que medía: el color va en una variable y la
     estela es una capa absoluta. El mapa no se mueve ni un píxel. */
  function connector(i, desde, hasta) {
    var dx = WAVE[i % WAVE.length];
    var dx2 = WAVE[(i + 1) % WAVE.length];

    var color = null;
    if (desde.state === 'done' && hasta.state === 'done') color = 'var(--gold)';
    else if (desde.state === 'done') color = w.Engine.levelInfo(hasta.node.level).color;

    var st = { '--dx': ((dx + dx2) / 2) + 'px' };
    if (color) st['--trail'] = color;

    return el('div', { class: 'path-dots', style: st }, [
      el('i'), el('i')
    ]);
  }

  function nodeRow(item, i) {
    var n = item.node;
    var lv = w.Engine.levelInfo(n.level);
    var isBoss = n.kind === 'boss';
    var st = item.state;

    var cls = 'node';
    if (isBoss) cls += ' is-boss';
    if (st === 'done') cls += ' is-done';
    else if (st === 'locked') cls += ' is-locked';
    else if (st === 'active') cls += ' is-active';

    var colorVars = {};
    if (st === 'done') { colorVars['--node-c'] = '#FFC800'; colorVars['--node-sh'] = '#D9A400'; }
    else if (st !== 'locked') { colorVars['--node-c'] = lv.color; colorVars['--node-sh'] = lv.dark; }

    var icon = st === 'locked' ? '🔒' : (st === 'done' ? (isBoss ? '👑' : '✓') : n.data.icon);

    var btn = el('button', {
      class: cls, type: 'button', style: colorVars,
      'aria-label': n.data.title,
      onclick: function () {
        if (st === 'locked') {
          w.Sound.wrong();
          w.FX.shake(btn);
          UI.toast('Completa la misión anterior para desbloquear', 'red', '🔒');
          return;
        }
        w.Sound.tap();
        w.Sound.buzz(12);
        openNode(n.id);
      }
    }, [el('span', { text: icon })]);

    if (st === 'active') btn.appendChild(el('span', { class: 'node__halo' }));
    if (st === 'done' && !isBoss) btn.appendChild(el('span', { class: 'node-crown', text: '⭐' }));

    var wrap = el('div', {
      class: 'path-node-wrap',
      style: { '--dx': WAVE[i % WAVE.length] + 'px', animationDelay: Math.min(i * 0.02, 0.5) + 's' }
    }, [
      // El aura va la primera del todo para que se pinte DEBAJO del nodo: dos
      // elementos posicionados sin z-index se ordenan por orden de documento.
      // Es luz de ambiente, no un adorno del botón: no se anima ni recibe
      // clics, solo marca dónde está la parada de hoy.
      st === 'active' ? el('span', { class: 'node__aura', 'aria-hidden': 'true' }) : null,
      st === 'active' ? el('div', { class: 'start-bubble', text: isBoss ? 'Reto real' : 'Empezar' }) : null,
      btn,
      el('div', { class: 'node__label', text: st === 'locked' ? '' : n.data.title })
    ]);

    // La burbuja necesita espacio propio arriba o pisa la etiqueta del nodo anterior.
    if (st === 'active') wrap.classList.add('has-bubble');

    if (item.optional && st !== 'done') {
      wrap.appendChild(el('div', { class: 'node-optional', text: 'opcional' }));
    }
    return wrap;
  }

  function finale(ps) {
    var allDone = ps.every(function (x) { return x.state === 'done'; });
    return el('div', { class: 'card', style: { marginTop: '18px', textAlign: 'center' } }, [
      el('div', { style: { fontSize: '34px' }, text: allDone ? '🏆' : '🏁' }),
      el('h2', { class: 'h4', style: { marginTop: '6px' }, text: allDone ? '¡Ruta completada!' : 'Meta final' }),
      el('p', { class: 'small', style: { marginTop: '6px' },
        text: allDone
          ? 'Tienes idea validada, oferta, precios, identidad, estrategia y primeros clientes. Revisa tu expediente.'
          : 'Al terminar tendrás: idea validada, oferta, precios, identidad básica, estrategia de ventas y tus primeros clientes.' }),
      UI.btn(allDone ? 'Ver mi expediente' : 'Ver mi progreso', {
        variant: allDone ? 'gold' : 'ghost', size: 'sm',
        onClick: function () { UI.Router.go('business'); }
      })
    ]);
  }

  /* ------------------------- Abrir nodo ------------------------- */

  function openNode(id) {
    var lesson = w.Engine.lessonById(id);
    var boss = w.Engine.bossById(id);
    if (lesson) return lessonSheet(lesson);
    if (boss) return bossSheet(boss);
  }

  /** «Se juega · con Doña Lupe». Si el vecino no se encuentra —un id mal
      escrito, o el elenco sin cargar— queda «Se juega», que sigue siendo
      cierto, en lugar de un «con» colgando. */
  function marcaJuego(lesson) {
    var con = lesson.intro && lesson.intro.con;
    var nombre = (con && w.Elenco && w.Elenco.nombre) ? w.Elenco.nombre(con) : '';
    return nombre ? 'Se juega · con ' + nombre : 'Se juega';
  }

  /** El texto del bloque «Incluye un paso aplicado a tu idea», o null si la
      lección no tiene ese paso.

      Convertida: la consigna de su `elige` y su aclaración («¿Con qué te vas
      a distinguir? Piensa en velas aromáticas. Aquí no hay respuesta mala.»),
      con las fichas puestas por Personalize.text(), como hace la lección al
      jugarlo. Sin convertir: el párrafo de siempre. */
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

  function lessonSheet(lesson) {
    var lv = w.Engine.levelInfo(lesson.level);
    var done = w.Engine.isDone(lesson.id);
    var rec = w.Store.state.lessons[lesson.id];
    var V = w.CONFIG.VIDAS;
    var sinEnergia = w.Engine.sinEnergia() && !done;

    UI.sheet([
      el('div', { class: 'row', style: { gap: '14px' } }, [
        el('div', {
          class: 'node', style: { '--node-c': lv.color, '--node-sh': lv.dark, width: '62px', height: '58px', fontSize: '25px' },
          text: lesson.icon
        }),
        el('div', { class: 'grow' }, [
          el('div', { class: 'tiny', style: { color: lv.color }, text: lv.title }),
          el('h2', { class: 'h3', text: lesson.title })
        ])
      ]),
      el('div', { class: 'row wrap', style: { gap: '8px' } }, [
        // La primera, porque es lo nuevo. En una lección sin `intro` no existe.
        lesson.intro ? UI.chip(marcaJuego(lesson), 'brand', '🎮') : null,
        UI.chip(lesson.min + ' min', 'blue', '⏱️'),
        UI.chip('+' + lesson.xp + ' XP', 'gold', '⚡'),
        UI.chip(lesson.steps.length + ' ejercicios', null, '🧩'),
        lesson.mission ? UI.chip('Misión real', 'purple', '🎯') : null,
        done ? UI.chip('Completada · ' + (rec ? rec.score : 0) + '%', 'green', '✅') : null
      ]),
      el('p', { class: 'p', text: lesson.concept.title }),
      /* El paso de la lección que habla de SU negocio, adelantado aquí. Dice
         «incluye un paso» y no solo «Aplicado a tu idea» porque, encima de la
         lección entera, esa etiqueta se leía como si toda la lección estuviera
         escrita sobre su idea. No lo está: el concepto, el caso y los
         ejercicios son los mismos para todos; solo este paso es suyo. Sale con
         la misma condición con la que buildSequence() añade el paso, así que
         si la tarjeta se ve, el paso existe.

         En una lección convertida ese paso es su `elige`, y lo que se adelanta
         es su consigna, no el párrafo de antes (ese queda en «La idea
         completa», dentro de la lección). Sale aunque todavía no haya
         negocio registrado, porque el `elige` está siempre: sin negocio, sus
         fichas dicen «lo que vendes». */
      (function () {
        var texto = pasoAplicado(lesson);
        // El color va por clase y no en línea: es el bloque que habla del
        // negocio del usuario, así que es de los que toma su color.
        return texto ? el('div', { class: 'card card--tight neg-aplica', style: { textAlign: 'left' } }, [
          el('div', { class: 'tiny neg-aplica__k', text: 'Incluye un paso aplicado a tu idea' }),
          el('div', { class: 'small', style: { marginTop: '6px' }, text: texto })
        ]) : null;
      })(),
      /* Sin energía la lección SE PUEDE EMPEZAR igual.

         Antes esto sustituía el botón de empezar por el de recargar, y era la
         única puerta de verdad de toda la app. Dejaba la app diciendo dos
         cosas contrarias: dentro de una lección siempre se podía seguir sin
         vidas, pero desde el mapa no se podía entrar. Ahora la energía marca
         el ritmo —los puntos valen la mitad— y no cierra nada. */
      sinEnergia
        ? el('div', { class: 'card card--tight', style: { background: 'var(--gold-soft)', borderColor: 'var(--gold)' } }, [
            el('div', { class: 'row', style: { gap: '10px' } }, [
              el('span', { style: { fontSize: '24px' }, text: '🔋' }),
              el('div', { class: 'grow', style: { minWidth: '0' } }, [
                el('div', { class: 'small', style: { fontWeight: '900', color: 'var(--ink)' }, text: 'Sin energía' }),
                el('div', { class: 'tiny', style: { textTransform: 'none', letterSpacing: '0' },
                  text: 'Puedes hacerla igual; los puntos valen la mitad. La siguiente energía llega en ' + (w.Engine.heartsETA() || '—') + '.' })
              ])
            ])
          ])
        : null,

      UI.btn(done ? 'Repasar lección' : 'Empezar lección', {
        variant: done ? 'ghost' : 'brand', size: 'lg', shiny: !done,
        onClick: function () { UI.closeSheet(); UI.Router.go('lesson', { id: lesson.id }); }
      }),

      sinEnergia
        ? UI.btn('Recargar por ' + V.recarga + ' 🪙', {
            variant: 'ghost',
            disabled: w.Store.state.coins < V.recarga,
            onClick: function () {
              if (w.Store.state.coins < V.recarga) { UI.toast('No tienes suficientes monedas', 'red', '🪙'); return; }
              w.Engine.addCoins(-V.recarga); w.Engine.refillHearts();
              UI.closeSheet(); UI.toast('¡Vidas recargadas!', 'green', '❤️');
              w.App.renderChrome();
            }
          })
        : null
    ]);
  }

  function bossSheet(boss) {
    var lv = w.Engine.levelInfo(boss.level);
    var done = w.Engine.isDone(boss.id);
    UI.sheet([
      el('div', { class: 'mission-hero' }, [
        el('div', { class: 'mission-hero__tag', text: 'Reto real · Nivel ' + boss.level }),
        el('div', { class: 'row', style: { gap: '12px' } }, [
          el('span', { style: { fontSize: '38px' }, text: boss.icon }),
          el('div', [
            el('h3', { text: boss.title }),
            el('p', { text: boss.subtitle })
          ])
        ])
      ]),
      el('p', { class: 'p', text: w.Personalize.mission(boss).brief || boss.brief }),
      el('div', { class: 'row wrap', style: { gap: '8px' } }, [
        UI.chip('+' + boss.xp + ' XP', 'gold', '⚡'),
        UI.chip('+' + boss.coins + ' 🪙', 'gold'),
        UI.chip('Fuera de la app', 'purple', '🌎'),
        done ? UI.chip('Superado', 'green', '✅') : null
      ]),
      el('div', { class: 'card card--tight', style: { background: 'var(--gold-soft)', borderColor: 'var(--gold)' } }, [
        el('div', { class: 'small', style: { fontWeight: '800', color: 'var(--gold-dark)' },
          text: '⚠️ Este reto se hace en el mundo real. Vuelve cuando lo hayas hecho y reporta el resultado: el mentor lo revisará.' })
      ]),
      UI.btn(done ? 'Ver mi reporte' : 'Aceptar el reto', {
        variant: 'purple', size: 'lg', shiny: !done,
        onClick: function () { UI.closeSheet(); UI.Router.go('mission', { id: boss.id, boss: true }); }
      }),
      el('div', { class: 'tiny t-center', text: lv.outcome })
    ]);
  }

  UI.Router.register('home', render);
  w.HomeScreen = { openNode: openNode };
})(window, document);
