/* ==========================================================================
   ENCUENTRA EL ERROR — una frase de la publicación estorba, y hay que tocarla.

   Es además el juego de referencia: el molde de los otros siete. Todo lo que
   sabe de la lección le llega por `L` (docs/plan-lecciones-juego.md, sección
   3), y lo único que hace es decir qué pasó. Lo que cuesta —la vida, la
   nota, los puntos, si regresa al final— lo decide la lección.

   Aquí no hay ni una frase de contenido: lo que dice el vecino y lo que
   explica Chispa llegan en `paso.siAcierta` y `paso.siFalla`, y la lección
   los pinta.

   Los datos del paso:
     frases  [{ t, mal }]   las frases, en su orden; una sola con `mal: true`
     emoji   '👚'           opcional: la «foto» de la publicación
   ========================================================================== */
(function (w) {
  'use strict';
  if (!w.Juegos || !w.UI) return;        // esta carga trae un lesson.js sin registro: no hay nada que hacer
  var UI = w.UI, el = UI.el;

  w.Juegos.registrar('error', function (paso, L) {
    var elegida = -1;
    /* `sin-iconos`: los emojis de una publicación son parte de lo que dice,
       no iconos de la app que haya que redibujar. */
    var lista = el('div', { class: 'jg-post__frases sin-iconos' });

    function botones() { return UI.qsa('.jg-frase', lista); }

    /* Las frases van en su orden y no se barajan, tampoco cuando el ejercicio
       regresa: juntas son un texto que se lee de arriba abajo. */
    paso.frases.forEach(function (f, i) {
      lista.appendChild(el('button', {
        class: 'jg-frase', type: 'button', 'aria-pressed': 'false',
        onclick: function (e) {
          if (!L.activo()) return;
          w.Sound.select();
          elegida = i;
          botones().forEach(function (b) {
            b.classList.remove('is-sel');
            b.setAttribute('aria-pressed', 'false');
          });
          e.currentTarget.classList.add('is-sel');
          e.currentTarget.setAttribute('aria-pressed', 'true');
          L.listo(true, 'Comprobar');
        }
      }, [
        el('span', { class: 'jg-frase__t', text: f.t }),
        // Aquí cae la marca de la corrección: ✓ o ✕, además del color.
        el('span', { class: 'jg-frase__marca', 'aria-hidden': 'true' })
      ]));
    });

    /** La corrección de una frase: la marca que se ve y la palabra que se oye. */
    function marca(boton, signo, dicho) {
      boton.querySelector('.jg-frase__marca').textContent = signo;
      boton.appendChild(el('span', { class: 'sr-only', text: dicho }));
    }

    return {
      node: el('div', { class: 'col' }, [
        L.cabecera(paso, 'Toca la frase que estorba.'),
        el('div', { class: 'jg-post' }, [
          paso.emoji ? el('div', { class: 'jg-post__foto sin-iconos', 'aria-hidden': 'true', text: paso.emoji }) : null,
          lista
        ])
      ]),

      /* Se leen todas, numeradas y en su orden. Ninguna se señala. Sin los
         emojis: en una publicación son adorno, y la voz los leería por su
         nombre («camión de reparto») en mitad de la frase. */
      leer: function () {
        return paso.frases.map(function (f, i) {
          var dicho = String(f.t).replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]|[☀-➿️‍]/g, '');
          return 'Frase ' + (i + 1) + '. ' + dicho.replace(/\s+/g, ' ').replace(/^ | $/g, '');
        });
      },

      // La pista apaga una frase que no era, mientras queden más de dos.
      hint: function () {
        var b = botones();
        var vivas = b.filter(function (x) { return !x.disabled; }).length;
        for (var i = 0; vivas > 2 && i < b.length; i++) {
          if (paso.frases[i].mal || b[i].disabled || i === elegida) continue;
          b[i].disabled = true;
          b[i].classList.add('is-dim');
          return true;
        }
        return false;
      },

      check: function () {
        if (elegida < 0) return null;
        botones().forEach(function (b, i) {
          b.disabled = true;
          b.classList.remove('is-sel');
          if (paso.frases[i].mal) {
            b.classList.add('is-ok');
            marca(b, '✓', i === elegida ? '. Esta era, y es la que tocaste.' : '. Esta era.');
          } else if (i === elegida) {
            b.classList.add('is-ko');
            marca(b, '✕', '. Es la que tocaste, y no era.');
          }
        });
        return { ok: !!paso.frases[elegida].mal };
      }
    };
  });
})(window);
