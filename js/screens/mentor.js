/* ==========================================================================
   MENTOR — chat, calculadoras y práctica guiada
   ========================================================================== */
(function (w, d) {
  'use strict';

  var UI = w.UI, el = UI.el, KB = w.MENTOR_KB;
  var chatEl = null;
  var practice = null;   // { key, turn, score }

  /* ================================================================== */

  /* «La calle» (v1.34.0, docs/plan-interfaz.md 3.9): el chat va en una
     columna de lectura y, en ancho, a su derecha un .ua-panel con los atajos y
     las calculadoras siempre a la vista. En teléfono el panel no se ve y los
     atajos siguen en el dock, como hoy. */
  var atajosSitio = null, dockEl = null;
  // La escucha del ancho de la visita anterior: se suelta antes de suscribir otra
  // (en teléfono la consulta nunca cambia y la escucha vieja se quedaba viva).
  var dejarAncho = null;

  function render() {
    var root = el('div', { class: 'ua-mentor' });
    root.appendChild(el('h1', { class: 'sr-only', text: 'Chispa, tu mentor' }));
    chatEl = el('div', { class: 'chat', id: 'chat' });
    dockEl = dock();
    root.appendChild(el('div', { class: 'ua-mentor__chat' }, [chatEl, dockEl]));
    root.appendChild(panelMentor());
    colocaAtajos(UI.esAncho ? UI.esAncho() : false);
    // Al cruzar la consulta de ancho, los atajos cambian de sitio (el mismo nodo:
    // paintQuick sigue funcionando). Queda una sola escucha viva: la de esta visita.
    if (dejarAncho) { dejarAncho(); dejarAncho = null; }
    if (UI.alCambiarAncho) {
      var dejar = UI.alCambiarAncho(function (ancho) {
        if (!root.isConnected) {
          dejar();
          if (dejarAncho === dejar) dejarAncho = null;
          return;
        }
        colocaAtajos(ancho);
      });
      dejarAncho = dejar;
    }

    var hist = w.Store.state.chat || [];
    if (!hist.length) {
      pushBot(greeting(), true);
    } else {
      hist.slice(-40).forEach(function (m) {
        chatEl.appendChild(bubble(m.who, m.text, true));
      });
      setTimeout(scrollDown, 60);
    }
    return root;
  }

  /** El saludo ya parte de lo que el mentor sabe: no arranca de cero nunca. */
  function greeting() {
    var s = w.Store.state;
    var name = s.profile.name && s.profile.name !== 'Emprendedor' ? s.profile.name : null;
    var t = w.Venture.terms();
    var dec = w.Venture.decisions().length;
    var dm = w.Engine.dailyMission();

    var L = ['Hola' + (name ? ' ' + name : '') + ' 👋 Soy **Chispa**, tu mentor.'];
    L.push('');
    if (w.Personalize.ready()) {
      L.push('Trabajamos sobre **' + t.negocio + '**: ' + t.producto +
             (t.tiene.cliente ? ' para ' + t.cliente : '') + '.');
      /* Antes prometía no preguntar nunca lo mismo dos veces, y no es verdad:
         en los cálculos guiados Chispa repite la pregunta si la respuesta no
         trae un número, y la retoma si se dejó a medias. Lo que sí es verdad es
         que lo decidido no se pierde y se usa al contestar. */
      if (dec) L.push('Ya tengo ' + (dec === 1 ? 'anotada **1** decisión tuya' : 'anotadas **' + dec + '** decisiones tuyas') +
                      ', así que no empezamos de cero.');
    } else {
      L.push('Todavía no me has contado tu idea. Regístrala en **Mi emprendimiento** y todo lo que te diga hablará de tu negocio.');
    }
    L.push('');
    L.push('Puedo revisar tu oferta, calcular tu precio y tu punto de equilibrio, practicar objeciones contigo o decirte qué hacer hoy.');
    if (dm) { L.push(''); L.push('Ahora mismo te toca: **' + dm.title + '**.'); }
    L.push('');
    L.push('¿Por dónde empezamos?');
    return L.join('\n');
  }

  /* ------------------------- Burbujas ------------------------- */

  /** `extra` es lo que Chispa deja debajo de su respuesta, hoy solo el botón
      para ir a un sitio de la app (ver DESTINOS). No se guarda en el
      historial: al volver al chat se lee lo que se dijo, no una puerta vieja. */
  function bubble(who, text, instant, extra) {
    var isMe = who === 'me';
    // Caja de diálogo del kit con su placa: «CHISPA» a la izquierda, «TÚ» a la derecha.
    var burbuja = el('div', { class: 'msg__bub vj-dialogo ua-msg__caja' }, [
      el('span', { class: 'vj-dialogo__placa ua-msg__placa', 'aria-hidden': 'true', text: isMe ? 'Tú' : 'Chispa' }),
      el('div', { class: 'ua-msg__t', html: UI.rich(text) })
    ]);
    // Solo las respuestas del mentor se leen: lo que escribió el usuario ya lo sabe.
    var escuchar = (!isMe && w.Speech && w.Speech.supported() && w.Store.state.settings.speech !== false)
      ? w.Speech.button(function () { return text; }, { small: true })
      : null;

    return el('div', { class: 'msg msg--' + (isMe ? 'me' : 'bot') + (instant ? '' : ' msg-in') }, [
      isMe ? null : el('div', { class: 'msg__av', html: w.Mascot.svg('happy') }),
      (escuchar || extra)
        ? el('div', { class: 'col', style: { gap: '6px', alignItems: 'flex-start', minWidth: '0' } },
            [burbuja, escuchar, extra || null])
        : burbuja
    ]);
  }

  function pushBot(text, instant, save, extra) {
    var b = bubble('bot', text, instant, extra);
    chatEl.appendChild(b);
    scrollDown();
    if (save !== false) remember('bot', text);
    return b;
  }

  function pushMe(text) {
    chatEl.appendChild(bubble('me', text));
    scrollDown();
    remember('me', text);
  }

  function remember(who, text) {
    w.Store.set(function (s) {
      s.chat = s.chat || [];
      s.chat.push({ who: who, text: text, at: Date.now() });
      if (s.chat.length > 120) s.chat = s.chat.slice(-120);
      if (who === 'me') s.chatCount = (s.chatCount || 0) + 1;
    }, 'chat');
    if (who === 'me') w.Engine.checkBadges();
  }

  function typing() {
    var t = el('div', { class: 'msg msg--bot msg-in' }, [
      el('div', { class: 'msg__av', html: w.Mascot.svg('think') }),
      el('div', { class: 'msg__bub vj-dialogo ua-msg__caja', role: 'status', 'aria-label': 'Chispa está escribiendo' }, [
        el('span', { class: 'vj-dialogo__placa ua-msg__placa', 'aria-hidden': 'true', text: 'Chispa' }),
        el('span', { class: 'dots', 'aria-hidden': 'true' }, [el('i'), el('i'), el('i')])
      ])
    ]);
    chatEl.appendChild(t);
    scrollDown();
    return t;
  }

  function scrollDown() {
    var vp = d.getElementById('view');
    setTimeout(function () { if (vp) vp.scrollTop = vp.scrollHeight; }, 40);
  }

  /* ------------------------- Dock ------------------------- */

  var quickRow = null;

  /* El texto de ayuda de la caja cuando Chispa no espera ningún dato. Uno
     solo, porque lo ponen dos sitios: dock() al pintarla y prepararEntrada()
     al devolverla a como estaba después de un cálculo. */
  var PH_ENTRADA = 'Escribe tu duda…';

  function dock() {
    var input = el('textarea', {
      class: 'chat-input', rows: '1', placeholder: PH_ENTRADA,
      onkeydown: function (e) {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
      },
      oninput: function () {
        input.style.height = 'auto';
        input.style.height = Math.min(110, input.scrollHeight) + 'px';
      }
    });

    var sendBtn = el('button', {
      class: 'chat-send', type: 'button', 'aria-label': 'Enviar',
      html: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M3.4 20.4l17.5-8.4c.8-.4.8-1.5 0-1.9L3.4 1.7c-.7-.4-1.5.2-1.3 1L4 10.5l9.5 1.5L4 13.5l-1.9 7.8c-.2.8.6 1.4 1.3 1.1z"/></svg>',
      onclick: send
    });

    function send() {
      var txt = (input.value || '').trim();
      if (!txt) return;
      input.value = '';
      input.style.height = 'auto';
      w.Sound.tap();
      handle(txt);
    }

    quickRow = el('div', { class: 'chat-quick' });
    // Las sugerencias iniciales son lo que Chispa resuelve de verdad, no una
    // lista de temas: cada una lleva a un cálculo o a una plantilla concreta.
    paintQuick(w.Chispa ? sugerenciasChispa() : KB.QUICK.slice(0, 6));

    /* Preguntarle algo a Chispa hablando. Va antes del botón de enviar porque
       el pulgar llega ahí sin soltar el teléfono, y solo se dibuja donde el
       dictado funciona de verdad. */
    var mic = (w.Captura && w.Captura.micro) ? w.Captura.micro(input) : null;

    return el('div', { class: 'chat-dock' }, [
      quickRow,
      el('div', { class: 'chat-input-row' }, mic ? [input, mic, sendBtn] : [input, sendBtn])
    ]);
  }

  function paintQuick(list) {
    if (!quickRow) return;
    UI.clear(quickRow);
    list.forEach(function (q) {
      /* Una sugerencia que es el nombre de un sitio —"Mis números", "Mi
         expediente", que vienen en las respuestas escritas a mano— es un
         atajo, y se toca para ir. Lo que ya no saca del chat es lo ESCRITO
         (ver handle): un botón con nombre de sitio no deja duda de lo que se
         quiere, una frase sí. */
      var sitio = destinoPedido(w.Mentor.util.norm(q));
      var atajo = sitio && sitio.solo ? sitio : null;
      quickRow.appendChild(el('button', { type: 'button', class: 'vj-chip ua-atajo', text: q, onclick: function () {
        w.Sound.tap();
        if (atajo) { UI.Router.go(atajo.ruta); return; }
        handle(q);
      } }));
    });
  }

  /* ------------------------- Panel de ancho -------------------------
     Solo se ve en compu o tableta acostada. Las calculadoras son las mismas
     hojas de openCalc; la práctica entra por handle() como si se escribiera,
     para que quede en el historial igual que hoy. */

  var CALCS = [
    { k: 'precio', t: 'Precio sugerido', ico: '🏷️' },
    { k: 'equilibrio', t: 'Punto de equilibrio', ico: '⚖️' },
    { k: 'cac', t: 'Costo por cliente', ico: '💸' },
    { k: 'reorden', t: 'Punto de reorden', ico: '📦' },
    { k: '3d', t: 'Costo de impresión 3D', ico: '🖨️' }
  ];
  var PRACTICAS = [
    { t: 'Practicar objeciones', ico: '🎭' },
    { t: 'Practicar una venta', ico: '🤝' },
    { t: 'Simular un cliente', ico: '👤' }
  ];

  function panelMentor() {
    atajosSitio = el('div', { class: 'ua-mentor__atajos' });
    function baldosa(ico, t, fn) {
      return el('button', { type: 'button', class: 'ua-tile', onclick: function () { w.Sound.tap(); fn(); } }, [
        el('span', { class: 'ua-tile__ico', 'aria-hidden': 'true', text: ico }),
        el('span', { class: 'ua-tile__t', text: t })
      ]);
    }
    /* En la compu el panel no siempre cabe entero (1366x768: las prácticas quedaban
       escondidas y nada lo decía). Al pie va un aviso que baja el panel de un toque
       y se apaga al llegar al final o cuando todo cabe. Para el teclado no hace
       falta (al tabular, el panel se desplaza solo): por eso no recibe el foco. */
    var sigue = el('button', {
      type: 'button', class: 'ua-mentor__sigue', tabindex: '-1', 'aria-hidden': 'true',
      onclick: function () { panel.scrollTop = panel.scrollHeight; }
    }, [el('span', { text: 'Hay más abajo' }), el('span', { 'aria-hidden': 'true', text: '↓' })]);
    function revisaFin() {
      panel.classList.toggle('is-fin', panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 8);
    }
    var panel = el('aside', { class: 'ua-panel ua-mentor__panel', 'aria-label': 'Atajos y calculadoras' }, [
      el('h2', { class: 'ua-panel__k', text: 'Pregúntame' }),
      atajosSitio,
      el('h2', { class: 'ua-panel__k', text: 'Calculadoras' }),
      el('div', { class: 'ua-tiles' }, CALCS.map(function (c) {
        return baldosa(c.ico, c.t, function () { openCalc(c.k); });
      })),
      el('h2', { class: 'ua-panel__k', text: 'Practica conmigo' }),
      el('div', { class: 'ua-tiles' }, PRACTICAS.map(function (p) {
        return baldosa(p.ico, p.t, function () {
          // A media práctica, otro botón de práctica se tomaría por una respuesta.
          if (practice) { UI.toast('Primero termina la práctica que llevamos', 'blue', '🎭'); return; }
          handle(p.t);
        });
      })),
      sigue
    ]);
    panel.addEventListener('scroll', revisaFin);
    // El alto cambia al cruzar el ancho, al mover los atajos y al estirar la ventana.
    if (w.ResizeObserver) new w.ResizeObserver(revisaFin).observe(panel);
    setTimeout(revisaFin, 0);
    return panel;
  }

  /** Los atajos viven en el dock (teléfono) o en el panel (ancho). */
  function colocaAtajos(ancho) {
    if (!quickRow || !dockEl || !atajosSitio) return;
    if (ancho) { if (quickRow.parentNode !== atajosSitio) atajosSitio.appendChild(quickRow); }
    else if (quickRow.parentNode !== dockEl) dockEl.insertBefore(quickRow, dockEl.firstChild);
  }

  /* ------------------------- Sitios de la app -------------------------

     Antes, "mi negocio", "mis números" o "mi perfil" dentro de CUALQUIER
     frase sacaban del chat sin contestar. «¿Cómo hago crecer mi negocio?»
     llevaba a la pantalla del expediente y la pregunta se quedaba en el
     historial sin respuesta, como si Chispa no la hubiera oído. Y es de las
     frases que más se le escriben a un mentor de negocios.

     Ahora lo escrito nunca saca del chat. Chispa contesta como siempre y, si
     la frase pedía ir a un sitio —«llévame a mi negocio», «¿dónde veo mis
     números?» o el nombre del sitio a secas—, deja debajo un botón con el
     nombre del destino. Ir sigue estando a un toque; lo que ya no pasa es que
     la app decida por la persona a mitad de una pregunta.

     El texto llega normalizado (minúsculas y sin acentos), así que \b basta
     para buscar palabras enteras.
     ------------------------------------------------------------------ */

  var DESTINOS = [
    { ruta: 'venture',  nombre: 'Mi emprendimiento', re: /\b(?:mi emprendimiento|mi perfil|mi idea registrada)\b/ },
    { ruta: 'business', nombre: 'Mi negocio',        re: /\b(?:mi expediente|mi negocio|mis numeros)\b/ }
  ];

  /* Lo que convierte una mención en una petición. «Mi negocio no vende»
     nombra el sitio y pregunta otra cosa; «llévame a mi negocio» lo pide. */
  var VERBOS_IR = ['ir', 've', 'vamos', 'llevame', 'lleva', 'llevar', 'abre', 'abreme', 'abrir',
    'ensename', 'muestrame', 'mostrar', 'ver', 'veo', 'mirar', 'entrar', 'entra', 'entro', 'pasame',
    'regresa', 'regresar', 'volver', 'vuelve', 'donde', 'editar', 'cambiar', 'corregir',
    'actualizar', 'completar', 'llenar'];
  var PIDE_IR = new RegExp('\\b(?:' + VERBOS_IR.join('|') + ')\\b');

  /* Salvo con el negocio mismo. «Mi negocio» y «mi emprendimiento» son el
     nombre de una pantalla, pero antes que eso son el negocio de la persona,
     y con estos verbos lo que pide es hacerle algo al negocio: «quiero abrir
     mi negocio» es empezarlo y «quiero cambiar mi negocio», darle otro giro.
     Con ellos la frase nunca se toma por un «llévame»: en la duda, Chispa
     contesta y deja el botón debajo, por si sí era ir. «Abre mi expediente»
     sigue llevando directo, porque un expediente solo se abre para verlo. */
  var VERBOS_DEL_NEGOCIO = ['abrir', 'abre', 'abreme', 'cambiar'];
  var EL_NEGOCIO = ['mi negocio', 'mi emprendimiento'];

  /* Y lo que puede acompañar a la petición sin ser otra pregunta. Si al quitar
     el sitio solo queda esto, la frase no era más que eso: ir.

     «como», «esta», «estan», «queda» e «y» ya no cuentan como relleno: con
     ellas «¿cómo está mi negocio?», «¿cómo queda mi negocio?» o «¿y mi
     negocio?» se tomaban por un «llévame» y la pregunta se quedaba sin
     respuesta. Las pocas frases de ir que las llevan van enteras en FRASES_IR. */
  var RELLENO = new RegExp('^(?:' + VERBOS_IR.concat(['quiero', 'quisiera', 'necesito', 'puedes',
    'podrias', 'me', 'te', 'a', 'al', 'el', 'la', 'los', 'las', 'de', 'del', 'en', 'por', 'favor',
    'porfa', 'porfavor', 'oye', 'chispa', 'hola', 'llego', 'ahi', 'aqui', 'ya',
    'encuentro', 'otra', 'vez', 'ahora', 'gracias']).join('|') + ')$');

  /* Se quitan enteras antes de mirar el resto palabra por palabra.
     «¿Cómo llego a mis números?» y «¿dónde está mi expediente?» preguntan por
     el camino, no por el negocio; «¿cómo está…?» y «¿cómo queda…?» no
     entran aquí, porque esas sí preguntan por el negocio. */
  var FRASES_IR = /\b(?:como llego|donde esta|donde estan|donde queda)\b/g;

  /** ¿La frase pide ir a un sitio de la app? Devuelve el destino, con `solo`
      a true si la frase no traía nada más que la petición; null si el sitio
      solo se menciona. Recibe el texto ya normalizado.

      `solo` es lo único que hace que Chispa no conteste (ver llevarA), así que
      se exige de más: ante la duda sale false, y entonces Chispa contesta y,
      si la frase tenía algún verbo de ir, deja el botón debajo. */
  function destinoPedido(t) {
    for (var i = 0; i < DESTINOS.length; i++) {
      var sitio = DESTINOS[i];
      var m = sitio.re.exec(t);
      if (!m) continue;
      var delNegocio = EL_NEGOCIO.indexOf(m[0]) >= 0;
      var resto = (t.slice(0, m.index) + ' ' + t.slice(m.index + m[0].length))
        .replace(/[^a-z0-9]+/g, ' ').replace(FRASES_IR, ' ').replace(/\s+/g, ' ').trim();
      var solo = !resto || resto.split(' ').every(function (p) {
        if (delNegocio && VERBOS_DEL_NEGOCIO.indexOf(p) >= 0) return false;
        return RELLENO.test(p);
      });
      if (solo || PIDE_IR.test(t)) return { ruta: sitio.ruta, nombre: sitio.nombre, solo: solo };
    }
    return null;
  }

  /** El botón que va debajo de la respuesta: el nombre del sitio y nada más.

      Con la letra y el relleno de 'sm', que en una fila de chat no le quitan
      el sitio a la respuesta, pero con 44 px de alto: 'sm' mide 40, y 44 es
      lo mínimo para acertarle con el pulgar. Se fija en el propio botón y no
      en .btn--sm para no cambiar los demás botones pequeños de la app. */
  function botonDestino(destino) {
    if (!destino) return null;
    var boton = UI.btn('Ir a ' + destino.nombre, {
      variant: 'ghost', size: 'sm', block: false,
      onClick: function () { UI.Router.go(destino.ruta); }
    });
    boton.style.minHeight = '44px';
    return boton;
  }

  /** La frase era solo «llévame a…». No pasa por el motor: no hay nada que
      calcular ni que buscar, y contestar con un fragmento de la base sobre
      otro tema sonaría a no haber escuchado. Chispa contesta corto y deja el
      botón; si estaba esperando un dato, lo sigue esperando.

      La frase no nombra el botón a propósito: se guarda en el historial y el
      botón no, así que al volver al chat diría «aquí abajo» sobre nada. */
  function llevarA(destino) {
    var think = typing();
    setTimeout(function () {
      think.remove();
      pushBot('Claro, eso está en **' + destino.nombre + '**. Cuando vuelvas, aquí sigo.',
              false, true, botonDestino(destino));
      w.Sound.select();
    }, 240);
  }

  /* ------------------------- Enrutado de mensajes ------------------------- */

  function handle(text) {
    pushMe(text);
    if (practice) return practiceTurn(text);

    /* La revisión de decisiones no pasa por Chispa: no es una pregunta, es
       un encargo con los hechos ya escritos. Va antes que nada para que
       ninguna intención se la quede por parecido de palabras. */
    if (text === ETIQUETA_REVISION && hayRevision()) return revisarDecisiones();

    var t = w.Mentor.util.norm(text);

    // Cancelar una serie de preguntas a medias.
    if (w.Chispa && w.Chispa.pendiente() && /^(cancelar|olvidalo|dejalo|ya no|salir|cancela)/.test(t)) {
      w.Chispa.cancelar();
      soltarEntrada();
      pushBot('Listo, lo dejamos. Lo que ya me habías dicho queda guardado por si lo retomamos.');
      paintQuick(KB.QUICK.slice(0, 6));
      return;
    }

    // Acciones explícitas: no son preguntas, son prácticas que se hacen aquí mismo.
    if (/practicar objeciones|objeciones.*practic/.test(t)) return startPractice('objeciones');
    if (/simular un cliente|simula un cliente|practicar entrevista/.test(t)) return startPractice('entrevista');
    if (/practicar una venta|simular una venta|practicar venta/.test(t)) return startPractice('venta');

    // Un sitio de la app: si la frase no era más que eso, respuesta corta y
    // botón; si traía una pregunta, Chispa la contesta y el botón va debajo.
    var destino = destinoPedido(t);
    if (destino && destino.solo) return llevarA(destino);

    /* Calculadoras de formulario que Chispa no cubre todavía. Con palabras
       enteras: buscar "cac" a secas dentro de la frase abría la calculadora
       con «cacao» o «cacahuates», y "reorden" la abría con «reordenar». */
    if (/\bcosto de impresion 3d\b/.test(t)) return openCalc('3d');
    if (/\b(?:cac|costo de adquisicion)\b/.test(t)) return openCalc('cac');
    if (/\b(?:reorden|cuanto material compro)\b/.test(t)) return openCalc('reorden');

    return chispa(text, destino);
  }

  /* ------------------------- Chispa Engine -------------------------
     Reglas, fórmulas y conocimiento antes que cualquier modelo. Si el motor
     resuelve, se termina ahí: es instantáneo, gratis y verificable. Solo lo
     que ninguna plantilla puede resolver llega al nivel 7.
     ---------------------------------------------------------------- */

  /** `destino`, si lo hay, es el sitio que la frase pedía (ver DESTINOS): su
      botón va debajo de la respuesta, sea cual sea el nivel que conteste. */
  function chispa(text, destino) {
    var r = null;
    try { r = w.Chispa.responder(text); }
    catch (e) { console.warn('[chispa]', e); }

    /* La caja se deja lista aquí, en cuanto se sabe qué espera Chispa: el
       teclado de números si pide una cifra, el de letras si pide un texto, y
       la caja de escribir dudas si no espera nada. Va en la parte síncrona y
       no en la respuesta que se pinta 240 ms después porque esto corre dentro
       del toque de enviar, y solo ahí deja el iPhone cambiar de teclado (ver
       prepararEntrada). Antes el modo se ponía dentro del setTimeout, y si a
       mitad de un cálculo la pregunta siguiente era de texto —«revisa mi
       oferta» con el precio a medias— se quedaba el teclado de números, que
       no tiene letras.

       Y va aquí porque todas las respuestas pasan por este punto: el
       resultado de un cálculo, un aviso de datos imposibles, un cambio de
       tema a mitad de la serie o una pregunta abierta. */
    prepararEntrada(r && r.pregunta);

    if (!r) return respuestaLocal(text, null, destino);

    // Niveles 1 a 6: responde el motor.
    if (r.nivel <= 6 && r.texto) {
      var think = typing();
      setTimeout(function () {
        think.remove();
        pushBot(r.texto, false, true, botonDestino(destino));
        if (r.pregunta) {
          paintQuick(['Cancelar']);
          enfocarEntrada();
        } else {
          paintQuick(seguimiento(r));
        }
        w.Sound.select();
      }, 240);
      return;
    }

    // Nivel 7: el motor no tiene plantilla, pero sí los hechos.
    if (w.AI && w.AI.disponible()) return askAI(text, r.prompt, destino);
    return respuestaLocal(text, r, destino);
  }

  /** Sin IA disponible hay dos cosas que sí existen, y en este orden:

      1. una respuesta escrita a mano para ese tema, de las 26 del mentor. Están
         desarrolladas y explican el porqué; un fragmento suelto de la base no
         se les acerca.
      2. si no hay ninguna, el conocimiento recuperado, que al menos es del tema.

      Lo que nunca se usa mientras haya algo mejor es el comodín genérico. */
  function respuestaLocal(text, r, destino) {
    var think = typing();
    setTimeout(function () {
      think.remove();

      var escrita = w.Mentor.matchIntent ? w.Mentor.matchIntent(text) : null;
      if (escrita) {
        var loc = w.Mentor.reply(text);
        // El conocimiento recuperado se ofrece como complemento, no lo pisa.
        // El botón de ir a un sitio, si lo hay, va debajo de lo último que se dice.
        var extra = complemento(r, escrita);
        pushBot(loc.text, false, true, extra ? null : botonDestino(destino));
        if (extra) setTimeout(function () { pushBot(extra, false, true, botonDestino(destino)); }, 500);
        paintQuick(loc.follow && loc.follow.length ? loc.follow.slice(0, 3).concat(sugerenciasChispa().slice(0, 2))
                                                  : sugerenciasChispa());
        w.Sound.select();
        return;
      }

      if (r && r.fuentes && r.fuentes.length) {
        var f = r.fuentes[0];
        pushBot('**' + f.titulo + '**\n\n' + f.cuerpo +
          '\n\nSi quieres, dime “calcular un precio”, “tu cliente ideal” o “un desafío para hoy” y lo trabajamos con tus números.',
          false, true, botonDestino(destino));
        paintQuick(sugerenciasChispa());
        w.Sound.select();
        return;
      }

      var fb = w.Mentor.reply(text);
      pushBot(fb.text, false, true, botonDestino(destino));
      paintQuick(sugerenciasChispa());
      w.Sound.select();
    }, 380);
  }

  /** Una segunda entrada de la base, solo si aporta algo distinto de lo ya
      dicho. Repetir el mismo consejo con otras palabras cansa. */
  function complemento(r, intencionEscrita) {
    if (!r || !r.fuentes || !r.fuentes.length) return null;
    var f = r.fuentes[0];
    // Los ejemplos y los errores concretos son lo que más suma a una
    // explicación general; las reglas suelen decir lo mismo otra vez.
    if (f.tipo !== 'ejemplo' && f.tipo !== 'error' && f.tipo !== 'diagnostico') return null;
    var titulo = w.Mentor.util.norm(f.titulo);
    if (titulo && w.Mentor.util.norm(intencionEscrita.title || '').indexOf(titulo) >= 0) return null;
    return '**' + f.titulo + '**\n\n' + f.cuerpo;
  }

  function sugerenciasChispa() {
    var out = [];
    /* Con Impulso, la primera sugerencia es la revisión de decisiones. Va
       delante porque es lo único de esta pantalla que no se puede hacer sin
       pagar, y porque solo tiene sentido cuando ya hay decisiones tomadas:
       ofrecérsela a alguien que acaba de entrar sería enseñarle una pantalla
       vacía con un nombre bonito. */
    if (hayRevision()) out.push(ETIQUETA_REVISION);
    w.Chispa.INTENCIONES.forEach(function (i) { if (out.length < 5) out.push(i.etiqueta); });
    return out;
  }

  /* ------------------------- Revisión de decisiones -------------------------

     Lo que Chispa hace aquí no lo puede hacer una plantilla: mirar TODO lo que
     esta persona ha decidido —su precio, su costo, su cliente, su oferta, en
     qué etapa está y qué lleva hecho— y decir qué no cuadra entre sí.

     Es determinista en lo que importa: los hechos los arma la app y van
     escritos, con orden de no inventar ninguno. El modelo solo los cruza y los
     ordena. Es la misma regla que sostiene todo lo demás — el modelo nunca es
     la fuente de la verdad.
     ------------------------------------------------------------------------ */

  var ETIQUETA_REVISION = '🔎 Revisa mis decisiones';

  /** Solo con Impulso, y solo si ya hay algo que revisar. Tres decisiones o
      dos secciones del expediente es el mínimo para que la revisión diga algo
      y no sea una lista de huecos. */
  function hayRevision() {
    if (!w.IAImpulso || !w.IAImpulso.disponible()) return false;
    try {
      var v = w.Venture.active();
      var cuantas = Object.keys(v.decisions || {}).length;
      var secciones = w.CONFIG.DOSSIER.filter(function (s) { return !!w.Store.state.dossier[s.key]; }).length;
      return cuantas >= 3 || secciones >= 2;
    } catch (e) { return false; }
  }

  /** Los hechos, escritos por la app. El modelo recibe esto y nada más. */
  function hechosParaRevisar() {
    var t = w.Venture.terms();
    var v = w.Venture.active();
    var s = w.Store.state;
    var lineas = [];

    lineas.push('NEGOCIO: ' + t.negocio);
    if (t.tiene.producto) lineas.push('VENDE: ' + t.producto);
    if (t.tiene.cliente) lineas.push('A: ' + t.cliente);
    lineas.push('ETAPA: ' + (t.etapaCorta || 'sin definir'));
    if (t.objetivo) lineas.push('OBJETIVO: ' + t.objetivo);
    if (t.lugar) lineas.push('DONDE: ' + t.lugar);

    if (t.precio) lineas.push('PRECIO: $' + t.precio);
    if (t.costo) lineas.push('COSTO POR ' + String(t.unidad).toUpperCase() + ': $' + t.costo);
    if (t.precio && t.costo) {
      var margen = Math.round(((t.precio - t.costo) / t.precio) * 100);
      lineas.push('MARGEN: ' + margen + '%');
    }
    if (t.minutos) lineas.push('TIEMPO AL DIA: ' + t.minutos + ' minutos');
    if (t.presupuesto) lineas.push('PRESUPUESTO: ' + t.presupuesto);

    var decs = v.decisions || {};
    Object.keys(decs).forEach(function (k) {
      var d = decs[k];
      if (!d || !d.value) return;
      lineas.push('DECIDIO ' + (d.label || k) + ': ' + w.Venture.util.shorten(String(d.value), 140));
    });

    w.CONFIG.DOSSIER.forEach(function (sec) {
      var data = s.dossier[sec.key];
      if (!data || !data.answers) return;
      var txt = '';
      for (var campo in data.answers) {
        if (!Object.prototype.hasOwnProperty.call(data.answers, campo)) continue;
        txt += ' ' + String(data.answers[campo] || '');
      }
      txt = txt.trim();
      if (txt) lineas.push('EXPEDIENTE · ' + sec.title + ': ' + w.Venture.util.shorten(txt, 200));
    });

    var prog = w.Engine.overallProgress();
    lineas.push('RUTA: ' + prog.done + ' de ' + prog.total + ' paradas');

    return lineas.join('\n');
  }

  /** Lo llama handle(), que ya pintó el mensaje del usuario. */
  function revisarDecisiones() {
    var prompt =
      'Estos son TODOS los datos de un negocio pequeño, escritos por su dueño ' +
      'dentro de la app:\n\n' + hechosParaRevisar() + '\n\n' +
      'Revísalos como lo haría alguien con experiencia que quiere ayudar, no ' +
      'lucirse. En español de México, tuteando, sin adornos.\n\n' +
      'Estructura la respuesta así:\n' +
      '1. Lo que está bien: una o dos cosas concretas, con el dato que lo dice.\n' +
      '2. Lo que no cuadra: hasta tres cosas que se contradicen entre sí o que ' +
      'no encajan con su etapa. Cita el dato exacto.\n' +
      '3. Lo primero que haría yo esta semana: UNA cosa, concreta y de esta semana.\n\n' +
      'REGLAS: no inventes ni un dato que no esté arriba. Si algo falta y es ' +
      'importante, dilo como lo que es —un hueco—, no lo supongas. No felicites ' +
      'de más y no repitas los datos por repetirlos.';

    askAI(ETIQUETA_REVISION, prompt);
  }

  function seguimiento(r) {
    if (r.intencion === 'calcular_precio') return ['Punto de equilibrio', 'Tu margen', 'Un desafío para hoy'];
    if (r.intencion === 'definir_cliente') return ['Revisar tu propuesta', 'Un desafío para hoy'];
    if (r.intencion === 'evaluar_oferta') return ['Calcular un precio', 'Un desafío para hoy'];
    return sugerenciasChispa();
  }

  /** Cuando Chispa pide un dato, el teclado debe abrirse listo para eso:
      `pregunta` es la que devolvió Chispa.responder(), o nada si no espera
      ningún dato, y entonces la caja vuelve a ser la de siempre.

      Se llama en la parte síncrona de la respuesta (ver chispa), al cancelar
      y al empezar una práctica: siempre dentro del toque de enviar. */
  function prepararEntrada(pregunta) {
    var input = UI.qs('.chat-input');
    if (!input) return;
    var eraNumero = input.getAttribute('inputmode') === 'decimal';
    var esNumero = !!pregunta && pregunta.tipo === 'num';

    if (pregunta) input.setAttribute('inputmode', esNumero ? 'decimal' : 'text');
    else input.removeAttribute('inputmode');
    input.placeholder = !pregunta ? PH_ENTRADA
      : (pregunta.ph ? 'Por ejemplo: ' + pregunta.ph : 'Escribe tu respuesta…');

    /* Con la caja enfocada, el iPhone no cambia de teclado hasta que se vuelve
       a enfocar: tocar «enviar» no le quita el foco, así que el teclado de
       antes se quedaría puesto. Se suelta y se retoma en el acto porque esto
       siempre corre dentro del toque de enviar (handle → chispa, la práctica o
       el cancelar), que es cuando el sistema deja volver a abrir el teclado;
       desde un setTimeout ya no lo deja. Solo cuando el teclado cambia de
       verdad: sin `inputmode` y con 'text' es el mismo, y soltarlo para nada
       lo haría parpadear. */
    if (eraNumero !== esNumero && d.activeElement === input) {
      try { input.blur(); input.focus({ preventScroll: true }); } catch (e) {}
    }
  }

  /** Y con la pregunta ya en pantalla, el cursor va a la caja. El teclado ya
      lo eligió prepararEntrada(); aquí solo se enfoca. */
  function enfocarEntrada() {
    var input = UI.qs('.chat-input');
    if (!input) return;
    try { input.focus({ preventScroll: true }); } catch (e) {}
  }

  /** Y cuando el cálculo termina o se cancela, la caja vuelve a ser la de
      siempre. Antes nada la regresaba: se quedaba con el teclado de números y
      con «Por ejemplo: 60» para el resto de la conversación. En el iPhone ese
      teclado no tiene letras, así que la siguiente duda ya no se podía
      escribir. Sin `inputmode`, como la deja dock() al pintarla. */
  function soltarEntrada() { prepararEntrada(null); }

  function localFallback(text, aviso, destino) {
    var r = w.Mentor.reply(text);
    pushBot(r.text, false, true, botonDestino(destino));
    if (r.follow && r.follow.length) paintQuick(r.follow.concat(KB.QUICK.slice(0, 3)));
    else paintQuick(KB.QUICK.slice(0, 6));
    w.Sound.select();
    if (aviso) UI.toast(aviso, 'red', '⚠️', 4200);
  }

  /** El modelo recibe los hechos que Chispa ya resolvió, no la pregunta suelta:
      el conocimiento aplicable va delante y con la orden de no inventar. */
  function askAI(text, contexto, destino) {
    var think = typing();
    w.AI.ask(contexto || text).then(function (answer) {
      think.remove();
      pushBot(answer, false, true, botonDestino(destino));
      paintQuick(sugerenciasChispa());
      w.Sound.select();
    }).catch(function (err) {
      think.remove();
      localFallback(text, (err && err.message) || 'La IA no respondió.', destino);
    });
  }

  /* ------------------------- Práctica guiada ------------------------- */

  function startPractice(key) {
    var p = KB.PRACTICE[key];
    if (!p) return;
    // En la práctica se contesta con palabras, aunque viniera de un cálculo a medias.
    soltarEntrada();
    practice = { key: key, turn: 0, score: 0, total: p.turns.length };
    var think = typing();
    setTimeout(function () {
      think.remove();
      pushBot('🎭 **' + p.title + '**\n\n' + p.intro);
      setTimeout(function () {
        pushBot('👤 “' + p.turns[0].client + '”');
        paintQuick(['Terminar práctica']);
      }, 700);
    }, 500);
  }

  function practiceTurn(answer) {
    var p = KB.PRACTICE[practice.key];
    if (/terminar/i.test(answer)) return endPractice();

    var turn = p.turns[practice.turn];
    var r = w.Mentor.scorePracticeTurn(turn, answer);
    if (r.ok) { practice.score++; w.Sound.correct(); }
    else w.Sound.alert();

    var think = typing();
    setTimeout(function () {
      think.remove();
      pushBot(r.feedback);
      practice.turn++;
      if (practice.turn >= p.turns.length) {
        setTimeout(endPractice, 700);
      } else {
        setTimeout(function () {
          pushBot('👤 “' + p.turns[practice.turn].client + '”');
        }, 650);
      }
    }, 450);
  }

  function endPractice() {
    var p = KB.PRACTICE[practice.key];
    var pct = Math.round((practice.score / practice.total) * 100);
    var xp = 15 + practice.score * 8;
    practice = null;
    var msg = '🏁 **Práctica terminada.**\n\nAcertaste ' + pct + '% de los momentos clave.\n\n' +
      (pct >= 75 ? 'Muy bien: ya tienes el reflejo correcto. Ahora hazlo con una persona real.'
        : (pct >= 40 ? 'Vas bien. Lo que más te falta es preguntar antes de responder.'
                     : 'Repítela un par de veces. La clave siempre es la misma: valida, pregunta, y solo entonces responde.'));
    pushBot(msg);
    w.Engine.addXP(xp);
    UI.toast('+' + xp + ' XP por practicar', 'gold', '⚡');
    paintQuick(KB.QUICK.slice(0, 6));
  }

  /* ------------------------- Calculadoras ------------------------- */

  function numField(label, ph, val) {
    var input = el('input', { class: 'input', type: 'number', inputmode: 'decimal', placeholder: ph });
    if (val != null) input.value = val;
    return { node: el('div', { class: 'field' }, [el('label', { class: 'field__label', text: label }), input]), input: input };
  }

  function openCalc(kind) {
    var fields = [], title = '', run;

    if (kind === 'equilibrio') {
      title = '⚖️ Punto de equilibrio';
      var f1 = numField('Costos fijos del mes ($)', '2400');
      var f2 = numField('Precio de venta ($)', '190');
      var f3 = numField('Costo variable por unidad ($)', '60');
      fields = [f1, f2, f3];
      run = function () { return w.Mentor.CALC.equilibrio(+f1.input.value, +f2.input.value, +f3.input.value); };
    } else if (kind === 'precio') {
      title = '🏷️ Precio sugerido';
      var p1 = numField('Tu costo unitario ($)', '87');
      var p2 = numField('Precio más bajo del mercado ($)', '150');
      var p3 = numField('Precio más alto del mercado ($)', '300');
      var p4 = numField('¿Cuánto gana o ahorra tu cliente? ($, opcional)', '800');
      fields = [p1, p2, p3, p4];
      run = function () { return w.Mentor.CALC.precio(+p1.input.value, +p2.input.value, +p3.input.value, +p4.input.value); };
    } else if (kind === '3d') {
      title = '🖨️ Costo de impresión 3D';
      var t1 = numField('Gramos de filamento', '80');
      var t2 = numField('Precio del kilo ($)', '350');
      var t3 = numField('Horas de impresión', '6');
      var t4 = numField('Costo de energía por hora ($)', '0.9');
      var t5 = numField('Minutos de tu trabajo', '40');
      var t6 = numField('Valor de tu hora ($)', '60');
      var t7 = numField('Empaque y envío ($)', '8');
      fields = [t1, t2, t3, t4, t5, t6, t7];
      run = function () {
        return w.Mentor.CALC.impresion3d(+t1.input.value, +t2.input.value, +t3.input.value,
          +t4.input.value, +t5.input.value, +t6.input.value, +t7.input.value);
      };
    } else if (kind === 'cac') {
      title = '💸 Costo por cliente (CAC)';
      var c1 = numField('Inversión en publicidad ($)', '2000');
      var c2 = numField('Clientes conseguidos', '8');
      var c3 = numField('Margen por cliente ($)', '180');
      fields = [c1, c2, c3];
      run = function () { return w.Mentor.CALC.cac(+c1.input.value, +c2.input.value, +c3.input.value); };
    } else if (kind === 'reorden') {
      title = '📦 Punto de reorden';
      var r1 = numField('Consumo por semana (unidades)', '20');
      var r2 = numField('Semanas que tarda tu proveedor', '2');
      var r3 = numField('Semanas de colchón', '1');
      fields = [r1, r2, r3];
      run = function () { return w.Mentor.CALC.reorden(+r1.input.value, +r2.input.value, +r3.input.value); };
    }

    var out = el('div', { class: 'col', style: { gap: '10px' } });

    UI.sheet([
      el('div', { class: 'col', style: { gap: '12px' } }, fields.map(function (f) { return f.node; })),
      UI.btn('Calcular', {
        variant: 'brand',
        onClick: function () {
          var r;
          try { r = run(); } catch (e) { r = { error: 'Revisa los datos.' }; }
          UI.clear(out);
          if (r.error) {
            out.appendChild(el('div', { class: 'card card--tight', style: { background: 'var(--red-soft)', borderColor: 'var(--red)' } }, [
              el('div', { class: 'small', style: { color: 'var(--red-dark)', fontWeight: '800' }, text: r.error })
            ]));
            w.Sound.wrong();
          } else {
            out.appendChild(el('div', { class: 'calc-out', html: UI.rich(r.text) }));
            w.Sound.cash();
            w.FX.burst(out, { count: 14, colors: ['#43C95E', '#FFC800'] });
            out.appendChild(UI.btn('Mandarlo al chat', {
              variant: 'ghost', size: 'sm',
              onClick: function () {
                UI.closeSheet();
                pushBot('**' + title + '**\n\n' + r.text);
              }
            }));
          }
        }
      }),
      out
    ], { titulo: title });
  }

  /* ------------------------- Revisión de textos ------------------------- */

  var REVIEW_MISSIONS = {
    oferta: {
      id: 'rev-oferta', title: 'Revisión de tu oferta', dossier: 'oferta',
      label: 'Pega aquí tu oferta completa',
      ph: 'Ayudo a dueños de perros grandes a que su perro nunca se pierda, con placas grabadas irrompibles, en 48 h, con garantía de 1 año, por $220.',
      rubric: [
        { id: 'a', label: 'Nombra a un cliente concreto', check: 'audience' },
        { id: 'b', label: 'Promete un resultado, no solo un objeto', check: 'outcome' },
        { id: 'c', label: 'Incluye precio y plazo', check: 'quote2' },
        { id: 'd', label: 'Está escrita en términos verificables', check: 'concrete' }
      ]
    },
    cliente: {
      id: 'rev-cliente', title: 'Revisión de tu cliente ideal', dossier: 'cliente',
      label: 'Describe a tu cliente ideal',
      ph: 'Le vendo a dueños de perros grandes que necesitan placas resistentes porque las de metal se borran, y los encuentro en grupos de adiestramiento.',
      rubric: [
        { id: 'a', label: 'El grupo es específico', check: 'audience' },
        { id: 'b', label: 'Menciona una necesidad real', check: 'problem' },
        { id: 'c', label: 'Dice dónde encontrarlos', check: 'filled' },
        { id: 'd', label: 'Evita generalidades', check: 'concrete' }
      ]
    }
  };

  function openReview(kind) {
    var m = REVIEW_MISSIONS[kind];
    var saved = w.Store.state.dossier[m.dossier];
    var t = w.Venture.terms();
    // El ejemplo del campo se escribe con SU producto, no con el de la demo.
    var ejemplo = w.Personalize.ready()
      ? (kind === 'oferta'
          ? 'Ayudo a ' + t.tuCliente + ' a [resultado] con ' + t.producto + ', en [plazo], con [garantía], por $[precio].'
          : 'Le vendo a ' + t.tuCliente + ' que necesita [X] porque [causa], y los encuentro en [lugar real].')
      : m.ph;
    var ta = el('textarea', { class: 'textarea', rows: '5', placeholder: ejemplo });
    if (saved && saved.answers) {
      ta.value = Object.keys(saved.answers).map(function (k) { return saved.answers[k]; }).join(' ');
    }
    var out = el('div', { class: 'col', style: { gap: '10px' } });

    UI.sheet([
      el('h2', { class: 'h3', text: m.title }),
      el('div', { class: 'field' }, [el('label', { class: 'field__label', text: m.label }), ta]),
      UI.btn('Revisar', {
        variant: 'purple',
        onClick: function () {
          var txt = (ta.value || '').trim();
          if (w.Mentor.util.words(txt).length < 4) { UI.toast('Escribe un poco más', 'red', '✍️'); return; }
          var ev = w.Mentor.evaluate(m, { texto: txt });
          UI.clear(out);
          out.appendChild(el('div', { class: 'row', style: { gap: '10px', alignItems: 'flex-start' } }, [
            el('div', { class: 'mascot mascot--sm', html: w.Mascot.svg(ev.verdict.mood) }),
            el('div', { class: 'speech' + (ev.score >= 70 ? ' speech--green' : '') }, [
              el('div', { class: 'small', style: { fontWeight: '900' }, text: ev.verdict.emoji + ' ' + ev.score + '/100 · ' + ev.verdict.title }),
              el('div', { class: 'tiny', style: { marginTop: '4px', textTransform: 'none', letterSpacing: '0' },
                text: 'Cumples ' + ev.breakdown.passed + ' de ' + ev.breakdown.total +
                      ' criterios · cada uno vale ' + ev.breakdown.perCriterion + ' puntos' })
            ])
          ]));
          var pts = ev.breakdown.perCriterion;
          var rub = el('div', { class: 'rubric' });
          ev.results.forEach(function (r, i) {
            rub.appendChild(el('div', { class: 'rubric-item ' + (r.ok ? 'ok' : 'no'), style: { animationDelay: (i * .08) + 's' } }, [
              el('span', { class: 'rubric-item__ico', text: r.ok ? '✅' : '⚠️' }),
              el('div', { class: 'grow', style: { minWidth: '0' } }, [
                el('div', { class: 'rubric-item__t', text: r.label }),
                el('div', { class: 'rubric-item__p', text: r.note })
              ]),
              el('span', { class: 'rubric-item__pts' + (r.ok ? ' is-won' : ''), text: '+' + pts })
            ]));
          });
          out.appendChild(rub);
          if (ev.improved && ev.improved.template) {
            out.appendChild(el('div', { class: 'card card--tight', style: { background: 'var(--brand-soft)', borderColor: 'var(--brand)' } }, [
              el('div', { class: 'tiny', style: { color: 'var(--brand)' }, text: 'Plantilla sugerida' }),
              el('div', { class: 'small', style: { marginTop: '6px', whiteSpace: 'pre-wrap' }, text: ev.improved.template })
            ]));
          }
          out.appendChild(UI.btn('Guardar en Mi Negocio', {
            variant: 'green', size: 'sm',
            onClick: function () {
              w.Store.set(function (s) {
                s.dossier[m.dossier] = { answers: { texto: txt }, score: ev.score, at: Date.now(), from: 'mentor' };
              }, 'dossier');
              // También al perfil: es una decisión tomada, no solo una nota.
              w.Venture.absorb('mentor', { texto: txt }, { dossier: m.dossier, score: ev.score, title: m.title });
              w.Engine.checkBadges();
              UI.closeSheet();
              UI.toast('Guardado en Mi Negocio', 'green', '📂');
            }
          }));
          ev.score >= 70 ? w.Sound.correct() : w.Sound.alert();
        }
      }),
      out
    ]);
  }

  /* ------------------------- Auditoría completa del expediente ------------------------- */

  var AUDIT_RUBRICS = {
    idea:      [{ id:'a', label:'Nombra a un cliente específico', check:'audience' },
                { id:'b', label:'Incluye una cifra o un plazo', check:'number' },
                { id:'c', label:'Está escrita en términos verificables', check:'concrete' }],
    problema:  [{ id:'a', label:'Describe un problema real', check:'problem' },
                { id:'b', label:'Recoge datos o palabras del cliente', check:'quote' },
                { id:'c', label:'Es concreto, no una generalidad', check:'concrete' }],
    cliente:   [{ id:'a', label:'El grupo es específico', check:'audience' },
                { id:'b', label:'Menciona una necesidad real', check:'problem' },
                { id:'c', label:'Dice dónde encontrarlos', check:'filled' }],
    oferta:    [{ id:'a', label:'Nombra al cliente', check:'audience' },
                { id:'b', label:'Promete un resultado, no un objeto', check:'outcome' },
                { id:'c', label:'Incluye precio y plazo', check:'quote2' }],
    precio:    [{ id:'a', label:'Tiene costo y precio', check:'numbers' },
                { id:'b', label:'El margen es sano', check:'margin' },
                { id:'c', label:'El precio está justificado', check:'reason' }],
    identidad: [{ id:'a', label:'Nombra a un cliente', check:'audience' },
                { id:'b', label:'Promete un resultado', check:'outcome' },
                { id:'c', label:'Evita frases genéricas', check:'concrete' }],
    canales:   [{ id:'a', label:'Los canales son concretos', check:'concrete' },
                { id:'b', label:'Justificas por qué está ahí tu cliente', check:'reason' },
                { id:'c', label:'Hay una acción semanal medible', check:'measurable' }],
    ventas:    [{ id:'a', label:'El mensaje es personalizado', check:'personal' },
                { id:'b', label:'Incluye precio y plazo', check:'quote2' },
                { id:'c', label:'Hace preguntas, no solo afirma', check:'question' }],
    numeros:   [{ id:'a', label:'Hay cifras reales', check:'numbers' },
                { id:'b', label:'Se puede calcular la utilidad', check:'number' },
                { id:'c', label:'Sacaste una conclusión', check:'reason' }],
    procesos:  [{ id:'a', label:'Tiene al menos 5 pasos', check:'steps' },
                { id:'b', label:'Los pasos empiezan con verbo', check:'verbs' },
                { id:'c', label:'Se puede delegar tal cual está', check:'concrete' }],
    clientes:  [{ id:'a', label:'Hay clientes concretos', check:'concrete' },
                { id:'b', label:'Hay números', check:'number' },
                { id:'c', label:'Identificas qué funcionó', check:'reason' }],
    plan:      [{ id:'a', label:'La meta es medible', check:'measurable' },
                { id:'b', label:'Hay tres acciones con cantidad', check:'steps' },
                { id:'c', label:'Las acciones dependen de ti', check:'controllable' }]
  };

  /** Cuántas secciones del expediente están llenas. */
  function seccionesLlenas() {
    var s = w.Store.state;
    return w.CONFIG.DOSSIER.filter(function (sec) { return !!s.dossier[sec.key]; }).length;
  }

  function fullAudit() {
    var s = w.Store.state;
    var resultados = [];

    w.CONFIG.DOSSIER.forEach(function (sec) {
      var data = s.dossier[sec.key];
      if (!data || !data.answers) return;
      var rubric = AUDIT_RUBRICS[sec.key] || [
        { id: 'a', label: 'Está desarrollado', check: 'filled' },
        { id: 'b', label: 'Es concreto', check: 'concrete' }
      ];
      var ev = w.Mentor.evaluate({ id: 'audit-' + sec.key, rubric: rubric, dossier: sec.key }, data.answers);
      resultados.push({ sec: sec, ev: ev });
    });

    if (!resultados.length) return null;

    var global = Math.round(resultados.reduce(function (a, r) { return a + r.ev.score; }, 0) / resultados.length);
    var fallos = [];
    resultados.forEach(function (r) {
      r.ev.results.forEach(function (x) {
        if (!x.ok) fallos.push({ seccion: r.sec, score: r.ev.score, label: x.label, note: x.note });
      });
    });
    fallos.sort(function (a, b) { return a.score - b.score; });

    return { resultados: resultados, global: global, prioridades: fallos.slice(0, 3),
             pendientes: w.CONFIG.DOSSIER.length - resultados.length };
  }

  function openFullAudit() {
    var a = fullAudit();
    if (!a) {
      UI.toast('Todavía no hay nada que auditar en Mi Negocio', 'red', '📂');
      return false;
    }
    var color = a.global >= 70 ? 'var(--green)' : (a.global >= 45 ? 'var(--gold-dark)' : 'var(--red)');

    var ring = el('div', { class: 'score-ring', style: { '--sc-c': color } }, [
      el('div', { class: 'score-ring__in' }, [
        el('div', { class: 'score-ring__n', style: { color: color }, text: '0' }),
        el('div', { class: 'tiny', text: 'de 100' })
      ])
    ]);
    setTimeout(function () {
      ring.style.setProperty('--p', a.global);
      w.FX.count(ring.querySelector('.score-ring__n'), 0, a.global, 900);
    }, 100);

    var lista = el('div', { class: 'col', style: { gap: '8px' } });
    a.resultados.slice().sort(function (x, y) { return x.ev.score - y.ev.score; }).forEach(function (r) {
      var c = r.ev.score >= 70 ? 'green' : (r.ev.score >= 45 ? 'gold' : 'red');
      lista.appendChild(el('div', { class: 'card card--tight' }, [
        el('div', { class: 'row', style: { gap: '10px' } }, [
          el('span', { style: { fontSize: '20px' }, text: r.sec.icon }),
          el('span', { class: 'small grow', style: { fontWeight: '900' }, text: r.sec.title }),
          el('span', { class: 'small', style: { fontWeight: '900', color: 'var(--' + (c === 'gold' ? 'gold-dark' : c === 'green' ? 'green-dark' : 'red') + ')' },
            text: r.ev.score + '/100' })
        ]),
        el('div', { style: { marginTop: '8px' } }, [UI.pbar(r.ev.score, c, true)])
      ]));
    });

    UI.sheet([
      el('h2', { class: 'h3', text: '🔬 Auditoría de tu negocio' }),
      el('div', { class: 'small', text: a.pendientes
        ? 'Revisé las ' + a.resultados.length + ' secciones que tienes escritas. Faltan ' + a.pendientes + ' por llenar.'
        : 'Revisé las 12 secciones de tu expediente.' }),
      ring,
      el('div', { class: 'row', style: { gap: '10px', alignItems: 'flex-start' } }, [
        el('div', { class: 'mascot mascot--sm', html: w.Mascot.svg(a.global >= 70 ? 'happy' : 'think') }),
        el('div', { class: 'speech' + (a.global >= 70 ? ' speech--green' : '') }, [
          el('div', { class: 'small', text: a.global >= 70
            ? 'Tu negocio está bien definido. Lo que sigue es ejecutar, no seguir puliendo el papel.'
            : (a.global >= 45
              ? 'Tienes la base. Lo que te frena al vender son los tres puntos de abajo.'
              : 'Todavía está muy general. Concretar estas tres cosas cambia por completo tus conversaciones de venta.') })
        ])
      ]),
      a.prioridades.length ? el('h3', { class: 'sep', text: 'Arregla esto primero' }) : null,
      el('div', { class: 'rubric' }, a.prioridades.map(function (p, i) {
        return el('div', { class: 'rubric-item no', style: { animationDelay: (i * 0.1) + 's' } }, [
          el('span', { class: 'rubric-item__ico', text: ['1️⃣', '2️⃣', '3️⃣'][i] }),
          el('div', [
            el('div', { class: 'rubric-item__t', text: p.seccion.icon + ' ' + p.seccion.title + ' — ' + p.label }),
            el('div', { class: 'rubric-item__p', text: p.note })
          ])
        ]);
      })),
      el('h3', { class: 'sep', text: 'Todas las secciones' }),
      lista,
      UI.btn('Ir a Mi Negocio', { variant: 'brand', onClick: function () { UI.closeSheet(); UI.Router.go('business'); } })
    ]);
    w.Sound.cash();
    return true;
  }

  UI.Router.register('mentor', render);
  w.MentorScreen = { audit: openFullAudit, seccionesLlenas: seccionesLlenas };
})(window, document);
