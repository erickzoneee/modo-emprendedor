/* ==========================================================================
   ELIGE — el ejercicio que habla de tu negocio. Una elección sin respuesta
   mala (docs/plan-lecciones-juego.md, sección 4.5).

   La app no sabe nada de tu negocio como para decirte que te equivocaste;
   lo que sí sabe es preguntarte y apuntarlo. Por eso este juego nunca falla:
   se registra sin vida y sin nota, nunca devuelve `ok: false` y no regresa
   al final. Lo que entrega es la respuesta de Chispa a la opción elegida
   (su `eco`) y, si la opción se apunta, el texto elegido en `guarda`.

   Quién guarda es la lección, no este archivo: aquí no se sabe qué es
   `Venture`. Con `guarda` en el resultado, la lección lo apunta en el
   emprendimiento y su pie dice «Guardado en tu emprendimiento».

   Las fichas del negocio («Piensa en {productoCorto}») ya llegan puestas:
   la lección le pasa a este juego una copia del paso con las palabras de
   quien juega en `q`, `sub` y en el `t` y el `eco` de cada opción.

   Los datos del paso:
     opts    [{ t, eco, guarda }]   las opciones, en su orden. `eco` es lo que
                                    contesta Chispa al elegirla; `guarda: false`,
                                    que esa no se apunta («Todavía no lo sé»)
     guarda  'Mi diferencia'        con qué nombre se apunta (lo lee la lección)
   ========================================================================== */
(function (w) {
  'use strict';
  if (!w.Juegos || !w.UI) return;        // esta carga trae un lesson.js sin registro: no hay nada que hacer
  var UI = w.UI, el = UI.el;

  /* Los dos títulos de reserva, para cuando el paso no trae el suyo en
     `siAcierta.titulo`. Sin ellos hablaría Chispa con los de acertar
     («¡Esa la sacaste tú!»), y aquí no hay nada que sacar: solo se eligió.
     Y si la opción no se apunta, «Anotado» prometería algo que no pasó. */
  var TITULO_SI_GUARDA = 'Anotado';
  var TITULO_SIN_GUARDAR = 'Sin prisa';

  /** Quita los emojis de lo que se lee en voz alta: la voz los diría por su nombre. */
  function sinEmojis(t) {
    return String(t == null ? '' : t)
      .replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]|[☀-➿️‍]/g, '')
      .replace(/\s+/g, ' ').replace(/^ | $/g, '');
  }

  w.Juegos.registrar('elige', function (paso, L) {
    var elegida = -1;
    var lista = el('div', { class: 'jg-elige' });

    function botones() { return UI.qsa('.jg-elige__opt', lista); }

    /* Las opciones van en su orden y no se barajan: no hay una buena que
       esconder, y «Todavía no lo sé» se lee mejor al final, donde la dejó
       quien escribió la lección. */
    paso.opts.forEach(function (o, i) {
      var noSe = o.guarda === false;
      /* Cada opción es una carta gorda del kit (vj-carta, plan 13.4) con el
         circulito en el cuadrito de color; los estados siguen siendo los de
         este juego (is-sel, is-ok, is-dim) y css/juegos.css los viste. */
      lista.appendChild(el('button', {
        class: 'jg-elige__opt vj-carta' + (noSe ? ' jg-elige__opt--nose' : ''),
        type: 'button', 'aria-pressed': 'false',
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
          L.listo(true, 'Listo');
        }
      }, [
        // El circulito de elegir: un dibujo, lo elegido ya lo dice aria-pressed.
        el('span', { class: 'jg-elige__punto', 'aria-hidden': 'true' }),
        el('span', { class: 'jg-elige__t', text: o.t })
      ]));
    });

    return {
      node: el('div', { class: 'col' }, [
        L.cabecera(paso, 'Aquí no hay respuesta mala.'),
        lista
      ]),

      // «Listo» y no «Comprobar»: no hay nada que comprobar. Nace apagado hasta que se elige.
      label: 'Listo',

      /* Se leen todas, numeradas y en su orden. La consigna, la aclaración y
         lo que diga el vecino ya los lee la lección delante. */
      leer: function () {
        var partes = [paso.opts.length + ' opciones.'];
        paso.opts.forEach(function (o, i) { partes.push('Opción ' + (i + 1) + '. ' + sinEmojis(o.t)); });
        return partes;
      },

      check: function () {
        if (elegida < 0) return null;
        var o = paso.opts[elegida];
        var seGuarda = o.guarda !== false;

        /* La elegida se queda marcada, en verde y con ✓, como lo que es: lo
           que se apuntó. Las demás se apagan. Ninguna se pinta de rojo:
           aquí no hay respuesta mala. */
        botones().forEach(function (b, i) {
          b.disabled = true;
          b.classList.remove('is-sel');
          if (i === elegida) {
            b.classList.add('is-ok');
            b.querySelector('.jg-elige__punto').textContent = '✓';
            b.appendChild(el('span', { class: 'sr-only', text: '. Es la que elegiste.' }));
          } else {
            b.classList.add('is-dim');
          }
        });

        /* `propio`: la respuesta de Chispa es la de ESTA opción, y manda
           sobre el `siAcierta.explica` del paso, que queda de respaldo. */
        var res = { ok: true, propio: true, explain: o.eco };
        if (seGuarda) res.guarda = o.t;
        /* El título del juego solo entra si el paso no trae el suyo: con
           `propio`, lo que devuelve el juego mandaría sobre los datos, y el
           título lo decide quien escribe la lección. */
        if (!(paso.siAcierta && paso.siAcierta.titulo)) {
          res.title = seGuarda ? TITULO_SI_GUARDA : TITULO_SIN_GUARDAR;
        }
        return res;
      }
    };
  }, { sinVida: true, sinNota: true });
})(window);
