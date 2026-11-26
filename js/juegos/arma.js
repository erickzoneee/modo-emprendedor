/* ==========================================================================
   ARMA LA RESPUESTA — un vecino reclama y se le contesta con fichas.

   Abajo, el banco: las fichas revueltas, y entre ellas algunas trampa («ni
   modo», «barato»). Arriba, el renglón: lo que se va armando. Tocar una
   ficha del banco la sube al renglón; tocarla en el renglón la regresa al
   banco, a su mismo lugar. Las dos son botones: se juega con el dedo, con
   el teclado o con el lector de pantalla, y no hay nada que arrastrar.

   Como en todo juego, lo que cuesta —la vida, la nota, los puntos, si
   regresa al final— lo decide la lección (docs/plan-lecciones-juego.md,
   sección 3). Y no hay ni una frase de contenido aquí: lo que dice el
   vecino y lo que explica Chispa llegan en `paso.siAcierta` y
   `paso.siFalla`.

   Los datos del paso:
     fichas   ['Es', 'de', …]   en el orden correcto
     trampas  ['ni modo', …]    opcional: fichas que no van
     tambien  [[ … ], …]        opcional: otros órdenes que también valen
   ========================================================================== */
(function (w) {
  'use strict';
  if (!w.Juegos || !w.UI) return;        // esta carga trae un lesson.js sin registro: no hay nada que hacer
  var UI = w.UI, el = UI.el;

  // Para comparar órdenes: un separador que ninguna ficha va a traer.
  var SEP = '\u0001';

  w.Juegos.registrar('arma', function (paso, L) {
    var buenas = paso.fichas.map(String);
    var trampas = (paso.trampas || []).map(String);
    var validas = [buenas].concat(paso.tambien || []).map(function (o) { return o.map(String).join(SEP); });

    /* Las fichas del banco son una copia barajada: `paso` es de solo lectura,
       y regresa al final con otra semilla. Cada una se reconoce por su lugar
       en el banco, no por su texto: dos fichas pueden decir lo mismo. */
    var fichas = UI.shuffle(
      buenas.map(function (t) { return { t: t, trampa: false }; })
        .concat(trampas.map(function (t) { return { t: t, trampa: true }; })),
      L.semilla());

    /* Si al barajar las buenas quedaron en su orden, el banco ya diría la
       respuesta leído de izquierda a derecha. Se cambian de sitio las dos
       primeras buenas que digan distinto. */
    (function () {
      var pos = [];
      fichas.forEach(function (f, i) { if (!f.trampa) pos.push(i); });
      var enOrden = pos.map(function (i) { return fichas[i].t; }).join(SEP) === buenas.join(SEP);
      for (var k = 1; enOrden && k < pos.length; k++) {
        if (fichas[pos[k]].t === fichas[pos[0]].t) continue;
        var x = fichas[pos[0]]; fichas[pos[0]] = fichas[pos[k]]; fichas[pos[k]] = x;
        return;
      }
    })();

    var puestas = [];                    // lugares en el banco, en el orden del renglón
    var descartadas = {};                // las que quitó una pista
    var corregido = false;

    /* `sin-iconos`: una ficha es una palabra de la respuesta, y la app no
       tiene por qué cambiarle nada por un dibujo. */
    var renglon = el('div', { class: 'jg-arma__renglon sin-iconos', role: 'group', 'aria-label': 'Tu respuesta' });
    var banco = el('div', { class: 'jg-arma__banco sin-iconos', role: 'group', 'aria-label': 'Fichas' });
    var era = el('div', { class: 'jg-arma__era sin-iconos', hidden: true });

    var enBanco = fichas.map(function (f, i) {
      var b = el('button', {
        class: 'jg-ficha', type: 'button', data: { t: f.t },
        onclick: function () { pon(i); }
      }, [el('span', { text: f.t })]);
      banco.appendChild(b);
      return b;
    });

    function textos(lugares) { return lugares.map(function (i) { return fichas[i].t; }); }
    function va() {
      return puestas.length ? 'Va así: ' + textos(puestas).join(' ') + '.' : 'Tu respuesta quedó vacía.';
    }

    /** El renglón se pinta entero cada vez: son pocas fichas, y así cada
        botón dice bien su lugar. */
    function pinta() {
      UI.clear(renglon);
      puestas.forEach(function (i, lugar) {
        renglon.appendChild(el('button', {
          class: 'jg-ficha', type: 'button', data: { t: fichas[i].t },
          'aria-label': 'Quitar: ' + fichas[i].t + ' (lugar ' + (lugar + 1) + ')',
          onclick: function () { quita(lugar); }
        }, [el('span', { text: fichas[i].t })]));
      });
      // Vacío no se ve nada —el renglón es la hoja rayada—, pero se oye.
      if (!puestas.length) renglon.appendChild(el('span', { class: 'sr-only', text: 'Vacía. Toca las fichas de abajo.' }));
      enBanco.forEach(function (b, i) {
        var usada = puestas.indexOf(i) >= 0;
        // Deja su hueco: el banco no se reacomoda y cada ficha regresa a su sitio.
        b.classList.toggle('is-hueco', usada);
        b.disabled = usada || !!descartadas[i] || corregido;
      });
      L.listo(puestas.length > 0, 'Comprobar');
    }

    /** El foco se queda en el banco: la ficha que se tocó ya no está ahí. */
    function enfocaBanco(desde) {
      var orden = [];
      for (var k = desde + 1; k < enBanco.length; k++) orden.push(k);
      for (k = desde - 1; k >= 0; k--) orden.push(k);
      for (k = 0; k < orden.length; k++) {
        if (!enBanco[orden[k]].disabled) { enfoca(enBanco[orden[k]]); return; }
      }
      // Ya no queda nada en el banco: el foco va a la última del renglón.
      var ultima = renglon.lastElementChild;
      if (ultima && ultima.tagName === 'BUTTON') enfoca(ultima);
    }
    function enfoca(n) { try { n.focus({ preventScroll: true }); } catch (e) {} }

    function pon(i) {
      if (!L.activo() || puestas.indexOf(i) >= 0 || descartadas[i]) return;
      w.Sound.select();
      puestas.push(i);
      var tenia = w.document.activeElement === enBanco[i];
      pinta();
      if (tenia) enfocaBanco(i);
      L.anuncia('Pones «' + fichas[i].t + '». ' + va());
    }

    function quita(lugar) {
      if (!L.activo()) return;
      w.Sound.tap();
      var i = puestas.splice(lugar, 1)[0];
      pinta();
      // El botón que tenía el foco ya no existe: se va con la ficha, al banco.
      enfoca(enBanco[i]);
      L.anuncia('Quitas «' + fichas[i].t + '». ' + va());
    }

    /** La corrección de una ficha o del renglón: la marca que se ve y la palabra que se oye. */
    function marca(signo, dicho) {
      return [el('span', { class: 'jg-arma__marca', 'aria-hidden': 'true', text: signo }),
              el('span', { class: 'sr-only', text: dicho })];
    }

    pinta();

    return {
      node: el('div', { class: 'col' }, [
        L.cabecera(paso, trampas.length ? 'Toca las fichas en orden. Sobran algunas.' : 'Toca las fichas en orden.'),
        el('div', { class: 'jg-arma' }, [renglon, era, banco])
      ]),

      /* Las fichas como están en el banco, revueltas. Leerlas de los datos,
         que están escritas en el orden correcto, sería cantar la respuesta.
         Si ya hay algo armado se dice primero: eso es de quien juega. */
      leer: function () {
        var partes = [];
        if (puestas.length) partes.push('Tu respuesta va así: ' + textos(puestas).join(' ') + '.');
        var quedan = [];
        enBanco.forEach(function (b, i) { if (puestas.indexOf(i) < 0 && !descartadas[i]) quedan.push(fichas[i].t); });
        if (quedan.length === 1) partes.push('Queda una ficha:');
        else if (quedan.length) partes.push((puestas.length ? 'Quedan ' : '') + quedan.length + ' fichas, revueltas:');
        return partes.concat(quedan);
      },

      /* La pista descarta una ficha trampa: primero una que siga en el banco;
         si todas las que quedan ya están puestas, la saca del renglón. Sin
         trampas no hay pista, y el 💡 no sale. */
      hint: trampas.length ? function () {
        var cual = -1;
        fichas.forEach(function (f, i) {
          if (!f.trampa || descartadas[i]) return;
          if (cual < 0 || (puestas.indexOf(cual) >= 0 && puestas.indexOf(i) < 0)) cual = i;
        });
        if (cual < 0) return false;
        var lugar = puestas.indexOf(cual);
        if (lugar >= 0) puestas.splice(lugar, 1);
        descartadas[cual] = true;
        enBanco[cual].classList.add('is-dim');
        enBanco[cual].setAttribute('aria-label', fichas[cual].t + ' (no va)');
        pinta();
        L.anuncia('«' + fichas[cual].t + '» no va.' + (lugar >= 0 ? ' Salió de tu respuesta. ' + va() : ''));
        return true;
      } : undefined,

      check: function () {
        if (!puestas.length) return null;
        var ok = validas.indexOf(textos(puestas).join(SEP)) >= 0;
        corregido = true;

        /* Corregido, ya no hay nada que quitar: el renglón deja de ser
           botones y se pinta de verde o de rojo, con su marca. */
        UI.clear(renglon);
        puestas.forEach(function (i) {
          renglon.appendChild(el('span', { class: 'jg-ficha ' + (ok ? 'is-ok' : 'is-ko') }, [el('span', { text: fichas[i].t })]));
        });
        var fin = marca(ok ? '✓' : '✕', ok ? 'Así es.' : 'Así no era.');
        renglon.appendChild(fin[0]);
        renglon.appendChild(fin[1]);

        /* Si no era, debajo queda cómo era. En una pantalla corta el pie lo
           tapa, y por eso `siFalla.explica` empieza por la respuesta. */
        if (!ok) {
          UI.clear(era);
          era.appendChild(el('span', { class: 'jg-arma__era-t', text: 'Así queda:' }));
          buenas.forEach(function (t) { era.appendChild(el('span', { class: 'jg-ficha is-ok' }, [el('span', { text: t })])); });
          era.hidden = false;
        }

        enBanco.forEach(function (b) {
          b.disabled = true;
          b.classList.add('is-dim');
        });

        var res = { ok: ok, explain: paso.explain };
        /* Una lección convertida trae su «Era …» en `siFalla.explica`. Si un
           paso no lo trae, la corrección se dice aquí, para que no dependa de
           ver la pantalla. */
        if (!ok && !(paso.siFalla && paso.siFalla.explica)) res.nota = 'Así queda: «' + buenas.join(' ') + '».';
        return res;
      }
    };
  });
})(window);
