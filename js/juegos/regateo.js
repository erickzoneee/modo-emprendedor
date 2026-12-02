/* ==========================================================================
   EL REGATEO — se mueve un deslizador y el vecino reacciona en vivo.

   Es una variante del `slider` de siempre: trae todos sus campos (min, max,
   step, value, unit, best, bands) y le añade un vecino que cambia de cara
   según la banda en la que esté el valor. Es el teléfono 7 de la maqueta
   aprobada (lab/juegos.html), con las mejoras del plan
   (docs/plan-lecciones-juego.md, 4.4 y la fila «regateo» de la tanda B):

     · Se juega sin arrastrar. «−» y «+» de 44 px mueven un `step`, las
       flechas del teclado también, y el pulgar mide 44 px en su hoja
       (css/juegos.css, bajo «JUEGO «regateo»»). Arrastrar queda como extra.
     · El vecino solo cambia de momento al cambiar de banda, no en cada
       paso, y ese cambio se anuncia: quien no ve la pantalla no ve que Don
       Ramiro se rió.
     · Lo que se explica es el `msg` de la banda en la que se propuso, y por
       eso el resultado va con `propio: true`: manda sobre `siAcierta` y
       `siFalla`. Cada banda dice lo suyo y una sola explicación diría algo
       falso en alguna.

   Como el molde (js/juegos/error.js), aquí no hay ni una frase de
   contenido: todo lo que dicen el vecino y Chispa llega en las bandas. Lo
   que sí pone el juego son {valor} y {cuenta} dentro del `msg`, que salen
   de la posición en la que se propuso.

   Los datos del paso, además de los del slider:
     bands[i].momento  con qué cara mira el vecino mientras el valor está ahí
     bands[i].dice     lo que dice mientras tanto, en su globo
     bands[i].cita     lo que dice al proponer en esa banda
     cuenta            opcional. Una de dos:
                         { de: 6000, etiqueta: 'Te deja hoy' }
                           el valor es un porcentaje de `de`: {cuenta} es
                           de × valor ÷ 100 (el anticipo de n1-07)
                         { precio: 50, costo: 30, piezas: 50, pieza: 'frasco' }
                           el valor es el descuento por pieza: se ve el
                           precio que queda y lo que queda de ganancia en
                           cada una; {cuenta} es esa ganancia por todas las
                           piezas (el regateo de la maqueta)
     boton             el texto del botón del pie («Proponer», «Ofrecer»)
   ========================================================================== */
(function (w) {
  'use strict';
  if (!w.Juegos || !w.UI) return;        // esta carga trae un lesson.js sin registro: no hay nada que hacer
  var UI = w.UI, el = UI.el;

  w.Juegos.registrar('regateo', function (paso, L) {
    var fmtVal = L.util.fmtVal, bandFor = L.util.bandFor;
    var cuenta = paso.cuenta || null;
    var dePrecio = !!(cuenta && typeof cuenta.precio === 'number');
    var deTotal = !!(cuenta && !dePrecio && typeof cuenta.de === 'number');
    var nombre = (w.Elenco && w.Elenco.nombre) ? w.Elenco.nombre(paso.quien) : '';

    var val = paso.value;
    /* La banda a la que ya reaccionó el vecino. Nace vacía: hasta que alguien
       mueve el deslizador se ve la frase de apertura y el vecino en reposo,
       aunque el valor de salida ya caiga en una banda. */
    var vista = null;
    var cerrado = false;

    /* ---------- las cuentas ---------- */

    function redondea(n) { return Math.round(n * 100) / 100; }

    /** Lo que se ve en la columna de la derecha y lo que vale {cuenta}. */
    function laCuenta(v) {
      if (deTotal) return UI.money(redondea(cuenta.de * v / 100));
      if (dePrecio) return UI.money(redondea((cuenta.precio - v - cuenta.costo) * cuenta.piezas));
      return '';
    }
    /* Con precio: lo que se cobra por pieza y lo que queda en cada una. */
    function precioQueda(v) { return UI.money(redondea(cuenta.precio - v)); }
    function gananciaQueda(v) { return UI.money(redondea(cuenta.precio - v - cuenta.costo)); }

    /** El `msg` de la banda con {valor} y {cuenta} ya puestos. */
    function explicacion(b, v) {
      return String((b && b.msg) || '')
        .split('{valor}').join(fmtVal(v, paso.unit))
        .split('{cuenta}').join(laCuenta(v));
    }

    /* ---------- lo que se ve ---------- */

    var vecino = L.personaje('globo');

    var numIzq = el('b', { class: 'jg-regateo__cifra' });
    var numDer = el('b', { class: 'jg-regateo__cifra' });
    var columnas;
    if (dePrecio) {
      columnas = [
        el('div', { class: 'jg-regateo__num' }, [el('small', { text: 'Precio por ' + cuenta.pieza }), numIzq]),
        el('div', { class: 'jg-regateo__num' }, [el('small', { text: 'Te queda' }), numDer])
      ];
    } else if (deTotal) {
      columnas = [
        el('div', { class: 'jg-regateo__num' }, [el('small', { text: 'Pides' }), numIzq]),
        el('div', { class: 'jg-regateo__num' }, [el('small', { text: cuenta.etiqueta }), numDer])
      ];
    } else {
      columnas = [el('div', { class: 'jg-regateo__num jg-regateo__num--solo' }, [numIzq])];
    }

    var bandaT = el('span', { class: 'jg-regateo__banda-t' });
    var bandaMarca = el('span', { class: 'jg-regateo__marca', 'aria-hidden': 'true' });
    var banda = el('div', { class: 'jg-regateo__banda' }, [bandaMarca, bandaT]);

    /* Reutiliza el `.range` de la app: la pista y el color son los de
       siempre, y en su hoja el pulgar crece a 44 px. */
    var input = el('input', {
      class: 'range jg-regateo__rango', type: 'range',
      min: paso.min, max: paso.max, step: paso.step, value: val,
      'aria-label': paso.q
    });

    var menos = botonDePaso('−', 'Bajar ' + fmtVal(paso.step, paso.unit), -1);
    var mas = botonDePaso('+', 'Subir ' + fmtVal(paso.step, paso.unit), 1);

    // El termómetro de la maqueta: cuánto te queda de ganancia. Solo con precio.
    var termo = dePrecio ? el('i') : null;

    /* ---------- moverlo ---------- */

    /* «−» y «+»: la forma de moverlo sin arrastrar. Son las clases del
       deslizador de siempre (css/juegos.css las hace de 44 px), para que se
       vean y se toquen igual en las dos. */
    function botonDePaso(signo, nombreBoton, hacia) {
      return el('button', {
        class: 'icon-btn lesson-paso jg-regateo__paso', type: 'button', 'aria-label': nombreBoton, text: signo,
        onclick: function () {
          if (!L.activo() || cerrado) return;
          var antes = input.value;
          if (hacia > 0) input.stepUp(); else input.stepDown();
          if (input.value === antes) return;        // ya estaba en el tope
          w.Sound.tap();
          movido(true);
        }
      });
    }

    input.addEventListener('input', function () {
      if (!L.activo() || cerrado) { input.value = val; return; }
      var antes = val;
      movido(false);
      if (val !== antes) w.Sound.tap();
    });

    /* Intro con el foco en el deslizador es «Proponer», como en un campo de
       texto. Sin esto, quien juega con el teclado tiene que ir a buscar el
       botón del pie. */
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && L.activo() && !cerrado) { e.preventDefault(); L.comprobar(); }
    });

    /**
     * El valor cambió. Lo lleva a la pantalla y, si cambió de banda, hace
     * reaccionar al vecino. `conBoton`: llegó por «−» o «+», y entonces el
     * valor también hay que decirlo (con el deslizador ya lo dice el propio
     * control, por su `aria-valuetext`).
     */
    function movido(conBoton) {
      var b = pinta();
      var dicho = [];
      if (conBoton) dicho.push(valorDicho(b));
      if (b !== vista) {
        vista = b;
        if (vecino) {
          vecino.momento(b.momento);
          vecino.di(b.dice);
          /* El cambio de cara y de frase pasa sin que nadie lo pida: se dice.
             Y si hay lectura automática, también en voz alta. */
          if (b.dice) {
            var suyo = (nombre ? nombre + ': ' : '') + b.dice;
            dicho.push(suyo);
            L.lee([(nombre ? nombre + ' dice: ' : '') + b.dice]);
          }
        }
      }
      if (dicho.length) {
        L.anuncia(dicho.map(function (t) { return /[.!?…]$/.test(t) ? t : t + '.'; }).join(' '));
      }
    }

    /** «30%. Señal de verdad. Te deja hoy: $1,800» */
    function valorDicho(b) {
      var partes = [fmtVal(val, paso.unit)];
      if (b && b.label) partes.push(b.label);
      if (deTotal) partes.push(cuenta.etiqueta + ': ' + laCuenta(val));
      if (dePrecio) partes.push('Precio por ' + cuenta.pieza + ': ' + precioQueda(val) + '. Te queda ' + gananciaQueda(val) + ' en cada uno');
      return partes.join('. ');
    }

    /** Lleva el valor del control a la pantalla. Devuelve su banda. */
    function pinta() {
      val = parseFloat(input.value);
      var b = bandFor(paso, val);
      var tono = 'jg-tono--' + (b && b.tone ? b.tone : 'warn');

      if (dePrecio) {
        numIzq.textContent = precioQueda(val);
        numDer.textContent = gananciaQueda(val);
        var util = cuenta.precio - cuenta.costo;
        var queda = cuenta.precio - val - cuenta.costo;
        termo.style.width = Math.max(0, Math.min(100, util > 0 ? queda / util * 100 : 0)) + '%';
        termo.className = 'jg-regateo__termo-i ' + tono;
      } else if (deTotal) {
        numIzq.textContent = fmtVal(val, paso.unit);
        numDer.textContent = laCuenta(val);
      } else {
        numIzq.textContent = fmtVal(val, paso.unit);
      }
      // La cifra que dice cuánto te deja lleva el color de la banda; la otra, la tinta.
      (deTotal || dePrecio ? numDer : numIzq).className = 'jg-regateo__cifra ' + tono;

      bandaT.textContent = b ? b.label : '';
      banda.className = 'jg-regateo__banda ' + tono;

      input.setAttribute('aria-valuetext', valorDicho(b));
      menos.setAttribute('aria-disabled', String(val <= paso.min));
      mas.setAttribute('aria-disabled', String(val >= paso.max));
      return b;
    }

    var tablero = el('div', { class: 'jg-regateo' }, [
      el('div', { class: 'jg-regateo__nums' }, columnas),
      banda,
      el('div', { class: 'jg-regateo__fila' }, [menos, input, mas]),
      el('div', { class: 'jg-regateo__escala', 'aria-hidden': 'true' }, [
        el('span', { text: fmtVal(paso.min, paso.unit) }),
        el('span', { text: fmtVal(paso.max, paso.unit) })
      ]),
      termo ? el('div', { class: 'jg-regateo__termo', 'aria-hidden': 'true' }, [termo]) : null,
      dePrecio ? el('p', { class: 'jg-regateo__pista', text: 'Cada ' + cuenta.pieza + ' te cuesta ' + UI.money(cuenta.costo) + ' de hacer' }) : null
    ]);

    pinta();

    return {
      // `jg-regateo-juego`: el asa para apretar el juego entero en una pantalla baja (su hoja).
      node: el('div', { class: 'col jg-regateo-juego' }, [
        L.cabecera(paso, 'Muévelo con − y +, o arrástralo.', { sinPersonaje: true }),
        vecino ? vecino.node : null,
        tablero
      ]),
      startEnabled: true,          // el valor de salida ya es una propuesta
      label: paso.boton || undefined,

      /* Lo propio del juego: dónde está el deslizador y cómo se mueve. No se
         leen las bandas: sus nombres dirían cuál es la buena. */
      leer: function () {
        var dicho = ['Deslizador de ' + fmtVal(paso.min, paso.unit) + ' a ' + fmtVal(paso.max, paso.unit) +
                     ', de ' + fmtVal(paso.step, paso.unit) + ' en ' + fmtVal(paso.step, paso.unit) + '.'];
        if (dePrecio) dicho.push('Cada ' + cuenta.pieza + ' te cuesta ' + UI.money(cuenta.costo) + ' de hacer, y lo vendes en ' + UI.money(cuenta.precio) + '.');
        dicho.push('Ahora: ' + valorDicho(bandFor(paso, val)) + '.');
        return dicho;
      },

      check: function () {
        cerrado = true;
        var b = bandFor(paso, val);
        var ok = val >= paso.best[0] && val <= paso.best[1];

        /* Ya no se mueve: lo que se juzgó es lo que se queda en pantalla.
           Con `aria-disabled` y no con `disabled`: quien propuso con Intro
           tiene el foco en el deslizador, y un control apagado lo soltaría
           al principio de la página. Los manejadores ya no hacen nada
           (`cerrado`), y la hoja le quita el dedo. */
        tablero.classList.add('is-cerrado');
        input.setAttribute('aria-disabled', 'true');
        menos.setAttribute('aria-disabled', 'true');
        mas.setAttribute('aria-disabled', 'true');

        // La corrección: el color, una marca y una palabra para quien no ve.
        banda.classList.add(ok ? 'is-ok' : 'is-ko');
        bandaMarca.textContent = ok ? '✓' : '✕';
        banda.appendChild(el('span', { class: 'sr-only', text: ok ? '. Es la buena.' : '. No es la buena.' }));

        var ideal = fmtVal(paso.best[0], paso.unit) + ' a ' + fmtVal(paso.best[1], paso.unit);
        return {
          ok: ok,
          propio: true,
          explain: explicacion(b, val),
          // Lo justo, dicho con palabras: en una pantalla corta el pie tapa el deslizador.
          nota: ok ? undefined : 'Rango ideal: ' + ideal + '.',
          dice: b ? b.cita : undefined,
          /* Si la banda es la buena, el vecino pasa a `acierto` (lo pone la
             lección); si no, se queda en el momento de su banda: Don Ramiro
             se ríe si le regalaste de más y se va si no cediste nada. */
          momento: ok ? undefined : (b ? b.momento : undefined)
        };
      }
    };
  });
})(window);
