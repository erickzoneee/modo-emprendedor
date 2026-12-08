/* ==========================================================================
   COMPLETA EL NÚMERO — una cuenta del día a día con un hueco, y su ticket.

   Es la variante de «completar» (`fill`) para números: el mismo `text` con
   `___`, pero lo que va en el hueco es una cifra y no hay banco de palabras.
   Todo lo que sabe de la lección le llega por `L` (docs/plan-lecciones-
   juego.md, sección 3); lo que cuesta lo decide la lección.

   NO HAY <input>. El hueco es un marcador y debajo va un teclado propio de
   once botones —del 1 al 9, el 0 y borrar—, como el de un candado. El
   teclado de números del iPhone no trae tecla para terminar, el pie con
   «Comprobar» se queda debajo de él y la pantalla salta al abrirse: habría
   que escribir, cerrarlo y luego buscar el botón (plan, 4.4). Así se juega
   con toques, sin zoom y con «Comprobar» siempre a la vista.

   Con teclado de verdad también se juega: las cifras escriben, Retroceso
   borra e Intro comprueba (L.comprobar). Cada toque se anuncia al lector de
   pantalla, porque el marcador cambia sin que el foco se mueva.

   Aquí no hay ni una frase de contenido: lo que dice el vecino y lo que
   explica Chispa llegan en `paso.siAcierta` y `paso.siFalla`.

   Los datos del paso:
     text    'A Beto le entran $___ a la semana.'   con un solo ___
     answer  2000                                    un número
     tolera  0                                       opcional: cuánto se puede desviar
     ticket  [['Vecinos', '40'], ['Le entra', '?']]  opcional: la cuenta a la vista;
                                                     el renglón con «?» es el que falta
   ========================================================================== */
(function (w, d) {
  'use strict';
  if (!w.Juegos || !w.UI) return;        // esta carga trae un lesson.js sin registro: no hay nada que hacer
  var UI = w.UI, el = UI.el;

  /* Para leer en voz alta un renglón del ticket: la voz dice «signo de
     multiplicación» por un ×, y un «?» suelto no lo dice. */
  function dichoDe(t) {
    return String(t)
      .replace(/×/g, ' por ').replace(/[−–]/g, ' menos ').replace(/÷/g, ' entre ')
      .replace(/^\s*\?\s*$/, 'falta')
      .replace(/\s+/g, ' ').replace(/^ | $/g, '');
  }

  /* Un número como se escribe aquí: con comas de miles y, si trae decimales,
     dos como mucho. Es lo que se ve en el marcador y lo que se anuncia. */
  function bonito(n) {
    if (Math.round(n) === n) return UI.num(n);
    try { return Number(n).toLocaleString('es-MX', { maximumFractionDigits: 2 }); }
    catch (e) { return String(Math.round(n * 100) / 100); }
  }

  w.Juegos.registrar('numero', function (paso, L) {
    var respuesta = Number(paso.answer);
    var tolera = (typeof paso.tolera === 'number' && paso.tolera > 0) ? paso.tolera : 0;

    /* El tope de cifras: las de la respuesta y dos más. Deja escribir una
       respuesta equivocada de otro tamaño —que también enseña— sin que el
       marcador se salga de la tarjeta. */
    var tope = String(Math.round(Math.abs(respuesta))).length + 2;

    var valor = '';                 // lo escrito, solo cifras y sin ceros por delante
    var corregido = false;          // ya se comprobó: el teclado deja de escribir
    var tapado = false;             // algo tapa el juego (L.pausa): el teclado de verdad no escribe detrás
    var destello = null;            // el temporizador que apaga la tecla iluminada

    /* ------------------------- La cuenta con su hueco ------------------------- */

    var trozos = String(paso.text).split('___');
    var antes = trozos[0] || '', despues = trozos.slice(1).join('___');

    var cifra = el('span', { class: 'jg-num__valor' });
    var marca = el('span', { class: 'jg-num__marca', 'aria-hidden': 'true' });
    var oculto = el('span', { class: 'sr-only' });     // «hueco» mientras está vacío; la corrección al final
    var marcador = el('span', { class: 'jg-num__marcador is-vacio' }, [cifra, marca, oculto]);

    var cuenta = el('div', { class: 'jg-num__cuenta', tabindex: '-1' }, [
      antes, marcador, despues
    ]);

    /* ------------------------- El ticket ------------------------- */

    var falta = null;               // la cantidad «?» del ticket: se completa al corregir
    var ticket = null;
    if (paso.ticket && paso.ticket.length) {
      ticket = el('div', { class: 'jg-num__ticket sin-iconos' });
      paso.ticket.forEach(function (r) {
        var cantidad = el('b', { class: 'jg-num__cant', text: r[1] });
        if (!falta && String(r[1]).replace(/\s/g, '') === '?') {
          falta = cantidad;
          cantidad.classList.add('is-falta');
        }
        ticket.appendChild(el('div', { class: 'jg-num__fila' }, [
          el('span', { class: 'jg-num__concepto', text: r[0] }),
          cantidad
        ]));
      });
    }

    /* ------------------------- El teclado ------------------------- */

    var teclas = {};                // '0'…'9' y 'borrar' → su botón
    var teclado = el('div', { class: 'jg-num__teclado sin-iconos', role: 'group', 'aria-label': 'Teclado de cifras' });

    function tecla(clave, texto, etiqueta) {
      var b = el('button', {
        class: 'jg-num__k' + (clave === 'borrar' ? ' jg-num__k--borrar' : '') + (clave === '0' ? ' jg-num__k--0' : ''),
        type: 'button',
        'aria-label': etiqueta || null,
        onclick: function () { pulsa(clave); }
      }, [el('span', { 'aria-hidden': etiqueta ? 'true' : null, text: texto })]);
      teclas[clave] = b;
      teclado.appendChild(b);
    }
    ['1', '2', '3', '4', '5', '6', '7', '8', '9'].forEach(function (c) { tecla(c, c); });
    tecla('0', '0');
    tecla('borrar', '⌫', 'Borrar');

    /* ------------------------- Escribir y borrar ------------------------- */

    function pinta() {
      var vacio = valor === '';
      marcador.classList.toggle('is-vacio', vacio);
      cifra.textContent = vacio ? '' : bonito(parseInt(valor, 10));
      oculto.textContent = vacio ? 'hueco' : '';
    }

    /* Una tecla, venga del dedo o del teclado de verdad. Lo que cambia se
       anuncia: el marcador cambia sin que el foco se mueva, y quien no ve la
       pantalla no sabría qué número lleva. */
    function pulsa(clave) {
      if (!L.activo() || corregido) return;
      if (clave === 'borrar') {
        if (valor === '') { L.anuncia('No hay nada que borrar.'); return; }
        valor = valor.slice(0, -1);
        if (w.Sound) w.Sound.tap();
        pinta();
        if (valor === '') {
          L.listo(false);           // vacío no se puede comprobar
          L.anuncia('Borrado. Ya no queda nada.');
        } else {
          L.anuncia('Borrado. Queda ' + bonito(parseInt(valor, 10)) + '.');
        }
        return;
      }
      if (valor.length >= tope) { L.anuncia('Ya no caben más cifras.'); return; }
      // Un cero solo se reemplaza: «07» no es un número que nadie escriba.
      valor = (valor === '0') ? clave : valor + clave;
      if (w.Sound) w.Sound.tap();
      pinta();
      L.listo(true, 'Comprobar');
      L.anuncia(bonito(parseInt(valor, 10)));
    }

    /* La tecla que se oprimió en el teclado de verdad se ilumina un instante,
       para que se vea que el teclado de la pantalla y el de la mesa son el
       mismo. Con «reducir movimiento», no. */
    function ilumina(clave) {
      if (L.quieto() || !teclas[clave]) return;
      apaga();
      teclas[clave].classList.add('is-pulsada');
      destello = setTimeout(function () { destello = null; apaga(); }, 140);
    }
    function apaga() {
      if (destello) { clearTimeout(destello); destello = null; }
      UI.qsa('.is-pulsada', teclado).forEach(function (b) { b.classList.remove('is-pulsada'); });
    }

    /* ------------------------- El teclado de verdad -------------------------
       Se escucha en todo el documento y no solo dentro del ejercicio: en
       Safari un clic no le da el foco al botón, y quien teclea después de
       tocar con el ratón tiene el foco en el cuerpo de la página. Pero solo
       se atiende lo que llega al ejercicio, al cuerpo o al pie: lo que se
       teclea en la hoja de la idea, en un aviso o en la ✕ es de ellos. */

    var raiz;                       // el nodo del ejercicio, para saber si la tecla es nuestra

    function esNuestra(blanco) {
      if (!blanco || blanco === d.body || blanco === d.documentElement) return true;
      if (raiz && raiz.contains(blanco)) return true;
      return false;
    }
    function enElPie(blanco) {
      var pie = d.getElementById('lesson-foot');
      return !!(pie && blanco && pie.contains(blanco));
    }

    function alTeclear(e) {
      if (!L.activo() || corregido || tapado) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      var k = e.key, blanco = e.target;

      if (/^[0-9]$/.test(k)) {
        // En el pie también se escribe: ahí solo está «Comprobar», que no usa cifras.
        if (!esNuestra(blanco) && !enElPie(blanco)) return;
        e.preventDefault();
        ilumina(k);
        pulsa(k);
        return;
      }
      if (k === 'Backspace' || k === 'Delete') {
        if (!esNuestra(blanco) && !enElPie(blanco)) return;
        e.preventDefault();         // en algunos navegadores, Retroceso en el cuerpo es «atrás»
        ilumina('borrar');
        pulsa('borrar');
        return;
      }
      if (k === 'Enter') {
        /* En el pie, Intro ya toca «Comprobar» por su cuenta: aquí no se
           repite, o el mismo Intro comprobaría y luego seguiría de largo.
           Dentro del ejercicio Intro comprueba siempre, también parado en una
           tecla de la pantalla: quien teclea las cifras y remata con Intro no
           quiere repetir la última. Para oprimir una tecla con el teclado,
           Espacio. */
        if (!esNuestra(blanco)) return;
        e.preventDefault();
        if (valor === '') { L.anuncia('Todavía no hay número.'); return; }
        L.comprobar();
      }
    }
    d.addEventListener('keydown', alTeclear);

    pinta();

    /* ------------------------- En una pantalla baja -------------------------
       El vecino con su globo mide casi 200 px de alto. Con él, la cuenta, el
       ticket y el teclado no caben encima de «Comprobar» por debajo de unos
       740 px de alto —un iPhone SE tiene 568—, y el teclado se quedaría
       debajo del pie: justo lo que este juego vino a evitar. Ahí el vecino
       sale como avatar, con lo que dice al lado en un globo chico que pinta
       el juego (la lección lo sigue leyendo en voz alta: «Beto dice: …»), y
       la aclaración por defecto no se pinta. Se decide al construir el paso;
       si la pantalla gira a media cuenta, se queda como nació. */
    var corto = false;
    try { corto = !!(w.matchMedia && w.matchMedia('(max-height: 739px)').matches); } catch (e) {}

    /* Dentro del molde videojuego (13.4) el vecino ya está en la escena y su
       frase en la caja de diálogo: el avatar con su globo la repetía y
       empujaba la segunda fila del teclado bajo «Comprobar». Ahí solo se
       quita la aclaración por defecto, como en la pantalla baja de siempre. */
    var enMolde = !!d.querySelector('.vj #lesson-body');
    var cabeza, vecino = null;
    if (corto && enMolde) {
      cabeza = L.cabecera(paso, undefined);
    } else if (corto) {
      cabeza = L.cabecera(paso, undefined, { sinPersonaje: true });
      var cara = L.personaje('avatar');
      if (cara) {
        vecino = el('div', { class: 'jg-num__vecino' }, [
          cara.node,
          paso.dice ? el('div', { class: 'jg-num__dice', html: UI.rich(paso.dice) }) : null
        ]);
      }
    } else {
      cabeza = L.cabecera(paso, 'Toca las cifras para completar la cuenta.');
    }

    raiz = el('div', { class: 'col jg-num' + (corto ? ' jg-num--corto' : '') }, [
      cabeza,
      vecino,
      el('div', { class: 'jg-num__hoja' }, [cuenta, ticket]),
      teclado
    ]);

    return {
      node: raiz,

      /* La cuenta con su hueco y el ticket, en su orden. La consigna, la
         aclaración y lo que dice el vecino ya los lee la lección delante. */
      leer: function () {
        var partes = [];
        var a = String(antes).replace(/\s+/g, ' ').replace(/^ | $/g, '');
        var enPesos = /\$$/.test(a);
        a = a.replace(/\s*\$$/, '').replace(/[\s,;:]+$/, '');
        // Sin el punto final: la frase ya lleva el suyo.
        var b = String(despues).replace(/\s+/g, ' ').replace(/^[\s,;:.]+|[\s,;:.]+$/g, '');
        var frase = [];
        if (/[0-9A-Za-zÀ-ÿ]/.test(a)) frase.push(a);
        frase.push(enPesos ? 'hueco, en pesos' : 'hueco');
        if (/[0-9A-Za-zÀ-ÿ]/.test(b)) frase.push(b);
        partes.push('Cuenta: ' + frase.join(', ') + '.');
        if (paso.ticket && paso.ticket.length) {
          partes.push('Ticket.');
          paso.ticket.forEach(function (r) { partes.push(dichoDe(r[0]) + ': ' + dichoDe(r[1]) + '.'); });
        }
        if (valor !== '') partes.push('Llevas escrito ' + bonito(parseInt(valor, 10)) + '.');
        return partes;
      },

      /* Ni L.listo ni nada: el teclado de verdad se suelta aquí, y el
         destello, si quedaba uno. */
      salir: function () {
        d.removeEventListener('keydown', alTeclear);
        apaga();
      },

      /* No hay reloj ni micrófono, pero el teclado de verdad escucha en todo
         el documento: mientras algo tapa el ejercicio, no escribe detrás. */
      pausa: function (si) { tapado = !!si; },

      check: function () {
        if (valor === '') return null;
        var n = parseInt(valor, 10);
        var ok = Math.abs(n - respuesta) <= tolera + 1e-9;
        var estaba = d.activeElement;
        corregido = true;
        apaga();

        Object.keys(teclas).forEach(function (k) { teclas[k].disabled = true; });
        marcador.classList.add(ok ? 'is-ok' : 'is-ko');
        marca.textContent = ok ? '✓' : '✕';
        // Lo que tocó, con una palabra además del color; y si no era, cuál era.
        oculto.textContent = ok ? '. Es lo que escribiste, y está bien.'
                                : '. Es lo que escribiste, y no era. Era ' + bonito(respuesta) + '.';
        if (!ok) {
          marcador.parentNode.insertBefore(el('span', { class: 'jg-num__era', 'aria-hidden': 'true' }, [
            el('span', { class: 'jg-num__marca', text: '✓' }),
            el('span', { text: bonito(respuesta) })
          ]), marcador.nextSibling);
        }
        // El ticket se completa: el renglón que faltaba ya tiene su número.
        if (falta) {
          falta.textContent = bonito(ok ? n : respuesta);
          falta.classList.remove('is-falta');
          falta.classList.add('is-ok');
        }

        /* Si el foco estaba en una tecla, al apagarse se perdería en el
           cuerpo de la página: se queda en la cuenta, que es donde está la
           corrección, y el siguiente Tab llega al pie. */
        if (estaba && teclado.contains(estaba)) {
          try { cuenta.focus({ preventScroll: true }); } catch (e) {}
        }
        return { ok: ok };
      }
    };
  });
})(window, document);
