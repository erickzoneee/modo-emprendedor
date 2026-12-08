/* ==========================================================================
   EL CHAT CON EL CLIENTE — un WhatsApp de mentira con ramas.

   El vecino escribe, tú eliges qué contestarle y la plática cambia: se puede
   llegar a lo que se buscaba («gana») o quedarse en visto («pierde»). Es el
   teléfono 6 de la maqueta aprobada (lab/juegos.html).

   No hay botón del pie: el juego entrega su resultado con L.resolver()
   cuando la plática termina. Todo lo demás —la vida, la nota, si regresa al
   final— lo decide la lección (docs/plan-lecciones-juego.md, sección 3).

   Aquí no hay ni una frase de contenido: lo que escribe cada quien, los
   sellos y lo que explica Chispa llegan en los datos del paso.

   Los datos del paso:
     quien    'mau'                quien está del otro lado del chat
     abre     'q onda, …'          su primer mensaje
     nodos    { inicio: [{ yo, el, va, fin }], … }
              yo    lo que contestas tú (el texto de la opción)
              el    lo que te contesta él
              va    otro nodo, 'gana' o 'pierde'
              fin   { explica, dice, titulo, sello }, solo en una opción que
                    termina: lo de esa salida, que manda sobre siAcierta o
                    siFalla (se entrega con `propio: true`). Salvo el
                    título: ahí gana siempre el que escribió el paso
     siAcierta.sello, siFalla.sello   el sello de cada final, si la salida
                                      no trae el suyo
   ========================================================================== */
(function (w) {
  'use strict';
  if (!w.Juegos || !w.UI) return;        // esta carga trae un lesson.js sin registro: no hay nada que hacer
  var UI = w.UI, el = UI.el;

  /* Los tiempos de la plática, los de la maqueta: lo que tarda en ponerse a
     escribir, lo que escribe, el respiro antes de que salgan tus opciones y
     el que hay entre el sello y el veredicto. Con «reducir movimiento» no
     hay ninguno: sin «escribiendo…» y sin esperas de adorno. */
  var PIENSA = 300, ESCRIBE = 900, RESPIRA = 400, SELLA = 600;

  /* Para el oído, sin emojis: la voz los leería por su nombre («ojos») en
     mitad de lo que dice Mau. En pantalla sí van: son parte del mensaje. */
  function plano(texto) {
    return String(texto == null ? '' : texto)
      .replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]|[☀-➿️‍]/g, '')
      .replace(/\s+/g, ' ').replace(/^ | $/g, '');
  }

  /* Un número a partir del nombre de un nodo, para que cada nodo se baraje
     a su manera con la misma semilla. */
  function numeroDe(texto) {
    var n = 0;
    for (var i = 0; i < texto.length; i++) n = (n * 31 + texto.charCodeAt(i)) % 100003;
    return n;
  }

  w.Juegos.registrar('chat', function (paso, L) {
    var quieto = L.quieto();
    var nombre = '';
    try { nombre = (w.Elenco && w.Elenco.nombre && w.Elenco.nombre(paso.quien)) || ''; } catch (e) { nombre = ''; }
    var suNombre = nombre || 'Cliente';

    /* Lo que se ha dicho, para leerlo en voz alta: [{ quien, t }]. */
    var dicho = [];
    var selloDicho = '';
    var vivas = [];                      // las opciones que hay en pantalla, en su orden
    var esperando = false;               // ya elegiste y la plática sigue sola: no se toca nada

    /* ---------------- la agenda ----------------
       La plática va de un paso al siguiente con esperas, y nunca hay más de
       una pendiente. Solo cuenta el tiempo a la vista: con la hoja de la
       idea abierta, o con la app en el fondo, la espera se detiene donde
       iba, y Mau no escribe a espaldas de nadie (L.lee no leería nada
       mientras algo tapa el juego, y el mensaje se perdería para el oído). */
    var pendiente = null;                // { fn, resta, desde, reloj }
    var enPausa = false;

    function luego(ms, fn) {
      if (quieto) { fn(); return; }
      pendiente = { fn: fn, resta: ms, desde: 0, reloj: null };
      arranca();
    }
    function arranca() {
      if (!pendiente || enPausa || pendiente.reloj) return;
      var p = pendiente;
      p.desde = Date.now();
      p.reloj = setTimeout(function () {
        if (pendiente !== p) return;
        pendiente = null;
        if (!L.activo()) return;
        p.fn();
      }, Math.max(0, p.resta));
    }
    function detiene() {
      if (!pendiente || !pendiente.reloj) return;
      clearTimeout(pendiente.reloj);
      pendiente.reloj = null;
      pendiente.resta -= Date.now() - pendiente.desde;
    }

    /* ---------------- la pantalla ---------------- */

    var escena = L.personaje('avatar');
    var estado = el('span', { class: 'jg-chat__estado', text: 'en línea' });
    var cab = el('div', { class: 'jg-chat__cab' }, [
      escena ? escena.node : null,
      el('div', { class: 'jg-chat__quien' }, [
        el('b', { class: 'jg-chat__nombre', text: suNombre }),
        estado
      ])
    ]);

    /* El hilo es un registro: el lector de pantalla dice lo que se le añade
       —tu mensaje, el suyo, el sello— sin que nadie mueva el foco. Por eso
       lo que llega aquí no se repite con L.anuncia(). */
    var hilo = el('div', {
      class: 'jg-chat__hilo', role: 'log', 'aria-live': 'polite', 'aria-relevant': 'additions',
      'aria-label': nombre ? 'Chat con ' + nombre : 'Chat'
    });

    // «escribiendo…» vive fuera del registro: tres puntos no son un mensaje.
    var escribe = el('div', { class: 'jg-chat__escribe', 'aria-hidden': 'true', hidden: true }, [
      el('i'), el('i'), el('i')
    ]);

    /* Tus respuestas. Al elegir una se van, así que el foco no se puede
       quedar en ella: pasa a este grupo, que no se va nunca, y desde ahí el
       tabulador entra en las siguientes en cuanto salen. */
    var ops = el('div', { class: 'jg-chat__ops', role: 'group', tabindex: '-1', 'aria-label': 'Qué le contestas' });

    /* En el molde videojuego la plática se desplaza dentro de la pantalla
       del celular (css/juegos.css): lo último dicho se baja ahí primero, y
       luego lo que haga falta afuera. */
    function alFondo(n) {
      if (hilo.contains(n)) hilo.scrollTop = hilo.scrollHeight;
      try { n.scrollIntoView({ block: 'nearest', behavior: quieto ? 'auto' : 'smooth' }); } catch (e) {}
    }

    function mensaje(deQuien, texto) {
      var tuyo = deQuien === 'yo';
      var m = el('div', { class: 'jg-msj jg-msj--' + (tuyo ? 'yo' : 'el') }, [
        el('span', { class: 'sr-only', text: (tuyo ? 'Tú' : suNombre) + ': ' }),
        el('span', { text: texto })
      ]);
      hilo.appendChild(m);
      dicho.push({ quien: tuyo ? 'Tú' : suNombre, t: texto });
      alFondo(m);
      return m;
    }

    function tecleando(si) {
      escribe.hidden = !si;
      estado.textContent = si ? 'escribiendo…' : 'en línea';
      if (si) alFondo(escribe);
    }

    /** Las frases de tus opciones, para el oído. */
    function opcionesLeidas() {
      return vivas.map(function (o, i) { return 'Respuesta ' + (i + 1) + '. ' + plano(o.yo); });
    }

    /* Pinta las opciones de un nodo, barajadas: cuando el ejercicio regresa
       cambia la semilla, y no se contesta de memoria por la posición. */
    function abreNodo(id) {
      var lista = (paso.nodos && paso.nodos[id]) || [];
      vivas = UI.shuffle(lista, L.semilla() + numeroDe(String(id)));
      UI.clear(ops);
      vivas.forEach(function (o) {
        ops.appendChild(el('button', {
          class: 'jg-chat__op', type: 'button',
          onclick: function () { contesta(o); }
        }, [el('span', { text: o.yo })]));
      });
      esperando = false;
    }

    /* ---------------- la plática ---------------- */

    function contesta(o) {
      /* En pausa no se manda nada: algo tapa el chat —la pregunta de salir, y
         con el tabulador se llega a las respuestas de debajo— o la app está
         en el fondo. La respuesta de Mau tampoco llegaría hasta volver. */
      if (!L.activo() || esperando || enPausa) return;
      esperando = true;
      if (w.Sound && w.Sound.select) w.Sound.select();
      var traiaFoco = ops.contains(w.document.activeElement);
      /* El celular guarda su alto mientras el vecino escribe: si se encogía al
         irse tus opciones, la escena de arriba crecía y volvía a encogerse con
         cada mensaje, y el vecino aparecía y desaparecía. Solo presentación. */
      if (celular.offsetHeight > (parseFloat(celular.style.minHeight) || 0)) celular.style.minHeight = celular.offsetHeight + 'px';
      vivas = [];
      UI.clear(ops);
      mensaje('yo', o.yo);
      if (traiaFoco) { try { ops.focus({ preventScroll: true }); } catch (e) {} }

      // Se pone a escribir, escribe y contesta.
      if (quieto) return llega(o);
      luego(PIENSA, function () {
        tecleando(true);
        luego(ESCRIBE, function () {
          tecleando(false);
          llega(o);
        });
      });
    }

    function llega(o) {
      mensaje('el', o.el);
      var termina = o.va === 'gana' || o.va === 'pierde';
      if (!termina) {
        luego(RESPIRA, function () {
          abreNodo(o.va);
          alFondo(ops);
          // Su mensaje y lo que te abre, juntos: una llamada corta a la anterior.
          L.lee([suNombre + ': ' + plano(o.el)].concat(opcionesLeidas()));
        });
        return;
      }
      L.lee(suNombre + ': ' + plano(o.el));
      luego(RESPIRA, function () { cierra(o); });
    }

    /* El final: el sello en el hilo y el resultado a la lección. El de
       perder lleva las dos palomitas azules del «visto»; el de ganar, un
       globito verde, nunca palomitas (biblia del elenco, los vetos sobre Mau). */
    function cierra(o) {
      var ok = o.va === 'gana';
      var fin = o.fin || null;
      var lado = (ok ? paso.siAcierta : paso.siFalla) || {};
      var sello = (fin && fin.sello) || lado.sello || '';
      var selloNodo = null;

      if (!ok) {
        estado.textContent = 'últ. vez hace 3 h';
        estado.classList.add('is-fuera');
      }
      if (sello) {
        selloDicho = sello;
        var s = el('div', { class: 'jg-chat__sello jg-chat__sello--' + (ok ? 'gana' : 'visto') }, [
          ok ? el('span', { class: 'jg-chat__globito', 'aria-hidden': 'true' })
             : el('span', { class: 'jg-chat__palomitas', 'aria-hidden': 'true', text: '✓✓' }),
          el('span', { text: sello })
        ]);
        hilo.appendChild(s);
        alFondo(s);
        selloNodo = s;
      }

      /* Lo que trae la salida manda sobre lo del paso en la explicación y en
         lo que dice el vecino: cada forma de perder se explica sola. Solo se
         entrega lo que trae. El título es otra cosa: el que escribió la
         lección (`siAcierta.titulo`, `siFalla.titulo`) gana siempre al de la
         salida, también con `propio` (plan, 3.4); el de la salida solo sale
         si el paso no trae el suyo, y si ninguno lo trae, hablan los títulos
         de Chispa. */
      var res = { ok: ok };
      /* El texto del sello, para que la lección lo use en el sello que cae
         sobre la escena (plan 13.4, la única ampliación del contrato L): así
         la escena dice lo mismo que el celular y no «¡Bien!». Solo al ganar:
         al perder, en la escena habla el «no me convence» del vecino (D). */
      if (sello && ok) res.sello = sello;
      if (fin) {
        res.propio = true;
        if (fin.explica) res.explain = fin.explica;
        if (fin.dice) res.dice = fin.dice;
        if (fin.titulo) res.title = fin.titulo;
      }
      /* Con el veredicto, el pie crece encima del hilo: en un teléfono bajo
         tapaba la conversación entera, sello incluido. La lección baja lo
         justo para que el sello se vea encima del pie. */
      luego(SELLA, function () {
        L.resolver(res);
        if (selloNodo && L.aLaVista) L.aLaVista(selloNodo);
      });
    }

    // Así se abre: su primer mensaje ya está ahí, como al abrir un chat, y tus respuestas debajo.
    mensaje('el', paso.abre);
    abreNodo('inicio');

    /* `sin-iconos`: los emojis de un chat son parte de lo que se dice,
       no iconos de la app que haya que redibujar. */
    var celular = el('div', { class: 'jg-chat sin-iconos', 'data-quien': paso.quien || '' }, [cab, hilo, escribe, ops]);

    return {
      node: el('div', { class: 'col' }, [
        L.cabecera(paso, 'Elige qué contestarle.', { sinPersonaje: true }),
        celular
      ]),
      sinBoton: true,

      /* Lo que hay en pantalla, en su orden: la plática hasta aquí y tus
         respuestas, numeradas. Ninguna se señala. */
      leer: function () {
        var r = dicho.map(function (m) { return m.quien + ': ' + plano(m.t); });
        if (selloDicho) r.push(plano(selloDicho));
        return r.concat(opcionesLeidas());
      },

      pausa: function (si) {
        enPausa = !!si;
        if (enPausa) detiene();
        else arranca();
      },
      salir: function () {
        if (pendiente && pendiente.reloj) clearTimeout(pendiente.reloj);
        pendiente = null;
      }
    };
  });
})(window);
