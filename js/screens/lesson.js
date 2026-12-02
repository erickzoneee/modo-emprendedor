/* ==========================================================================
   LECCIÓN — reproductor con 9 tipos de ejercicio + resultados

   Y, desde las lecciones-juego, también el sitio donde se enchufan los juegos
   nuevos: cada uno vive en su archivo, se registra en `window.Juegos` (al
   final de este) y habla con la lección por un contrato chico. Lo que cuesta
   algo —vidas, puntos, nota, repaso— se decide aquí, en `juzgar()`; un juego
   solo dice qué pasó.

   Una lección está «convertida» cuando trae `intro`. Sin `intro` se juega
   igual que siempre: es lo que está en producción.
   ========================================================================== */
(function (w, d) {
  'use strict';

  var UI = w.UI, el = UI.el;

  var S = null; // estado de la sesión

  /* Los juegos registrados: tipo → { crea, sinVida, sinNota }. Los nueve
     ejercicios de siempre no pasan por aquí: los construye el `switch` de
     paint(), y por eso sus nombres quedan reservados.

     Sin prototipo a propósito: en un objeto cualquiera, un paso que dijera
     ser de tipo «constructor» o «toString» encontraría algo, y no un juego. */
  var REGISTRO = Object.create(null);
  var DE_HOY = ['quiz', 'tf', 'multi', 'order', 'match', 'fill', 'slider', 'sim', 'write'];
  var DE_LA_CASA = ['intro', 'concept', 'case', 'apply', 'done'];

  /* ==================================================================
     ARRANQUE
     ================================================================== */

  function render(params) {
    var lesson = w.Engine.lessonById(params.id);
    if (!lesson) return el('div', { class: 'screen', text: 'Lección no encontrada' });

    /* Si la sesión anterior se quedó con un paso vivo —se salió de la lección
       por un camino que no pasa por exit()—, aquí se le apaga lo suyo. Su
       ficha deja de ser la de nadie en cuanto `S` cambia, pero un reloj o un
       micrófono no se enteran solos. */
    if (S) { cierraPaso(); S.turno = null; }

    var cuentan = conNota(lesson);

    S = {
      lesson: lesson,
      seq: buildSequence(lesson),
      i: 0,
      errors: 0,
      correct: 0,
      answered: 0,
      xp: 0,
      startedAt: Date.now(),
      current: null,
      phase: 'answer',

      conv: !!lesson.intro,   // convertida: se presenta con una frase y lo fallado regresa
      cuentan: cuentan,       // índice del ejercicio → tiene nota (y por tanto parte de los puntos)
      conNota: Object.keys(cuentan).length, // entre cuántos se reparten los puntos de una convertida
      turno: null,            // la ficha del paso en pantalla; L.activo() compara contra ella
      cola: [],               // lo fallado, en el orden en que se falló, esperando el repaso
      repaso: false,          // ya se llegó al final y lo fallado está de vuelta
      escena: null,           // el vecino del paso: el último que pidió la cabecera o el juego
      resueltos: {},          // índice del ejercicio → se acertó (a la primera o en el repaso)
      contestado: false,      // ya hay una respuesta dada, o un juego sin botón empezado: salir pregunta antes
      fallosSeguidos: 0,      // al segundo seguido, Chispa ya no se pone triste: entra explicando
      titulos: {},            // por dónde va la rotación de los títulos de Chispa en el pie
      tapado: 0,              // cuántas capas tapan el juego ahora mismo (hoja, aviso, pregunta)
      avisoEnergia: false,    // el aviso de «se acabó la energía» ya salió en esta lección
      salio: false,           // se salió de la lección: lo que llegue tarde ya no es de nadie
      barra: 0,               // lo más lejos que ha llegado la barra: nunca retrocede
      raiz: null
    };

    /* `lesson-conv` es el asa de la hoja de estilos: lo que solo cambia en una
       convertida —el pie con Chispa— cuelga de ella, y así una lección sin
       convertir no se mueve ni un píxel. */
    var root = el('div', { class: 'col' + (S.conv ? ' lesson-conv' : ''),
      style: { minHeight: '100%', position: 'relative', gap: '0' } });
    S.raiz = root;
    // Quien entró a la lección con el teclado sigue con el teclado: ve el anillo desde la primera consigna.
    apuntaTeclado();
    root.appendChild(el('h1', { class: 'sr-only', text: 'Lección: ' + lesson.title }));
    root.appendChild(topBar());
    var body = el('div', { class: 'lesson-body', id: 'lesson-body' });
    root.appendChild(body);
    root.appendChild(footer());
    /* La región por la que se le habla al lector de pantalla. Va fuera del pie
       a propósito: mientras se juega algo sin botón el pie está escondido, y
       una región viva dentro de algo escondido no anuncia nada — justo en los
       juegos que más la necesitan (la tarjeta siguiente, el mensaje nuevo). */
    root.appendChild(el('div', { class: 'sr-only', id: 'lesson-anuncio', 'aria-live': 'polite' }));
    setTimeout(function () { paint(); }, 30);
    return root;
  }

  function buildSequence(lesson) {
    if (lesson.intro) return secuenciaConvertida(lesson);

    var seq = [{ type: 'concept' }];
    if (lesson.cas) seq.push({ type: 'case' });
    // El caso de ejemplo es de otro negocio; este paso lo traduce al del usuario
    // antes de que empiecen los ejercicios.
    if (w.Personalize.example(lesson)) seq.push({ type: 'apply' });
    /* El paso que habla del negocio (`aplica`) llega al juego con sus fichas
       ya puestas, esté la lección convertida o no: es lo que promete el
       contrato. Hoy ninguna lección sin convertir trae uno, así que para
       ellas esto no cambia nada. */
    lesson.steps.forEach(function (st) { seq.push(st && st.aplica ? conFichas(st) : st); });
    seq.push({ type: 'done' });
    return seq;
  }

  /* Una convertida: la presentación, los ejercicios y el final. El concepto,
     el caso y «aplicado a tu idea» ya no son pantallas: esperan en la hoja
     «La idea completa».

     Cada ejercicio va envuelto —{ ej, n, repaso }— porque el paso es el mismo
     objeto que vive en LESSONS y no se le puede escribir nada: ni que es un
     repaso, ni qué número de ejercicio es. `n` es su sitio en `steps`, que es
     como `cierre.si` nombra al ejercicio que sostiene el logro. */
  function secuenciaConvertida(lesson) {
    var seq = [{ type: 'intro' }];
    lesson.steps.forEach(function (st, n) {
      seq.push({ ej: st.aplica ? conFichas(st) : st, n: n, repaso: false });
    });
    seq.push({ type: 'done' });
    return seq;
  }

  /** El paso de una entrada de la secuencia, venga envuelto o no. */
  function pasoDe(entrada) {
    return (entrada && entrada.ej) ? entrada.ej : entrada;
  }

  /* El ejercicio que habla del negocio de quien juega trae fichas —«Piensa en
     {productoCorto}»— y aquí se cambian por sus palabras. Sobre una COPIA: el
     original se queda con sus llaves para la próxima vez, que puede ser con
     otro negocio. Solo se miran los cuatro campos donde las fichas están
     permitidas: la consigna, la aclaración, y el texto y el eco de cada opción. */
  function conFichas(st) {
    var P = w.Personalize;
    function pon(s) { return (typeof s === 'string' && P && P.text) ? P.text(s) : s; }
    function copia(o) {
      var c = {};
      for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) c[k] = o[k];
      return c;
    }
    var c = copia(st);
    c.q = pon(st.q);
    c.sub = pon(st.sub);
    if (Array.isArray(st.opts)) {
      c.opts = st.opts.map(function (o) {
        if (!o || typeof o !== 'object') return o;
        var oc = copia(o);
        oc.t = pon(o.t);
        oc.eco = pon(o.eco);
        return oc;
      });
    }
    return c;
  }

  /** Qué ejercicios tienen nota, por su sitio en `steps`: entre ellos se
      reparten los puntos de una convertida. Lo que un tipo tiene de especial
      lo dice su registro, no este archivo. Un tipo que nadie sabe correr
      tampoco cuenta: no se va a poder contestar. */
  function conNota(lesson) {
    var cuentan = {};
    (lesson.steps || []).forEach(function (st, n) {
      var reg = st ? REGISTRO[st.type] : null;
      if (st && (DE_HOY.indexOf(st.type) >= 0 || (reg && !reg.sinNota))) cuentan[n] = true;
    });
    return cuentan;
  }

  /** Lo que llevan ganado los ejercicios de una convertida: cada acierto a la
      primera vale su parte exacta de la lección. Se calcula entero cada vez,
      en lugar de ir sumando, para que no dependa de en qué orden se acertó
      ni de que el divisor cambie a media lección. El redondeo se hace una
      sola vez, al sumar los puntos. */
  function puntosDeConvertida() {
    return S.conNota ? (S.lesson.xp * S.correct) / S.conNota : 0;
  }

  /* Un ejercicio que no cargó no cuenta para nada, y eso incluye el reparto
     de los puntos: si siguiera en el divisor, su parte no la podría ganar
     nadie. En el repaso ya contó la primera vez, y ahí no se toca. */
  function noCuenta(turno) {
    if (!S.conv || turno.repaso || !S.cuentan[turno.n]) return;
    delete S.cuentan[turno.n];
    S.conNota = Math.max(0, S.conNota - 1);
    S.xp = puntosDeConvertida();
  }

  /* ==================================================================
     CROMO SUPERIOR / INFERIOR
     ================================================================== */

  /** Lo que dice la pastilla de vidas de la lección. Con Impulso, ∞: no hay
      número que contar, y enseñar un 5 fijo haría pensar que se están
      gastando. */
  function textoVidas() {
    return w.Engine.energiaIlimitada() ? '∞' : String(w.Store.state.hearts);
  }

  /** Lo que oye quien usa lector de pantalla. Un «5» suelto no dice de qué
      es, y el corazón es un dibujo. */
  function nombreVidas() {
    return w.Engine.energiaIlimitada() ? 'Vidas sin límite' : UI.count(w.Store.state.hearts, 'vida', 'vidas');
  }

  /* El número va en su propio elemento, con id, y es lo único que se toca al
     perder una vida. Antes se buscaba con 'span:last-child', que mira a
     cualquier profundidad: js/core/iconos.js cambia el ❤️ por un dibujo
     envuelto en su propio <span>, ese <span> es el último hijo del icono y
     sale antes en el árbol, así que el número se escribía ENCIMA del corazón
     y la pastilla se leía «5 5». */
  function topBar() {
    var bar = UI.pbar(0, 'green');
    bar.id = 'lesson-bar';
    var hearts = el('div', {
      class: 'stat stat--heart', id: 'lesson-hearts', role: 'img', 'aria-label': nombreVidas()
    }, [
      el('span', { class: 'stat__icon', 'aria-hidden': 'true', text: '❤️' }),
      el('span', { class: 'stat__n', id: 'lesson-hearts-n', 'aria-hidden': 'true', text: textoVidas() })
    ]);
    return el('div', { class: 'lesson-top' }, [
      UI.closeBtn(confirmExit),
      bar,
      S.conv ? botonIdea() : null,
      hearts
    ]);
  }

  /* En una convertida el concepto y el caso ya no son pantallas, así que
     tienen que estar siempre a un toque: este libro abre «La idea completa»
     desde cualquier paso. Si ya hay veredicto en pantalla, la hoja se abre
     con la idea de ese ejercicio resaltada; antes no, que sería soplar. */
  function botonIdea() {
    return el('button', {
      class: 'icon-btn icon-btn--plain lesson-idea-btn', type: 'button', 'aria-label': 'La idea completa',
      html: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"/><path d="M12 6.5v13"/></svg>',
      onclick: function (e) {
        w.Sound.tap();
        hojaIdea(S.phase === 'feedback' && S.turno ? S.turno.paso : null, e.currentTarget);
      }
    });
  }

  function footer() {
    var f = el('div', { class: 'lesson-foot', id: 'lesson-foot' });
    f.appendChild(el('div', { id: 'foot-msg' }));
    /* El botón principal lleva id propio y se busca por él. Antes se cogía
       "el primer .btn del pie", que funcionó mientras fue el único: al añadir
       "Explicar mi error" dentro de #foot-msg —que va delante en el DOM— la
       búsqueda empezó a devolver ESE, y el pie del ejercicio siguiente
       arrancaba en rojo, habilitado y avanzando al pulsarlo. */
    f.appendChild(el('div', { class: 'row', style: { gap: '10px' } }, [
      el('button', {
        class: 'icon-btn', id: 'hint-btn', type: 'button', hidden: true,
        'aria-label': 'Usar una pista para descartar una opción incorrecta',
        style: { width: 'auto', minWidth: '52px', padding: '0 14px', height: '58px', borderRadius: 'var(--r-lg)',
                 fontSize: 'var(--fs-md)', fontWeight: '900', gap: '5px', flex: 'none',
                 display: 'flex', alignItems: 'center', justifyContent: 'center' },
        onclick: useHint
      }, [el('span', { text: '💡' }), el('span', { id: 'hint-count' })]),
      UI.btn('Continuar', { variant: 'green', size: 'lg', block: true, onClick: onPrimary, id: 'foot-primary' })
    ]));
    return f;
  }

  /* ---------- Pistas ---------- */

  function updateHintBtn() {
    var hb = d.getElementById('hint-btn');
    if (!hb) return;
    var disponible = !!(S.current && S.current.hint) && S.phase === 'answer' && w.Store.state.hints > 0;
    hb.hidden = !disponible;
    var c = d.getElementById('hint-count');
    if (c) c.textContent = String(w.Store.state.hints);
  }

  function useHint() {
    if (!S.current || !S.current.hint || S.phase !== 'answer') return;
    if (w.Store.state.hints <= 0) {
      UI.toast('No te quedan pistas. Consigue más en la tienda.', 'gold', '💡');
      return;
    }
    // Una pista que truena no se cobra: se trata como «aquí no hay nada que descartar».
    var descartada = false;
    try { descartada = S.current.hint(); }
    catch (e) { console.error('[leccion] la pista del ejercicio falló', e); }
    if (!descartada) {
      UI.toast('Aquí ya no puedo descartar más opciones', 'blue', '💡');
      return;
    }
    w.Store.set(function (s) { s.hints = Math.max(0, s.hints - 1); }, 'hint');
    w.Sound.select();
    w.Sound.buzz(14);
    updateHintBtn();
  }

  /** Descarta visualmente una opción incorrecta que siga activa. */
  function descartarIncorrecta(list, esCorrecta, alDeseleccionar) {
    var botones = UI.qsa('.opt', list);
    for (var i = 0; i < botones.length; i++) {
      if (esCorrecta(i)) continue;
      if (botones[i].classList.contains('is-dim')) continue;
      botones[i].classList.add('is-dim');
      botones[i].classList.remove('is-selected');
      botones[i].disabled = true;
      botones[i].style.pointerEvents = 'none';
      if (alDeseleccionar) alDeseleccionar(i);
      return true;
    }
    return false;
  }

  /** La etiqueta de un botón hecho con UI.btn: su último <span> HIJO DIRECTO
      que no sea el brillo. 'span:last-child' también entraría en los <span>
      que js/core/iconos.js mete dentro de un icono, y es el error exacto que
      pisaba el corazón del contador de vidas. Hoy el botón del pie no lleva
      icono; esto es para que añadirle uno no lo rompa sin avisar. */
  function etiquetaBoton(btn) {
    var hijos = btn ? btn.children : [];
    for (var i = hijos.length - 1; i >= 0; i--) {
      if (hijos[i].tagName === 'SPAN' && !hijos[i].classList.contains('btn__shine')) return hijos[i];
    }
    return null;
  }

  /* El pie tiene cuatro estados:

       'idle'   el botón, esperando («Comprobar», «Continuar», «Empezar»)
       'sin'    no hay pie: el juego en pantalla no usa botón y avisa él solo
                cuando termina. El pie vuelve con el veredicto
       'ok'     veredicto verde
       'ko'     veredicto rojo

     Para el veredicto, `opts` trae lo de siempre (icon, title, text, details,
     label) y lo que añaden las lecciones-juego: `nota` (un dato del juego,
     delante de la explicación), `remate` (una frase más, detrás), `cita` (lo
     que dice el vecino: { nombre, dice }), `guardado`, `cara` (la de Chispa)
     y `caraLuego` (la que pone un instante después), `paso` (el ejercicio
     juzgado, para abrir la hoja por su idea) y `foco` (el veredicto no llegó
     por el botón, así que el foco va a él). Sin nada de eso, el pie es el de
     hoy. */
  function setFoot(state, opts) {
    var f = d.getElementById('lesson-foot');
    var msg = d.getElementById('foot-msg');
    var btn = d.getElementById('foot-primary');
    if (!f || !msg || !btn) return;      // finish() ya quitó el pie
    opts = opts || {};
    f.hidden = state === 'sin';
    f.classList.remove('is-ok', 'is-ko');
    UI.clear(msg);

    if (state === 'ok' || state === 'ko') {
      f.classList.add(state === 'ok' ? 'is-ok' : 'is-ko');
      var conv = S.conv;
      var cita = opts.cita ? '«' + opts.cita.dice + '» — ' + opts.cita.nombre : '';
      var guardado = opts.guardado ? 'Guardado en tu emprendimiento' : '';
      var desglose = null;               // el «por qué esa es la correcta», si lo hay

      var leerFeedback = function () {
        var partes = [opts.title];
        if (opts.nota) partes.push(opts.nota);
        if (opts.text) partes.push(opts.text);
        if (opts.remate) partes.push(opts.remate);
        if (opts.cita) partes.push(opts.cita.nombre + ' dice: ' + opts.cita.dice);
        if (guardado) partes.push(guardado);
        // Solo se lee lo que está a la vista. Al fallar, el desglose vive
        // ahora detrás de «Explicar mi error»: leerlo en alto sin que nadie lo
        // haya pedido devolvería por el oído la avalancha que se quitó de la
        // pantalla, y encima sin poder mirarla mientras suena. Por lo mismo,
        // en una convertida el desglose del acierto nace plegado y solo se
        // lee si alguien lo abrió.
        if (state === 'ok' && (!conv || (desglose && desglose.open))) {
          (opts.details || []).forEach(function (x) {
            partes.push((x.ok ? 'Correcta: ' : 'Incorrecta: ') + x.t + (x.why ? '. ' + x.why : ''));
          });
        }
        return partes;
      };

      /* En una convertida, Chispa donde antes iba un emoji. Escondida al
         lector de pantalla: lo que dice ya está escrito al lado, y su cara no
         añade nada que no diga el título. */
      var quien = conv
        ? chispaDeLeccion(opts.cara || caraPara(state === 'ok' ? 'acierto' : 'fallo'))
        : el('span', { class: 'lesson-foot__ico', text: opts.icon || (state === 'ok' ? '🎉' : '💡') });
      if (conv) {
        quien.classList.add('lesson-foot__chispa');
        quien.setAttribute('aria-hidden', 'true');
      }

      var bloque = el('div', { class: 'lesson-foot__msg', tabindex: '-1' }, [
        quien,
        el('div', { class: 'grow', style: { minWidth: '0' } }, [
          el('div', { class: 'lesson-foot__t', text: opts.title }),
          opts.nota ? el('div', { class: 'lesson-foot__p lesson-foot__nota', html: UI.rich(opts.nota) }) : null,
          opts.text ? el('div', { class: 'lesson-foot__p', html: UI.rich(opts.text) }) : null,
          opts.remate ? el('div', { class: 'lesson-foot__p lesson-foot__remate', html: UI.rich(opts.remate) }) : null,
          /* La frase del vecino. Con `sin-iconos`: si trae un emoji —los
             ojitos de quien se hace humo— es parte de lo que dice, no un
             icono de la app que haya que redibujar. */
          cita ? el('div', { class: 'lesson-foot__p lesson-foot__cita sin-iconos', text: cita }) : null,
          guardado ? el('div', { class: 'lesson-foot__p lesson-foot__guardado', text: '✓ ' + guardado }) : null
        ]),
        speakBtn(leerFeedback, { small: true })
      ]);
      msg.appendChild(bloque);

      /* Chispa nunca regaña: triste lo que dura su gesto, y enseguida la cara
         de explicar. Si para entonces el pie ya cambió, no se toca nada. */
      if (conv && opts.caraLuego) {
        setTimeout(function () {
          if (quien.isConnected) caraDeChispa(quien, opts.caraLuego);
        }, 700);
      }

      /* Al acertar, el desglose completo se queda a la vista: no hay error que
         procesar y saber por qué las otras no valían es la mitad del aprendizaje.

         Al fallar es distinto. Volcar aquí las cuatro opciones con su razón
         llenaba la pantalla justo en el momento de más carga mental, obligaba a
         desplazarse y rompía el ritmo. Ahora se ofrece, no se impone — y solo
         si de verdad hay algo que contar: de los 248 ejercicios de tipo `multi`
         ninguno tiene razones escritas, y en tf, order, match y fill no existe
         el desglose. Un botón que abre un panel vacío es peor que no tenerlo.

         En una convertida el desglose del acierto sigue ahí, pero plegado: el
         pie ya lleva a Chispa y la frase del vecino, y abierto se comería
         media pantalla en cada acierto. */
      var conDesglose = !!(opts.details && opts.details.length);
      if (state === 'ok') {
        if (conDesglose) {
          desglose = whyList(opts.details, conv);
          msg.appendChild(desglose);
        }
      } else {
        /* En una convertida, al fallar la idea está a un toque: el concepto ya
           no pasó por delante como pantalla, y quien falló por no haberlo
           leído tiene que poder leerlo ahora, con su idea resaltada. */
        var mas = [];
        if (S.conv) mas.push(botonVerIdea(opts.paso));
        if (conDesglose && hayPorQue(opts.details)) mas.push(botonExplicar(opts));
        if (mas.length) msg.appendChild(el('div', { class: 'lesson-foot__mas' }, mas));
      }

      /* La lectura automática del veredicto. Si llegó por L.resolver(), el
         juego acaba de mandar a leer lo último que pasó —el mensaje final de
         Mau, la última tarjeta— y cortarlo dejaba a medias justo eso: se
         espera a que termine, con un tope. Con botón no se espera: quien
         tocó «Comprobar» ya no está escuchando lo de antes. */
      if (opts.foco) leeCuandoCalle(leerFeedback, function () { return bloque.isConnected; });
      else if (w.Speech && w.Speech.canAuto()) w.Speech.autoSpeak(leerFeedback());

      /* Para quien no ve la pantalla, el veredicto se anuncia O se enfoca,
         nunca las dos cosas: en VoiceOver un cambio de foco suele callar un
         anuncio. Con botón, el foco se queda donde está —en el botón, que
         ahora dice «Continuar»— y la frase sale por la región viva. Sin botón,
         el foco va al veredicto, que lleva la frase como nombre.

         La frase es corta y está compuesta para el oído: sin el desglose de
         opciones ni los botones del pie, que una región viva leería enteros. */
      var frase = fraseParaElOido(opts, guardado);
      if (opts.foco) {
        bloque.setAttribute('role', 'group');
        bloque.setAttribute('aria-label', frase);
        /* La región se vacía: lo último que anunció el juego («Tarjeta 6 de
           6…») no puede quedarse escrito ahí, debajo del veredicto, para
           quien recorre la pantalla leyendo. */
        callaAnuncio();
        try { bloque.focus({ preventScroll: true }); } catch (e) {}
      } else {
        anuncia(frase);
      }
    }
    btn.className = 'btn btn--block btn--lg ' + (state === 'ko' ? 'btn--red' : 'btn--green');
    var etiqueta = etiquetaBoton(btn);
    if (etiqueta) etiqueta.textContent = opts.label ? opts.label : 'Continuar';
    btn.disabled = !!opts.disabled;

    reserveFootSpace();
  }

  /** El veredicto en una frase, para el lector de pantalla: el título, lo que
      se explica y quién dice qué. Sin los asteriscos de las negritas. */
  function fraseParaElOido(opts, guardado) {
    var partes = [opts.title, opts.nota, opts.text, opts.remate];
    if (opts.cita) partes.push(opts.cita.nombre + ': ' + opts.cita.dice);
    if (guardado) partes.push(guardado);
    return partes.filter(function (p) { return !!p; }).map(function (p) {
      p = String(p).replace(/\*/g, '').trim();
      return /[.!?…]$/.test(p) ? p : p + '.';
    }).join(' ');
  }

  /* Lo que se le dice al lector de pantalla sin mover el foco. Se vacía y se
     vuelve a escribir un instante después, porque una región viva no repite
     un texto idéntico al que ya tenía; y lo que llega junto se dice junto,
     para que un aviso no pise al anterior antes de sonar. */
  var anuncioPendiente = [], anuncioReloj = null;
  function anuncia(texto) {
    if (texto == null || texto === '') return;
    anuncioPendiente.push(String(texto));
    if (anuncioReloj) return;
    var region = d.getElementById('lesson-anuncio');
    if (region) region.textContent = '';
    anuncioReloj = setTimeout(function () {
      anuncioReloj = null;
      var dicho = anuncioPendiente.join(' ');
      anuncioPendiente = [];
      var r = d.getElementById('lesson-anuncio');
      if (r) r.textContent = dicho;
    }, 80);
  }

  /** Al cambiar de paso, la región se queda en blanco: lo que se dijo del
      ejercicio anterior no puede seguir ahí para quien recorre la pantalla
      leyendo, ni decirse tarde encima del nuevo. */
  function callaAnuncio() {
    anuncioPendiente = [];
    var region = d.getElementById('lesson-anuncio');
    if (region) region.textContent = '';
  }

  /** El pie es sticky: al crecer con la retroalimentación, el contenido de
      arriba se desplaza por debajo y la última opción quedaba tapada sin forma
      de verla. Se le reserva al cuerpo tanto espacio como ocupe el pie. */
  function reserveFootSpace() {
    aplicarReserva();
    // Segunda pasada por si el alto cambia al asentarse la tipografía o al
    // abrirse el desglose. Con timeout, no con rAF: en una pestaña que no está
    // componiendo (segundo plano) los rAF no llegan y el hueco no se aplicaría.
    setTimeout(aplicarReserva, 60);
  }

  function aplicarReserva() {
    var foot = d.getElementById('lesson-foot');
    var body = d.getElementById('lesson-body');
    if (!foot || !body || !foot.isConnected || !body.isConnected) return;
    /* Sin pie no hay nada que reservar: el cuerpo se queda con su margen de
       siempre más el borde seguro del teléfono, que antes cubría el pie. */
    if (foot.hidden) { body.style.paddingBottom = 'calc(var(--s5) + var(--safe-b))'; return; }
    body.style.paddingBottom = (foot.offsetHeight + 16) + 'px';
  }

  /* ==================================================================
     EXPLICACIÓN PROGRESIVA DEL ERROR

     La corrección breve va en el pie y se entiende en dos segundos. Lo hondo
     —qué elegiste, por qué no encaja, por qué la otra sí, qué principio hay
     detrás y cómo se aplica a tu negocio— espera detrás de un botón.

     Nada de esto se pierde: es el mismo `details` que antes se volcaba entero
     en el pie. Solo cambió el momento en que aparece.
     ================================================================== */

  /** ¿Hay razones escritas de verdad, o solo etiquetas de opción? */
  function hayPorQue(details) {
    for (var i = 0; i < details.length; i++) {
      if (details[i].why && String(details[i].why).trim()) return true;
    }
    return false;
  }

  /* Los dos devuelven el botón suelto: la fila que los junta la pone el pie,
     que es quien sabe si van uno, el otro o los dos. Cada uno le dice a su
     hoja quién la abrió, para que el foco vuelva a él al cerrarla. */
  function botonExplicar(opts) {
    return UI.btn('Explicar mi error', {
      variant: 'ghost', size: 'sm', block: false, silent: true,
      onClick: function (e, b) { explicarError(opts, b); }
    });
  }

  function botonVerIdea(paso) {
    return UI.btn('Ver la idea', {
      variant: 'ghost', size: 'sm', block: false, silent: true,
      onClick: function (e, b) { hojaIdea(paso, b); }
    });
  }

  /** Panel hondo. No toca S.phase ni el progreso: el ejercicio sigue donde
      estaba y «Entendido» continúa igual al cerrar. `abrio` es el botón
      desde el que se pidió. */
  function explicarError(opts, abrio) {
    var det = opts.details || [];
    /* `pick` y `ok` NO son excluyentes. En los sliders el usuario cae dentro de
       una banda que puede estar marcada como correcta a medias, y filtrar por
       `pick && !ok` dejaba el panel sin «Elegiste» y llamaba «También era
       correcta» a la banda que acababa de fallar. Se toma lo elegido tal cual
       y se decide el tono comparándolo con la correcta. */
    var elegida = det.filter(function (x) { return x.pick; })[0];
    var correcta = det.filter(function (x) { return x.ok; })[0];
    var elegidaEsCorrecta = !!(elegida && elegida.ok);
    var otrasOk = det.filter(function (x) { return x.ok && x !== correcta; });
    // Las incorrectas que el usuario NO eligió: su razón también estaba escrita
    // y antes se mostraba. Va al final del panel para no competir con lo suyo.
    var otrasKo = det.filter(function (x) {
      return !x.ok && x !== elegida && x.why && String(x.why).trim();
    });

    var partes = [];                       // lo que se leerá en voz alta
    var col = [];

    /* Chispa a 88 px y con cara de estar explicando, no de regañar. Es el
       momento en el que más falta hace que se note que hay alguien al lado. */
    col.push(el('div', { class: 'row', style: { gap: '12px', alignItems: 'flex-start' } }, [
      el('div', { class: 'mascot mascot--lg', style: { '--m-size': '88px' },
        html: w.Mascot.svg('think') }),
      el('div', { class: 'speech grow' }, [
        el('h2', { class: 'h4', text: 'Vamos a verlo' }),
        opts.text ? el('div', { class: 'small', style: { marginTop: '6px' }, html: UI.rich(opts.text) }) : null
      ])
    ]));
    partes.push('Vamos a verlo.');
    if (opts.text) partes.push(opts.text);

    function bloque(titulo, texto, tono) {
      if (!texto) return;
      partes.push(titulo + '. ' + texto);
      col.push(el('div', { class: 'exp' + (tono ? ' exp--' + tono : '') }, [
        el('div', { class: 'exp__t', text: titulo }),
        el('div', { class: 'exp__p', html: UI.rich(texto) })
      ]));
    }

    if (elegida) {
      var tono = elegidaEsCorrecta ? 'ok' : 'ko';
      bloque('Elegiste', elegida.t, tono);
      bloque(elegidaEsCorrecta ? 'Por qué no bastaba' : 'Por qué no encaja', elegida.why, tono);
    }
    if (correcta && correcta !== elegida) {
      bloque('La correcta era', correcta.t, 'ok');
      bloque('Por qué sí funciona', correcta.why, 'ok');
    }
    otrasOk.forEach(function (x) { bloque('También era correcta', x.t + (x.why ? ' — ' + x.why : ''), 'ok'); });

    /* El resto de opciones descartadas, con su razón. Estaban escritas y se
       veían antes en el desglose del pie; sin esto se perderían 139 de las 315
       explicaciones del temario, que es justo lo que este panel viene a
       conservar. */
    otrasKo.forEach(function (x) { bloque('Tampoco era', x.t + ' — ' + x.why, 'ko'); });

    /* Aplicado a SU negocio, con sus palabras. terms() ya trae los datos con
       banderas de existencia y con relleno neutro si faltan, así que aquí no
       se inventa nada: si no hay negocio registrado, este bloque no sale. */
    try {
      var t = w.Venture.terms();
      if (t.tiene.producto || t.tiene.cliente) {
        var linea = 'Piensa en ' + t.productoCorto +
          (t.tiene.cliente ? ' y en ' + t.clienteCorto : '') + ': lo mismo aplica ahí.';
        bloque('En ' + t.negocio, linea, null);
      }
    } catch (e) {}

    col.push(el('div', { class: 'row', style: { gap: '8px', justifyContent: 'center' } }, [
      speakBtn(function () { return partes; }, {})
    ]));

    col.push(UI.btn('Entendido', {
      variant: 'brand', size: 'lg',
      onClick: function () { UI.closeSheet(); }
    }));

    abreHoja(col, abrio);
  }

  /** Desglose "por qué esta sí y las otras no".
      details: [{ ok:bool, t:'texto de la opción', why:'razón', pick:bool }]
      `plegado`: nace cerrado y se abre con un toque (el pie de una convertida). */
  function whyList(details, plegado) {
    var box = el('details', { class: 'why', open: !plegado });
    /* Al abrirlo el pie crece, y el hueco que se le reserva al cuerpo tiene
       que crecer con él o la última opción se queda tapada. */
    if (plegado) box.addEventListener('toggle', aplicarReserva);
    var correctas = details.filter(function (x) { return x.ok; }).length;
    box.appendChild(el('summary', { class: 'why__sum',
      text: correctas > 1 ? 'Por qué esas son las correctas' : 'Por qué esa es la correcta' }));

    var list = el('ul', { class: 'why__list' });
    details.forEach(function (x) {
      list.appendChild(el('li', { class: 'why__item' + (x.ok ? ' is-ok' : ' is-ko') + (x.pick ? ' is-pick' : '') }, [
        el('span', { class: 'why__ico', text: x.ok ? '✅' : '✕' }),
        el('span', { class: 'why__body' }, [
          el('span', { class: 'why__t' }, [
            x.t,
            x.pick ? el('span', { class: 'why__tag', text: 'tu respuesta' }) : null
          ]),
          x.why ? el('span', { class: 'why__p', html: UI.rich(x.why) }) : null
        ])
      ]));
    });
    box.appendChild(list);
    return box;
  }

  function updateBar() {
    var bar = d.getElementById('lesson-bar');
    if (bar && bar.setFill) {
      /* Lo apuntado para el repaso también es camino por andar, así que
         cuenta en el total. Y la barra nunca retrocede: al fallar, el total
         crece un paso antes de que se avance, y sin guardar el máximo se
         vería a la barra encogerse justo cuando se pierde una vida. */
      S.barra = Math.max(S.barra, (S.i / (S.seq.length - 1 + S.cola.length)) * 100);
      bar.setFill(S.barra);
    }
    var h = d.getElementById('lesson-hearts');
    var n = d.getElementById('lesson-hearts-n');
    if (h && n) {
      var ahora = textoVidas();
      if (n.textContent !== ahora) {
        n.textContent = ahora;
        h.setAttribute('aria-label', nombreVidas());
        h.classList.add('heart-break');
        setTimeout(function () { h.classList.remove('heart-break'); }, 620);
      }
    }
  }

  /* ==================================================================
     PINTAR PASO
     ================================================================== */

  function paint() {
    var body = d.getElementById('lesson-body');
    if (!body) return;
    // El paso que se va apaga lo suyo —reloj, micrófono— ANTES de quedarse sin suelo.
    cierraPaso();
    callaAnuncio();
    UI.clear(body);
    body.style.paddingBottom = '';     // se recalcula al pintar el pie del paso nuevo
    updateBar();
    var entrada = S.seq[S.i];
    var step = pasoDe(entrada);
    S.phase = 'answer';
    if (step.type === 'done') return finish();

    var turno = S.turno = nuevoTurno(entrada, step);
    S.escena = null;

    /* Todo el `switch` va dentro del `try`, no solo su `default:`. paint()
       ya vació el cuerpo: si un constructor lanza —un dato mal formado, un
       fallo del juego— la pantalla se quedaría en blanco y sin forma de
       seguir. Protege también a los nueve de siempre. */
    var built, roto = false;
    try {
      switch (step.type) {
        case 'intro':   built = viewIntro(); break;
        case 'concept': built = viewConcept(); break;
        case 'case':    built = viewCase(); break;
        case 'apply':   built = viewApply(); break;
        case 'quiz':    built = exQuiz(step); break;
        case 'tf':      built = exTF(step); break;
        case 'multi':   built = exMulti(step); break;
        case 'order':   built = exOrder(step); break;
        case 'match':   built = exMatch(step); break;
        case 'fill':    built = exFill(step); break;
        case 'slider':  built = exSlider(step); break;
        case 'sim':     built = exSim(step); break;
        case 'write':   built = exWrite(step); break;
        default:        built = delRegistro(step, turno);
      }
      if (!built || !built.node) throw new Error('el ejercicio no devolvió su nodo');
    } catch (e) {
      console.error('[leccion] no cargó el ejercicio de tipo «' + step.type + '» en ' + S.lesson.id, e);
      /* Ficha nueva: lo que el juego roto haya dejado andando —un reloj, un
         manejador— se queda con la vieja, y para la lección ya no es nadie. */
      turno = S.turno = nuevoTurno(entrada, step);
      S.escena = null;
      noCuenta(turno);
      built = noCargo();
      roto = true;
    }

    turno.hecho = built;
    S.current = built;
    if (built.sinBoton) vigilaToques(turno, built.node);
    built.node.classList.add('anim-in');
    body.appendChild(built.node);
    // Cada paso empieza arriba: el pie es sticky y el contenido cambia de
    // altura, así que hay que insistir en los cuadros siguientes.
    UI.resetScroll();

    if (built.sinBoton) setFoot('sin');
    else if (built.check) setFoot('idle', { label: built.label || 'Comprobar', disabled: !built.startEnabled });
    else setFoot('idle', { label: built.label || 'Continuar' });
    updateHintBtn();
    enfocaConsigna(built.node, !!turno.registro);
    if (!roto) controlesALaVista(turno, built);

    // Cambiar de paso corta la lectura anterior; luego, si procede, lee el nuevo.
    if (w.Speech && w.Speech.supported()) w.Speech.stop();
    if (!roto) autoRead(step);

    // Si el paso nace ya tapado —la app se fue al fondo justo ahora—, nace en pausa.
    ajustaPausa();
  }

  /* La ficha del turno. Se crea una por paso pintado y `L.activo()` compara
     contra ella por identidad, no por contador: el estado se rehace entero en
     cada render(), así que un «paso 3» de la lección anterior coincidiría con
     el «paso 3» de esta, y el reloj de un juego viejo creería que sigue vivo. */
  function nuevoTurno(entrada, step) {
    return {
      paso: step,
      n: (entrada && typeof entrada.n === 'number') ? entrada.n : -1,
      repaso: !!(entrada && entrada.repaso),
      registro: null,        // si el paso es de un juego registrado, lo que dijo al registrarse
      hecho: null,           // lo que devolvió su constructor
      sub: undefined,        // la aclaración que el juego le dio a su cabecera
      cab: null,             // el nodo de esa cabecera: tocarla no es empezar a jugar
      enPausa: false
    };
  }

  /* Un juego sin botón no tiene un «Comprobar» que diga que ya se empezó. Si
     además es el primer paso de la lección, la ✕ salía sin preguntar con media
     partida hecha —cuatro tarjetas mandadas, dos mensajes del chat— y se
     perdía. Así que la lección apunta la primera vez que se toca algo suyo:

       · un toque o un clic en algo que se pulsa dentro del juego. La cabecera
         no cuenta: oír la consigna con su altavoz no es empezar nada;
       · o lo primero que el juego anuncie o mande leer por su cuenta (abajo,
         en el contrato): es su forma de decir que algo cambió —la tarjeta
         siguiente—, y lo único que deja una tarjeta arrastrada con el dedo o
         mandada con una flecha, que no llegan como clic.

     Desde entonces salir pregunta antes, igual que con una respuesta dada.
     Antes de tocar nada se sigue saliendo sin preguntar. */
  var SE_PULSA = 'button, input, select, textarea, a[href], [role="button"]';

  function yaSeJuega(turno) {
    if (!S || S.turno !== turno || S.phase !== 'answer') return;
    if (turno.hecho && turno.hecho.sinBoton) S.contestado = true;
  }

  function vigilaToques(turno, nodo) {
    nodo.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest || !t.closest(SE_PULSA)) return;
      if (turno.cab && turno.cab.contains(t)) return;
      yaSeJuega(turno);
    });
  }

  /** Un tipo que no es de los nueve: lo construye quien se haya registrado. */
  function delRegistro(step, turno) {
    var reg = REGISTRO[step.type];
    if (!reg) throw new Error('nadie registró ese tipo');
    turno.registro = reg;
    var built = reg.crea(step, contrato(turno));
    if (built && !built.sinBoton && typeof built.check !== 'function') {
      throw new Error('el juego no devolvió «check» ni dijo «sinBoton»: no habría forma de contestarlo');
    }
    return built;
  }

  /* Lo que se pinta cuando un ejercicio no carga: se dice, se sigue y no
     cuenta para nada. Que esto no llegue a publicarse es trabajo de los
     verificadores; que no deje a nadie atorado, de la lección. */
  function noCargo() {
    return {
      node: el('div', { class: 'col lesson-nocargo' }, [
        el('div', { class: 'card', style: { textAlign: 'center' } }, [
          el('h2', { class: 'h4 lesson-nocargo__t', text: 'Este ejercicio no cargó.' }),
          el('p', { class: 'small', style: { marginTop: '6px' }, text: 'Seguimos con el siguiente.' })
        ])
      ]),
      check: null
    };
  }

  /* Al pintar un paso, el foco va a su consigna. Antes se quedaba en el botón
     del pie, que acababa de apagarse: quien navega con lector de pantalla o
     con teclado empezaba cada ejercicio parado en un botón muerto, sin oír
     qué se le preguntaba.

     La consigna la crea la cabecera. Si un juego registrado no la pidió, el
     foco va a su nodo entero: se oye todo de corrido, que es peor, pero no
     se queda nadie parado en el botón del ejercicio anterior. */
  function enfocaConsigna(node, deJuego) {
    var t = node.querySelector('.q-title, .lesson-intro__frase, .lesson-nocargo__t') || (deJuego ? node : null);
    if (!t) return;
    if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1');
    try { t.focus({ preventScroll: true }); } catch (e) {}
  }

  /* ------------------------------------------------------------------
     QUE SE VEA LO QUE SE TOCA, EN UNA PANTALLA BAJA

     En un teléfono de 568 px de alto, el vecino con su globo se come media
     pantalla: los botones del verdadero/falso, las fichas del «arma» o las
     opciones del «ordenar» quedaban debajo del pie, con «Comprobar» apagado
     y nada a la vista que tocar. Y al dar el veredicto del chat, el pie
     crecía encima de la conversación y tapaba el sello («Visto · …»).

     Esto desplaza lo justo para que `hasta` quede entero encima del pie, sin
     que lo de arriba de `desde` se esconda detrás de la barra de arriba:
     lo que se toca a la vista, y el comienzo del juego también. Si no cabe
     todo, gana `desde`. Si ya se ve, no se mueve nada.

     Se mide con offsetTop y no con getBoundingClientRect: al pintarse, el
     paso entra con una animación que lo corre unos píxeles (`anim-in`,
     `stagger`), y con rectángulos el cálculo saldría corto. offsetTop no ve
     esas transformaciones. Solo lo usan las convertidas: las lecciones de
     siempre no lo llaman. */
  function yEnPagina(n) {
    var y = 0;
    while (n) { y += n.offsetTop || 0; n = n.offsetParent; }
    return y;
  }

  function quienDesplaza(n) {
    for (var p = n && n.parentElement; p; p = p.parentElement) {
      var oy = '';
      try { oy = w.getComputedStyle(p).overflowY; } catch (e) {}
      if ((oy === 'auto' || oy === 'scroll') && p.scrollHeight > p.clientHeight + 1) return p;
    }
    return null;
  }

  function aLaVista(desde, hasta) {
    if (!desde || !hasta || !desde.isConnected || !hasta.isConnected) return;
    var sc = quienDesplaza(hasta);
    if (!sc) return;
    // La barra de arriba y el pie son sticky: lo que se ve queda entre los dos.
    var arriba = S && S.raiz ? S.raiz.querySelector('.lesson-top') : null;
    var pie = d.getElementById('lesson-foot');
    var altoArriba = (arriba && sc.contains(arriba)) ? arriba.offsetHeight : 0;
    var altoPie = (pie && !pie.hidden && sc.contains(pie)) ? pie.offsetHeight : 0;
    // Dónde empieza cada cosa dentro de lo que se desplaza, como si estuviera arriba del todo.
    var base = yEnPagina(sc) + (sc.clientTop || 0);
    var techo = yEnPagina(desde) - base;
    var fondo = yEnPagina(hasta) - base + hasta.offsetHeight;
    var hace = fondo - (sc.clientHeight - altoPie - 12);   // lo que hay que bajar para ver `hasta`
    var cabe = techo - altoArriba - 8;                      // lo más que se puede bajar sin perder `desde`
    var destino = Math.min(hace, cabe, sc.scrollHeight - sc.clientHeight);
    if (!(destino > sc.scrollTop + 2)) return;
    try { sc.scrollTo({ top: destino, behavior: quieto() ? 'auto' : 'smooth' }); }
    catch (e) { sc.scrollTop = destino; }
  }

  /* Al pintar un paso de una convertida con su vecino en la cabecera: en una
     pantalla baja, lo que se toca a la vista. Se espera a que resetScroll()
     termine de subirlo todo (insiste dos cuadros) y no se hace nada si quien
     juega ya se desplazó o el paso ya no es este. */
  var PANTALLA_BAJA = '(max-height: 640px)';

  function controlesALaVista(turno, built) {
    if (!S || !S.conv || !S.escena || !S.escena.node) return;
    var baja = false;
    try { baja = !!(w.matchMedia && w.matchMedia(PANTALLA_BAJA).matches); } catch (e) {}
    if (!baja) return;
    // Solo si el vecino va en la cabecera: el chat y el regateo lo llevan dentro y se acomodan solos.
    var cab = built.node.querySelector('.lesson-cab');
    var juego = cab && cab.contains(S.escena.node) ? cab.nextElementSibling : null;
    if (!juego) return;
    setTimeout(function () {
      if (!S || S.turno !== turno || S.phase !== 'answer') return;
      var sc = quienDesplaza(built.node);
      if (!sc || sc.scrollTop > 2) return;
      aLaVista(juego, built.node);
    }, 120);
  }

  /* El anillo de la consigna, solo para quien usa el teclado.

     El foco llega a la consigna por código, en cada paso. En Chrome eso no
     pinta anillo si se venía tocando con el dedo o el ratón, pero en Safari
     —el del iPhone y el de la app empaquetada— un foco puesto por código
     enciende :focus-visible, y saldría un anillo azul alrededor de cada
     pregunta, también en las lecciones de siempre. Así que la lección no se
     fía de :focus-visible: apunta ella cómo fue lo último que se hizo.

     Una tecla de moverse (Tab, flechas, Intro, Espacio) marca la raíz de la
     lección con `data-teclado`; un toque o un clic la desmarca. La hoja de
     estilos solo dibuja el anillo de la consigna con esa marca puesta
     (css/juegos.css, «El foco en la consigna»). El foco se mueve igual en los
     dos casos: el lector de pantalla sigue oyendo la consigna.

     Escribir no es moverse: un Espacio o un Intro dentro de un campo de texto
     es una letra más —y en el teclado del teléfono también dispara la
     tecla—, así que ahí solo cuenta el Tab. Se escucha en todo el documento
     y en la fase de captura, para enterarse aunque la tecla caiga en una
     hoja o en un aviso, que viven fuera de la lección. */
  var conTeclado = false;
  var TECLAS_DE_MOVERSE = {
    Tab: 1, Enter: 1, ' ': 1, Spacebar: 1,
    ArrowUp: 1, ArrowDown: 1, ArrowLeft: 1, ArrowRight: 1
  };
  var NO_SON_DE_ESCRIBIR = ['range', 'checkbox', 'radio', 'button', 'submit', 'reset', 'color', 'file', 'image'];

  function esCampoDeTexto(n) {
    if (!n || !n.tagName) return false;
    if (n.isContentEditable || n.tagName === 'TEXTAREA') return true;
    return n.tagName === 'INPUT' && NO_SON_DE_ESCRIBIR.indexOf(String(n.type || 'text').toLowerCase()) < 0;
  }

  /** Lleva la marca a la raíz de la lección en pantalla, si la hay, y a la
      hoja que la lección tenga abierta: la hoja vive fuera de esa raíz, y el
      título al que se le da el foco al abrirla tiene el mismo problema. */
  function apuntaTeclado() {
    if (!S || !S.raiz) return;
    [S.raiz, hojaAbierta].forEach(function (n) {
      if (!n) return;
      if (conTeclado) n.setAttribute('data-teclado', '');
      else n.removeAttribute('data-teclado');
    });
  }

  d.addEventListener('keydown', function (e) {
    if (!TECLAS_DE_MOVERSE[e.key]) return;
    if (e.key !== 'Tab' && esCampoDeTexto(e.target)) return;
    conTeclado = true;
    apuntaTeclado();
  }, true);
  d.addEventListener('pointerdown', function () {
    conTeclado = false;
    apuntaTeclado();
  }, true);

  /** El paso en curso apaga lo suyo. Se llama al cambiar de paso, al salir y
      al terminar; después de esto el paso ya no es el de nadie. */
  function cierraPaso() {
    if (!S) return;
    var c = S.current;
    S.current = null;
    if (c && typeof c.salir === 'function') {
      try { c.salir(); } catch (e) { console.error('[leccion] un ejercicio falló al salir', e); }
    }
  }

  function next() {
    S.i++;
    /* Al llegar al final, lo fallado entra delante de la celebración: una
       sola vez y en el orden en que se falló. Lo que se falle ahí ya no
       vuelve —juzgar() no apunta nada en el repaso—, así que la lección
       tiene un largo máximo conocido. */
    if (S.cola.length && pasoDe(S.seq[S.i]).type === 'done') {
      Array.prototype.splice.apply(S.seq, [S.i, 0].concat(S.cola));
      S.cola = [];
      S.repaso = true;
    }
    paint();
  }

  function enablePrimary(on, label) {
    var btn = d.getElementById('foot-primary');
    if (!btn) return;                  // finish() quita el pie; un juego rezagado no debe reventar
    btn.disabled = !on;
    var etiqueta = label ? etiquetaBoton(btn) : null;
    if (etiqueta) etiqueta.textContent = label;
  }

  function onPrimary() {
    if (S.phase === 'answer' && S.current && S.current.check) comprueba();
    // Un juego sin botón avisa él cuando termina: su «Continuar» no existe hasta el veredicto.
    else if (S.phase === 'answer' && S.current && S.current.sinBoton) return;
    else next();
  }

  /** Le pide la respuesta al ejercicio en pantalla y, si la hay, la juzga. */
  function comprueba() {
    var res;
    try {
      res = S.current.check();
    } catch (e) {
      console.error('[leccion] el ejercicio de tipo «' + S.turno.paso.type + '» falló al comprobar', e);
      seCayo();
      return;
    }
    if (res == null) return;            // todavía no hay respuesta
    if (typeof res !== 'object' || malFormado(res)) {
      console.error('[leccion] el ejercicio de tipo «' + S.turno.paso.type + '» devolvió un resultado que no se entiende', res);
      seCayo();
      return;
    }
    juzgar(res, false);
  }

  /* Un resultado es un acierto, un fallo o un salto, y nada más. Un `{}` o
     un `{ ok: 'false' }` es un juego con un error tonto: juzgado tal cual, el
     primero costaba una vida y el segundo contaba como acierto. Se trata como
     un ejercicio que no cargó: no cuesta, no cuenta y se sigue. Los nueve de
     siempre devuelven `ok` verdadero o falso, así que a ellos no les pasa. */
  function malFormado(res) {
    return res.saltado !== true && typeof res.ok !== 'boolean';
  }

  /* Un ejercicio que truena a media partida se cambia por la tarjeta de «no
     cargó», igual que si hubiera tronado al construirse: no cuenta y se sigue. */
  function seCayo() {
    var body = d.getElementById('lesson-body');
    if (!body) return;
    var entrada = S.seq[S.i];
    cierraPaso();
    UI.clear(body);
    var turno = S.turno = nuevoTurno(entrada, pasoDe(entrada));
    S.escena = null;
    S.phase = 'answer';
    noCuenta(turno);
    var built = noCargo();
    turno.hecho = built;
    S.current = built;
    body.appendChild(built.node);
    setFoot('idle', { label: 'Continuar' });
    updateHintBtn();
    enfocaConsigna(built.node);
    if (w.Speech && w.Speech.supported()) w.Speech.stop();
  }

  /* ==================================================================
     EL JUICIO

     Aquí, y en ningún otro sitio, se decide lo que cuesta algo: la vida, la
     nota, los puntos y si el ejercicio regresa al final. Llega por dos
     caminos —el botón del pie, que le pide la respuesta a `check()`, y
     `L.resolver()`, para los juegos sin botón— y los dos se juzgan igual.

     En una lección sin convertir hace exactamente lo de siempre.
     ================================================================== */

  function juzgar(res, porResolver) {
    var turno = S.turno;
    if (!turno || !res || S.phase !== 'answer') return;
    var step = turno.paso;
    var reg = turno.registro || {};

    // Desde aquí salir ya cuesta algo —lo andado, quizá una vida—, y la ✕ pregunta antes.
    S.contestado = true;

    /* Saltado: ni acierto ni fallo. No hay veredicto, no cuenta en nada y se
       pasa al siguiente. Con un respiro: esto puede llegar desde dentro de un
       manejador del juego, y repintar ahí mismo le quitaría el suelo a medio toque. */
    if (res.saltado) {
      S.phase = 'feedback';
      updateHintBtn();
      setTimeout(function () { if (S && S.turno === turno) next(); }, 0);
      return;
    }

    var ok = !!res.ok;
    var primera = !turno.repaso;             // el repaso ni cobra ni paga
    var puntua = primera && !reg.sinNota;    // entra en la nota y en los puntos
    var vuelve = !ok && S.conv && puntua;    // lo fallado a la primera regresa al final, una vez
    var voz = vozDelVeredicto(step, res, ok, vuelve);

    S.phase = 'feedback';
    updateHintBtn();
    // El pie vuelve antes de nada: las chispas del acierto salen de él.
    var pie = d.getElementById('lesson-foot');
    if (pie) pie.hidden = false;

    if (puntua) S.answered++;
    if (ok && turno.n >= 0) S.resueltos[turno.n] = true;

    var comun = {
      title: voz.titulo,
      nota: res.nota,
      text: voz.explica,
      remate: res.remate,
      details: res.details,
      cita: reaccionDelVecino(step, ok, voz),
      guardado: guardaEnElNegocio(step, res),
      paso: step,
      foco: !!porResolver
    };

    if (ok) {
      S.fallosSeguidos = 0;
      if (puntua) {
        S.correct++;
        /* En una convertida cada ejercicio vale su parte exacta de la lección
           y solo se cobra a la primera: a igual proporción de aciertos, los
           mismos puntos que antes. */
        if (S.conv) S.xp = puntosDeConvertida();
        else S.xp += Math.max(4, Math.round(S.lesson.xp / S.lesson.steps.length));
      }
      w.Sound.correct();
      w.Sound.buzz(20);
      w.FX.burst(pie, { count: 20, speed: 8, lift: 3 });
      comun.icon = pickPraise();
      comun.cara = caraPara(voz.chispa === 'dinero' ? 'dinero' : 'acierto');
      comun.label = 'Continuar';
      setFoot('ok', comun);
    } else {
      S.fallosSeguidos++;
      if (puntua) S.errors++;
      // Lo fallado a la primera se apunta para el final. Antes de mover la barra, que lo cuenta.
      if (vuelve) S.cola.push({ ej: step, n: turno.n, repaso: true });

      /* Chispa nunca regaña: triste lo que dura su gesto y enseguida la cara
         de explicar. Y nunca dos tristes seguidas: al segundo fallo seguido
         entra ya explicando, que la tristeza repetida se acumula y pesa.
         Un giro (`chispa: 'sorpresa'`) no cambia su cara: lo cuenta el vecino. */
      if (S.fallosSeguidos >= 2) comun.cara = caraPara('explica');
      else { comun.cara = caraPara('fallo'); comun.caraLuego = caraPara('explica'); }

      /* La vida se cobra una vez por ejercicio: la primera que se falla. El
         repaso no cobra, y un tipo que se registró sin vida, tampoco. */
      var cobra = primera && !reg.sinVida;
      var antes = w.Store.state.hearts;
      var left = cobra ? w.Engine.loseHeart() : null;
      updateBar();
      /* Cuando sí se pierde una vida, ya suena al perderla. Cuando no —el
         repaso, energía sin límite, cero vidas— el fallo no sonaba a nada.
         No vale mirar lo que devuelve loseHeart(): da 0 tanto si acaba de
         quitar la última como si ya no había. Se comparan las vidas. */
      if (S.conv && w.Store.state.hearts >= antes) w.Sound.wrong();
      comun.icon = '💡';
      comun.label = 'Entendido';
      setFoot('ko', comun);
      if (cobra && left <= 0) avisaSinEnergia();
    }
  }

  /* El aviso de «se acabó la energía» sale casi un segundo después del fallo,
     para que primero se lea el veredicto. En ese segundo pueden pasar cosas:

       · Que se salga de la lección, o que se entre en otra: el aviso ya no
         es de nadie y no sale. Antes aparecía encima del mapa, o encima de
         la presentación de la lección siguiente.
       · Que haya otro aviso abierto —la pregunta de salir— o esperando
         turno —una insignia, el ascenso de rango—: se espera a que no quede
         ninguno. Abrirlo encima se llevaría la pregunta por delante sin que
         nadie la hubiera contestado; y abrirlo en el instante en que la capa
         se acaba de esconder, con otro en la cola a punto de entrar, hacía
         que ese otro lo tapara y el aviso no se llegara a ver.

     En una convertida sale una sola vez por lección: con el doble de
     ejercicios, uno en cada fallo sería una ventana cada veinte segundos. En
     las demás, en cada fallo sin vidas, como siempre. */
  function avisaSinEnergia() {
    var sesion = S;
    if (sesion.conv && sesion.avisoEnergia) return;
    sesion.avisoEnergia = true;
    setTimeout(function intenta() {
      if (S !== sesion || sesion.salio || !sesion.raiz || !sesion.raiz.isConnected) return;
      if (avisoOcupado()) { setTimeout(intenta, 300); return; }
      noHearts();
    }, 900);
  }

  /** ¿Está ocupada la capa de avisos? UI.modalOcupado() mira también la cola;
      si no existiera (un ui.js de antes en la caché), se mira solo la capa. */
  function avisoOcupado() {
    if (typeof UI.modalOcupado === 'function') return UI.modalOcupado();
    var capa = d.getElementById('modal-layer');
    return !!(capa && !capa.hidden);
  }

  /* Quién dice qué en el veredicto.

     Los datos mandan y el resultado rellena: para el título, la explicación,
     la frase del vecino y su momento se mira primero `siAcierta` o `siFalla`
     del paso; si ahí no viene, lo que entregó el ejercicio; y si tampoco, lo
     de siempre. Así un ejercicio de los de hoy, que siempre trae su título y
     su texto, dice lo que diga la lección y no lo que traía.

     Salvo cuando el resultado es `propio`: hay ejercicios que se pueden
     terminar por caminos distintos, y una sola explicación diría algo falso
     en alguno. Ahí manda el resultado, que es quien sabe a cuál se llegó —en
     la explicación, en la frase del vecino y en su momento, no en el título:
     el título que escribió la lección gana siempre—. */
  function vozDelVeredicto(step, res, ok, vuelve) {
    var datos = (ok ? step.siAcierta : step.siFalla) || {};
    function gana(delPaso, delResultado) {
      return res.propio ? (delResultado || delPaso) : (delPaso || delResultado);
    }
    /* En una convertida los títulos de los ejercicios de siempre no se usan
       nunca, tampoco cuando su resultado es `propio`: «No era esa» o «Ajusta
       tu criterio» son de otro tono. Ahí habla Chispa. El de un juego
       registrado sí vale, pero solo si el paso no trae el suyo: es su forma
       de decir otra cosa cuando hace falta, y `propio` no lo pone por encima
       de lo que escribió quien hizo la lección. */
    var tituloDelJuego = (S.conv && !S.turno.registro) ? null : res.title;
    return {
      titulo: (datos.titulo || tituloDelJuego) ||
              (S.conv ? tituloDeChispa(ok, vuelve) : (ok ? '¡Correcto!' : 'Casi')),
      explica: gana(datos.explica, res.explain),
      dice: gana(datos.dice, res.dice),
      momento: gana(datos.momento, res.momento),
      chispa: datos.chispa
    };
  }

  /* Lo que dice Chispa en el pie de una convertida cuando ni el paso ni el
     juego traen título. Al acertar habla de «tú»; al fallar, de «nos».

     Los títulos y las caras viven en los datos del elenco (Elenco.CHISPA),
     junto a lo demás que dice cada quien: una sola copia. Si el elenco no
     cargó, la lección sigue con esta reserva, que es lo mínimo para no
     quedarse muda.

     En las dos listas de fallo el primero es el que promete otra vuelta
     («Va de nuez»), y solo sale cuando de verdad la hay. */
  var CHISPA_DE_RESERVA = {
    hoja: { acierto: ['¡Esa la sacaste tú!'], fallo: ['Va de nuez', 'Casi la sacamos'] },
    caras: { reposo: 'happy', acierto: 'party', dinero: 'money', fallo: 'sad', explica: 'think' }
  };

  function deChispaEnElElenco(que) {
    try { return (w.Elenco && w.Elenco.CHISPA && w.Elenco.CHISPA[que]) || null; }
    catch (e) { return null; }
  }

  /** La cara de Chispa para un momento del pie: reposo, acierto, dinero, fallo o explica. */
  function caraPara(momento) {
    var caras = deChispaEnElElenco('caras');
    return (caras && caras[momento]) || CHISPA_DE_RESERVA.caras[momento];
  }

  /* Los títulos rotan: cada veredicto toma el siguiente de su lista, para que
     tres aciertos seguidos no digan tres veces lo mismo. `vuelve` dice si el
     ejercicio fallado va a regresar al final; si no —es el repaso, o un tipo
     sin nota—, «Va de nuez» se salta: prometería una vuelta que ya no hay. */
  function tituloDeChispa(ok, vuelve) {
    var hoja = deChispaEnElElenco('hoja') || {};
    var cual = ok ? 'acierto' : 'fallo';
    var lista = (Array.isArray(hoja[cual]) && hoja[cual].length) ? hoja[cual] : CHISPA_DE_RESERVA.hoja[cual];
    var cuenta = cual;
    if (!ok && !vuelve && lista.length > 1) { lista = lista.slice(1); cuenta = 'sinVuelta'; }
    var n = S.titulos[cuenta] || 0;
    S.titulos[cuenta] = n + 1;
    return lista[n % lista.length];
  }

  /* El vecino reacciona al veredicto: cambia de momento y hace su gesto. Se
     hace sobre la última escena que pidió la cabecera o el juego.

     Lo que dice al reaccionar NO se escribe en su globo: va solo en el pie,
     como cita, que es lo que devuelve esto —{ nombre, dice }—. El globo se
     queda con lo que decía, igual que en la maqueta: cambiarlo ponía la
     misma frase dos veces en pantalla, una encima de la otra, y borraba la
     pregunta que se acababa de contestar justo cuando se explica.

     Si el elenco no está cargado, aquí no pasa nada y la lección sigue. */
  function reaccionDelVecino(step, ok, voz) {
    var E = w.Elenco;
    if (!step.quien || !E) return null;
    var nombre = '';
    try {
      if (E.existe && !E.existe(step.quien)) return null;
      nombre = E.nombre ? E.nombre(step.quien) : '';
      var esc = S.escena;
      if (esc) {
        var suya = (E.reaccion && E.reaccion(step.quien, ok)) || {};
        /* Un momento pedido a mano trae su propio gesto; el de por defecto ya
           viene con el suyo (y cada quien falla a su manera). */
        var momento = voz.momento || suya.momento;
        var gesto = voz.momento ? (E.gesto ? E.gesto(step.quien, voz.momento) : null) : suya.gesto;
        if (momento && esc.momento) esc.momento(momento, gesto);
      }
    } catch (e) {
      console.warn('[leccion] el vecino no pudo reaccionar', e);
    }
    return (voz.dice && nombre) ? { nombre: nombre, dice: voz.dice } : null;
  }

  /* Lo que el ejercicio pide apuntar en el emprendimiento. Guarda la lección
     y no el juego, que no sabe qué es `Venture`: él solo entrega `guarda`.
     Entra por la misma puerta que la reflexión del final. */
  function guardaEnElNegocio(step, res) {
    if (res.guarda == null || res.guarda === false || !String(res.guarda).trim()) return false;
    try {
      return !!w.Venture.recordDecision('leccion:' + S.lesson.id, String(res.guarda), {
        label: (typeof step.guarda === 'string' && step.guarda) ? step.guarda : S.lesson.title,
        from: 'leccion'
      });
    } catch (e) {
      console.warn('[leccion] no se pudo guardar en el emprendimiento', e);
      return false;
    }
  }

  var PRAISE = ['🎉', '🔥', '💪', '⭐', '👏', '🚀', '💎'];
  function pickPraise() { return PRAISE[Math.floor(Math.random() * PRAISE.length)]; }

  /* ==================================================================
     EL CONTRATO — lo único que un juego sabe de la lección

     Cada juego registrado recibe su paso y este objeto, `L`. Con él enciende
     el botón, entrega su resultado, pide la cabecera y al vecino, y le habla
     a quien no ve la pantalla. No hay nada aquí que deje tocar una vida, un
     punto ni el guardado: eso lo decide juzgar().

     Todo cuelga de la ficha del turno. Un juego que siga vivo después de su
     paso —un temporizador rezagado, un manejador que llega tarde— pregunta
     `L.activo()`, le dicen que no, y lo que pida después no hace nada.
     ================================================================== */

  function contrato(turno) {
    var paso = turno.paso;

    /** ¿Sigue siendo este el paso en pantalla? Por identidad de la ficha, y
        con la lección todavía colgada: si se salió por otro camino, ya no. */
    function mio() {
      return !!S && S.turno === turno && !!S.raiz && S.raiz.isConnected;
    }
    /** Y además se puede contestar: todavía no hay veredicto. */
    function activo() {
      return mio() && S.phase === 'answer';
    }
    /** Y ya está construido y con su pie puesto. Mientras `crea()` no ha
        devuelto, el botón que hay en pantalla todavía es el del paso
        anterior: encenderlo, tocarlo o dar un veredicto ahí sería hacérselo
        al ejercicio equivocado. */
    function armado() {
      return activo() && !!turno.hecho;
    }

    return {
      repaso: turno.repaso,
      activo: activo,

      listo: function (si, etiqueta) {
        if (armado()) enablePrimary(!!si, etiqueta);
      },
      /* Lo mismo que tocar el botón del pie: si está apagado, nada.

         Y el foco acaba donde acabaría tocándolo: en el botón, que ahora dice
         «Continuar». Llega aquí con Intro desde dentro del juego, y ahí el
         foco se quedaba en una tecla que ya no contesta nada; el siguiente
         Intro no hacía nada y había que buscar el botón con dos Tab. Solo se
         mueve si estaba dentro del ejercicio o en ningún sitio, y solo si hay
         veredicto: un salto pasa al paso siguiente, y un juego que se cayó
         deja el foco en su tarjeta. */
      comprobar: function () {
        var btn = d.getElementById('foot-primary');
        if (!(armado() && btn && !btn.disabled)) return;
        onPrimary();
        var pie = d.getElementById('lesson-foot');
        var hayVeredicto = S && S.turno === turno && S.phase === 'feedback' &&
          !!pie && (pie.classList.contains('is-ok') || pie.classList.contains('is-ko'));
        if (!hayVeredicto || !btn.isConnected) return;
        var a = d.activeElement, cuerpo = d.getElementById('lesson-body');
        if (a === btn) return;
        if (!a || a === d.body || a === d.documentElement || (cuerpo && cuerpo.contains(a))) {
          try { btn.focus({ preventScroll: true }); } catch (e) {}
        }
      },
      resolver: function (resultado) {
        if (!activo()) return;
        if (!turno.hecho) {
          console.error('[leccion] el juego «' + paso.type + '» quiso resolverse mientras se construía: se ignora');
          return;
        }
        if (!resultado || typeof resultado !== 'object') {
          console.error('[leccion] el juego «' + paso.type + '» entregó un resultado que no se entiende', resultado);
          return;
        }
        // Un objeto sin `ok` verdadero o falso (ni `saltado`): como si no hubiera cargado.
        if (malFormado(resultado)) {
          console.error('[leccion] el juego «' + paso.type + '» entregó un resultado sin «ok» verdadero o falso: no cuenta', resultado);
          seCayo();
          return;
        }
        juzgar(resultado, true);
      },

      cabecera: function (p, sub, opc) {
        var cab = qHead(p || paso, sub, opc, turno);
        if (mio()) {
          turno.sub = sub;               // para que la lectura automática la lea también
          turno.cab = cab;               // y para saber qué toques caen en ella (vigilaToques)
        }
        return cab;
      },
      personaje: function (forma) {
        return personaje(paso, forma, turno);
      },
      /* Que se vea `nodo` encima del pie, ya con el veredicto: el pie crece
         y en una pantalla baja tapaba lo último del juego (el sello del
         chat). Espera a que el pie termine de crecer y a que el cuerpo le
         reserve su hueco (reserveFootSpace, a los 60 ms). */
      aLaVista: function (nodo) {
        if (!mio() || !nodo) return;
        setTimeout(function () { if (mio()) aLaVista(nodo, nodo); }, 140);
      },

      /* Lo que un juego sin botón anuncia o manda leer ya construido es que
         algo pasó en él: desde ahí la ✕ pregunta antes de salir (yaSeJuega). */
      anuncia: function (texto) { if (mio()) { yaSeJuega(turno); anuncia(texto); } },
      lee: function (texto) { if (mio()) { yaSeJuega(turno); lee(texto); } },

      semilla: function () { return semillaDe(turno, String(paso.type) + '·' + String(paso.q)); },
      quieto: quieto,
      util: { fmtVal: fmtVal, bandFor: bandFor, bandDetails: bandDetails }
    };
  }

  /* ==================================================================
     LA PAUSA

     Un juego con reloj o con micrófono solo cuenta el tiempo en que está a
     la vista. Mientras algo lo tapa —la hoja «La idea completa», la pregunta
     de salir, el aviso de energía— o la app está en segundo plano, la
     lección se lo dice con `pausa(true)`, y con `pausa(false)` cuando se va
     la última capa y la app está delante.

     Solo se avisa a un paso que todavía se puede contestar. Con el veredicto
     dado, el juego ya terminó: una pausa que llegara entonces podría volver
     a arrancar un reloj que nadie va a parar.
     ================================================================== */

  function ajustaPausa() {
    if (!S || !S.turno || S.phase !== 'answer') return;
    if (!S.raiz || !S.raiz.isConnected) return;
    var turno = S.turno, hecho = turno.hecho;
    var debe = S.tapado > 0 || !!d.hidden;
    if (turno.enPausa === debe) return;
    turno.enPausa = debe;
    if (hecho && typeof hecho.pausa === 'function') {
      try { hecho.pausa(debe); }
      catch (e) { console.error('[leccion] un ejercicio falló al pausarse', e); }
    }
  }

  /* Algo tapa el juego. Devuelve la función que lo destapa, que vale una
     sola vez y recuerda de qué sesión era: una capa que se cierra tarde —el
     aviso de energía tarda un cuarto de segundo en irse— no puede descontar
     de la lección siguiente. */
  function tapa() {
    var sesion = S, hecho = false;
    sesion.tapado++;
    ajustaPausa();
    return function () {
      if (hecho) return;
      hecho = true;
      sesion.tapado = Math.max(0, sesion.tapado - 1);
      if (S === sesion) ajustaPausa();
    };
  }

  // La app se va al fondo o vuelve: lo mismo que una capa más.
  d.addEventListener('visibilitychange', ajustaPausa);

  /* ==================================================================
     LAS HOJAS QUE ABRE LA LECCIÓN

     «La idea completa» (desde la presentación, el libro de arriba y «Ver la
     idea» del pie) y «Explicar mi error». Las dos tapan la lección, y hasta
     ahora solo la tapaban a la vista: el foco se quedaba detrás, en el
     botón que la abrió; con el tabulador se llegaba al ejercicio de debajo
     del velo —y se podía contestar—; y al cerrarla el foco se perdía.

     Mientras una está abierta:
       · lo de debajo queda inerte —la barra de arriba, el cuerpo y el pie—:
         ni se toca, ni recibe el foco, ni lo recorre el lector de pantalla;
       · el foco entra en la hoja, en su título;
       · y al cerrarse, se cierre como se cierre, lo de debajo vuelve a
         valer y el foco regresa a quien la abrió. Si ese botón ya no está,
         al botón del pie; y si tampoco, a la consigna.

     Que Escape la cierre es cosa de UI.sheet, para todas las hojas.

     Lo que no se toca es la región de anuncios: vive fuera de las tres
     piezas a propósito, para que siga hablando.
     ================================================================== */

  var hojaAbierta = null;        // la caja de la hoja de la lección que está abierta, o null

  var LO_DE_DEBAJO = ['.lesson-top', '.lesson-body', '.lesson-foot'];

  function debajoInerte(sesion, si) {
    if (!sesion || !sesion.raiz) return;
    LO_DE_DEBAJO.forEach(function (sel) {
      var n = sesion.raiz.querySelector(sel);
      if (!n) return;
      if (si) n.setAttribute('inert', '');
      else n.removeAttribute('inert');
    });
  }

  function seVe(n) {
    return !!n && n.isConnected && n.getClientRects().length > 0 && !n.disabled;
  }

  /** Al cerrarse la hoja: a quien la abrió, o al sitio con sentido que quede. */
  function devuelveFoco(sesion, abrio) {
    if (S !== sesion || sesion.salio || !sesion.raiz || !sesion.raiz.isConnected) return;
    /* Solo si el foco se quedó sin sitio (la hoja ya no existe) o sigue
       dentro de ella. Si para entonces está en otra cosa —un aviso que salió
       encima—, es de esa cosa. */
    var a = d.activeElement, capa = d.getElementById('sheet-layer');
    if (a && a !== d.body && a !== d.documentElement && a.isConnected && !(capa && capa.contains(a))) return;
    var destino = seVe(abrio) ? abrio : null;
    if (!destino) {
      var pie = d.getElementById('foot-primary');
      if (seVe(pie)) destino = pie;
    }
    if (!destino) {
      destino = sesion.raiz.querySelector('.q-title, .lesson-intro__frase, .lesson-nocargo__t');
      if (destino && !destino.hasAttribute('tabindex')) destino.setAttribute('tabindex', '-1');
    }
    if (destino) { try { destino.focus({ preventScroll: true }); } catch (e) {} }
  }

  /**
   * Abre una hoja de la lección. `abrio` es el botón que la pidió (adonde
   * vuelve el foco) y `alCerrar`, lo que haya que deshacer cuando se vaya.
   * Si UI.sheet lanza, lanza esto: no se ha tocado nada todavía.
   */
  function abreHoja(contenido, abrio, alCerrar) {
    var sesion = S;
    var hoja = UI.sheet(contenido, {
      onClose: function () {
        if (hoja && hojaAbierta === hoja.box) hojaAbierta = null;
        debajoInerte(sesion, false);
        if (alCerrar) {
          try { alCerrar(); } catch (e) { console.error('[leccion] algo falló al cerrar la hoja', e); }
        }
        devuelveFoco(sesion, abrio);
      }
    });

    /* La marca para la hoja de estilos: vive fuera de la lección, así que lo
       suyo —el anillo del título solo con teclado, y en una convertida los
       altavoces de 44 px— no puede colgar de la raíz de la lección. */
    hoja.box.classList.add('lesson-hoja');
    if (sesion.conv) hoja.box.classList.add('lesson-hoja--conv');
    hojaAbierta = hoja.box;
    apuntaTeclado();
    debajoInerte(sesion, true);

    var titulo = hoja.box.querySelector('h2') || hoja.box;
    titulo.classList.add('lesson-hoja__foco');
    if (!titulo.hasAttribute('tabindex')) titulo.setAttribute('tabindex', '-1');
    try { titulo.focus({ preventScroll: true }); } catch (e) {}
    return hoja;
  }

  /* ==================================================================
     VISTAS DE CONTENIDO
     ================================================================== */

  /* Las tres tarjetas —el concepto, el caso y «aplicado a tu idea»— son las
     mismas en los dos sitios donde salen: como pantallas, en una lección sin
     convertir, y juntas en la hoja «La idea completa», en una convertida. Por
     eso cada una se dibuja en un solo sitio. */

  /** La tarjeta del concepto. `resalta` es cuál de sus ideas clave sale
      marcada (solo en la hoja, cuando se llega desde un ejercicio). */
  function tarjetaConcepto(l, resalta) {
    return el('div', { class: 'concept-card' }, [
      el('div', { class: 'concept-card__tag', text: l.concept.tag || 'Concepto' }),
      el('h2', { class: 'h3', text: l.concept.title }),
      UI.frag((l.concept.body || []).map(function (p) { return el('p', { html: UI.rich(p) }); })),
      el('div', { class: 'keys' }, (l.concept.keys || []).map(function (k, i) {
        return el('div', { class: 'key-row' + (i === resalta ? ' lesson-idea__clave' : '') }, [
          el('span', { class: 'key-row__ico', text: '✅' }),
          el('span', { html: UI.rich(k) })
        ]);
      }))
    ]);
  }

  /** Si la lección no trae `concept`, la hoja enseña en su lugar la frase con
      la que Chispa la presenta, en la misma tarjeta. Sin frase, nada. */
  function fraseComoConcepto(l) {
    var frase = l.intro && l.intro.frase;
    if (!frase) return null;
    return el('div', { class: 'concept-card' }, [
      el('div', { class: 'concept-card__tag', text: 'La idea' }),
      el('p', { html: UI.rich(frase) })
    ]);
  }

  function tarjetaCaso(c) {
    return el('div', { class: 'case-card' }, [
      el('div', { class: 'case-card__head' }, [
        el('span', { class: 'case-card__emoji', text: c.emoji }),
        el('div', [
          el('div', { class: 'tiny', style: { color: 'var(--blue-dark)' }, text: 'Caso real' }),
          el('h2', { class: 'case-card__t', text: c.title })
        ])
      ]),
      el('p', { html: UI.rich(c.text) })
    ]);
  }

  /** «Aplicado a tu idea». Devuelve también el párrafo y el rótulo, que la
      pantalla de siempre puede cambiar cuando llega un texto mejor. */
  function tarjetaAplicado(ej) {
    var t = w.Venture.terms();
    var texto = el('p', { style: { marginTop: '8px' }, html: UI.rich(ej ? ej.text : '') });
    // El color por clase, no en línea: así el tema del negocio puede alcanzarlo.
    var tag = el('div', { class: 'tiny neg-aplica__k',
      text: ej && ej.ia ? 'Aplicado a tu idea ✨' : 'Aplicado a tu idea' });
    return {
      texto: texto,
      tag: tag,
      node: el('div', { class: 'concept-card neg-aplica' }, [
        tag,
        el('h2', { class: 'h4', style: { marginTop: '4px' }, text: t.tiene.producto ? t.negocio : 'Tu negocio' }),
        texto
      ])
    };
  }

  function viewConcept() {
    var l = S.lesson;
    var escuchar = speakBtn(function () {
      return [l.concept.title].concat(l.concept.body || []).concat(l.concept.keys || []);
    }, { text: 'Escuchar' });

    var node = el('div', { class: 'col stagger' }, [
      el('div', { class: 'row', style: { gap: '12px', alignItems: 'flex-start' } }, [
        el('div', { class: 'mascot', html: w.Mascot.svg('happy') }),
        el('div', { class: 'speech' }, [
          el('div', { class: 'h4', text: l.title })
        ])
      ]),
      escuchar ? el('div', { class: 'row', style: { gap: '8px' } }, [escuchar]) : null,
      tarjetaConcepto(l)
    ]);
    return { node: node, check: null };
  }

  /** "Aplicado a tu idea": el concepto llevado al negocio real del usuario. */
  function viewApply() {
    var lesson = S.lesson;
    var ej = w.Personalize.example(lesson);
    var t = w.Venture.terms();
    var tarjeta = tarjetaAplicado(ej);
    var texto = tarjeta.texto, tag = tarjeta.tag;

    var node = el('div', { class: 'col stagger' }, [
      el('div', { class: 'row', style: { gap: '12px', alignItems: 'flex-start' } }, [
        el('div', { class: 'mascot', html: w.Mascot.svg('think') }),
        el('div', { class: 'speech' }, [
          el('div', { class: 'small', text: 'Esto es lo que significa para ' + t.negocio + '.' })
        ])
      ]),
      tarjeta.node,
      (function () {
        var b = speakBtn(function () { return texto.textContent; }, { text: 'Escuchar' });
        return b ? el('div', { class: 'row', style: { gap: '8px' } }, [b]) : null;
      })()
    ]);

    w.Personalize.upgrade(w.Personalize.exampleAI(lesson), function (txt) {
      texto.innerHTML = UI.rich(txt);
      tag.textContent = 'Aplicado a tu idea ✨';
    });

    return { node: node, check: null };
  }

  function viewCase() {
    var c = S.lesson.cas;
    var escuchar = speakBtn(function () { return [c.title, c.text]; }, { text: 'Escuchar' });
    var node = el('div', { class: 'col stagger' }, [
      tarjetaCaso(c),
      escuchar ? el('div', { class: 'row', style: { gap: '8px' } }, [escuchar]) : null
    ]);
    return { node: node, check: null };
  }

  /* ---------- Lo que estrena una lección convertida ---------- */

  /* Las dos Chispas nuevas de la lección —la de la presentación, con su
     burbuja, y la del pie, sola— salen de aquí y de ningún otro sitio. Hoy es
     la dibujada, la misma del mapa y con lo que lleve puesto del negocio. El
     día que sea otra, se cambia en estas dos funciones. */
  function chispaDeLeccion(cara, cuerpo) {
    if (cuerpo) return UI.chispaDice(cara, cuerpo, { grande: true, entrada: true });
    return w.Mascot.node(cara, 'sm');
  }

  function caraDeChispa(nodo, cara) {
    w.Mascot.setMood(nodo, cara);
  }

  /** Con quién toca la lección: su nombre, si el elenco está y lo conoce.
      Sin elenco no hay nombre, y la presentación sale solo con Chispa. */
  function quienAcompana() {
    var con = S.lesson.intro && S.lesson.intro.con;
    var E = w.Elenco;
    try {
      return (con && E && E.existe && E.existe(con) && E.nombre) ? (E.nombre(con) || '') : '';
    } catch (e) {
      return '';
    }
  }

  /** Lo que se lee en voz alta de la presentación. */
  function introLeida() {
    var partes = [S.lesson.title, (S.lesson.intro && S.lesson.intro.frase) || ''];
    var nombre = quienAcompana();
    if (nombre) partes.push('Hoy te toca con ' + nombre + '.');
    return partes;
  }

  /* La presentación: una pantalla y una frase. Chispa dice de qué va, se
     asoma quien acompaña y se empieza. El concepto y el caso enteros esperan
     a un toque, para quien quiera leerlos antes. */
  function viewIntro() {
    var l = S.lesson;
    var nombre = quienAcompana();
    var dibujo = null;
    if (nombre) {
      try {
        var escena = w.Elenco.escena ? w.Elenco.escena({ quien: l.intro.con, forma: 'solo' }) : null;
        dibujo = escena ? escena.node : null;
      } catch (e) {
        console.warn('[leccion] no se pudo pintar a quien acompaña la lección', e);
      }
    }
    var escuchar = speakBtn(introLeida, { text: 'Escuchar' });

    var node = el('div', { class: 'col lesson-intro' }, [
      el('div', { class: 'tiny lesson-intro__leccion', text: l.title }),
      chispaDeLeccion(caraPara('reposo'), [
        el('h2', { class: 'lesson-intro__frase', html: UI.rich((l.intro && l.intro.frase) || '') })
      ]),
      nombre ? el('div', { class: 'lesson-intro__con' }, [
        dibujo,
        el('div', { class: 'lesson-intro__hoy' }, ['Hoy te toca con ', el('b', { text: nombre })])
      ]) : null,
      el('div', { class: 'lesson-intro__mas' }, [
        escuchar,
        UI.btn('Leer la idea completa', {
          variant: 'ghost', size: 'sm', block: false,
          onClick: function (e, b) { hojaIdea(null, b); }
        })
      ])
    ]);
    return { node: node, check: null, label: 'Empezar' };
  }

  /* «La idea completa»: el concepto, el caso y «aplicado a tu idea», enteros
     y con las tarjetas de siempre. No se tira ni una línea: lo que dejó de
     ser pantalla está aquí, a un toque desde la presentación, desde el libro
     de la barra de arriba y desde el pie cuando se falla.

     Si se llega desde un ejercicio (`paso`), la hoja se abre con lo que ese
     ejercicio enseña resaltado y a la vista: una de las tres ideas clave, o
     el caso. Así quien falló por no haberla leído la encuentra sin buscarla.

     El párrafo aplicado al negocio es el que ya está escrito; aquí no se le
     pide nada a la IA.

     Todo se construye ANTES de tapar el juego. Si algo lanzara con el juego
     ya en pausa, nadie lo destaparía: un reloj se quedaría parado para
     siempre y la lectura, callada. Y una lección sin `concept` (una de
     prueba, o un dato roto) no hace tronar la hoja: enseña lo que sí tenga
     —la frase de la presentación en su lugar, el caso, lo aplicado—.

     `abrio` es el botón desde el que se pidió: el foco vuelve a él. */
  function hojaIdea(paso, abrio) {
    var l = S.lesson;
    var clave = (paso && typeof paso.clave === 'number') ? paso.clave : -1;
    // Cada pieza por su lado: si una no se puede dibujar, las demás salen igual.
    function pieza(hazla) {
      try { return hazla(); }
      catch (e) { console.error('[leccion] una parte de «La idea completa» no se pudo dibujar', e); return null; }
    }
    var ej = pieza(function () { return w.Personalize.example(l); });
    var aplicado = ej ? pieza(function () { return tarjetaAplicado(ej); }) : null;
    var caso = l.cas ? pieza(function () { return tarjetaCaso(l.cas); }) : null;
    if (caso && paso && paso.caso) caso.classList.add('lesson-idea__clave');
    var concepto = pieza(function () { return l.concept ? tarjetaConcepto(l, clave) : fraseComoConcepto(l); });

    var escuchar = pieza(function () {
      return speakBtn(function () {
        var partes = l.concept
          ? [l.concept.title].concat(l.concept.body || []).concat(l.concept.keys || [])
          : [(l.intro && l.intro.frase) || ''];
        if (l.cas) partes.push(l.cas.title, l.cas.text);
        if (aplicado) partes.push('Aplicado a tu idea.', aplicado.texto.textContent);
        return partes;
      }, { text: 'Escuchar' });
    });

    /* Mientras la hoja tapa el juego, su reloj no corre y su micrófono no
       escucha: se avisa al abrir y al cerrarse, se cierre como se cierre. */
    var destapa = tapa();
    var hoja;
    try {
      hoja = abreHoja([
        el('div', { class: 'lesson-idea__cab' }, [
          el('h2', { class: 'h3 lesson-idea__t', text: 'La idea completa' }),
          escuchar
        ]),
        concepto,
        caso,
        aplicado ? aplicado.node : null,
        UI.btn('Volver a la lección', {
          variant: 'brand', size: 'lg',
          onClick: function () { UI.closeSheet(); }
        })
      ], abrio, destapa);
    } catch (e2) {
      console.error('[leccion] «La idea completa» no se pudo abrir', e2);
      destapa();
      return;
    }

    /* Lo resaltado, al centro de la hoja. A mano y sobre la propia hoja: un
       scrollIntoView movería también lo que hay debajo. */
    var marcada = hoja.box.querySelector('.lesson-idea__clave');
    if (marcada) {
      setTimeout(function () {
        if (!marcada.isConnected) return;
        var caja = hoja.box.getBoundingClientRect(), m = marcada.getBoundingClientRect();
        hoja.box.scrollTop += (m.top - caja.top) - (caja.height - m.height) / 2;
      }, 60);
    }
  }

  /* ==================================================================
     EJERCICIOS
     ================================================================== */

  /* La cabecera de un ejercicio: los avisos («Va de nuez» cuando regresa,
     «Ejercicio difícil»), la consigna con su aclaración y su altavoz, y el
     vecino con su globo si el paso dice quién habla.

     El orden es el de la maqueta, y es también el que le sirve a quien usa
     lector de pantalla: el foco va a la consigna y, avanzando desde ahí, lo
     primero que se encuentra es lo que dice el vecino —que es donde va lo
     que hace falta saber para contestar— y después el ejercicio.

     Un paso sin avisos ni vecino devuelve exactamente lo de siempre.

     `turno` solo lo pasa el contrato; los nueve ejercicios de casa se
     construyen dentro de paint() y su turno es el que está en pantalla. */
  function qHead(step, sub, opc, turno) {
    opc = opc || {};
    turno = turno || S.turno;
    var titulo = el('h2', { class: 'q-title', text: step.q });
    var texto = el('div', { class: 'col grow', style: { gap: '6px' } }, [
      titulo,
      (step.sub || sub) ? el('div', { class: 'q-sub', text: step.sub || sub }) : null
    ]);
    // Botón de escucha: lee la pregunta y todas sus opciones, en el orden en que se ven.
    var boton = speakBtn(function () { return loQueSeLee(turno, step, sub); });
    var fila = boton ? el('div', { class: 'q-head-row' }, [texto, boton]) : texto;

    var avisos = avisosDe(turno, step);
    var escena = opc.sinPersonaje ? null : personaje(step, 'globo', turno);
    if (!avisos && !escena) return fila;

    /* Los avisos van delante de la consigna, pero el foco cae en ella: se
       los cuelga como descripción, para que se oigan igual. */
    if (avisos) {
      avisos.id = 'lesson-avisos';
      titulo.setAttribute('aria-describedby', 'lesson-avisos');
    }
    return el('div', { class: 'lesson-cab' }, [avisos, fila, escena ? escena.node : null]);
  }

  function avisosDe(turno, step) {
    var lista = [];
    if (turno && turno.repaso) lista.push(el('span', { class: 'lesson-aviso lesson-aviso--nuez', text: 'Va de nuez' }));
    if (step.dificil) {
      // El espacio no se ve, pero sin él el lector de pantalla los lee pegados.
      if (lista.length) lista.push(' ');
      lista.push(el('span', { class: 'lesson-aviso lesson-aviso--dificil', text: 'Ejercicio difícil' }));
    }
    return lista.length ? el('div', { class: 'lesson-avisos' }, lista) : null;
  }

  /* El vecino del paso, ya como escena: { node, momento(m, gesto), di(texto) }.
     La última que se pide es sobre la que reacciona la lección al dar el
     veredicto. Devuelve null si el paso no dice quién habla, si ese vecino no
     existe o si el elenco no está cargado: el ejercicio sale sin vecino y la
     lección sigue. Se pregunta por `window.Elenco` aquí, al pintar, y nunca
     al cargarse este archivo. */
  function personaje(step, forma, turno) {
    var E = w.Elenco;
    if (!step || !step.quien || !E || typeof E.escena !== 'function') return null;
    try {
      if (E.existe && !E.existe(step.quien)) {
        console.warn('[leccion] el paso nombra a un vecino que no existe: «' + step.quien + '»');
        return null;
      }
      var escena = E.escena({ quien: step.quien, dice: step.dice, forma: forma || 'globo' });
      if (!escena || !escena.node) return null;
      // Solo se apunta la del paso en pantalla: la de un juego rezagado no es de nadie.
      if (S && S.turno === (turno || S.turno)) S.escena = escena;
      return escena;
    } catch (e) {
      console.warn('[leccion] no se pudo pintar al vecino', e);
      return null;
    }
  }

  /* ==================================================================
     LECTURA EN VOZ ALTA
     ================================================================== */

  function speakBtn(getText, opts) {
    if (!w.Speech || !w.Speech.supported()) return null;
    if (w.Store.state.settings.speech === false) return null;
    return w.Speech.button(getText, opts || {});
  }

  /* Qué se lee de un ejercicio: el enunciado y las respuestas, cada una con
     su letra o su número: sin eso no hay forma de seguirlas escuchando. Va en
     dos mitades —la consigna y los campos— porque entre una y otra habla el
     vecino. */
  function consignaLeida(step, sub) {
    var partes = [step.q];
    if (step.sub || sub) partes.push(step.sub || sub);
    return partes;
  }

  /** Lo que se lee de un paso mirando sus campos. Es lo que vale para los
      nueve ejercicios de siempre; un juego con campos propios trae su `leer`. */
  function camposLeidos(step) {
    var partes = [];

    if (step.type === 'tf') {
      partes.push('Afirmación: ' + step.statement);
      partes.push('Responde verdadero o falso.');
    }
    if (step.opts && step.opts.length) {
      partes.push(step.opts.length + ' opciones.');
      step.opts.forEach(function (o, i) { partes.push('Opción ' + (i + 1) + '. ' + (o.t || o)); });
    }
    if (step.items && step.items.length) {
      partes.push(step.items.length + ' elementos para ordenar.');
      step.items.forEach(function (x, i) { partes.push((i + 1) + '. ' + x); });
    }
    if (step.pairs && step.pairs.length) {
      step.pairs.forEach(function (p, i) { partes.push('Pareja ' + (i + 1) + '. ' + p[0] + '. Se une con: ' + p[1]); });
    }
    if (step.words && step.words.length) {
      partes.push('Palabras disponibles: ' + step.words.join(', ') + '.');
    }
    if (step.ph && step.type === 'write') partes.push('Por ejemplo: ' + step.ph);
    return partes;
  }

  /* Las opciones de un ejercicio, para el oído: en el orden en que están
     pintadas y con la letra que llevan delante. Leídas de los datos salían
     en otro orden —en pantalla van revueltas— y numeradas: quien oía
     «opción 2» y luego miraba encontraba otra cosa en la B. Se le pasan los
     textos tal como quedaron en pantalla; así no hay que repetir aquí la
     semilla con la que cada ejercicio barajó las suyas. */
  function opcionesLeidas(textos) {
    return [textos.length + ' opciones.'].concat(textos.map(function (t, i) {
      return 'Opción ' + String.fromCharCode(65 + i) + '. ' + t;
    }));
  }

  /* Lo que se lee en voz alta del paso en pantalla, en el orden en que se
     ve: los avisos, la consigna, lo que dice el vecino y el ejercicio.

     Si lo construido trae `leer`, eso es lo que se lee del ejercicio: el
     juego sabe qué tiene en pantalla —revuelto, y sin cantar la solución— y
     la lección no. Sin `leer` se lee por campos, como siempre: para un paso
     sin avisos, sin vecino y sin `leer`, se lee lo mismo que se leía antes
     de las lecciones-juego. */
  function loQueSeLee(turno, step, sub) {
    var partes = [];
    if (turno && turno.repaso) partes.push('Va de nuez.');
    if (step.dificil) partes.push('Ejercicio difícil.');
    partes = partes.concat(consignaLeida(step, sub));

    var escena = (turno && S && S.turno === turno) ? S.escena : null;
    if (escena && typeof escena.leer === 'function') {
      var dicho = escena.leer();
      if (dicho) partes.push(dicho);
    }

    var hecho = turno ? turno.hecho : null;
    if (hecho && typeof hecho.leer === 'function') {
      try { partes = partes.concat(hecho.leer() || []); }
      catch (e) { console.error('[leccion] un ejercicio falló al decir qué se lee', e); }
    } else {
      partes = partes.concat(camposLeidos(step));
    }
    return partes;
  }

  /** Lectura automática del paso, si el usuario la dejó activada. */
  function autoRead(step) {
    if (!w.Speech || !w.Speech.canAuto()) return;
    var turno = S.turno;
    if (step.type === 'concept') {
      var l = S.lesson;
      w.Speech.autoSpeak([l.concept.title].concat(l.concept.body || []));
    } else if (step.type === 'case' && S.lesson.cas) {
      w.Speech.autoSpeak([S.lesson.cas.title, S.lesson.cas.text]);
    } else if (step.type === 'apply') {
      var ej = w.Personalize.example(S.lesson);
      if (ej) w.Speech.autoSpeak(ej.text);
    } else if (step.type === 'intro') {
      w.Speech.autoSpeak(introLeida());
    } else if (step.q || (turno && turno.hecho && typeof turno.hecho.leer === 'function')) {
      // `turno.sub` es la aclaración que un juego le dio a su cabecera; los de casa no la leen solos.
      w.Speech.autoSpeak(loQueSeLee(turno, step, turno ? turno.sub : undefined));
    }
  }

  /** Lee algo en voz alta a media partida —el mensaje nuevo, la tarjeta
      siguiente—, solo si quien juega tiene encendida la lectura automática.
      Una llamada corta a la anterior, así que lo que llega junto se manda
      junto. Mientras algo tapa el juego no se lee nada. */
  function lee(texto) {
    if (texto == null || texto === '' || (S && S.tapado > 0) || d.hidden) return;
    if (w.Speech && w.Speech.canAuto()) w.Speech.autoSpeak(texto);
  }

  /* Lee `dameTexto()` cuando termine lo que esté sonando, o a los 4 s si no
     termina antes: un veredicto que espera más ya no se entiende como
     respuesta a lo que se hizo. Si para entonces el pie cambió (`sigue()`
     es falso), no se lee nada. Sin nada sonando, se lee ya.

     Speech avisa de cada cambio, también en medio de empezar una lectura
     nueva —para la anterior y arranca la suya—, así que se mira un instante
     después de cada aviso, no en el aviso mismo. */
  var TOPE_DE_ESPERA_AL_LEER = 4000;

  function leeCuandoCalle(dameTexto, sigue) {
    var Sp = w.Speech;
    if (!Sp || !Sp.canAuto()) return;
    if (typeof Sp.isSpeaking !== 'function' || typeof Sp.onChange !== 'function' || !Sp.isSpeaking()) {
      Sp.autoSpeak(dameTexto());
      return;
    }
    var hecho = false, quita = null, tope = null;
    function ahora() {
      if (hecho) return;
      hecho = true;
      if (quita) quita();
      clearTimeout(tope);
      if (sigue() && Sp.canAuto()) Sp.autoSpeak(dameTexto());
    }
    quita = Sp.onChange(function () {
      setTimeout(function () {
        if (!hecho && (!Sp.isSpeaking() || !sigue())) ahora();
      }, 0);
    });
    tope = setTimeout(ahora, TOPE_DE_ESPERA_AL_LEER);
  }

  /** «Reducir movimiento», tal como lo pide el sistema. */
  function quieto() {
    try { return !!(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches); }
    catch (e) { return false; }
  }

  /* ---------- quiz (una respuesta) ---------- */
  function exQuiz(step) {
    var chosen = -1;
    var opts = UI.shuffle(step.opts.map(function (o, i) { return { o: o, i: i }; }), semilla(step));
    var list = el('div', { class: 'col stagger', style: { gap: '10px' } });

    opts.forEach(function (item, idx) {
      var b = el('button', { class: 'opt', type: 'button', onclick: function () {
        if (S.phase !== 'answer') return;
        w.Sound.select();
        chosen = idx;
        UI.qsa('.opt', list).forEach(function (n) { n.classList.remove('is-selected'); });
        b.classList.add('is-selected');
        enablePrimary(true, 'Comprobar');
      } }, [
        el('span', { class: 'opt__key', text: String.fromCharCode(65 + idx) }),
        el('span', { class: 'opt__body', text: item.o.t }),
        el('span', { class: 'opt__mark' })
      ]);
      list.appendChild(b);
    });

    var node = el('div', { class: 'col' }, [qHead(step), list]);

    return {
      node: node,
      // Las opciones como están en pantalla: revueltas y con su letra.
      leer: function () {
        return opcionesLeidas(opts.map(function (item) { return item.o.t; }));
      },
      hint: function () {
        return descartarIncorrecta(list,
          function (i) { return !!opts[i].o.ok; },
          function (i) {
            if (chosen === i) { chosen = -1; enablePrimary(false, 'Comprobar'); }
          });
      },
      check: function () {
        if (chosen < 0) return null;
        var picked = opts[chosen].o;
        var btns = UI.qsa('.opt', list);
        btns.forEach(function (b, i) {
          b.classList.add('is-locked');
          b.classList.remove('is-selected');
          if (opts[i].o.ok) {
            b.classList.add('is-correct');
            b.querySelector('.opt__mark').textContent = '✓';
          } else if (i === chosen) {
            b.classList.add('is-wrong');
            b.querySelector('.opt__mark').textContent = '✕';
          } else {
            b.classList.add('is-dim');
          }
        });
        return {
          ok: !!picked.ok,
          title: picked.ok ? '¡Correcto!' : 'No era esa',
          explain: step.explain || '',
          // Se muestran TODAS las opciones: por qué la correcta lo es y por
          // qué cada una de las otras no. Es la mitad del aprendizaje.
          details: byCorrectFirst(opts.map(function (item, i) {
            return { ok: !!item.o.ok, t: item.o.t, why: item.o.why, pick: i === chosen };
          }))
        };
      }
    };
  }

  /** Ordena las opciones para el desglose: primero las correctas. */
  function byCorrectFirst(list) {
    return list.slice().sort(function (a, b) { return (b.ok ? 1 : 0) - (a.ok ? 1 : 0); });
  }

  /* ---------- verdadero / falso ---------- */
  function exTF(step) {
    var chosen = null;
    var box = el('div', { class: 'card', style: { textAlign: 'center' } }, [
      el('div', { class: 'h4', html: UI.rich(step.statement) })
    ]);
    var row = el('div', { class: 'grid-2', style: { gap: '12px' } });
    [['Verdadero', true, '✅'], ['Falso', false, '❌']].forEach(function (pair) {
      var b = el('button', { class: 'opt', style: { justifyContent: 'center' }, type: 'button', onclick: function () {
        if (S.phase !== 'answer') return;
        w.Sound.select();
        chosen = pair[1];
        UI.qsa('.opt', row).forEach(function (n) { n.classList.remove('is-selected'); });
        b.classList.add('is-selected');
        enablePrimary(true, 'Comprobar');
      } }, [
        el('span', { style: { fontSize: '20px' }, text: pair[2] }),
        el('span', { text: pair[0] })
      ]);
      row.appendChild(b);
    });

    var node = el('div', { class: 'col stagger' }, [qHead(step), box, row]);

    return {
      node: node,
      check: function () {
        if (chosen === null) return null;
        var ok = chosen === step.ok;
        UI.qsa('.opt', row).forEach(function (b, i) {
          var val = i === 0;
          b.classList.add('is-locked');
          b.classList.remove('is-selected');
          if (val === step.ok) b.classList.add('is-correct');
          else if (val === chosen) b.classList.add('is-wrong');
        });
        return {
          ok: ok,
          title: ok ? '¡Correcto!' : 'No es así',
          explain: (step.ok ? 'La afirmación **sí** es verdadera. ' : 'La afirmación es **falsa**. ') +
                   (step.explain || '')
        };
      }
    };
  }

  /* ---------- selección múltiple ---------- */
  function exMulti(step) {
    var picked = {};
    var opts = UI.shuffle(step.opts.map(function (o, i) { return o; }), semilla(step));
    var list = el('div', { class: 'col stagger', style: { gap: '10px' } });

    opts.forEach(function (o, idx) {
      var b = el('button', { class: 'opt', type: 'button', onclick: function () {
        if (S.phase !== 'answer') return;
        w.Sound.select();
        picked[idx] = !picked[idx];
        b.classList.toggle('is-selected', !!picked[idx]);
        var any = Object.keys(picked).some(function (k) { return picked[k]; });
        enablePrimary(any, 'Comprobar');
      } }, [
        el('span', { class: 'opt__key', text: '○' }),
        el('span', { class: 'opt__body', text: o.t }),
        el('span', { class: 'opt__mark' })
      ]);
      list.appendChild(b);
    });

    var node = el('div', { class: 'col' }, [qHead(step, 'Puede haber más de una respuesta correcta.'), list]);

    return {
      node: node,
      /* En el orden en que están en pantalla. Aquí no llevan letra a la vista
         —llevan un círculo, porque se puede marcar más de una—, pero se dicen
         con ella igual que en los otros dos ejercicios de opciones: es lo que
         deja saber cuál es cuál al oírlas. */
      leer: function () {
        return opcionesLeidas(opts.map(function (o) { return o.t; }));
      },
      hint: function () {
        return descartarIncorrecta(list,
          function (i) { return !!opts[i].ok; },
          function (i) {
            if (picked[i]) {
              picked[i] = false;
              var alguna = Object.keys(picked).some(function (k) { return picked[k]; });
              enablePrimary(alguna, 'Comprobar');
            }
          });
      },
      check: function () {
        var ok = true, faltaron = 0, sobraron = 0;
        UI.qsa('.opt', list).forEach(function (b, i) {
          var sel = !!picked[i], right = !!opts[i].ok;
          b.classList.add('is-locked');
          b.classList.remove('is-selected');
          if (right) { b.classList.add('is-correct'); b.querySelector('.opt__mark').textContent = '✓'; }
          if (sel && !right) { b.classList.add('is-wrong'); b.querySelector('.opt__mark').textContent = '✕'; }
          if (sel !== right) {
            ok = false;
            if (right) faltaron++; else sobraron++;
          }
        });

        var resumen = [];
        if (faltaron) resumen.push('te ' + (faltaron === 1 ? 'faltó 1 correcta' : 'faltaron ' + faltaron + ' correctas'));
        if (sobraron) resumen.push((sobraron === 1 ? 'marcaste 1 que no lo era' : 'marcaste ' + sobraron + ' que no lo eran'));

        return {
          ok: ok,
          title: ok ? '¡Todas correctas!' : 'Casi: ' + resumen.join(' y '),
          explain: step.explain,
          faltaron: faltaron,
          sobraron: sobraron,
          /* En una convertida el título es de Chispa, y la cuenta de lo que
             faltó y lo que sobró baja a ser la primera línea del texto. De
             «nos», como todo lo que se lee al fallar. */
          nota: (S.conv && !ok) ? cuentaDeNos(faltaron, sobraron) : undefined,
          details: byCorrectFirst(opts.map(function (o, i) {
            return { ok: !!o.ok, t: o.t, why: o.why, pick: !!picked[i] };
          }))
        };
      }
    };
  }

  /** «Nos faltó 1 correcta y marcamos 2 que no lo eran.» */
  function cuentaDeNos(faltaron, sobraron) {
    var partes = [];
    if (faltaron) partes.push(faltaron === 1 ? 'nos faltó 1 correcta' : 'nos faltaron ' + faltaron + ' correctas');
    if (sobraron) partes.push(sobraron === 1 ? 'marcamos 1 que no lo era' : 'marcamos ' + sobraron + ' que no lo eran');
    if (!partes.length) return undefined;
    var frase = partes.join(' y ');
    return frase.charAt(0).toUpperCase() + frase.slice(1) + '.';
  }

  /* ---------- ordenar (banco de fichas) ---------- */
  function exOrder(step) {
    var answer = [];
    var bank = el('div', { class: 'row wrap', style: { gap: '9px' } });
    var slots = el('div', { class: 'col', style: { gap: '9px' } });

    /* Un hueco lleno es un botón: quitar una ficha mal puesta era tocar un
       <div>, y con teclado o con lector de pantalla no había forma; solo
       quedaba comprobar y perder la vida. Un hueco vacío no hace nada, y
       sigue siendo lo que era.

       `devuelta` es la ficha que se acaba de quitar: el foco se va con ella
       al banco, porque el botón que lo tenía ya no existe. */
    function repaint(devuelta) {
      UI.clear(slots);
      step.items.forEach(function (_, i) {
        var val = answer[i];
        var dentro = [
          el('span', { class: 'order-item__num', text: String(i + 1) }),
          el('span', { class: 'grow', text: val == null ? '—' : val, style: val == null ? { color: 'var(--ink-3)' } : {} })
        ];
        slots.appendChild(val == null
          ? el('div', { class: 'order-item', style: { borderStyle: 'dashed', background: 'var(--line-2)' } }, dentro)
          : el('button', {
              class: 'order-item lesson-quita', type: 'button',
              // Un <button> centra su texto y no se estira solo: se le dice aquí, para que la fila se vea como siempre.
              style: { width: '100%', textAlign: 'left' },
              'aria-label': 'Quitar: ' + val + ' (lugar ' + (i + 1) + ')',
              onclick: function () {
                if (S.phase !== 'answer') return;
                w.Sound.tap();
                answer.splice(i, 1);
                repaint(val);
              }
            }, dentro));
      });
      UI.qsa('.token', bank).forEach(function (t) {
        t.classList.toggle('is-used', answer.indexOf(t.dataset.val) >= 0);
        if (devuelta != null && t.dataset.val === devuelta) {
          try { t.focus({ preventScroll: true }); } catch (e) {}
        }
      });
      enablePrimary(answer.length === step.items.length, 'Comprobar');
    }

    var revueltas = UI.shuffle(step.items, semilla(step));
    revueltas.forEach(function (it) {
      var t = el('button', { class: 'token', type: 'button', data: { val: it }, onclick: function () {
        if (S.phase !== 'answer') return;
        if (answer.indexOf(it) >= 0) return;
        w.Sound.select();
        answer.push(it);
        repaint();
      } }, [el('span', { text: it })]);
      bank.appendChild(t);
    });

    var node = el('div', { class: 'col stagger' }, [
      qHead(step, 'Toca las opciones en el orden correcto.'),
      slots,
      el('div', { class: 'sep', text: 'Opciones' }),
      bank
    ]);
    repaint();

    return {
      node: node,
      /* Se leen las fichas como están en el banco, revueltas. Leerlas de los
         datos, que están escritos en el orden correcto, era cantar la respuesta. */
      leer: function () {
        return [revueltas.length + ' elementos para ordenar, revueltos.'].concat(revueltas);
      },
      check: function () {
        if (answer.length !== step.items.length) return null;
        var ok = answer.every(function (a, i) { return a === step.items[i]; });
        /* Corregido, ya no hay nada que quitar: los huecos dejan de ser
           botones y enseñan el orden correcto, se haya acertado o no. */
        UI.clear(slots);
        step.items.forEach(function (it, i) {
          slots.appendChild(el('div', { class: 'order-item is-ok' }, [
            el('span', { class: 'order-item__num', text: String(i + 1) }),
            el('span', { class: 'grow', text: it })
          ]));
        });
        return {
          ok: ok, explain: step.explain,
          title: ok ? '¡Orden perfecto!' : 'Este es el orden correcto',
          // En una convertida el título es de Chispa; el dato baja a la primera línea del texto.
          nota: (S.conv && !ok) ? 'Este es el orden correcto.' : undefined
        };
      }
    };
  }

  /* ---------- emparejar ---------- */
  function exMatch(step) {
    var left = step.pairs.map(function (p) { return p[0]; });
    var right = UI.shuffle(step.pairs.map(function (p) { return p[1]; }), semilla(step) + 7);
    var selL = null, selR = null, done = {}, wrongCount = 0;

    var grid = el('div', { class: 'match-row', style: { alignItems: 'start' } });
    var colL = el('div', { class: 'col', style: { gap: '10px' } });
    var colR = el('div', { class: 'col', style: { gap: '10px' } });

    function tryMatch() {
      if (selL == null || selR == null) return;
      var lVal = left[selL], rVal = right[selR];
      var correct = step.pairs.some(function (p) { return p[0] === lVal && p[1] === rVal; });
      var lEl = colL.children[selL], rEl = colR.children[selR];
      if (correct) {
        w.Sound.correct();
        lEl.classList.remove('is-sel'); rEl.classList.remove('is-sel');
        lEl.classList.add('is-ok'); rEl.classList.add('is-ok');
        done[lVal] = true;
        selL = selR = null;
        if (Object.keys(done).length === left.length) enablePrimary(true, 'Continuar');
      } else {
        wrongCount++;
        w.Sound.wrong();
        lEl.classList.add('is-ko'); rEl.classList.add('is-ko');
        var a = lEl, b = rEl;
        setTimeout(function () {
          a.classList.remove('is-ko', 'is-sel'); b.classList.remove('is-ko', 'is-sel');
        }, 450);
        selL = selR = null;
      }
    }

    left.forEach(function (t, i) {
      colL.appendChild(el('button', { class: 'match-cell', type: 'button', onclick: function (e) {
        if (S.phase !== 'answer' || done[t]) return;
        w.Sound.select();
        UI.qsa('.match-cell', colL).forEach(function (n) { if (!n.classList.contains('is-ok')) n.classList.remove('is-sel'); });
        e.currentTarget.classList.add('is-sel');
        selL = i; tryMatch();
      }, text: t }));
    });
    right.forEach(function (t, i) {
      colR.appendChild(el('button', { class: 'match-cell', type: 'button', onclick: function (e) {
        if (S.phase !== 'answer') return;
        if (e.currentTarget.classList.contains('is-ok')) return;
        w.Sound.select();
        UI.qsa('.match-cell', colR).forEach(function (n) { if (!n.classList.contains('is-ok')) n.classList.remove('is-sel'); });
        e.currentTarget.classList.add('is-sel');
        selR = i; tryMatch();
      }, text: t }));
    });

    grid.appendChild(colL); grid.appendChild(colR);
    var node = el('div', { class: 'col stagger' }, [
      qHead(step, 'Toca un elemento de cada columna para emparejarlos.'),
      grid
    ]);

    return {
      node: node,
      /* Se lee cada columna como está en pantalla: la de la derecha, revuelta.
         Leer los datos era decir cada pareja ya unida. */
      leer: function () {
        return ['Primera columna.'].concat(left).concat(['Segunda columna.']).concat(right);
      },
      check: function () {
        if (Object.keys(done).length !== left.length) return null;
        var extra = wrongCount
          ? 'Emparejado con ' + UI.count(wrongCount, 'intento extra', 'intentos extra')
          : '';
        return {
          /* En una convertida se perdona un par mal unido —un dedo mal
             puesto—; al segundo ya cuenta como fallo. En las demás, como
             siempre: cualquier intento de más es fallo. */
          ok: wrongCount <= (S.conv ? 1 : 0),
          explain: step.explain,
          title: extra || '¡Todo emparejado!',
          // En una convertida el título es de Chispa; los intentos de más bajan al texto.
          nota: (S.conv && extra) ? extra + '.' : undefined
        };
      }
    };
  }

  /* ---------- completar huecos ---------- */
  function exFill(step) {
    var parts = step.text.split('___');
    var filled = [];
    var textWrap = el('div', { class: 'card', style: { lineHeight: '2.4', fontSize: 'var(--fs-md)', fontWeight: '700' } });
    var bank = el('div', { class: 'row wrap', style: { gap: '9px' } });

    var corregido = false;     // ya se comprobó: los huecos dejan de poder tocarse

    /* El hueco de la frase. Vacío no hace nada; lleno es un botón que
       devuelve su palabra al banco —antes era un <span> con onclick, que ni
       el teclado ni el lector de pantalla podían tocar—; y ya corregido
       vuelve a ser texto, en verde. Los tres miden lo que pide un dedo. */
    function hueco(i) {
      var val = filled[i];
      var estilo = { margin: '0 4px', cursor: 'pointer', minWidth: '70px', justifyContent: 'center' };
      if (!val) {
        return el('span', { class: 'chip chip--outline lesson-hueco', style: estilo }, [
          el('span', { 'aria-hidden': 'true', text: '______' }),
          el('span', { class: 'sr-only', text: 'hueco' })
        ]);
      }
      if (corregido) {
        estilo.cursor = '';
        return el('span', { class: 'chip chip--green lesson-hueco', style: estilo, text: val });
      }
      return el('button', {
        class: 'chip chip--blue lesson-hueco', type: 'button', style: estilo,
        'aria-label': 'Quitar: ' + val, text: val,
        onclick: function () {
          if (S.phase !== 'answer') return;
          w.Sound.tap();
          filled[i] = null;
          repaint(val);
        }
      });
    }

    // `devuelta`: la palabra que se acaba de quitar. El foco se va con ella al banco.
    function repaint(devuelta) {
      UI.clear(textWrap);
      parts.forEach(function (p, i) {
        textWrap.appendChild(d.createTextNode(p));
        if (i < parts.length - 1) textWrap.appendChild(hueco(i));
      });
      UI.qsa('.token', bank).forEach(function (t) {
        t.classList.toggle('is-used', filled.indexOf(t.dataset.val) >= 0);
        if (devuelta != null && t.dataset.val === devuelta) {
          try { t.focus({ preventScroll: true }); } catch (e) {}
        }
      });
      var complete = step.answer.every(function (_, i) { return !!filled[i]; });
      enablePrimary(complete, 'Comprobar');
    }

    var palabras = UI.shuffle(step.bank, semilla(step, step.text));
    palabras.forEach(function (word) {
      bank.appendChild(el('button', { class: 'token', type: 'button', data: { val: word }, onclick: function () {
        if (S.phase !== 'answer') return;
        if (filled.indexOf(word) >= 0) return;
        var slot = -1;
        for (var i = 0; i < parts.length - 1; i++) if (!filled[i]) { slot = i; break; }
        if (slot < 0) return;
        w.Sound.select();
        filled[slot] = word;
        repaint();
      } }, [el('span', { text: word })]));
    });

    var node = el('div', { class: 'col stagger' }, [
      qHead(step, 'Toca las palabras para llenar los espacios.'),
      textWrap,
      el('div', { class: 'sep', text: 'Palabras' }),
      bank
    ]);
    repaint();

    return {
      node: node,
      /* La frase con sus huecos y las palabras del banco, como están en
         pantalla. Antes no se leía ninguna de las dos cosas: se buscaba un
         campo que no existe. */
      leer: function () {
        var frase = [];
        parts.forEach(function (p, i) {
          // Sin la coma o el punto que el trozo traiga pegado al hueco: los trozos ya se leen separados por comas.
          var t = String(p).replace(/\s+/g, ' ').replace(/^[\s,;:.]+|[\s,;:]+$/g, '');
          if (/[0-9A-Za-zÀ-ÿ]/.test(t)) frase.push(t);
          if (i < parts.length - 1) frase.push('hueco');
        });
        return ['Frase: ' + frase.join(', ') + '.', 'Palabras: ' + palabras.join(', ') + '.'];
      },
      check: function () {
        var ok = step.answer.every(function (a, i) { return filled[i] === a; });
        // Corregido: la frase queda como debe ser, en verde, y ya no se toca.
        if (!ok) filled = step.answer.slice();
        corregido = true;
        repaint();
        return {
          ok: ok, explain: step.explain,
          title: ok ? '¡Frase completa!' : 'Así queda la frase',
          // En una convertida el título es de Chispa; el dato baja a la primera línea del texto.
          nota: (S.conv && !ok) ? 'Así queda la frase.' : undefined
        };
      }
    };
  }

  /* ---------- deslizador con bandas ---------- */
  function exSlider(step) {
    var val = step.value;
    var valueEl = el('div', { class: 'slider-box__val', text: fmtVal(val, step.unit) });
    var bandEl = el('div', { class: 'small t-center', text: '' });
    var input = el('input', {
      class: 'range', type: 'range',
      min: step.min, max: step.max, step: step.step, value: val,
      style: { flex: '1', minWidth: '0' },      // entre sus dos botones, se queda con lo que sobra
      'aria-label': step.q, 'aria-valuetext': fmtVal(val, step.unit)
    });

    /* «−» y «+»: la otra forma de mover el valor. La pista mide 12 px y el
       pulgar 30, y hasta ahora no había más camino que arrastrarlo; quien no
       puede arrastrar —o no atina— no podía contestar. Cada toque mueve un
       paso, igual que una flecha del teclado. Arrastrar sigue valiendo. */
    var menos = botonDePaso('−', 'Bajar un paso', -1);
    var mas = botonDePaso('+', 'Subir un paso', 1);
    var cerrado = false;           // ya hay veredicto: el deslizador se queda como se juzgó
    var turno = S.turno;           // el paso al que pertenece este deslizador
    var avisoDelValor = null;

    function botonDePaso(signo, nombre, hacia) {
      return el('button', {
        class: 'icon-btn lesson-paso', type: 'button', 'aria-label': nombre, text: signo,
        onclick: function () {
          if (cerrado || S.phase !== 'answer') return;
          var antes = input.value;
          if (hacia > 0) input.stepUp(); else input.stepDown();
          if (input.value === antes) return;        // ya estaba en el tope
          pinta();
          w.Sound.tap();
          input.__last = val;
          anunciaValor();
        }
      });
    }

    /* El número cambia lejos del botón: a quien no lo ve hay que decírselo.
       Pero solo el último. Cinco toques seguidos a «−» decían los cinco
       valores de corrido, y el que importa es donde se quedó: se espera a
       que dejen de llegar toques y se dice ese. Si para entonces ya hay
       veredicto, o es otro paso, no se dice nada: el veredicto manda. */
    function anunciaValor() {
      if (avisoDelValor) clearTimeout(avisoDelValor);
      avisoDelValor = setTimeout(function () {
        avisoDelValor = null;
        if (cerrado || !S || S.turno !== turno || S.phase !== 'answer') return;
        var b = bandFor(step, val);
        var dicho = fmtVal(val, step.unit) + (b ? '. ' + b.label : '');
        anuncia(/[.!?…]$/.test(dicho) ? dicho : dicho + '.');
      }, 400);
    }

    /** Lleva a la pantalla el valor que tenga el control. Devuelve su banda. */
    function pinta() {
      val = parseFloat(input.value);
      valueEl.textContent = fmtVal(val, step.unit);
      var b = bandFor(step, val);
      bandEl.textContent = b ? b.label : '';
      bandEl.style.color = b ? toneColor(b.tone) : 'var(--ink-3)';
      input.setAttribute('aria-valuetext', fmtVal(val, step.unit) + (b ? ', ' + b.label : ''));
      topes();
      return b;
    }

    /* En el tope el botón se apaga a la vista, pero sigue siendo botón: con
       `disabled` perdería el foco quien llegó ahí con el teclado. Con el
       veredicto dado se apagan los dos, que ya no mueven nada. */
    function topes() {
      menos.setAttribute('aria-disabled', String(cerrado || val <= step.min));
      mas.setAttribute('aria-disabled', String(cerrado || val >= step.max));
    }
    topes();

    input.addEventListener('input', function () {
      if (cerrado) return;
      pinta();
      if (Math.abs(val - (input.__last == null ? val : input.__last)) >= step.step) w.Sound.tap();
      input.__last = val;
    });

    var node = el('div', { class: 'col stagger' }, [
      qHead(step),
      el('div', { class: 'slider-box' }, [
        valueEl,
        bandEl,
        el('div', { class: 'lesson-pasos', style: { display: 'flex', alignItems: 'center', gap: '10px' } }, [menos, input, mas]),
        el('div', { class: 'slider-box__scale' }, [
          el('span', { text: fmtVal(step.min, step.unit) }),
          el('span', { text: fmtVal(step.max, step.unit) })
        ])
      ])
    ]);

    return {
      node: node,
      startEnabled: true,     // el valor por defecto ya es una respuesta válida
      check: function () {
        var b = bandFor(step, val);
        var ok = val >= step.best[0] && val <= step.best[1];
        var ideal = fmtVal(step.best[0], step.unit) + ' a ' + fmtVal(step.best[1], step.unit);

        /* Juzgado, se queda como se juzgó. Antes la barra se podía seguir
           arrastrando y repintaba la cifra encima de la corrección (ya pasaba
           antes de los «−» y «+»), y los dos botones seguían pareciendo vivos.
           Si el foco estaba en la barra —en Safari un toque al botón del pie
           no se lo lleva—, se va al botón del pie, que es donde se sigue: con
           la barra apagada se habría ido al vacío. */
        cerrado = true;
        if (avisoDelValor) { clearTimeout(avisoDelValor); avisoDelValor = null; }
        var teniaFoco = d.activeElement === input;
        input.disabled = true;
        topes();
        if (teniaFoco) {
          var pie = d.getElementById('foot-primary');
          if (pie) { try { pie.focus({ preventScroll: true }); } catch (e) {} }
        }

        valueEl.style.color = ok ? 'var(--green-dark)' : 'var(--red)';
        bandEl.textContent = (b ? b.label : '') + (ok ? '' : ' · Rango ideal: ' + ideal);

        /* En una convertida una sola explicación no alcanza, porque se puede
           caer en bandas distintas y cada una dice lo suyo: la explicación es
           el mensaje de la banda en la que se cayó (`propio`), y el rango
           ideal baja a ser la primera línea del texto. */
        if (S.conv) {
          return {
            ok: ok,
            propio: true,
            explain: (b && b.msg) || '',
            nota: 'Rango ideal: ' + ideal + '.',
            details: bandDetails(step, b)
          };
        }
        return {
          ok: ok,
          explain: 'Rango ideal: **' + ideal + '**. ' + (step.explain || ''),
          title: ok ? '¡Buen criterio!' : 'Ajusta tu criterio',
          details: bandDetails(step, b)
        };
      }
    };
  }

  function fmtVal(v, unit) {
    if (unit === '$') return UI.money(v);
    if (unit === '$/día') return UI.money(v) + '/día';
    return v + (unit || '');
  }
  function bandFor(step, v) {
    for (var i = 0; i < step.bands.length; i++) if (v <= step.bands[i].max) return step.bands[i];
    return step.bands[step.bands.length - 1];
  }

  /** Todas las bandas del deslizador con su rango: así se ve por qué la
      elegida no es la buena y qué pasa en cada tramo. */
  function bandDetails(step, actual) {
    var low = step.min;
    return step.bands.map(function (b) {
      var rango = fmtVal(low, step.unit) + ' – ' + fmtVal(b.max, step.unit);
      var ideal = low <= step.best[1] && b.max >= step.best[0];
      low = b.max;
      return { ok: ideal, t: b.label + ' (' + rango + ')', why: b.msg, pick: b === actual };
    });
  }
  /* El color del nombre de la banda. Es letra chica sobre la tarjeta blanca,
     y con los colores tal cual no se leía: --gold-dark daba 2,3 a 1 y --red,
     3,3 a 1. Se mezclan con la tinta, como el pie de css/juegos.css: la
     tinta es oscura en tema claro y clara en tema oscuro, así que el mismo
     color pasa de 4,5 a 1 en los dos. El dorado es el más claro de los tres y
     lleva más tinta (55 %) que el verde y el rojo (65 %, los del pie): 5,3 a
     1 en claro y 10 en oscuro; los otros dos, 6 en claro y 7 en oscuro.

     Donde el navegador no sepa mezclar se queda el color de siempre. Hay que
     preguntarlo antes: una mezcla con var() dentro se acepta al escribirla y
     falla después, y el texto se quedaría sin su color, no con el de antes. */
  var SABE_MEZCLAR = (function () {
    try { return !!(w.CSS && w.CSS.supports && w.CSS.supports('color', 'color-mix(in srgb, red 50%, blue)')); }
    catch (e) { return false; }
  })();

  function toneColor(t) {
    var base = t === 'ok' ? '--green-dark' : (t === 'bad' ? '--red' : '--gold-dark');
    if (!SABE_MEZCLAR) return 'var(' + base + ')';
    return 'color-mix(in srgb, var(' + base + ') ' + (t === 'ok' || t === 'bad' ? '65%' : '55%') + ', var(--ink))';
  }

  /* ---------- simulación de consecuencias ---------- */
  var EFFECT_LABELS = {
    dinero: 'Dinero', clientes: 'Clientes', reputacion: 'Reputación',
    aprendizaje: 'Aprendizaje', tiempo: 'Tiempo', ventaja: 'Ventaja'
  };

  function exSim(step) {
    var chosen = -1;
    var opts = UI.shuffle(step.opts, semilla(step));
    var list = el('div', { class: 'col stagger', style: { gap: '10px' } });
    var outWrap = el('div', { class: 'col', style: { gap: '10px' } });

    opts.forEach(function (o, idx) {
      var b = el('button', { class: 'opt', type: 'button', onclick: function () {
        if (S.phase !== 'answer') return;
        w.Sound.select();
        chosen = idx;
        UI.qsa('.opt', list).forEach(function (n) { n.classList.remove('is-selected'); });
        b.classList.add('is-selected');
        enablePrimary(true, 'Ver consecuencias');
      } }, [
        el('span', { class: 'opt__key', text: String.fromCharCode(65 + idx) }),
        el('span', { class: 'opt__body', text: o.t }),
        el('span', { class: 'opt__mark' })
      ]);
      list.appendChild(b);
    });

    var node = el('div', { class: 'col' }, [
      el('div', { class: 'row', style: { gap: '10px', marginBottom: '4px' } }, [
        UI.chip('Simulación', 'purple', '🎮')
      ]),
      qHead(step, 'Elige y verás qué le pasa a tu negocio.'),
      list,
      outWrap
    ]);

    return {
      node: node,
      // Las opciones como están en pantalla: revueltas y con su letra.
      leer: function () {
        return opcionesLeidas(opts.map(function (o) { return o.t; }));
      },
      check: function () {
        if (chosen < 0) return null;
        var picked = opts[chosen];
        UI.qsa('.opt', list).forEach(function (b, i) {
          b.classList.add('is-locked');
          b.classList.remove('is-selected');
          if (i === chosen) b.classList.add(picked.ok ? 'is-correct' : 'is-wrong');
          else if (opts[i].ok) { b.classList.add('is-correct'); b.classList.add('is-dim'); }
          else b.classList.add('is-dim');
        });

        UI.clear(outWrap);
        outWrap.appendChild(el('div', { class: 'sep', text: 'Consecuencias' }));
        var eff = picked.effects || {};
        var box = el('div', { class: 'sim-out card card--tight' });
        Object.keys(eff).forEach(function (k, idx) {
          var v = eff[k];
          if (!EFFECT_LABELS[k]) return;
          var row = el('div', { class: 'sim-bar' }, [
            el('div', { class: 'sim-bar__label', text: EFFECT_LABELS[k] }),
            el('div', { class: 'sim-bar__track' }, [el('div', { class: 'sim-bar__fill' + (v < 0 ? ' neg' : '') })]),
            el('div', { class: 'sim-bar__val', style: { color: v < 0 ? 'var(--red)' : 'var(--green-dark)' },
              text: (v > 0 ? '+' : '') + v })
          ]);
          box.appendChild(row);
          setTimeout(function () {
            var fill = row.querySelector('.sim-bar__fill');
            var pct = Math.min(50, Math.abs(v) * 16);
            if (v < 0) { fill.style.left = (50 - pct) + '%'; fill.style.width = pct + '%'; }
            else { fill.style.left = '50%'; fill.style.width = pct + '%'; }
          }, 60 + idx * 110);
        });
        outWrap.appendChild(box);
        outWrap.classList.add('anim-in');

        return {
          ok: !!picked.ok,
          explain: step.explain || '',
          title: picked.ok ? '¡Buena decisión!' : 'Esa decisión cuesta',
          details: byCorrectFirst(opts.map(function (o, i) {
            return { ok: !!o.ok, t: o.t, why: o.why, pick: i === chosen };
          }))
        };
      }
    };
  }

  /* ---------- escribir (evaluado por el mentor) ---------- */
  function exWrite(step) {
    var ta = el('textarea', { class: 'textarea', placeholder: step.ph || 'Escribe aquí…', rows: '5' });
    var counter = el('div', { class: 'write-count', text: '0 palabras' });
    var fb = el('div', { class: 'col', style: { gap: '8px' } });

    ta.addEventListener('input', function () {
      var n = w.Mentor.util.words(ta.value).length;
      counter.textContent = n + ' palabra' + (n === 1 ? '' : 's');
      counter.style.color = n >= (step.minWords || 8) ? 'var(--green-dark)' : 'var(--ink-3)';
      enablePrimary(n >= 3, 'Que lo revise el mentor');
    });

    var hints = step.hints && step.hints.length
      ? el('div', { class: 'card card--tight', style: { background: 'var(--brand-soft)', borderColor: 'var(--brand)' } }, [
          el('div', { class: 'tiny', style: { color: 'var(--brand)' }, text: 'Pistas' }),
          el('ul', { style: { marginTop: '6px', display: 'flex', flexDirection: 'column', gap: '4px' } },
            step.hints.map(function (h) { return el('li', { class: 'small', text: '· ' + h }); }))
        ])
      : null;

    /* Contestar hablando. Es el ejercicio que más gente abandona a media
       frase, y el único de los nueve que exige teclado. */
    var mic = (w.Captura && w.Captura.micro) ? w.Captura.micro(ta) : null;

    var node = el('div', { class: 'col stagger' }, [
      el('div', { class: 'row', style: { gap: '10px' } }, [UI.chip('Tu turno', 'brand', '✍️')]),
      qHead(step),
      el('div', { class: 'write-box' }, [
        mic ? el('div', { class: 'campo-con-voz' }, [ta, mic]) : ta,
        counter
      ]),
      hints,
      fb
    ]);

    return {
      node: node,
      check: function () {
        var txt = ta.value.trim();
        if (w.Mentor.util.words(txt).length < 3) return null;
        var r = w.Mentor.quickFeedback(txt, step);
        ta.disabled = true;

        UI.clear(fb);
        fb.appendChild(el('div', { class: 'row', style: { gap: '10px', alignItems: 'flex-start', marginTop: '6px' } }, [
          el('div', { class: 'mascot mascot--sm', html: w.Mascot.svg(r.mood) }),
          el('div', { class: 'speech' + (r.score >= 70 ? ' speech--green' : '') }, [
            el('div', { class: 'small', style: { fontWeight: '900' }, text: 'Revisión del mentor · ' + r.score + '/100' }),
            el('ul', { style: { marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '6px' } },
              r.good.map(function (g) { return el('li', { class: 'small', text: '✅ ' + g }); })
                .concat(r.notes.map(function (n) { return el('li', { class: 'small', text: '💡 ' + n }); }))
            ),
            el('div', { class: 'tiny', style: { marginTop: '8px', textTransform: 'none', letterSpacing: '0' },
              text: 'Aquí no hay respuesta única y la nota no bloquea nada: mide qué tan concreto y verificable es lo que escribiste (cifras, público definido, plazos).' })
          ])
        ]));
        fb.classList.add('anim-in');
        return { ok: true, explain: step.explain || 'No hay una única respuesta correcta aquí. Lo importante es que sea concreto y verificable.', title: 'Registrado' };
      }
    };
  }

  function hash(s) {
    var h = 0;
    for (var i = 0; i < String(s).length; i++) h = (h * 31 + String(s).charCodeAt(i)) | 0;
    return Math.abs(h);
  }

  /* La semilla con la que un ejercicio baraja lo suyo. Sale de su consigna
     (o del texto que se le dé), así que las opciones salen revueltas igual
     cada vez que se abre la lección… salvo cuando el ejercicio regresa al
     final: ahí es otra, para que no se resuelva de memoria por posición. */
  var OTRA_VUELTA = 104729;

  function semillaDe(turno, texto) {
    return hash(texto) + (turno && turno.repaso ? OTRA_VUELTA : 0);
  }

  /** La de los ejercicios de casa, que se construyen con su turno en pantalla. */
  function semilla(step, texto) {
    return semillaDe(S.turno, texto == null ? step.q : texto);
  }

  /* ==================================================================
     SIN VIDAS
     ================================================================== */

  /* ==================================================================
     SIN ENERGÍA — y por qué este modal está escrito así

     Aquí es donde se decide si esta app respeta a quien no paga.

     El botón grande es SEGUIR, gratis. No recargar, no Impulso: seguir. Es
     verdad que se puede —nunca se bloqueó a nadie, ni antes ni ahora— y es lo
     que la mayoría va a querer hacer.

     El texto dice lo que de verdad pasa: la lección cuenta igual y los puntos
     valen la mitad. Durante meses esta ventana prometió que no se ganaba XP y
     el código lo daba entero; ahora el código lo cumple a medias a propósito,
     y la frase dice exactamente eso.

     Impulso entra ABAJO, en pequeño, y solo si de verdad existe —hace falta
     el servidor de pago y la llave—. Si no está montado, este modal es
     idéntico al de antes con dos frases mejores.

     Lo que NO hay: cuenta atrás, precio tachado, «solo hoy», ni una pantalla
     completa que haya que cerrar para seguir.
     ================================================================== */

  function noHearts() {
    var V = w.CONFIG.VIDAS;
    var eta = w.Engine.heartsETA();
    var puedePagar = w.Store.state.coins >= V.recarga;

    /* Este aviso sale casi un segundo después del fallo, y para entonces
       puede haber ya otro ejercicio en pantalla: mientras lo tapa, en pausa. */
    var destapa = tapa();

    UI.modal([
      el('div', { class: 'mascot mascot--lg is-think', style: { margin: '0 auto' }, html: w.Mascot.svg('think') }),
      el('h3', { class: 'h2', text: 'Se acabó la energía' }),
      el('p', { class: 'p', text: 'Sigue si quieres. La lección cuenta igual, solo que los puntos valen la mitad hasta que vuelva la energía.' }),
      el('div', { class: 'small', text: eta ? 'La siguiente llega en ' + eta : '' }),

      UI.btn('Seguir aprendiendo', {
        variant: 'brand', size: 'lg', shiny: true, onClick: UI.closeModal
      }),

      UI.btn('Recargar por ' + V.recarga + ' 🪙', {
        variant: 'ghost',
        onClick: function () {
          if (w.Store.state.coins < V.recarga) { UI.toast('No tienes suficientes monedas', 'red', '🪙'); return; }
          w.Engine.addCoins(-V.recarga);
          w.Engine.refillHearts();
          updateBar();
          UI.closeModal();
          UI.toast('¡Vidas recargadas!', 'green', '❤️');
        },
        disabled: !puedePagar
      }),

      guinoImpulso(),

      UI.btn('Salir de la lección', { variant: 'flat', onClick: function () { UI.closeModal(); exit(); } })
    ], { dismissible: false, onClose: destapa });
  }

  /**
   * La invitación a Impulso. La construye js/screens/impulso.js —un solo
   * sitio la dibuja, así que todas se ven igual y todas respetan las mismas
   * reglas— y aquí solo se le añade lo propio de estar dentro de una
   * lección: al tocarla hay que cerrar el modal y salir, o la pantalla de
   * Impulso se pintaría debajo de una lección a medias.
   *
   * Devuelve null si Impulso no está montado o si ya lo tiene, y entonces el
   * modal simplemente no la pinta: un hueco vacío en un modal se nota.
   */
  function guinoImpulso() {
    if (!w.ImpulsoScreen) return null;
    var g = w.ImpulsoScreen.guino(null, null, 'energia');
    if (!g) return null;

    /* Se sustituye el manejador entero, no se le añade otro: si los dos
       corrieran, el `go()` del original se ejecutaría antes del `exit()` y la
       lección se quedaría montada por debajo. */
    g.onclick = function () {
      w.Sound.tap();
      UI.closeModal();
      exit();
      UI.Router.go('impulso', { desde: 'energia' });
    };
    return g;
  }

  /* La ✕. Si salir no cuesta nada, se sale sin preguntar. En una lección de
     siempre eso son las dos primeras pantallas, que solo se leen. En una
     convertida no hay pantallas de leer: se pregunta en cuanto hay una
     respuesta dada —también con el veredicto del primer ejercicio todavía
     en pantalla, que ya pudo costar una vida— o en cuanto se ha tocado algo
     de un juego sin botón, que no tiene otra forma de decir que ya empezó
     (vigilaToques); y antes no. */
  function confirmExit() {
    if (S.conv ? !S.contestado : S.i <= 1) return exit();
    // La pregunta tapa el juego: mientras se decide, su reloj no corre.
    var destapa = tapa();
    UI.confirm({
      title: '¿Salir de la lección?',
      text: 'Perderás el avance de esta sesión.',
      ok: 'Sí, salir', cancel: 'Seguir aprendiendo', danger: true, mood: 'sad'
    }).then(function (yes) {
      // Si se sale, no se reanuda nada para apagarlo un instante después.
      if (yes) exit();
      else destapa();
    });
  }

  /* El paso en curso apaga lo suyo y deja de ser el de nadie: a partir de
     aquí, `L.activo()` es falso para cualquier juego de esta sesión. */
  function sueltaPaso() {
    cierraPaso();
    S.turno = null;
    S.escena = null;
  }

  function exit() {
    S.salio = true;          // lo que llegue tarde —el aviso de energía— ya no sale
    sueltaPaso();
    if (w.Speech) w.Speech.stop();
    /* Si había una hoja abierta —«La idea completa», «Explicar mi error»— se
       cierra con la lección. Se puede salir con ella puesta desde el aviso de
       energía, que va por encima, y se quedaba tapando el mapa. */
    UI.closeSheet();
    w.App.showChrome(true);
    UI.Router.go('home', {}, 'back');
  }

  /* ==================================================================
     RESULTADOS
     ================================================================== */

  function finish() {
    sueltaPaso();
    var lesson = S.lesson;
    var total = Math.max(1, S.answered);
    var acc = Math.round((S.correct / total) * 100);
    var mins = Math.max(1, Math.round((Date.now() - S.startedAt) / 60000));
    var res = w.Engine.completeLesson(lesson.id, { score: acc, errors: S.errors });
    var day = w.Engine.touchDay();

    var bonus = S.errors === 0 ? 15 : 0;
    /* En una convertida lo ganado por los ejercicios es una parte de la
       lección —cinco de nueve— y puede no ser entero: se redondea aquí, una
       sola vez, antes de sumarlo a lo demás. */
    var totalXP = Math.round(S.xp) + lesson.xp + bonus;
    var gained = w.Engine.addXP(totalXP, true);
    w.Engine.addCoins(res.first ? 12 : 4);

    var body = d.getElementById('lesson-body');
    var foot = d.getElementById('lesson-foot');
    var bar = d.getElementById('lesson-bar');
    if (bar && bar.setFill) bar.setFill(100);
    if (foot) foot.remove();
    UI.clear(body);
    body.style.paddingBottom = '40px';

    w.Sound.complete();
    w.FX.celebrate();

    /* El cierre de una convertida: el vecino que acompaña a Chispa al
       terminar. El título grande no cambia; lo suyo va debajo. */
    var cierre = S.conv ? cierreDe(lesson) : null;
    var chispa = el('div', { style: { position: 'relative', display: 'grid', placeItems: 'center' } }, [
      el('div', { class: 'rays' }),
      el('div', { class: 'mascot mascot--xl is-party', html: w.Mascot.svg('party') })
    ]);

    var wrap = el('div', { class: 'finish anim-in' }, [
      (cierre && cierre.vecino) ? el('div', { class: 'lesson-cierre__duo' }, [chispa, cierre.vecino]) : chispa,
      el('h2', { class: 'h1', text: S.errors === 0 ? '¡Perfecto!' : '¡Lección completada!' }),
      cierre ? cierre.node : null,
      el('p', { class: 'p', text: lesson.title }),
      el('div', { class: 'finish__stats' }, [
        statBox('XP ganado', '+' + gained, '#FFC800', '#D9A400'),
        statBox('Aciertos', acc + '%', '#43C95E', '#2E9B44'),
        statBox('Tiempo', mins + ' min', '#1CB0F6', '#1189C4')
      ])
    ]);

    if (bonus) wrap.appendChild(UI.chip('Bono sin errores +15 XP', 'gold', '💎'));
    if (day.changed) {
      wrap.appendChild(el('div', { class: 'card', style: { width: '100%', background: 'var(--brand-soft)', borderColor: 'var(--brand)' } }, [
        el('div', { class: 'row', style: { gap: '12px' } }, [
          el('span', { class: 'flame', style: { fontSize: '30px' }, text: '🔥' }),
          el('div', [
            el('div', { class: 'h4 c-brand', text: 'Racha de ' + UI.days(day.streak) }),
            el('div', { class: 'small', text: 'Vuelve mañana para no perderla.' })
          ])
        ])
      ]));
      w.Sound.streak();
    }

    /* UNA sola pregunta al terminar, nunca dos.

       Si Chispa todavía no sabe algo del negocio —la oferta, el objetivo, cada
       cuánto le compran— lo pregunta aquí, en el modo que sea más cómodo: este
       es el momento en que el usuario está contento y con la guardia baja, y
       es lo que hace que el perfil se llene solo sin un cuestionario.

       Si ya lo sabe todo, o si hoy ya se le preguntaron tres cosas, vuelve la
       reflexión de siempre sobre la lección recién hecha. */
    var deChispa = (w.Captura && w.Captura.hayMomento()) ? w.Captura.siguiente() : null;
    if (deChispa) {
      wrap.appendChild(capturaCard(deChispa));
    } else {
      var pregunta = w.Personalize.reflection(lesson);
      if (pregunta) wrap.appendChild(reflectionCard(lesson, pregunta));
    }

    /* El anuncio va AQUÍ y en ningún otro sitio de esta pantalla: después de
       la recompensa, después de la pregunta de Chispa y antes de los botones.
       Nunca entre los ejercicios, nunca encima de nada y nunca como algo que
       haya que cerrar. Devuelve null casi siempre —sin red configurada, con
       Impulso, sin consentimiento o en la primera lección— y entonces esto no
       existe. Las reglas viven en js/core/anuncios.js. */
    if (w.Anuncios) {
      var anuncio = w.Anuncios.bloque('leccion');
      if (anuncio) {
        anuncio.style.width = '100%';
        wrap.appendChild(anuncio);
      }
    }

    var actions = el('div', { class: 'col', style: { width: '100%', gap: '10px', marginTop: '10px' } });
    if (lesson.mission) {
      actions.appendChild(UI.btn('Ir a la misión real', {
        variant: 'purple', size: 'lg', shiny: true,
        onClick: function () { UI.Router.go('mission', { id: lesson.id }); }
      }));
      actions.appendChild(UI.btn('Ahora no', { variant: 'flat', onClick: exit }));
    } else {
      actions.appendChild(UI.btn('Continuar', { variant: 'green', size: 'lg', onClick: exit }));
    }
    wrap.appendChild(actions);
    body.appendChild(wrap);
  }

  /* El cierre de una lección convertida (`lesson.cierre`): quién acompaña a
     Chispa al terminar y qué dice.

     Su título, su frase de celebrar y el logro solo salen si se lo ganó: si
     el ejercicio que sostiene el logro (`cierre.si`, su sitio en `steps`) se
     acertó, a la primera o cuando regresó. Si no, el vecino dice su frase de
     `otra` y nada más: quien falló todo no puede terminar leyendo «Defendiste
     tu precio sin bajarlo» con un 0%. Aquí no se promete de más.

     Un cierre sin `si` no sostiene nada: el vecino acompaña y dice su frase,
     sin título ni logro.

     Devuelve { vecino, node } —el dibujo, que va junto a Chispa, y las
     líneas, que van bajo el título—, o null si no hay nada que pintar. Sin
     elenco no hay dibujo ni frase (no se sabría de quién es), pero el título
     y el logro ganados salen igual. */
  function cierreDe(lesson) {
    var c = lesson.cierre;
    if (!c || typeof c !== 'object') return null;
    var sostiene = typeof c.si === 'number';
    var ganado = sostiene && S.resueltos[c.si] === true;
    var dice = (ganado || !sostiene) ? c.dice : c.otra;

    var E = w.Elenco, nombre = '', vecino = null;
    try {
      if (c.quien && E && E.existe && E.existe(c.quien)) {
        nombre = (E.nombre && E.nombre(c.quien)) || '';
        if (typeof E.escena === 'function') {
          var escena = E.escena({ quien: c.quien, forma: 'solo' });
          // Con su gesto: si celebra, brinca. Si no se lo ganó, se queda como está.
          if (ganado || !sostiene) escena.momento('acierto');
          vecino = el('div', { class: 'lesson-cierre__vecino' }, [escena.node]);
        }
      }
    } catch (e) {
      console.warn('[leccion] no se pudo pintar a quien cierra la lección', e);
      vecino = null;
    }

    var lineas = [];
    if (ganado && c.titulo) lineas.push(el('h3', { class: 'lesson-cierre__t', text: c.titulo }));
    // Con `sin-iconos`: un emoji en lo que dice el vecino es parte de su frase.
    if (dice && nombre) lineas.push(el('p', { class: 'lesson-cierre__dice sin-iconos', text: '«' + dice + '» — ' + nombre }));
    if (ganado && c.logro) lineas.push(el('p', { class: 'lesson-cierre__logro', text: c.logro }));

    if (!lineas.length && !vecino) return null;
    return { vecino: vecino, node: lineas.length ? el('div', { class: 'lesson-cierre' }, lineas) : null };
  }

  /* La pregunta del día de Chispa, dentro de la celebración. Cabe en la misma
     tarjeta que la reflexión y se contesta con el modo que le toque a cada
     pregunta: tocando, hablando o deslizando. */
  function capturaCard(p) {
    var box = el('div', { class: 'card card--accent', style: { width: '100%', textAlign: 'left' } });

    box.appendChild(el('div', { class: 'row', style: { gap: '10px', alignItems: 'flex-start' } }, [
      el('div', { class: 'mascot mascot--sm', html: w.Mascot.svg('think') }),
      el('div', { style: { minWidth: '0' } }, [
        el('div', { class: 'tiny', style: { textTransform: 'none', letterSpacing: '0', color: 'var(--brand-dark)', fontWeight: '900' },
          text: 'Ya que estamos aquí…' }),
        el('div', { class: 'h4', style: { marginTop: '4px' }, text: p.q })
      ])
    ]));

    function cerrar(titulo, detalle) {
      UI.clear(box);
      box.appendChild(el('div', { class: 'small', style: { fontWeight: '900' }, text: titulo }));
      if (detalle) box.appendChild(el('div', { class: 'small', style: { marginTop: '6px' }, text: detalle }));
    }

    /* Dentro de la celebración no caben cinco tarjetas grandes: empujaban el
       botón de continuar fuera de la pantalla y la lección parecía trabada.
       Las mismas opciones, en fila y del ancho de su texto, caben en tres
       líneas. La pregunta es la misma; solo cambia el tamaño del gesto. */
    var modo = (p.modo === 'tarjetas' && w.Captura.opciones(p).length) ? 'rapidas' : null;

    box.appendChild(el('div', { style: { marginTop: '12px' } }, [
      w.Captura.bloque(p, {
        sinCabecera: true,
        compacto: true,
        modo: modo,
        onListo: function (valor, modo) {
          w.Captura.responder(p, valor, modo);
          w.Sound.coin();
          cerrar('✅ Anotado en tu emprendimiento', w.Captura.textoDe(p, valor));
        },
        onSaltar: function () {
          w.Captura.saltar(p);
          cerrar('🤝 Sin problema', 'Lo vemos más adelante. No te lo vuelvo a preguntar por ahora.');
        }
      })
    ]));

    /* De esta lección, no «de hoy»: Chispa puede hacer hasta tres al día
       (MAX_DIA en js/core/captura.js), una por lección terminada, y prometer
       que era la única del día era falso a partir de la segunda. Tampoco «la
       única pregunta»: los ejercicios de la lección también son preguntas. Lo
       que sí es verdad es que después de esta no viene otra: finish() pinta
       esta tarjeta o la reflexión, nunca las dos. */
    box.appendChild(el('div', { class: 'tiny', style: { textTransform: 'none', letterSpacing: '0', marginTop: '12px', opacity: '.8' },
      text: 'No te pregunto nada más en esta lección. ' + (p.para || '') }));

    // Se apunta al pintarla, no al contestarla: enseñar tres preguntas y que
    // se salten las tres cuenta igual de cansado que contestarlas.
    w.Captura.apuntar();
    return box;
  }

  function reflectionCard(lesson, pregunta) {
    var ta = el('textarea', { class: 'textarea', rows: '3', maxlength: '300', placeholder: 'Escríbelo o cuéntamelo hablando…' });
    // El micrófono solo aparece donde de verdad se puede dictar; si no, el
    // campo se queda como estaba y nadie ve un botón que no hace nada.
    var mic = (w.Captura && w.Captura.micro) ? w.Captura.micro(ta) : null;
    var campo = mic ? el('div', { class: 'campo-con-voz' }, [ta, mic]) : ta;
    var box = el('div', { class: 'card', style: { width: '100%', textAlign: 'left' } }, [
      el('div', { class: 'tiny', style: { color: 'var(--brand)' }, text: 'Para pensar sobre tu negocio' }),
      el('div', { class: 'small', style: { fontWeight: '900', marginTop: '6px' }, text: pregunta }),
      campo
    ]);
    box.appendChild(UI.btn('Guardar en mi emprendimiento', {
      variant: 'ghost', size: 'sm',
      onClick: function () {
        var txt = (ta.value || '').trim();
        if (!txt) { UI.toast('Escribe algo primero', 'red', '✍️'); return; }
        w.Venture.recordDecision('reflexion:' + lesson.id, pregunta + ' → ' + txt, {
          label: 'Reflexión · ' + lesson.title, from: 'leccion'
        });
        UI.toast('Guardado en tu perfil', 'green', '🧠');
        w.Sound.coin();
        UI.clear(box);
        box.appendChild(el('div', { class: 'small', style: { fontWeight: '900' }, text: '🧠 Anotado en tu emprendimiento' }));
        box.appendChild(el('div', { class: 'small', style: { marginTop: '6px' }, text: txt }));
      }
    }));
    return box;
  }

  function statBox(label, value, color, shadow) {
    return el('div', { class: 'finish__stat', style: { '--st-c': color, '--st-sh': shadow } }, [
      el('b', { text: label }),
      el('span', { text: value })
    ]);
  }

  /* ==================================================================
     EL REGISTRO DE JUEGOS

     El único nombre que este archivo deja en `window`. Cada juego nuevo vive
     en su archivo, se carga después de este y se registra al cargarse:

       window.Juegos.registrar(tipo, crea, opciones)
         crea      function (paso, L) { … return { node, check, … }; }
         opciones  { sinVida: true, sinNota: true }   para el tipo que nunca
                   cuesta una vida y nunca entra en la nota

     Este archivo no nombra ningún tipo nuevo: lo que un juego tiene de
     especial lo dice su registro.
     ================================================================== */

  w.Juegos = {
    registrar: function (tipo, crea, opciones) {
      if (typeof tipo !== 'string' || !tipo || typeof crea !== 'function') {
        console.warn('[juegos] registro ignorado: hacen falta el tipo y la función que lo construye', tipo);
        return false;
      }
      if (DE_HOY.indexOf(tipo) >= 0 || DE_LA_CASA.indexOf(tipo) >= 0) {
        console.warn('[juegos] «' + tipo + '» es de la propia lección: registro ignorado');
        return false;
      }
      if (REGISTRO[tipo]) {
        console.warn('[juegos] «' + tipo + '» ya estaba registrado: se queda el primero');
        return false;
      }
      opciones = opciones || {};
      REGISTRO[tipo] = {
        crea: crea,
        sinVida: opciones.sinVida === true,
        sinNota: opciones.sinNota === true
      };
      return true;
    },

    /** ¿Hay un juego registrado para ese tipo? */
    tiene: function (tipo) {
      return typeof tipo === 'string' && !!REGISTRO[tipo];
    },

    /** Los tipos registrados, en el orden en que llegaron. */
    tipos: function () {
      return Object.keys(REGISTRO);
    }
  };

  UI.Router.register('lesson', render);
})(window, document);
