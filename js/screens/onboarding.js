/* ==========================================================================
   REGISTRO DEL EMPRENDIMIENTO — bienvenida, idea y ruta personalizada

   No es un diagnóstico: es el registro de la idea del usuario. Todo lo que se
   captura aquí se convierte en el "Perfil del emprendimiento" y pasa a ser el
   contexto de TODA la app (lecciones, desafíos, mentor, planes y paneles).

   CUATRO PREGUNTAS Y UN "ESTO ENTENDÍ"
   Antes eran siete preguntas y dos repreguntas, todas escribiendo. Ahora son
   cuatro —idea, sector, cliente y etapa— y ninguna obliga a teclear: se
   contestan hablando o tocando. Lo demás (la oferta, el objetivo, el
   presupuesto, el tiempo, la experiencia) no ha desaparecido: lo pregunta
   Chispa poco a poco, una por lección, desde js/core/captura.js.

   El motivo no es de diseño, es de producto: quien acaba de descargar la app
   no viene a rellenar un perfil, viene a ver si esto le sirve. Cuanto antes
   llegue a su primera lección, más probable es que llegue a la segunda.

   DÓNDE SE GUARDA
   El perfil se escribe al salir del cuarto paso, ANTES del "esto entendí". Así
   el resumen habla del emprendimiento de verdad y corregir algo desde ahí
   escribe en el sitio definitivo, no en un borrador que todavía puede perderse.
   ========================================================================== */
(function (w, d) {
  'use strict';

  var UI = w.UI, el = UI.el, C = w.CONFIG;

  var draft = {
    name: '',            // cómo se llama la persona (se pide al final, opcional)
    idea: '', customer: '', sector: '', stage: '',
    modos: {},           // id de pregunta -> con qué gesto la contestó
    saltadas: []
  };

  /* El sector va justo después de la idea: para entonces la app ya puede
     proponer uno en vez de preguntar en frío. */
  var STEPS = ['idea', 'sector', 'cliente', 'etapa', 'confirm'];

  /* Qué campo del borrador llena cada pregunta del catálogo. */
  var CAMPO = { idea: 'idea', sector: 'sector', cliente: 'customer', etapa: 'stage' };

  /* --------------------------- SPLASH ---------------------------

     La calle (docs/plan-interfaz.md, 3.12): la plaza del barrio con Chispa
     grande y, al lado (en compu) o debajo (en teléfono), la portada con sus
     botones. Los textos son los de siempre. */

  /** La plaza con Chispa, en una caja con alto propio: .vj-esc mide su caja
      (consulta de contenedor) y sin alto mediría 0. Si barrio.js no cargó, la
      caja queda con Chispa sola, sin escena. */
  function escenaPlaza(cara) {
    var esc = null;
    try { esc = (w.Barrio && w.Barrio.escena) ? w.Barrio.escena('plaza', { cara: cara || 'happy' }) : null; }
    catch (e) { esc = null; }
    var caja = el('div', { class: 'ua-bv-escena vj-escena', 'aria-hidden': 'true' },
      [esc ? esc.node : el('div', { class: 'mascot mascot--xl', html: w.Mascot.svg(cara || 'happy') })]);
    return { caja: caja, esc: esc };
  }

  function splash() {
    var escena = escenaPlaza('happy');
    return el('div', { class: 'ua-bienvenida ua-bv-splash' }, [
      escena.caja,
      el('div', { class: 'ua-bv-lado' }, [
        el('div', { class: 'ua-bv-portada' }, [
          el('h1', { class: 'ua-bv-logo vj-letrero', text: 'Modo Emprendedor' }),
          el('div', { class: 'ua-bv-tag', html: 'Aprende. <b>Construye.</b> Vende.' })
        ]),
        el('p', { class: 'ua-bv-promesa',
          html: 'No es un curso. Es una <b>misión al día</b> para pasar de una idea a un negocio real.' }),
        el('div', { class: 'ua-bv-botones' }, [
          // Antes de la primera pregunta, la promesa: lo que va a contar en el
          // paso siguiente es su idea, y merece saber qué pasa con ella antes de
          // soltarla. Se enseña una sola vez en la vida; a partir de entonces
          // antesDeRegistrar() llama a go(0) directamente y no se nota.
          UI.btn('Registrar mi idea', { variant: 'brand', size: 'lg', shiny: true,
            onClick: function () { empezarRegistro(function () { go(0); }); } }),
          UI.btn('Restaurar un respaldo', { variant: 'ghost', onClick: restore })
        ]),
        el('div', { class: 'ua-bv-nota',
          text: 'Sin cuentas ni contraseñas. Tu progreso se guarda en este dispositivo.' }),
        el('div', { class: 'ua-bv-cifras' }, [
          stat(String(w.LESSONS.length), UI.plural(w.LESSONS.length, 'lección', 'lecciones')),
          stat(String(C.BOSSES.length), 'retos reales'),
          stat('1', 'negocio tuyo')
        ]),
        /* Antes decía que cada lección hablaba de TU negocio «y no de un ejemplo
           cualquiera». No es así: el concepto, el caso y los ejercicios de cada
           lección son los mismos para todos. Lo que se escribe con su negocio es
           el paso «Aplicado a tu idea» de cada lección y el texto de cada
           desafío (Personalize.example y Personalize.mission). */
        el('div', { class: 'ua-bv-nota',
          text: 'Son cuatro preguntas y se contestan hablando o tocando. A partir de ahí, cada desafío habla de TU negocio y cada lección incluye un paso aplicado a tu idea.' })
      ])
    ]);
  }

  function stat(n, l) {
    return el('div', { class: 'vj-ficha ua-bv-cifra' }, [
      el('b', { text: n }),
      el('small', { text: l })
    ]);
  }

  function restore() {
    var input = el('input', { type: 'file', accept: '.json,application/json', style: { display: 'none' } });
    input.addEventListener('change', function () {
      // Comprueba tamaño, valida el contenido y pide confirmación enseñando
      // lo que trae. Antes se importaba a ciegas cualquier .json que parseara.
      w.App.restoreFromFile(input.files[0]);
    });
    d.body.appendChild(input);
    input.click();
    setTimeout(function () { input.remove(); }, 60000);
  }

  /* --------------------------- NAVEGACIÓN --------------------------- */

  /** Arranca el registro pasando antes por la promesa "Tu idea es tuya".
      Si promesa.js no hubiera cargado, el registro empieza igual: la ventana
      es un acompañamiento, no un requisito para poder emprender. */
  function empezarRegistro(despues) {
    if (w.Promesa) w.Promesa.antesDeRegistrar(despues);
    else despues();
  }

  function go(i) {
    UI.Router.go('onboarding', { step: i }, i === 0 ? null : 'fwd');
  }

  function render(params) {
    var i = params.step == null ? -1 : params.step;
    if (i < 0) return splash();
    if (i >= STEPS.length) return generating();

    if (STEPS[i] === 'confirm') return confirmar(i);
    return pregunta(i, STEPS[i]);
  }

  /** Arriba: volver y las casillas de avance (una por paso; las hechas,
      selladas). Se lee como «Paso 2 de 5». */
  function head(i) {
    var casillas = el('span', { class: 'vj-casillas', role: 'img',
      'aria-label': 'Paso ' + (i + 1) + ' de ' + STEPS.length });
    STEPS.forEach(function (s, k) {
      casillas.appendChild(el('i', { class: 'vj-casilla' + (k < i ? ' is-hecho' : '') + (k === i ? ' ua-bv-casilla--hoy' : ''),
        'aria-hidden': 'true', text: k < i ? '✓' : String(k + 1) }));
    });
    return el('div', { class: 'ua-bv-head' }, [
      i > 0 ? UI.backBtn(function () { go(i - 1); }) : el('span', { class: 'ua-bv-head__hueco' }),
      el('span', { class: 'vj-ficha ua-bv-avance' }, [casillas])
    ]);
  }

  /** Chispa habla en su caja de diálogo, con su placa. */
  function dialogoChispa(texto) {
    return el('section', { class: 'vj-dialogo ua-bv-dialogo', 'data-quien': 'chispa' }, [
      el('span', { class: 'vj-dialogo__placa', 'aria-hidden': 'true', text: 'Chispa' }),
      el('p', { class: 'vj-dialogo__t', text: texto })
    ]);
  }

  /** La pantalla de cada paso: en teléfono, la plaza en una franja arriba y la
      caja debajo; en compu, la plaza a la izquierda y la caja a la derecha. */
  function pasoConEscena(i, cara, cuerpo) {
    var escena = escenaPlaza(cara);
    var root = el('div', { class: 'ua-bienvenida ua-bv-paso' }, [
      escena.caja,
      el('div', { class: 'ua-bv-lado' }, [head(i)].concat(cuerpo))
    ]);
    return root;
  }

  /* --------------------------- LAS CUATRO PREGUNTAS ---------------------------

     Las cuatro se pintan con el mismo motor que usa el resto de la app
     (js/core/captura.js). Aquí no se decide cómo se contesta cada una: eso
     vive en js/data/preguntas.js, y cambiarlo es editar un objeto.
     ------------------------------------------------------------------------ */

  var HUMOR = { idea: 'happy', sector: 'neutral', cliente: 'think', etapa: 'neutral' };

  function pregunta(i, id) {
    var p = w.Captura.preg(id);
    if (!p) return el('div', { class: 'screen' }, [UI.vacio('info', 'No encontré esta pregunta', 'Sigamos con la que viene: lo demás te lo pregunto después.', UI.btn('Seguir', { variant: 'brand', onClick: function () { avanzar(i); } }))]);

    // El sector no se pregunta en frío: con la idea ya escrita se propone uno
    // y el usuario confirma o corrige. "otro" no se preselecciona nunca —
    // es el resultado de no haber encontrado nada, y aceptarlo sin mirar
    // dejaría el negocio sin clasificar para siempre.
    if (id === 'sector' && !draft.sector) {
      var guess = '';
      try {
        guess = w.Venture.guessSector({
          core: { idea: draft.idea, offer: '', customer: draft.customer }
        });
      } catch (e) { guess = ''; }
      if (guess && guess !== 'otro') draft.sector = guess;
    }

    /* La cabecera del bloque (Chispa y la pregunta) se pinta aquí, como
       diálogo de la calle; el motor pinta solo las formas de contestar. */
    var cuerpo = [
      dialogoChispa(p.chispa || ''),
      el('h1', { class: 'ua-bv-q', text: p.q }),
      p.para ? el('p', { class: 'ua-bv-para', text: p.para }) : null
    ];

    cuerpo.push(w.Captura.bloque(p, {
      sinCabecera: true,
      mood: HUMOR[id] || 'neutral',
      valor: draft[CAMPO[id]] || '',
      onListo: function (valor, modo) {
        draft[CAMPO[id]] = valor;
        draft.modos[id] = modo;
        avanzar(i);
      },
      onSaltar: function () {
        if (draft.saltadas.indexOf(id) < 0) draft.saltadas.push(id);
        avanzar(i);
      }
    }));

    return pasoConEscena(i, HUMOR[id] || 'neutral', cuerpo);
  }

  /** Al salir de la última pregunta se escribe el perfil, para que el resumen
      de la pantalla siguiente hable del emprendimiento de verdad. */
  function avanzar(i) {
    if (STEPS[i + 1] === 'confirm') save();
    go(i + 1);
  }

  /* --------------------------- ESTO ENTENDÍ --------------------------- */

  function confirmar(i) {
    var cuerpo = [
      el('h1', { class: 'vj-oculto', text: 'Esto entendí' }),
      dialogoChispa('Ya te conozco un poco. A ver si le atiné.'),
      w.Captura.tarjetaEntiendo()
    ];

    /* El nombre de la persona se pide aquí y no en la primera pantalla: al
       principio es una barrera antes de la idea; aquí es el gesto natural de
       presentarse cuando ya os habéis contado algo. */
    var yo = el('input', { class: 'input', type: 'text', maxlength: '24', placeholder: 'Tu nombre (opcional)', id: 'ua-bv-nombre' });
    yo.value = draft.name;
    yo.addEventListener('input', function () {
      draft.name = yo.value;
      w.Store.set(function (s) {
        s.profile.name = (draft.name || '').trim() || 'Emprendedor';
      }, 'onboard-nombre');
    });
    cuerpo.push(el('div', { class: 'field ua-bv-campo' }, [
      el('label', { class: 'field__label', for: 'ua-bv-nombre', text: '¿Cómo te llamo?' }), yo
    ]));

    cuerpo.push(w.Captura.accionesEntiendo({
      onSi: function () { go(STEPS.length); },
      onDuda: function () { go(STEPS.length); },
      onCorregido: function () { UI.Router.refresh(); }
    }));

    /* Prometía no preguntar nunca dos veces lo mismo, y no es verdad: una
       pregunta saltada vuelve a ofrecerse pasada una semana, y en los cálculos
       del chat Chispa repite la pregunta si la respuesta no trae un número. Lo
       que sí se cumple siempre es que lo contestado se guarda. */
    cuerpo.push(el('div', { class: 'ua-bv-nota',
      text: 'Lo que falte lo voy aprendiendo por el camino, una pregunta cada vez. Lo que ya me contaste queda guardado.' }));

    return pasoConEscena(i, 'happy', cuerpo);
  }

  /* --------------------------- GENERANDO --------------------------- */

  function generating() {
    var t = w.Venture.terms();
    var escena = escenaPlaza('think');
    var title = el('h1', { class: 'ua-bv-titulo vj-letrero', text: 'Diseñando tu calle…' });
    var wrap = el('div', { class: 'route-anim ua-bv-lista' });
    var cargando = UI.cargando('Cruzando tu idea, tus clientes y tu etapa.');
    var lado = el('div', { class: 'ua-bv-lado' }, [title, wrap, cargando]);
    var root = el('div', { class: 'ua-bienvenida ua-bv-genera' }, [escena.caja, lado]);

    var steps = [
      { ico: '💡', t: 'Idea registrada: ' + w.Venture.util.shorten(t.idea, 34) },
      { ico: '🎯', t: 'Clientes: ' + w.Venture.util.shorten(t.cliente, 34) },
      { ico: '📍', t: 'Etapa: ' + t.etapaCorta },
      /* Los minutos al día ya no se preguntan al entrar: los aprende Chispa
         después. Anunciar aquí un "20 min" que nadie ha dicho sería inventar
         un dato en la pantalla que presume de estar hecha con los suyos. */
      { ico: '⏱️', t: 'Meta diaria: ' + w.Store.state.dailyGoal + ' XP' +
                      (t.minutos ? ' (' + t.minutos + ' min)' : '') },
      /* La calle es la misma para todos. Lo que la etapa sí decide es la parada
         por la que se arranca (Engine.recommendedStart, vía mirrorProfile). */
      { ico: '🗺️', t: 'Calle de ' + C.LEVELS.length + ' niveles: arrancas según tu etapa' },
      { ico: '✍️', t: 'Desafíos escritos sobre ' + w.Venture.util.shorten(t.productoCorto, 26) }
    ];

    steps.forEach(function (s, i) {
      var line = el('div', { class: 'route-line', style: { animationDelay: (i * 0.38 + 0.15) + 's' } }, [
        el('span', { class: 'route-line__ico', text: s.ico }),
        el('span', { class: 'grow', text: s.t }),
        el('span', { class: 'dots' }, [el('i'), el('i'), el('i')])
      ]);
      wrap.appendChild(line);
      setTimeout(function () {
        line.classList.add('is-done');
        var dots = UI.qs('.dots', line);
        if (dots) dots.replaceWith(el('span', { text: '✓' }));
        w.Sound.select();
      }, i * 380 + 800);
    });

    setTimeout(function () {
      if (escena.esc) escena.esc.chispa('party');
      title.textContent = '¡Tu calle está lista!';
      w.Sound.complete();
      w.FX.celebrate();
      if (cargando.parentNode) cargando.parentNode.removeChild(cargando);
      lado.appendChild(el('div', { class: 'ua-bv-botones ua-bv-final' }, [
        el('div', { class: 'ua-bv-resumen', text: w.Venture.summary() }),
        UI.btn('Comenzar mi primera misión', { variant: 'brand', size: 'lg', shiny: true, onClick: finish })
      ]));
    }, steps.length * 380 + 1200);

    return root;
  }

  /* --------------------------- GUARDADO --------------------------- */

  /** Escribe el perfil del emprendimiento y espeja el perfil antiguo.
      Idempotente a propósito: se llama al entrar en el "esto entendí", y
      volver atrás y avanzar otra vez tiene que dejar lo mismo, no duplicar. */
  var guardado = false;

  function save() {
    if (!guardado) {
      w.Venture.startOver();          // perfil limpio para la idea nueva
      guardado = true;
    }

    w.Venture.patchCore({
      idea: (draft.idea || '').trim(),
      customer: (draft.customer || '').trim(),
      sector: draft.sector || '',
      stage: draft.stage || 'idea'
    });

    /* Se apunta lo que ya se preguntó para que la captura progresiva no
       vuelva a preguntarlo, y lo que el usuario prefirió no contestar para
       que no reaparezca mañana. */
    w.Venture.set(function (vv) {
      if (!vv.intake.respuestas) vv.intake.respuestas = {};
      Object.keys(CAMPO).forEach(function (id) {
        if (vv.intake.asked.indexOf(id) < 0) vv.intake.asked.push(id);
        if (draft.modos[id]) {
          vv.intake.respuestas[id] = { v: draft[CAMPO[id]], modo: draft.modos[id], at: Date.now() };
        }
      });
      vv.intake.skipped = draft.saltadas.map(function (id) { return { id: id, at: Date.now() }; });
      vv.intake.done = true;
    }, 'venture-intake');

    // Perfil antiguo: la calle, la liga y la barra superior siguen leyéndolo.
    w.Store.set(function (s) {
      s.profile.name = (draft.name || '').trim() || 'Emprendedor';
      s.profile.idea = (draft.idea || '').trim();
      if (draft.idea) {
        s.dossier.idea = { answers: { idea: draft.idea }, score: null, at: Date.now(), from: 'registro' };
      }
    }, 'onboard');

    w.Venture.mirrorProfile();
    w.Store.set(function (s) { s.startIndex = w.Engine.recommendedStart(); }, 'route');

    /* La apariencia se deriva del sector recién elegido, y hasta aquí solo se
       aplicaba al arrancar la app. Sin esta línea, quien acaba de registrar una
       pastelería veía toda la ruta en el color del emprendimiento anterior —o en
       el genérico si era usuario nuevo— hasta la siguiente recarga.
       asegurar() es idempotente: en los arranques siguientes no escribe nada. */
    try { w.Persona.asegurar(); } catch (e) { console.warn('[persona]', e); }
  }

  function finish() {
    w.Store.set(function (s) { s.onboarded = true; }, 'onboard');
    w.Engine.touchDay();
    w.App.showChrome(true);
    UI.Router.go('home', {}, 'none');
    /* Decía «Tu ruta está escrita sobre tu idea», y la ruta es la misma para
       todos. Lo útil al llegar al mapa es saber por dónde seguir, y se dice con
       el nombre de la parada. «La que brilla» dependía de ver el aura: no le
       sirve a quien usa lector de pantalla (el aura es aria-hidden) ni a quien
       tiene esa parada fuera de la pantalla. */
    setTimeout(function () {
      UI.toast(avisoAlTerminar(), 'green', '🗺️', 3400);
    }, 500);
  }

  /** «¡Listo! Empiezas por «…»», con el título de la parada activa: la misma
      que el mapa marca con «Empezar» o «Reto real», la primera pendiente
      desde donde arranca su etapa (save → recommendedStart). activeNode()
      devuelve la última parada cuando ya no queda ninguna pendiente, y decir
      «empiezas por» algo terminado sería falso, así que solo vale si está
      activa. Sin título, o si algo falla, se dice sin nombrarla. */
  function avisoAlTerminar() {
    var titulo = '';
    try {
      var act = w.Engine.activeNode();
      if (act && act.state === 'active' && act.node && act.node.data) {
        titulo = String(act.node.data.title || '').trim();
      }
    } catch (e) { titulo = ''; }
    return titulo ? '¡Listo! Empiezas por «' + titulo + '»' : '¡Listo! Tu calle ya te espera';
  }

  /* --------------------------- Registro desde otro sitio --------------------------- */

  /** Permite relanzar el registro (por ejemplo, al cambiar de idea). */
  function relaunch() {
    draft = {
      name: w.Store.state.profile.name === 'Emprendedor' ? '' : w.Store.state.profile.name,
      idea: '', customer: '', sector: '', stage: '',
      modos: {}, saltadas: []
    };
    guardado = false;
    // La promesa va antes de esconder la barra y de cambiar de pantalla: así
    // se ve sobre el sitio del que viene el usuario y no sobre un hueco.
    empezarRegistro(function () {
      w.App.showChrome(false);
      UI.Router.go('onboarding', { step: 0 }, 'fwd');
    });
  }

  UI.Router.register('onboarding', render);
  w.Onboarding = { splash: splash, relaunch: relaunch };
})(window, document);
