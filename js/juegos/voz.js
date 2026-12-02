/* ==========================================================================
   DILO EN VOZ ALTA — una frase de venta, dicha con la boca y no con el dedo.

   Cada parte de la frase (lo que va entre corchetes en los datos) se
   enciende cuando el teléfono oye una de sus palabras de `oye`. Cuando se
   encienden todas, ya se dijo. Si el teléfono no sabe escuchar, no hay
   permiso, no hay red o no hay micrófono, el juego no se queja: se vuelve
   «dila y toca *Ya la dije*». Y siempre se puede decir «No puedo hablar
   ahora».

   Aquí no se falla. Se registra con `sinVida` y `sinNota` y solo entrega dos
   cosas: `{ ok: true }` (ya la dijo) o `{ saltado: true }` (no podía hablar).
   Quien no puede hablar no pierde nada: ni vida, ni puntos, ni el
   «¡Perfecto!» (docs/plan-lecciones-juego.md, 1.2 y la tanda B, «voz, con
   cuidado»).

   Escucha con js/core/dictado.js. Lo que hay que saber de él, y por qué
   este archivo es más cuidadoso de lo que parece:
     · `Dictado` no compara nada: entrega texto, con mayúscula y punto. La
       comparación —sin acentos ni mayúsculas— es de aquí.
     · `cancelar()` corta sin avisar: después ya no llega nada, ni siquiera
       `onTexto`. Y el `onend` de la sesión cortada llega más tarde y trabaja
       sobre las variables del módulo: si para entonces ya hay otra sesión
       abierta, la cierra. Por eso, tras un `cancelar()`, no se reabre antes
       de 300 ms.
     · Para cortar una escucha a propósito se usa `parar()`, que sí entrega
       lo oído, y no se vuelve a abrir hasta recibir `onTexto`: es la señal
       de que la sesión anterior terminó del todo. `Dictado.activo()` no sirve
       de garantía: tras `cancelar()` ya dice que no aunque la sesión vieja
       siga cerrándose.
     · Si nadie habla, `Dictado` puede tardar hasta un minuto en cerrar solo.
       Aquí no se queda nadie «escuchando» para siempre: hay un reloj propio.

   `Dictado` se busca al pintar y al tocar, nunca al cargarse este archivo:
   así un teléfono sin él sale con su alternativa, y el banco de pruebas
   puede ponerle uno de mentira.

   Los datos del paso:
     frase  'Le vendo a [dueños de perros grandes] que necesitan [...] …'
     oye    [['perros'], ['placas'], ['adiestramiento', 'grupos']]
            una lista por parte, en el mismo orden que los corchetes
   ========================================================================== */
(function (w, d) {
  'use strict';
  if (!w.Juegos || !w.UI) return;        // esta carga trae un lesson.js sin registro: no hay nada que hacer
  var UI = w.UI, el = UI.el;

  var SIN_VOZ = 8000;    // abrió el micrófono y no se oye nada: se cierra solo
  var TOPE = 30000;      // una frase de 22 palabras no lleva más que esto
  var CIERRE = 2500;     // tras parar(), lo que se espera a que llegue onTexto
  var REABRE = 300;      // tras cancelar(), lo que se espera para volver a abrir

  var SIN_MICRO = 'Dila en voz alta y toca «Ya la dije».';

  /* El mismo texto, sin acentos, sin mayúsculas y sin signos: «Sábado.» y
     «sabado» tienen que ser lo mismo. La ñ se queda: «año» no es «ano». */
  var ACENTOS = { 'á': 'a', 'é': 'e', 'í': 'i', 'ó': 'o', 'ú': 'u', 'ü': 'u', 'à': 'a', 'è': 'e', 'ì': 'i', 'ò': 'o', 'ù': 'u' };
  function plano(s) {
    return ' ' + String(s == null ? '' : s).toLowerCase()
      .replace(/[áéíóúüàèìòù]/g, function (c) { return ACENTOS[c]; })
      .replace(/[^a-z0-9ñ]+/g, ' ')
      .replace(/^ +| +$/g, '') + ' ';
  }

  /** La frase en trozos: el texto de en medio y las partes entre corchetes. */
  function trozos(frase) {
    var lista = [], k = 0;
    String(frase || '').split(/\[([^\[\]]+)\]/).forEach(function (t, i) {
      if (i % 2) lista.push({ t: t, parte: k++ });
      else if (t) lista.push({ t: t, parte: -1 });
    });
    return lista;
  }

  /** La frase tal como se dice, sin corchetes. */
  function dicha(frase) {
    return String(frase || '').replace(/[\[\]]/g, '').replace(/\s+/g, ' ').replace(/^ | $/g, '');
  }

  /* El micrófono, dibujado a mano con createElementNS: es un dibujo nuestro,
     pero así no entra nada por innerHTML. */
  function microfono() {
    var NS = 'http://www.w3.org/2000/svg';
    var s = d.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('aria-hidden', 'true');
    s.setAttribute('focusable', 'false');
    s.setAttribute('class', 'jg-voz__ico');
    var p = d.createElementNS(NS, 'path');
    p.setAttribute('fill', 'currentColor');
    p.setAttribute('d', 'M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3Zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-2.08A7 7 0 0 0 19 12h-2Z');
    s.appendChild(p);
    return s;
  }

  w.Juegos.registrar('voz', function (paso, L) {
    var oye = (paso.oye || []).map(function (lista) {
      return (lista || []).map(function (p) { return plano(p).replace(/^ | $/g, ''); })
                          .filter(function (p) { return !!p; });
    });
    var cuantas = oye.length;
    var dichas = oye.map(function () { return false; });

    var estado = '';           // reposo | escuchando | parando | oido | sinmic | hecho | fuera
    var oido = '';             // lo último que entregó el dictado
    var sesion = null;         // la escucha en curso: un objeto nuevo por cada escuchar()
    var abierta = false;       // hay una sesión del Dictado que todavía no terminó
    var libreDesde = 0;        // antes de esta hora no se reabre (300 ms tras un cancelar)
    var relojes = {};

    function Dic() { return w.Dictado || null; }
    function sePuede() {
      var D = Dic();
      try { return !!(D && typeof D.disponible === 'function' && D.disponible()); }
      catch (e) { return false; }
    }

    /* ---------- los relojes: todos con nombre, para poder apagarlos ---------- */
    function reloj(nombre, ms, fn) {
      quita(nombre);
      relojes[nombre] = setTimeout(function () {
        relojes[nombre] = null;
        if (!L.activo()) return;
        fn();
      }, ms);
    }
    function quita(nombre) {
      if (relojes[nombre]) { clearTimeout(relojes[nombre]); relojes[nombre] = null; }
    }
    function quitaTodos() { for (var k in relojes) if (Object.prototype.hasOwnProperty.call(relojes, k)) quita(k); }

    /* ---------- lo que se ve ---------- */

    var partesNodo = [];
    var frase = el('p', { class: 'jg-voz__frase' });
    frase.appendChild(d.createTextNode('«'));
    trozos(paso.frase).forEach(function (tr) {
      if (tr.parte < 0) { frase.appendChild(d.createTextNode(tr.t)); return; }
      var n = el('span', { class: 'jg-voz__parte' }, [
        el('span', { class: 'jg-voz__parte-t', text: tr.t }),
        // Aquí cae la marca: ✓ además del color, y una palabra para quien no ve.
        el('span', { class: 'jg-voz__marca', 'aria-hidden': 'true' })
      ]);
      partesNodo[tr.parte] = n;
      frase.appendChild(n);
    });
    frase.appendChild(d.createTextNode('»'));

    // Las ondas son adorno: solo dicen «te estoy oyendo» a quien ve la pantalla.
    var ondas = el('div', { class: 'jg-voz__ondas', 'aria-hidden': 'true' },
      [el('i'), el('i'), el('i'), el('i'), el('i')]);

    var oidoNodo = el('p', { class: 'jg-voz__oido', hidden: true });

    var micEtiqueta = el('span', { class: 'jg-voz__mic-t', text: 'Toca y dila' });
    var mic = el('button', { class: 'jg-voz__mic', type: 'button', onclick: alMicro }, [microfono(), micEtiqueta]);

    var ya = el('button', { class: 'btn btn--block jg-voz__ya', type: 'button', hidden: true, onclick: yaLaDije },
      [el('span', { class: 'jg-voz__ya-t', text: 'Ya la dije' })]);

    /* «No puedo hablar ahora» es un botón de verdad y de 44 px como poco. En la
       maqueta era un texto suelto que no se podía tocar con el teclado. */
    var no = el('button', { class: 'btn btn--flat btn--block jg-voz__no', type: 'button', onclick: noPuedo },
      [el('span', { text: 'No puedo hablar ahora' })]);

    var zona = el('div', { class: 'jg-voz__zona' }, [frase, ondas, oidoNodo, mic, ya, no]);

    function botones() { return [mic, ya, no]; }

    /** Pinta un estado. Si el foco estaba en un botón que se va, pasa al
        primero que se queda: quien usa teclado no se queda parado en nada. */
    function pinta(e) {
      var foco = d.activeElement;
      var teniaFoco = !!foco && zona.contains(foco);
      estado = e;

      zona.setAttribute('data-estado', e);
      if (e === 'hecho') {
        /* Ya está dicha o saltada: queda la frase con lo que se encendió, y
           nada que tocar. El foco no se pierde: con el veredicto la lección
           lo lleva al pie. */
        botones().forEach(function (b) { b.disabled = true; b.hidden = true; });
        ondas.classList.remove('is-on');
        oidoNodo.hidden = true;
        return;
      }

      mic.hidden = e === 'sinmic';
      mic.classList.toggle('is-on', e === 'escuchando');
      mic.setAttribute('aria-pressed', e === 'escuchando' ? 'true' : 'false');
      micEtiqueta.textContent = e === 'escuchando' ? 'Ya terminé'
                              : e === 'parando' ? 'Un momento…'
                              : e === 'oido' ? 'Otra vez' : 'Toca y dila';
      /* Mientras se cierra la escucha anterior el micrófono no se puede
         reabrir. Se apaga con aria-disabled y no con disabled: un botón
         desactivado pierde el foco, y quien llegó ahí con el teclado se
         quedaría sin saber dónde está. */
      var espera = e === 'parando' || (Date.now() < libreDesde);
      if (espera) mic.setAttribute('aria-disabled', 'true'); else mic.removeAttribute('aria-disabled');
      if (Date.now() < libreDesde) reloj('libre', libreDesde - Date.now() + 10, function () { pinta(estado); });

      ya.hidden = !(e === 'oido' || e === 'sinmic');
      ya.classList.toggle('btn--blue', e === 'sinmic');
      ya.classList.toggle('btn--ghost', e !== 'sinmic');
      ya.querySelector('.jg-voz__ya-t').textContent = e === 'sinmic' ? 'Ya la dije en voz alta' : 'Ya la dije';

      oidoNodo.hidden = e !== 'oido';
      ondas.classList.toggle('is-on', e === 'escuchando');

      if (teniaFoco && (foco.hidden || foco.disabled || !zona.contains(foco))) {
        var siguiente = botones().filter(function (b) { return !b.hidden && !b.disabled; })[0];
        if (siguiente) { try { siguiente.focus({ preventScroll: true }); } catch (er) {} }
      }
    }

    /* ---------- lo que se oye ---------- */

    /** Enciende las partes que ya se oyeron. Devuelve cuántas se encendieron ahora. */
    function compara(texto) {
      var t = plano(texto), nuevas = 0;
      oye.forEach(function (palabras, k) {
        if (dichas[k]) return;
        var si = palabras.some(function (p) { return t.indexOf(p) >= 0; });
        if (!si) return;
        dichas[k] = true;
        nuevas++;
        var n = partesNodo[k];
        if (n) {
          n.classList.add('is-ok');
          n.querySelector('.jg-voz__marca').textContent = '✓';
          n.appendChild(el('span', { class: 'sr-only', text: ' (dicha)' }));
        }
      });
      return nuevas;
    }
    function todas() { return dichas.every(function (x) { return x; }); }
    function encendidas() { return dichas.filter(function (x) { return x; }).length; }

    /* ---------- el micrófono ---------- */

    function alMicro() {
      if (!L.activo()) return;
      if (estado === 'escuchando') return termina();
      if (estado !== 'reposo' && estado !== 'oido') return;
      if (abierta || Date.now() < libreDesde) return;      // la sesión anterior todavía se está cerrando
      abre();
    }

    function abre() {
      var D = Dic();
      if (!sePuede()) return sinMicro();
      /* Primero se calla la app: puede estar leyendo el paso en voz alta, y
         el micrófono se oiría a sí misma. */
      if (w.Speech && w.Speech.supported && w.Speech.supported()) w.Speech.stop();

      var yo = { fallo: false };
      sesion = yo;
      var arranco = false;
      try {
        arranco = D.escuchar({
          onParcial: function (t) {
            if (sesion !== yo || !L.activo()) return;
            oido = String(t || '');
            reloj('sinVoz', SIN_VOZ, termina);           // se oye algo: el reloj de silencio vuelve a empezar
            compara(oido);
            if (todas()) acierta();
          },
          onTexto: function (t) {
            if (sesion !== yo) return;
            cerro(String(t || ''));
          },
          onFallo: function () {
            if (sesion !== yo) return;
            yo.fallo = true;
            /* Sin permiso, sin red, sin micrófono: nadie tiene la culpa de su
               teléfono. Se corta lo que quede abierto y se ofrece decirla
               sin que nadie escuche. Sin mensaje de error. */
            cierraMicro();
            if (L.activo() && estado !== 'hecho') sinMicro(true);
          }
        });
      } catch (e) { arranco = false; }
      if (!arranco) { sesion = null; return sinMicro(true); }

      abierta = true;
      pinta('escuchando');
      /* Ni el reloj de silencio ni el tope son de adorno: sin ellos, alguien
         que abre el micrófono y no dice nada lo deja abierto un minuto. */
      reloj('sinVoz', SIN_VOZ, termina);
      reloj('tope', TOPE, termina);
    }

    /** Terminar de hablar: se pide lo oído y se espera a que llegue. */
    function termina() {
      if (estado !== 'escuchando') return;
      quita('sinVoz'); quita('tope');
      pinta('parando');
      var D = Dic();
      try { if (D) D.parar(); } catch (e) { /* abajo se corta igual */ }
      /* Si onTexto no llega —un navegador que no avisa al cerrar—, se corta a
         mano y se enseña lo que se alcanzó a oír. */
      reloj('cierre', CIERRE, function () {
        if (estado !== 'parando') return;
        cierraMicro();
        muestraLoOido();
      });
    }

    /** Llegó onTexto: la sesión terminó del todo y ya se puede reabrir. */
    function cerro(texto) {
      abierta = false;
      sesion = null;
      quita('sinVoz'); quita('tope'); quita('cierre');
      if (!L.activo() || (estado !== 'escuchando' && estado !== 'parando')) return;
      if (texto) oido = texto;
      compara(oido);
      if (todas()) return acierta();
      muestraLoOido();
    }

    /** «Te escuché esto», y los tres botones: «Otra vez», «Ya la dije» y «No puedo». */
    function muestraLoOido() {
      UI.clear(oidoNodo);
      var limpio = oido.replace(/\s+/g, ' ').replace(/^ | $/g, '');
      if (limpio) {
        oidoNodo.appendChild(el('span', { class: 'jg-voz__oido-r', text: 'Te escuché esto:' }));
        oidoNodo.appendChild(el('span', { class: 'jg-voz__oido-t', text: '«' + limpio + '»' }));
      } else {
        oidoNodo.appendChild(el('span', { class: 'jg-voz__oido-r', text: 'No alcancé a oír nada.' }));
      }
      pinta('oido');
      var faltan = cuantas - encendidas();
      /* Se dice ahora y no mientras escuchaba: el lector de pantalla y la voz
         de la app hablando con el micrófono abierto se oirían a sí mismos. */
      var dicho = (limpio ? 'Te escuché esto: ' + limpio.replace(/[.!?…]+$/, '') + '.' : 'No alcancé a oír nada.') + ' ' +
                  (faltan === 1 ? 'Falta una parte.' : 'Faltan ' + faltan + ' partes.');
      L.anuncia(dicho);
      L.lee(dicho);
    }

    /** Corta el micrófono, si está abierto, sin esperar nada de él. */
    function cierraMicro() {
      quita('sinVoz'); quita('tope'); quita('cierre');
      if (!abierta) { sesion = null; return; }
      abierta = false;
      sesion = null;
      libreDesde = Date.now() + REABRE;
      var D = Dic();
      try { if (D) D.cancelar(); } catch (e) { /* ya estaba cerrado */ }
    }

    /** El teléfono no puede escuchar: «dila y toca Ya la dije». */
    function sinMicro(aMedias) {
      pinta('sinmic');
      /* La aclaración de la cabecera decía «toca el micrófono», y ya no hay.
         Se cambia la de este juego; si el paso trae la suya, manda esa. */
      var aclara = !paso.sub && cab ? cab.querySelector('.q-sub') : null;
      if (aclara) aclara.textContent = SIN_MICRO;
      // Se dice qué cambió, sin decir qué falló: solo qué hacer ahora.
      if (aMedias) L.anuncia('Dila en voz alta y toca «Ya la dije en voz alta».');
    }

    /* ---------- cómo termina ---------- */

    function acierta() {
      // El micrófono se cierra antes del veredicto: el pie se lee en voz alta.
      cierraMicro();
      pinta('hecho');
      L.resolver({ ok: true });
    }

    function yaLaDije() {
      if (!L.activo() || (estado !== 'oido' && estado !== 'sinmic')) return;
      cierraMicro();
      pinta('hecho');
      L.resolver({ ok: true });
    }

    function noPuedo() {
      if (!L.activo() || estado === 'hecho') return;
      cierraMicro();
      pinta('hecho');
      L.resolver({ saltado: true });
    }

    pinta(sePuede() ? 'reposo' : 'sinmic');
    var cab = L.cabecera(paso, estado === 'sinmic' ? SIN_MICRO : 'Toca el micrófono y dila en voz alta.');

    return {
      node: el('div', { class: 'col jg-voz' }, [
        cab,
        zona
      ]),
      sinBoton: true,                      // no hay «Comprobar»: avisa con L.resolver()

      // La frase entera, sin corchetes: decirla es justo lo que se pide.
      leer: function () { return ['Tu frase: ' + dicha(paso.frase)]; },

      /* Algo tapa el juego o la app se fue al fondo. Si estaba escuchando, el
         micrófono se cierra (Dictado ya lo corta solo al ocultarse la página,
         y al cortar no avisa) y la pantalla vuelve a su reposo, con sus tres
         botones. Al destaparse no se reabre solo: abrir el micrófono pide un
         toque, y en el iPhone, además, tiene que nacer de un toque. */
      pausa: function (si) {
        if (!si) return;
        if (estado !== 'escuchando' && estado !== 'parando') return;
        cierraMicro();
        UI.clear(oidoNodo);
        oidoNodo.appendChild(el('span', { class: 'jg-voz__oido-r',
          text: encendidas() ? 'Ya llevas ' + encendidas() + ' de ' + cuantas + '. Dila otra vez cuando quieras.' : 'Dila cuando quieras.' }));
        pinta('oido');
      },

      // Al cambiar de paso, al salir y al terminar: ni un reloj ni un micrófono abiertos.
      salir: function () {
        quitaTodos();
        if (abierta) {
          abierta = false;
          sesion = null;
          try { var D = Dic(); if (D) D.cancelar(); } catch (e) {}
        }
        estado = 'fuera';
      }
    };
  }, { sinVida: true, sinNota: true });
})(window, document);
