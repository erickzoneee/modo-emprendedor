/* ==========================================================================
   DESLIZA LA TARJETA — cada tarjeta va a un lado o al otro, a contrarreloj.

   Es el teléfono 5 de la maqueta (lab/juegos.html, «¿Fijo o variable?») con
   lo que pide el plan para que se pueda jugar sin arrastrar y sin prisa
   (docs/plan-lecciones-juego.md, 4.4 y la fila «desliza» de la tanda B):

     · Dos botones, siempre. Arrastrar la tarjeta es un extra encima de ellos,
       y las flechas del teclado, otro.
     · El reloj da ritmo, no castiga. Arranca con la primera respuesta, cuenta
       solo el tiempo en que el juego está a la vista (la lección lo pausa
       mientras algo lo tapa) y, si se acaba, se sigue jugando: no falla nada.
       Si se termina a tiempo y se aprueba, Chispa lo dice con `siSobra`.
     · En pausa no se contesta: ni botones, ni flechas, ni arrastre.
     · Con «reducir movimiento» no hay reloj ni tarjetas que vuelan.
     · Cada tarjeta nueva se le dice al lector de pantalla y se lee en voz
       alta (si quien juega tiene encendida la lectura automática).

   No hay botón del pie: al contestar la última tarjeta el juego entrega su
   resultado con L.resolver(). Lo que cuesta —la vida, la nota, si regresa—
   lo decide la lección, como en todos.

   Aquí no hay ni una frase de contenido: lo que dice el vecino y lo que
   explica Chispa llegan en `paso.siAcierta` y `paso.siFalla`. Lo único que
   escribe el juego es la mecánica: cuántas van, a qué lado iba cada una y
   que el tiempo se acabó.

   Los datos del paso:
     lados     [{ id, t }, { id, t }]       izquierda y derecha
     cartas    [{ emoji, t, va, why }]       `va` es el id de un lado; `why`, el
                                             porqué corto que sale al contestarla
     segundos  30                            0, o sin poner: sin reloj
     pasa      5                             aciertos para aprobar; por defecto,
                                             todas menos una
     siSobra   '…'                           lo que añade Chispa si se termina
                                             antes de que se acabe el reloj
   ========================================================================== */
(function (w) {
  'use strict';
  if (!w.Juegos || !w.UI) return;        // esta carga trae un lesson.js sin registro: no hay nada que hacer
  var UI = w.UI, el = UI.el;

  var UMBRAL = 80;     // px de arrastre para que la tarjeta cuente como contestada (los de la maqueta)
  var ARRANQUE = 10;   // px antes de decidir si el dedo va de lado o es desplazar la pantalla
  var VUELO = 300;     // ms que tarda una tarjeta en salir volando
  var TIC = 120;       // ms entre un repintado del reloj y el siguiente

  /* Los emojis, fuera de lo que se lee: la voz los diría por su nombre
     («cara de enojo») en mitad de la frase. El mismo filtro que error.js. */
  var EMOJI = /[\uD800-\uDBFF][\uDC00-\uDFFF]|[☀-➿️‍]/g;
  function limpio(t) {
    return String(t == null ? '' : t).replace(EMOJI, '').replace(/\s+/g, ' ').replace(/^ | $/g, '');
  }
  function conPunto(t) { return /[.!?…]$/.test(t) ? t : t + '.'; }
  function sinPunto(t) { return t.replace(/[.!?…,;:]+$/, ''); }

  w.Juegos.registrar('desliza', function (paso, L) {
    var lados = paso.lados || [];
    var cartas = paso.cartas || [];
    // Con datos así no hay juego: la lección pinta «no cargó» y sigue.
    if (lados.length !== 2 || !cartas.length) throw new Error('«desliza» necesita dos lados y al menos una carta');

    var total = cartas.length;
    var pasa = (typeof paso.pasa === 'number' && paso.pasa >= 1) ? Math.min(Math.round(paso.pasa), total) : Math.max(1, total - 1);
    var quieto = L.quieto();
    /* Con «reducir movimiento» no hay reloj: una barra que se vacía sola es
       movimiento, y la prisa no le hace falta a nadie para aprender. */
    var segundos = (!quieto && typeof paso.segundos === 'number' && paso.segundos > 0) ? paso.segundos : 0;

    /* Las tarjetas salen revueltas, y distinto cuando el ejercicio regresa:
       así no se contesta de memoria por el orden. Se baraja una lista de
       índices; `paso` no se toca. */
    var orden = UI.shuffle(cartas.map(function (c, i) { return i; }), L.semilla());

    var idx = 0;              // cuántas van contestadas (y cuál toca: orden[idx])
    var aciertos = 0;
    var hechas = [];          // [{ i, ok }], en el orden en que se contestaron
    var terminado = false;
    var enPausa = false;
    var frente = null;        // la tarjeta que se puede contestar
    var vuelo = null;         // { t, sigue }: la tarjeta anterior todavía va saliendo

    // El reloj: solo cuenta el tiempo a la vista (3.8 del plan).
    var reloj = null, gastado = 0, desde = 0, empezo = false, agotado = false;

    /* ------------------------------------------------------------------
       Lo que se ve
       ------------------------------------------------------------------ */

    var barra = segundos ? el('i', { class: 'jg-reloj__i' }) : null;
    /* La barra es solo para la vista. Lo que importa de ella —que hay reloj,
       que empieza con la primera respuesta, que se acabó— se dice con
       palabras en `leer` y en el aviso de cuando se acaba. */
    var relojNodo = segundos ? el('div', { class: 'jg-reloj', 'aria-hidden': 'true', 'data-estado': 'espera' }, [barra]) : null;

    /* `sin-iconos`: el emoji de una tarjeta es parte de la tarjeta, no un
       icono de la app que haya que redibujar (iconos.js solo cambia algunos,
       y saldrían revueltos dibujos y emojis). */
    var mazo = el('div', { class: 'jg-mazo sin-iconos' });

    var botones = lados.map(function (lado, k) {
      var flecha = el('span', { class: 'jg-lado__flecha', 'aria-hidden': 'true', text: k ? '→' : '←' });
      var t = el('span', { class: 'jg-lado__t', text: lado.t });
      return el('button', {
        class: 'jg-lado jg-lado--' + (k ? 'der' : 'izq'), type: 'button', 'data-lado': lado.id,
        onclick: function () { responde(k); }
      }, k ? [t, flecha] : [flecha, t]);
    });
    var ladosNodo = el('div', { class: 'jg-lados sin-iconos' }, botones);

    // Lo que pasó con la última tarjeta. No es región viva: eso lo dice L.anuncia().
    var eco = el('p', { class: 'jg-desliza__eco sin-iconos' });
    // Cuántas van. Escondido al lector: cada tarjeta ya lleva su «Tarjeta 2 de 6».
    var cuenta = el('p', { class: 'jg-desliza__cuenta', 'aria-hidden': 'true' });

    function ladoDe(id) { return lados[0].id === id ? lados[0] : lados[1]; }

    /** «Tarjeta 2 de 6: Se queja sin que le pregunten.» */
    function presenta(n) {
      return 'Tarjeta ' + (n + 1) + ' de ' + total + ': ' + conPunto(limpio(cartas[orden[n]].t));
    }

    function tarjeta(n) {
      var c = cartas[orden[n]];
      return el('div', { class: 'jg-carta jg-carta--frente' + (quieto ? '' : ' is-entra') }, [
        // Los sellos dicen hacia dónde va mientras se arrastra. Son de la vista: el lado ya lo dicen los botones.
        el('span', { class: 'jg-carta__sello jg-carta__sello--izq', 'aria-hidden': 'true', text: lados[0].t }),
        el('span', { class: 'jg-carta__sello jg-carta__sello--der', 'aria-hidden': 'true', text: lados[1].t }),
        c.emoji ? el('span', { class: 'jg-carta__emo', 'aria-hidden': 'true', text: c.emoji }) : null,
        el('span', { class: 'jg-carta__t' }, [
          el('span', { class: 'sr-only', text: 'Tarjeta ' + (n + 1) + ' de ' + total + ': ' }),
          c.t
        ])
      ]);
    }

    /* El mazo: la tarjeta de delante y, detrás, hasta dos más asomándose.
       Las de detrás van vacías y escondidas: son el bulto del mazo, no algo
       que leer. */
    function dibuja() {
      UI.clear(mazo);
      var quedan = total - idx;
      if (quedan > 2) mazo.appendChild(el('div', { class: 'jg-carta jg-carta--atras2', 'aria-hidden': 'true' }));
      if (quedan > 1) mazo.appendChild(el('div', { class: 'jg-carta jg-carta--atras1', 'aria-hidden': 'true' }));
      frente = tarjeta(idx);
      mazo.appendChild(frente);
      apunta();
      arrastrable(frente);
      cuenta.textContent = 'Tarjeta ' + (idx + 1) + ' de ' + total + ' · ' + aciertos + (aciertos === 1 ? ' acierto' : ' aciertos');
    }

    /* Cuál de `paso.cartas` toca contestar ahora. Cambia en cuanto se
       contesta, aunque la anterior todavía vaya saliendo: es lo que mira el
       banco de pruebas para jugar solo (lab/pruebas/desliza.js), y no dice
       nada a nadie más. */
    function apunta() {
      if (idx < total) mazo.setAttribute('data-carta', String(orden[idx]));
      else mazo.removeAttribute('data-carta');
    }

    /* ------------------------------------------------------------------
       El reloj
       ------------------------------------------------------------------ */

    function estadoReloj(e) { if (relojNodo) relojNodo.setAttribute('data-estado', e); }

    function corre(si) {
      if (!segundos) return;
      if (si && !reloj && !agotado) { desde = Date.now(); reloj = setInterval(tic, TIC); }
      else if (!si && reloj) { clearInterval(reloj); reloj = null; gastado += Date.now() - desde; }
    }

    function resta() {
      return segundos * 1000 - gastado - (reloj ? Date.now() - desde : 0);
    }

    function tic() {
      if (!L.activo()) { corre(false); return; }
      var r = Math.max(0, resta());
      barra.style.transform = 'scaleX(' + (r / (segundos * 1000)).toFixed(4) + ')';
      if (r <= 0) agota();
    }

    /* Se acabó el tiempo y no pasa nada: la barra se queda vacía, se dice, y
       se sigue jugando. Lo único que se pierde es el `siSobra`. */
    function agota() {
      corre(false);
      agotado = true;
      estadoReloj('fin');
      barra.style.transform = 'scaleX(0)';
      var dicho = 'Se acabó el tiempo. Sigue a tu ritmo.';
      eco.className = 'jg-desliza__eco is-fin';
      eco.textContent = '⏱ ' + dicho;
      L.anuncia(dicho);
      L.lee(dicho);
    }

    /* ------------------------------------------------------------------
       Contestar
       ------------------------------------------------------------------ */

    /** La tarjeta que iba saliendo termina de salir ya, para que la
        siguiente respuesta caiga en la tarjeta que toca y no se pierda. */
    function aterriza() {
      if (!vuelo) return;
      clearTimeout(vuelo.t);
      var sigue = vuelo.sigue;
      vuelo = null;
      sigue();
    }

    function responde(k) {
      if (!L.activo() || terminado || idx >= total) return;
      /* En pausa no se contesta nada: ni con los botones, ni con las flechas,
         ni arrastrando. La pausa es que algo tapa el juego —una hoja, la
         pregunta de salir— o que la app está en el fondo, y una tarjeta
         mandada a ciegas con el tabulador y el Intro por debajo del velo
         contaba como respuesta. */
      if (enPausa) return;
      aterriza();
      if (!frente) return;

      var i = orden[idx], c = cartas[i], lado = ladoDe(c.va);
      var ok = c.va === lados[k].id;

      // El reloj arranca con la primera respuesta, no al pintar el paso.
      if (!empezo) {
        empezo = true;
        corre(true);
        estadoReloj('corre');
      }

      if (ok) aciertos++;
      hechas.push({ i: i, ok: ok });
      idx++;
      apunta();
      var ultima = idx >= total;
      if (w.Sound && w.Sound.whoosh) w.Sound.whoosh();

      /* Bien y mal, con su marca además del color, y a qué lado iba. */
      var porque = c.why ? limpio(c.why) : '';
      eco.className = 'jg-desliza__eco ' + (ok ? 'is-ok' : 'is-ko');
      eco.textContent = ok ? '✓ ' + (porque || lado.t)
                           : '✕ Era «' + lado.t + '»' + (porque ? '. ' + porque : '');

      /* La tarjeta que se va. Vuela hacia el lado que se eligió, salvo con
         «reducir movimiento»: ahí la siguiente aparece en su lugar y ya. */
      var fuera = frente;
      frente = null;
      var sigue = ultima ? termina : dibuja;
      if (quieto) {
        sigue();
      } else {
        fuera.classList.remove('is-arrastre', 'is-entra');
        fuera.classList.add('is-vuela');
        var sello = fuera.querySelector(k ? '.jg-carta__sello--der' : '.jg-carta__sello--izq');
        if (sello) sello.style.opacity = '1';
        fuera.style.transform = 'translateX(' + (k ? 140 : -140) + '%) rotate(' + (k ? 20 : -20) + 'deg)';
        vuelo = { sigue: sigue, t: setTimeout(function () { vuelo = null; if (L.activo()) sigue(); }, VUELO) };
      }

      /* Lo que se oye: cómo le fue a esta y cuál sigue, junto. Con la última
         no: el veredicto llega enseguida y se lleva el foco, y lo que se
         dijera aquí se cortaría a media frase (el pie ya dice cuántas fueron
         y cuáles no). */
      if (!ultima) {
        var oido = [ok ? 'Bien. ' + conPunto(porque || lado.t)
                       : 'Esa era «' + lado.t + '».' + (porque ? ' ' + conPunto(porque) : ''),
                    presenta(idx)];
        L.anuncia(oido.join(' '));
        L.lee(oido);
      }
    }

    /* «4 de 6 en su lugar.» y, si se fueron una o dos al otro lado, cuáles y
       de qué lado eran: en una pantalla corta el pie tapa la lista corregida, y
       quien no ve la pantalla no ve qué fila se pintó de rojo (3.9, regla 13).
       Con más, se dice dónde están. */
    function nota() {
      var mal = hechas.filter(function (h) { return !h.ok; });
      var n = aciertos + ' de ' + total + ' en su lugar.';
      function cual(h) { return '«' + sinPunto(limpio(cartas[h.i].t)) + '»'; }
      // El lado entre comillas: puede ser una frase («Va en serio») y sin ellas se leería pegado.
      function adonde(h) { return '«' + ladoDe(cartas[h.i].va).t + '»'; }
      if (mal.length === 1) n += ' ' + cual(mal[0]) + ' era ' + adonde(mal[0]) + '.';
      else if (mal.length === 2) n += ' ' + cual(mal[0]) + ' era ' + adonde(mal[0]) + ', y ' + cual(mal[1]) + ', ' + adonde(mal[1]) + '.';
      else if (mal.length > 2) n += ' Arriba están marcadas las que iban del otro lado.';
      return n;
    }

    /* La corrección se pinta en el propio nodo, como en todos: en lugar del
       mazo, la lista de las tarjetas en el orden en que salieron, cada una
       con ✓ o ✕ y el lado al que iba. */
    function corrige() {
      var lista = el('ul', { class: 'jg-desliza__lista sin-iconos' }, hechas.map(function (h) {
        var c = cartas[h.i], lado = ladoDe(c.va);
        var k = lado === lados[0] ? 'izq' : 'der';
        return el('li', { class: 'jg-desliza__fila ' + (h.ok ? 'is-ok' : 'is-ko') }, [
          el('span', { class: 'jg-desliza__marca', 'aria-hidden': 'true', text: h.ok ? '✓' : '✕' }),
          el('span', { class: 'jg-desliza__t' }, [
            el('span', { class: 'sr-only', text: h.ok ? 'Bien: ' : 'Se fue al otro lado: ' }),
            c.emoji ? el('span', { class: 'jg-desliza__emo', 'aria-hidden': 'true', text: c.emoji + ' ' }) : null,
            c.t
          ]),
          el('span', { class: 'jg-desliza__lado jg-desliza__lado--' + k }, [
            el('span', { class: 'sr-only', text: ', lado: ' }),
            lado.t
          ])
        ]);
      }));
      if (mazo.parentNode) mazo.parentNode.replaceChild(lista, mazo);
      botones.forEach(function (b) { b.disabled = true; });
      ladosNodo.hidden = true;
      eco.hidden = true;
      cuenta.hidden = true;
    }

    function termina() {
      if (terminado || !L.activo()) return;
      terminado = true;
      corre(false);
      estadoReloj(agotado ? 'fin' : 'parado');
      var res = { ok: aciertos >= pasa, nota: nota() };
      /* `siSobra` es un aplauso («ya las distingues sin pensarlo»): solo
         cuando de verdad se ganó, a tiempo y aprobando. Dicho al fallar
         sería Chispa contando algo que no pasó. */
      if (res.ok && segundos && !agotado && paso.siSobra) res.remate = paso.siSobra;
      corrige();
      L.resolver(res);
    }

    /* ------------------------------------------------------------------
       Arrastrar: el extra
       ------------------------------------------------------------------ */

    /* `touch-action: pan-y` (en la hoja) deja que el dedo que va de arriba
       abajo desplace la pantalla; lo que va de lado llega aquí. Si el
       navegador decide que es desplazar, manda `pointercancel` y la tarjeta
       vuelve a su sitio. */
    function arrastrable(nodo) {
      var x0 = null, y0 = 0, dx = 0, id = null, deLado = false;
      var izq = nodo.querySelector('.jg-carta__sello--izq');
      var der = nodo.querySelector('.jg-carta__sello--der');

      function pinta(x) {
        izq.style.opacity = String(Math.min(1, Math.max(0, -x / UMBRAL)));
        der.style.opacity = String(Math.min(1, Math.max(0, x / UMBRAL)));
        // Con «reducir movimiento» la tarjeta no se mueve: el sello basta para ver hacia dónde va.
        if (!quieto) nodo.style.transform = x ? 'translateX(' + x + 'px) rotate(' + (x / 14).toFixed(2) + 'deg)' : '';
      }

      function suelta(vale) {
        var x = dx, eraDeLado = deLado;
        x0 = null; id = null; dx = 0; deLado = false;
        nodo.classList.remove('is-arrastre');
        if (vale && eraDeLado && Math.abs(x) >= UMBRAL && nodo === frente && L.activo()) {
          responde(x < 0 ? 0 : 1);
          return;
        }
        pinta(0);
      }

      nodo.addEventListener('pointerdown', function (e) {
        if (!L.activo() || terminado || enPausa || nodo !== frente) return;
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        x0 = e.clientX; y0 = e.clientY; dx = 0; id = e.pointerId; deLado = false;
      });
      nodo.addEventListener('pointermove', function (e) {
        if (x0 === null || e.pointerId !== id) return;
        var mx = e.clientX - x0, my = e.clientY - y0;
        if (!deLado) {
          if (Math.abs(mx) < ARRANQUE && Math.abs(my) < ARRANQUE) return;
          if (Math.abs(my) > Math.abs(mx)) { x0 = null; id = null; return; }   // va de arriba abajo: es desplazar la pantalla
          deLado = true;
          nodo.classList.add('is-arrastre');
          try { nodo.setPointerCapture(id); } catch (err) { /* sin captura, se sigue igual */ }
        }
        dx = mx;
        pinta(dx);
      });
      nodo.addEventListener('pointerup', function (e) { if (e.pointerId === id) suelta(true); });
      nodo.addEventListener('pointercancel', function (e) { if (e.pointerId === id) suelta(false); });
    }

    /* Con teclado de verdad, además de los dos botones: ← y →, mientras el
       foco esté dentro del ejercicio (al pintarse, está en la consigna). */
    function tecla(e) {
      // En pausa las flechas son del navegador: ni contestan ni se le quitan.
      if (!L.activo() || terminado || enPausa || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.key === 'ArrowLeft' || e.key === 'Left') { e.preventDefault(); responde(0); }
      else if (e.key === 'ArrowRight' || e.key === 'Right') { e.preventDefault(); responde(1); }
    }

    dibuja();

    var node = el('div', { class: 'col jg-desliza' + (paso.quien ? ' jg-desliza--vecino' : ''), onkeydown: tecla }, [
      L.cabecera(paso, 'Toca un lado o desliza la tarjeta.'),
      relojNodo,
      mazo,
      ladosNodo,
      eco,
      cuenta
    ]);

    return {
      node: node,
      sinBoton: true,                     // no hay «Comprobar»: avisa con L.resolver()

      /* Lo propio del juego: dónde está cada lado, si hay reloj y la tarjeta
         que toca. Nunca a qué lado va. Con el juego ya resuelto, la lista
         corregida. */
      leer: function () {
        var partes = ['A la izquierda, ' + lados[0].t + '; a la derecha, ' + lados[1].t + '.'];
        if (terminado) {
          hechas.forEach(function (h) {
            var c = cartas[h.i];
            partes.push((h.ok ? 'Bien: ' : 'Se fue al otro lado: ') + sinPunto(limpio(c.t)) + ', lado: ' + ladoDe(c.va).t + '.');
          });
          return partes;
        }
        if (segundos && !empezo) partes.push('Hay reloj de ' + segundos + ' segundos. Empieza con la primera respuesta y, si se acaba, se sigue jugando.');
        else if (agotado) partes.push('Se acabó el tiempo. Sigue a tu ritmo.');
        partes.push(presenta(idx));
        return partes;
      },

      // La hoja de la idea, la pregunta de salir, otra app: el reloj se detiene.
      pausa: function (si) {
        enPausa = !!si;
        if (!empezo || agotado || terminado) return;
        corre(!si);
        estadoReloj(si ? 'pausa' : 'corre');
      },

      // Al cambiar de paso, al salir y al terminar: nada se queda andando.
      salir: function () {
        corre(false);
        if (vuelo) { clearTimeout(vuelo.t); vuelo = null; }
        terminado = true;
      }
    };
  });
})(window);
