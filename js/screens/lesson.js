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
      barrio: null,           // la escena del barrio (Barrio.escena): el rincón, el vecino y Chispa
      estampas: {},           // idea de concept.keys → ganada en esta sesión (13.6; no se guarda)
      vuelan: {},             // idea → su estampa va volando a la libreta (la casilla espera)
      racha: 0,               // aciertos seguidos: solo para el letrero «¡Racha ×N!»
      raiz: null
    };

    /* EL MOLDE VIDEOJUEGO (docs/plan-lecciones-juego.md, 13.1). El mismo
       árbol de siempre, vestido distinto: arriba el marcador (sigue siendo
       `.lesson-top`), detrás la escena del barrio y, en «el lado», la caja de
       diálogo, el cuerpo del paso y el pie. Ningún id cambió de nombre y todo
       lo que el banco, el foco o un juego buscan sigue dentro de
       #lesson-body. Lo que se ve colgado sobre la escena (el título de la
       entrada, el letrero del ejercicio) lo cuelga la hoja de estilos, no el
       código: por eso entre la raíz y el cuerpo nada lleva `position`.

       `lesson-conv` sigue siendo el asa de lo que solo cambia en una
       convertida. `data-fase` dice en qué momento está la pantalla
       (entrada, nota, juego, final) y `data-juego`, el tipo del paso. */
    var root = el('div', { class: 'vj' + (S.conv ? ' lesson-conv' : ''), 'data-fase': 'entrada' });
    S.raiz = root;
    altoSinDvh();
    // Quien entró a la lección con el teclado sigue con el teclado: ve el anillo desde la primera consigna.
    apuntaTeclado();
    root.appendChild(el('h1', { class: 'sr-only', text: 'Lección: ' + lesson.title }));
    root.appendChild(topBar());
    root.appendChild(escenaDe(lesson));
    var body = el('div', { class: 'lesson-body vj-zona', id: 'lesson-body' });
    var lado = el('div', { class: 'vj-lado' }, [
      cajaDeDialogo(),
      el('div', { class: 'vj-caja' }, [body, footer()])
    ]);
    root.appendChild(lado);
    // «Hay más abajo»: solo se ve (vigilaMas); el lector de pantalla ya recorre todo
    root.appendChild(el('div', { class: 'vj-mas', 'aria-hidden': 'true' }));
    lado.addEventListener('scroll', vigilaMas, { passive: true });
    /* La región por la que se le habla al lector de pantalla. Va fuera del pie
       a propósito: mientras se juega algo sin botón el pie está escondido, y
       una región viva dentro de algo escondido no anuncia nada — justo en los
       juegos que más la necesitan (la tarjeta siguiente, el mensaje nuevo). */
    root.appendChild(el('div', { class: 'sr-only', id: 'lesson-anuncio', 'aria-live': 'polite' }));
    /* El teclado del sistema: mientras un campo de texto tiene el foco, en el
       teléfono la escena se pliega para dejarle sitio (13.3). Uno solo, en la
       raíz: ningún ejercicio lo toca. */
    root.addEventListener('focusin', function (e) {
      if (esCampoDeTexto(e.target) && !root.classList.contains('vj--teclea')) {
        root.classList.add('vj--teclea');
        acomodaEscena();
      }
    });
    root.addEventListener('focusout', function () {
      setTimeout(function () {
        if (!esCampoDeTexto(d.activeElement) && root.classList.contains('vj--teclea')) {
          root.classList.remove('vj--teclea');
          acomodaEscena();
        }
      }, 0);
    });
    setTimeout(function () { paint(); }, 30);
    return root;
  }

  /* ==================================================================
     LA ESCENA DEL BARRIO Y LA CAJA DE DIÁLOGO

     La escena es decorado (aria-hidden, sin nada que tocar): el rincón del
     anfitrión (`intro.con`) o, sin vecino, la plaza con Chispa sola y
     grande. La pinta js/core/barrio.js; si no está cargado, la lección sigue
     con el fondo liso.
     ================================================================== */

  /** El rincón de la lección: el de quien la acompaña, o la plaza. */
  function rinconDe(lesson) {
    return (lesson.intro && lesson.intro.con) || 'plaza';
  }

  function escenaDe(lesson) {
    var caja = el('section', { class: 'vj-escena', 'aria-hidden': 'true' });
    try {
      if (w.Barrio && typeof w.Barrio.escena === 'function') {
        S.barrio = w.Barrio.escena(rinconDe(lesson), { cara: caraPara('reposo') });
        caja.appendChild(S.barrio.node);
        S.barrio.grupos(Math.max(1, (lesson.steps || []).length));
      }
    } catch (e) {
      console.warn('[leccion] no se pudo pintar la escena del barrio', e);
      S.barrio = null;
    }
    // Lo que la lección pone encima de la escena (sello, racha): aquí, nunca dentro del rincón.
    caja.appendChild(el('div', { class: 'vj-sobre' }));
    vigilaEscena(caja, S.raiz);
    return caja;
  }

  /** El anfitrión de la lección, si existe en el elenco: el que espera en su
      rincón cuando el paso no trae a nadie. */
  function anfitrion() {
    var con = S && S.lesson.intro && S.lesson.intro.con;
    var E = w.Elenco;
    try { return (con && E && E.existe && E.existe(con)) ? con : null; }
    catch (e) { return null; }
  }

  /** Pone a alguien en la escena. Nunca rompe la lección. */
  function enEscena(quien, momento, gesto) {
    if (!S || !S.barrio) return;
    try { S.barrio.pon(quien || null, momento || 'reposo', gesto); }
    catch (e) { console.warn('[leccion] la escena no pudo poner a «' + quien + '»', e); }
  }

  /* La caja de diálogo (13.3). Habla una sola voz a la vez: Chispa en la
     entrada y en la nota, el vecino en un paso con `dice`. Es un eco: va con
     aria-hidden y sin nada que se toque, porque todo lo que dice está
     también en el árbol de la lección (la frase de la entrada, el «Mau
     dice: …» del letrero). En un paso sin `dice` se esconde.

     Se escribe sola, letra por letra, desde un estado visible: con la
     pestaña oculta o con «reducir movimiento» sale entera de una vez. La
     reserva (`__fantasma`) guarda el alto de la frase completa, así la caja
     no brinca mientras se escribe. Sin sonido: sonaría en cada letra. */
  var dlg = { caja: null, placa: null, fantasma: null, ve: null, reloj: null, texto: '' };

  function cajaDeDialogo() {
    paraTecla();
    dlg.placa = el('span', { class: 'vj-dialogo__placa' });
    dlg.fantasma = el('span', { class: 'vj-dialogo__fantasma' });
    dlg.ve = el('span', { class: 'vj-dialogo__ve' });
    dlg.caja = el('section', { class: 'vj-dialogo vj-habla', id: 'vj-dialogo', 'aria-hidden': 'true', hidden: true }, [
      dlg.placa,
      el('p', { class: 'vj-dialogo__t' }, [dlg.fantasma, dlg.ve])
    ]);
    return dlg.caja;
  }

  function nombreDe(quien) {
    if (quien === 'chispa') return 'Chispa';
    try { return (w.Elenco && w.Elenco.nombre && w.Elenco.nombre(quien)) || ''; }
    catch (e) { return ''; }
  }

  /** Lo que se ve de una frase de los datos: sin asteriscos, en un renglón. */
  function plano(texto) {
    return String(texto == null ? '' : texto).replace(/\*+/g, '').replace(/\s+/g, ' ').replace(/^ | $/g, '');
  }

  function paraTecla() {
    if (dlg.reloj) { clearTimeout(dlg.reloj); dlg.reloj = null; }
  }

  function completaTecla() {
    if (!dlg.reloj) return;
    paraTecla();
    if (dlg.ve) dlg.ve.innerHTML = UI.rich(dlg.texto);
  }

  /** Habla `quien` ('chispa' o un vecino). Sin texto, la caja se esconde. */
  function habla(quien, texto) {
    var caja = dlg.caja;
    if (!caja || !caja.isConnected) return;
    paraTecla();
    var t = String(texto == null ? '' : texto);
    /* En el chat habla el teléfono: la caja no sale (13.4). */
    if (!plano(t) || (S && S.raiz && S.raiz.getAttribute('data-juego') === 'chat')) { calla(); return; }
    caja.hidden = false;
    if (S && S.raiz) S.raiz.classList.add('vj--habla');
    caja.setAttribute('data-quien', quien);
    caja.classList.toggle('es-sola', !!(S && S.barrio && !S.barrio.quien));
    dlg.placa.textContent = nombreDe(quien);
    dlg.texto = t;
    dlg.fantasma.innerHTML = UI.rich(t);
    var limpio = plano(t);
    if (d.hidden || quieto() || !w.setTimeout) { dlg.ve.innerHTML = UI.rich(t); return; }
    dlg.ve.textContent = '';
    var i = 0;
    (function paso() {
      dlg.reloj = null;
      if (d.hidden) { dlg.ve.innerHTML = UI.rich(t); return; }
      i = Math.min(limpio.length, i + 2);
      if (i >= limpio.length) { dlg.ve.innerHTML = UI.rich(t); return; }
      dlg.ve.textContent = limpio.slice(0, i);
      dlg.reloj = setTimeout(paso, /[.,:;?!]/.test(limpio.charAt(i - 1)) ? 80 : 16);
    })();
  }

  function calla() {
    paraTecla();
    dlg.texto = '';
    if (dlg.caja) dlg.caja.hidden = true;
    if (S && S.raiz) S.raiz.classList.remove('vj--habla');
  }

  // Con la pestaña oculta los relojes se atrasan: la frase sale entera.
  d.addEventListener('visibilitychange', function () { if (d.hidden) completaTecla(); });

  /* Lo que cuelga sobre la escena en el teléfono (el título de la entrada,
     el letrero del ejercicio) le dice a la figura hasta dónde puede crecer:
     su cabeza llega justo debajo (--vj-tope). Se mide después de pintar y en
     cada cambio de tamaño. En ancho no cuelga nada (va en el panel) y manda
     la hoja. */
  function midaElTope() {
    if (!S || !S.raiz || !S.raiz.isConnected) return;
    var raiz = S.raiz, cuelga = null;
    var lista = raiz.querySelectorAll('#lesson-body .vj-arriba, #lesson-body .vj-tarea');
    for (var i = 0; i < lista.length; i++) {
      var n = lista[i];
      if (n.classList.contains('vj-arriba--der') || n.hidden || !n.getClientRects().length) continue;
      var pos = '';
      try { pos = w.getComputedStyle(n).position; } catch (e) {}
      if (pos === 'absolute' && n.offsetParent === raiz) { cuelga = n; break; }
    }
    if (!cuelga) { raiz.style.removeProperty('--vj-tope'); raiz.style.removeProperty('--vj-sube'); return; }
    var tope = cuelga.offsetTop + cuelga.offsetHeight + 10;
    raiz.style.setProperty('--vj-tope', tope + 'px');
    /* En el veredicto del teléfono el letrero se aparta (la hoja lo vuelve
       transparente, sin moverlo: el tope no cambia) y la figura sube hasta el
       marcador para que su cara quepa sobre la tarjeta. Cuánto sube: */
    var hud = raiz.querySelector('.vj-hud');
    var bajoHud = hud ? hud.offsetTop + hud.offsetHeight + 4 : 0;
    raiz.style.setProperty('--vj-sube', Math.max(0, tope - bajoHud) + 'px');
  }

  /** Dónde empieza `n` dentro de la raíz, sin las transformaciones (offsetTop no las ve). */
  function yEnRaiz(n, raiz) {
    var y = 0;
    while (n && n !== raiz) { y += n.offsetTop || 0; n = n.offsetParent; }
    return y;
  }

  /* El alto de verdad de la lección. En el teléfono, dentro del navegador
     (Safari o Chrome en pestaña), `vh` vale el 1 % de la ventana grande, como
     si la barra de direcciones no estuviera, y la lección mide lo que sí se
     ve (100dvh, css/base.css): todo lo que la hoja calculaba con `vh` salía
     para una pantalla unos 80 px más alta y la figura se escondía. Aquí se
     mide el marco (#phone, que en la lección mide 100dvh) y se deja su 1 %
     en la raíz de la lección como --vj-vh; la hoja escribe
     calc(var(--vj-vh, 1vh) * N), con el `vh` de respaldo para cuando nadie
     midió (lab/barrio.html pinta la escena sin lesson.js). Va en la raíz,
     que se va con la lección: en #phone y en <html> no queda nada.
     Dice si cambió. */
  /* Sin `dvh` (llegó en iOS 15.4) la lección caía a 100vh, que en Safari en
     pestaña es la ventana grande: el pie con «Comprobar» quedaba bajo la
     barra. Ahí se le da al marco lo que de verdad se ve (innerHeight), como
     --vj-alto en #phone; la hoja lo usa antes de 100dvh (css/base.css), y
     quien entiende dvh ni lo mira. Se pone al armar la lección y en cada
     `resize`, nunca dentro de un ResizeObserver: cambiar ahí el alto del
     marco haría que el observador se avisara a sí mismo. */
  var SIN_DVH = false;
  try { SIN_DVH = !(w.CSS && w.CSS.supports && w.CSS.supports('height', '100dvh')); } catch (e) {}

  function altoSinDvh() {
    if (!SIN_DVH || !(w.innerHeight > 0)) return;
    var marco = d.getElementById('phone');
    var ve = Math.round(w.innerHeight) + 'px';
    if (marco && marco.style.getPropertyValue('--vj-alto') !== ve) marco.style.setProperty('--vj-alto', ve);
  }

  function midaElAlto() {
    if (!S || !S.raiz || !S.raiz.isConnected) return false;
    var marco = d.getElementById('phone');
    if (!marco || marco.getAttribute('data-screen') !== 'lesson') return false;
    var alto = marco.getBoundingClientRect().height;
    if (!(alto > 0)) return false;
    var uno = Math.round(alto) / 100;
    if (S.vjVh === uno) return false;
    S.vjVh = uno;
    S.raiz.style.setProperty('--vj-vh', uno + 'px');
    return true;
  }

  /** Después de pintar: la guirnalda contra su caja y el tope de la figura. */
  function acomodaEscena() {
    // otro alto: la figura se decide de cero
    if (midaElAlto() && S) S.figClave = null;
    midaElTope();
    if (S && S.barrio) { try { S.barrio.guirnalda(); } catch (e) {} }
    vigilaFigura();
    vigilaMas();
  }

  /* En el teléfono la figura tiene un tamaño fijo, sale de la ventana (la
     hoja: --vj-s), y el lado la tapa de abajo hacia arriba. Aquí solo se
     decide si se ve: si la orilla de lo que la tapa (la escena se acaba, o
     empieza el diálogo o la caja del ejercicio) le corta la cara, se esconde
     entera; nunca una cara a medias. Chispa, junto al vecino, igual pero
     sola. Se mide lo dibujado: `visibility` no cambia el tamaño, así que
     esconderla no mueve nada y no hay ida y vuelta. En ancho no aplica. */
  var TELEFONO = '(max-width: 699px), (max-aspect-ratio: 999/1000)';
  var CARA = 0.61;          // la barbilla del vecino: y = 82 de un lienzo de −14 a 146 (js/elenco/dibujo.js)
  var CARA_SOLA = 0.72;     // Chispa sola: los ojos y la boca (y = 76 de 108), con un poco de aire
  /* Cuánto puede asomarse la figura por detrás del letrero en un ejercicio
     que deja poca escena: lo que queda tapado arriba es el gorro, el chongo,
     la diadema o el pelo de encima (el lienzo del vecino, de y −14 hasta
     y 18; la cabeza empieza en 24) o la estrella de Chispa. La cara, de las
     cejas a la barbilla, sigue entera. */
  var ASOMA = 22 / 160;
  var ASOMA_SOLA = 0.2;
  /* Bajo la barbilla, en el veredicto: un respiro entre la cara y la orilla de la escena. */
  var RESPIRO_CARA = 6;
  /* Por debajo de esto la figura sería una figurita: un teléfono chico
     acostado (664×390, 667×375) la deja en unos 60 px, medio tapada por la
     caja de diálogo. Ahí se esconde completa en todas las fases y la escena
     no le guarda sitio. Con el teléfono de pie nunca baja de esto. */
  var FIG_MIN = 120;

  /* La decisión (se ve o no, y cuánto se asoma) se toma al empezar cada
     paso y en el veredicto, y dentro del mismo paso solo puede ir a menos:
     subir un poco más o esconderse, nunca volver a salir. Así un chat que
     crece y se encoge con cada mensaje no la hace aparecer y desaparecer.
     Un cambio de tamaño de la ventana la vuelve a decidir de cero. */
  function vigilaFigura() {
    if (!S || !S.raiz || !S.raiz.isConnected) return;
    var raiz = S.raiz, sin = false, sinChispa = false, sinVa = false, asoma = 0, va = 0, cara = 0;
    var tel = false;
    try { tel = !!(w.matchMedia && w.matchMedia(TELEFONO).matches); } catch (e) {}
    var esc = raiz.querySelector('.vj-escena');
    var fase = raiz.getAttribute('data-fase') || '';
    var clave = S.i + '|' + fase;
    /* Los primeros 300 ms de un paso no cuentan: mientras se arma (el pie
       viejo todavía puesto, el letrero recién colgado) la medida no es la
       buena y lo que se decida ahí no debe quedarse. */
    var ahora = Date.now();
    if (S.figClave !== clave) S.figDesde = ahora;
    var mismo = S.figClave === clave && ahora - S.figDesde > 300;
    if (tel && S.barrio && esc) {
      var sola = !S.barrio.quien;
      /* La que ya se asomó en este paso sigue asomada en el veredicto (de ahí
         sube hasta el marcador); offsetTop ya la cuenta, así que se suma de
         vuelta para medir desde donde iría sin asomarse. */
      var antes = parseFloat(raiz.style.getPropertyValue('--vj-asoma')) || 0;
      var fig = raiz.querySelector(sola ? '.vj-fig__chispa' : '.vj-fig__vecino');
      // la caja de la figura (--vj-s): el mismo tamaño en toda la lección
      var cajaFig = raiz.querySelector('.vj-fig');
      var chica = !!(cajaFig && cajaFig.offsetHeight && cajaFig.offsetHeight < FIG_MIN);
      if (fig && fig.offsetHeight && !chica) {
        /* En el veredicto y en el final manda la figura: la escena guarda
           sitio para su cara entera (--vj-cara, la hoja lo usa de mínimo de
           la escena en esas dos fases). En el veredicto la figura sube hasta
           el marcador, así que su barbilla solo depende de su tamaño, no del
           letrero ni de cuántos renglones tenga el título; en el final no
           sube: va bajo el título colgado. Se mide en cada paso, con la
           figura que esté (el vecino o Chispa sola), y vale igual antes y
           durante el veredicto. Se pone ANTES de medir la orilla: así la
           orilla ya cuenta con el sitio guardado (en el final, la primera
           medida decide). */
        var subeV = fase === 'final' ? 0 : (parseFloat(raiz.style.getPropertyValue('--vj-sube')) || 0);
        cara = Math.ceil(yEnRaiz(fig, raiz) + antes - subeV + fig.offsetHeight * (sola ? CARA_SOLA : CARA)) + RESPIRO_CARA;
      }
      /* La figurita no sale: --vj-cara en 0 deja la escena del veredicto y
         del final en su mínimo de siempre, el de los ejercicios (sin el 0,
         la hoja haría su cuenta aproximada). S.figCara −1 lo recuerda. */
      var guarda = chica ? -1 : cara;
      if (guarda !== (S.figCara || 0)) {
        S.figCara = guarda;
        if (guarda) raiz.style.setProperty('--vj-cara', Math.max(0, guarda) + 'px');
        else raiz.style.removeProperty('--vj-cara');
      }
      /* Todo en coordenadas de la raíz. La figura, por offsetTop: así cuenta
         donde va a quedar y no donde la deja a medias su transición. */
      var r0 = raiz.getBoundingClientRect().top;
      var orilla = esc.getBoundingClientRect().bottom - r0;
      var lado = raiz.querySelector('.vj-lado');
      var arriba = lado ? lado.getBoundingClientRect().top - r0 : orilla;
      var tapa = [dlg.caja && !dlg.caja.hidden ? dlg.caja : null, raiz.querySelector('.vj-caja')];
      for (var i = 0; i < tapa.length; i++) {
        if (!tapa[i] || !tapa[i].getClientRects().length) continue;
        // lo que se desplazó arriba de la orilla del lado ya no tapa: el lado lo recorta
        orilla = Math.min(orilla, Math.max(arriba, tapa[i].getBoundingClientRect().top - r0));
      }
      var veredicto = fase === 'veredicto' && raiz.getAttribute('data-juego') !== 'chat';
      var sube = veredicto ? (parseFloat(raiz.style.getPropertyValue('--vj-sube')) || 0) : 0;
      if (chica) sin = true;
      else if (fig && fig.offsetHeight) {
        var barbilla = yEnRaiz(fig, raiz) + antes - sube + fig.offsetHeight * (sola ? CARA_SOLA : CARA);
        var falta = Math.ceil(barbilla - orilla);
        /* Solo en el ejercicio (con el letrero encima): en la entrada, la nota y
           el final se ve la cabeza entera, y en el veredicto el letrero se aparta. */
        var puede = fase === 'juego' ? Math.floor(fig.offsetHeight * (sola ? ASOMA_SOLA : ASOMA)) : 0;
        if (veredicto) asoma = antes;
        if (falta > puede) sin = true;
        else if (!veredicto && falta > 0) asoma = falta;
      }
      if (mismo) {
        if (S.figSin) sin = true;
        if (!veredicto) asoma = Math.max(asoma, S.figAsoma || 0);
      }
      if (sin && !veredicto) asoma = 0;
      /* Cuánto queda movida la figura de donde iría sin asomarse: en el
         ejercicio, lo que se asoma; en el veredicto, lo que sube. */
      var corre = antes - (veredicto ? sube : asoma);
      if (!sin && !sola) {
        var ch = raiz.querySelector('.vj-fig__chispa');
        if (ch && ch.offsetHeight) sinChispa = yEnRaiz(ch, raiz) + corre + ch.offsetHeight * 0.8 > orilla;
        // o si el sello del veredicto le tapa la cara (acomodaSello)
        if (veredicto && S.selloChispa) sinChispa = true;
      }
      S.figClave = clave; S.figSin = sin; S.figAsoma = asoma;
      if (!sin && !sola && fig && fig.offsetWidth) {
        /* El globito «va» de Mau (lo pinta el elenco a la izquierda de la
           cara: x 7 a 34, y 71 a 93 de un lienzo de 120 × 160 que empieza en
           y −14) caía fuera de la pantalla, porque la figura se recorre a la
           izquierda para que Chispa quepa a la derecha. Se corre hacia dentro
           lo justo (en unidades del dibujo, css: translate de .va), hasta 10.
           Y si la caja de diálogo (con su placa) le taparía la parte de abajo,
           no sale: un globo va entero o no va. */
        var k = fig.offsetWidth / 120;
        var izq = fig.getBoundingClientRect().left - raiz.getBoundingClientRect().left + 7 * k;
        va = Math.max(0, Math.min(10, Math.ceil((8 - izq) / k)));
        var bajo = orilla;
        if (dlg.placa && dlg.caja && !dlg.caja.hidden && dlg.placa.getClientRects().length) {
          bajo = Math.min(bajo, dlg.placa.getBoundingClientRect().top - r0);
        }
        sinVa = yEnRaiz(fig, raiz) + corre + (93 + 14) * fig.offsetHeight / 160 > bajo;
      }
    }
    if (!(tel && S.barrio && esc) && S.figCara) {
      S.figCara = 0;
      raiz.style.removeProperty('--vj-cara');
    }
    if (va) raiz.style.setProperty('--vj-va', va + 'px');
    else raiz.style.removeProperty('--vj-va');
    if (raiz.classList.contains('vj--sin-va') !== sinVa) raiz.classList.toggle('vj--sin-va', sinVa);
    if (asoma) raiz.style.setProperty('--vj-asoma', asoma + 'px');
    else raiz.style.removeProperty('--vj-asoma');
    if (raiz.classList.contains('vj--sin-figura') !== sin) raiz.classList.toggle('vj--sin-figura', sin);
    if (raiz.classList.contains('vj--sin-chispa') !== sinChispa) raiz.classList.toggle('vj--sin-chispa', sinChispa);
    acomodaSello();
  }

  /** Dónde empieza `n` dentro de la raíz, de lado (como yEnRaiz). */
  function xEnRaiz(n, raiz) {
    var x = 0;
    while (n && n !== raiz) { x += n.offsetLeft || 0; n = n.offsetParent; }
    return x;
  }

  /* El sello del veredicto, en el teléfono, cae arriba a la derecha, junto a
     la cabeza. En una pantalla bajita (un iPhone SE dentro de Safari) la
     figura es chica y el sello, con su «IDEA / GANADA» en dos renglones,
     llegaba hasta media cara: le tapaba un ojo y la mejilla. Aquí se mide:
     si el sello pisa los ojos o la boca (de las cejas a la barbilla, del
     35 al 65 % de lo ancho), va en chico y no más ancho que lo que queda a
     la derecha de la cara entera (hasta el 70 %). Si solo roza el pelo o la
     sien (390×844), no cambia nada. Se mide con la figura donde va a quedar
     (sube con una transición) y sin el giro ni la caída del sello. */
  var CEJAS = 0.3, CEJAS_SOLA = 0.45;
  function acomodaSello() {
    if (!S || !S.raiz || !S.raiz.isConnected) return;
    var raiz = S.raiz, centro = raiz.querySelector('.vj-sobre__centro');
    S.selloChispa = false;
    if (!centro) return;
    if (centro.classList.contains('vj-sobre__centro--chico')) {
      centro.classList.remove('vj-sobre__centro--chico');
      centro.style.maxWidth = '';
    }
    var tel = false;
    try { tel = !!(w.matchMedia && w.matchMedia(TELEFONO).matches); } catch (e) {}
    if (!tel || !S.barrio || raiz.getAttribute('data-fase') !== 'veredicto' || raiz.getAttribute('data-juego') === 'chat' ||
        raiz.classList.contains('vj--sin-figura')) return;
    var sola = !S.barrio.quien;
    var fig = raiz.querySelector(sola ? '.vj-fig__chispa' : '.vj-fig__vecino');
    if (!fig || !fig.offsetHeight || !centro.offsetWidth) return;
    var corre = (parseFloat(raiz.style.getPropertyValue('--vj-asoma')) || 0) - (parseFloat(raiz.style.getPropertyValue('--vj-sube')) || 0);
    var y = yEnRaiz(fig, raiz) + corre, x = xEnRaiz(fig, raiz), h = fig.offsetHeight, an = fig.offsetWidth;
    var izq = x + an * 0.35, der = x + an * 0.65, borde = x + an * 0.7;
    var arriba = y + h * (sola ? CEJAS_SOLA : CEJAS), abajo = y + h * (sola ? CARA_SOLA : CARA);
    var aire = 2;   // un respiro: el giro de −6° del sello apenas lo ensancha
    var sx = xEnRaiz(centro, raiz), sy = yEnRaiz(centro, raiz);
    var pisa = sx - aire < der && sx + centro.offsetWidth + aire > izq && sy - aire < abajo && sy + centro.offsetHeight + aire > arriba;
    if (!pisa) return;
    centro.classList.add('vj-sobre__centro--chico');
    var ancho = Math.floor(sx + centro.offsetWidth - borde - aire);
    if (ancho > 0) centro.style.maxWidth = ancho + 'px';
    /* Chispa, junto al vecino, queda a la derecha de la cara: si el sello,
       ya en chico, le tapa la suya, se esconde sola (como cuando la orilla
       se la corta). vigilaFigura lo respeta mientras dure el veredicto. */
    var ch = !sola && raiz.querySelector('.vj-fig__chispa');
    if (ch && ch.offsetWidth) {
      var cx = xEnRaiz(ch, raiz), cy = yEnRaiz(ch, raiz) + corre, cw = ch.offsetWidth, chh = ch.offsetHeight;
      sx = xEnRaiz(centro, raiz); sy = yEnRaiz(centro, raiz);
      S.selloChispa = sx - aire < cx + cw * 0.85 && sx + centro.offsetWidth + aire > cx + cw * 0.15 &&
        sy - aire < cy + chh * 0.8 && sy + centro.offsetHeight + aire > cy + chh * 0.25;
      if (S.selloChispa && !raiz.classList.contains('vj--sin-chispa')) raiz.classList.add('vj--sin-chispa');
    }
  }

  /* La escena cambia de alto cuando cambia el lado (el veredicto, un mensaje
     más del chat). Un solo observador para todo el archivo: cada lección le
     cambia la escena que mira, y la de antes deja de mirarse. Mira también
     la raíz: su primer aviso llega en cuanto la lección entra a la pantalla,
     antes de la primera pintura, y ahí se toma el alto de verdad (--vj-vh);
     y vuelve a avisar si ese alto cambia (la barra del navegador). */
  var miraEscena = null;
  /* Al salir de la lección sus nodos dejan el documento y el observador da
     un último aviso por cada uno (miden 0): ahí se sueltan, para que no se
     quede con la lección de antes hasta la siguiente. */
  function suelta(obs, avisos) {
    for (var i = 0; avisos && i < avisos.length; i++) {
      if (!avisos[i].target.isConnected) { try { obs.unobserve(avisos[i].target); } catch (e) {} }
    }
  }
  function vigilaEscena(caja, raiz) {
    if (!w.ResizeObserver) return;
    try {
      if (!miraEscena) {
        miraEscena = new w.ResizeObserver(function (avisos) {
          suelta(miraEscena, avisos);
          if (!S || !S.raiz || !S.raiz.isConnected) return;
          if (midaElAlto()) { S.figClave = null; midaElTope(); }
          /* La guirnalda también, aquí y no solo en el `resize` de la ventana: en ese evento
             la caja todavía puede dar el ancho viejo, y quedaba armada para otro tamaño.
             Si el ancho no cambió, guirnalda() no hace nada. */
          if (S.barrio) { try { S.barrio.guirnalda(); } catch (e) {} }
          vigilaFigura();
        });
      }
      miraEscena.disconnect();
      miraEscena.observe(caja);
      if (raiz) miraEscena.observe(raiz);
    } catch (e) {}
  }

  /* «Hay más abajo» (plan 13.11). En una pantalla baja (un iPhone SE dentro
     de Safari: 548 px) el ejercicio no siempre cabe sobre el pie, y lo de
     abajo —la segunda fila del teclado, las últimas cartas de ordenar—
     quedaba escondido sin que nada lo dijera: la orilla podía caer justo
     entre dos cartas. Mientras quede algo por ver bajo el pie (o bajo la
     orilla de la pantalla, si el juego no usa pie), un desvanecido con una
     flechita lo avisa; al llegar abajo se va. Solo en el teléfono y fuera del
     veredicto, que tiene su tarjeta pegada abajo. En el final también: con
     la figura entera arriba, en un teléfono bajito el premio, la libreta o el
     mapa chico quedaban a medias bajo los dos botones sin que nada dijera
     que se desplaza; ahí la flechita va justo encima de los botones. No
     mueve nada: es un dibujo encima, sin toques. */
  var miraLado = null;
  function vigilaMas() {
    if (!S || !S.raiz || !S.raiz.isConnected) return;
    var raiz = S.raiz, lado = raiz.querySelector('.vj-lado');
    var fase = raiz.getAttribute('data-fase') || '';
    var tel = false;
    try { tel = !!(w.matchMedia && w.matchMedia(TELEFONO).matches); } catch (e) {}
    var mas = false, y = 0;
    if (tel && lado && (fase === 'juego' || fase === 'entrada' || fase === 'nota' || fase === 'final')) {
      mas = lado.scrollHeight - lado.scrollTop - lado.clientHeight > 16;   // menos que eso es aire de relleno: no cuenta
      if (mas) {
        // dónde acaba lo que se ve: el borde de arriba del pie (en el final, el de sus botones), o el del lado
        var hasta = lado.getBoundingClientRect().bottom;
        var pie = fase === 'final' ? raiz.querySelector('.vj-final__botones') : d.getElementById('lesson-foot');
        if (pie && !pie.hidden && lado.contains(pie) && pie.getClientRects().length) {
          hasta = Math.min(hasta, pie.getBoundingClientRect().top);
        }
        y = Math.max(0, Math.round(raiz.getBoundingClientRect().bottom - hasta));
      }
    }
    if (mas && y !== S.masY) { S.masY = y; raiz.style.setProperty('--vj-mas-y', y + 'px'); }
    if (raiz.classList.contains('vj--mas') !== mas) raiz.classList.toggle('vj--mas', mas);
    /* Lo de dentro del lado cambia de alto sin que cambie la escena (el pie
       aparece, un juego crece): otro observador, solo para esto, que mira lo
       de dentro del lado de la lección en pantalla. */
    if (w.ResizeObserver && lado && S.masMira !== lado) {
      try {
        if (!miraLado) miraLado = new w.ResizeObserver(function (avisos) { suelta(miraLado, avisos); vigilaMas(); });
        miraLado.disconnect();
        var cj = lado.querySelector('.vj-caja');
        miraLado.observe(lado);
        if (cj) miraLado.observe(cj);
        S.masMira = lado;
      } catch (e) {}
    }
  }

  /* Un solo `resize` para todo el archivo, puesto una vez (como el
     visibilitychange de la pausa): de la lección se sale también por «Ir a
     la misión real» o entrando a otra, que no pasan por exit(), y uno por
     lección se quedaría colgado. */
  w.addEventListener('resize', function () {
    if (!S || !S.raiz || !S.raiz.isConnected) return;
    altoSinDvh();
    // otro tamaño: la figura se decide de cero y el celular del chat suelta su alto guardado
    S.figClave = null;
    var chat = S.raiz.querySelector('#lesson-body .jg-chat');
    if (chat) chat.style.minHeight = '';
    acomodaEscena();
  });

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
  /* El marcador (13.1): ✕, el camino, las vidas, el XP y, en una
     convertida, la libreta con las casillas del encargo. Es un `header` que
     sigue llevando `.lesson-top`: de esa clase dependen aLaVista, las hojas
     (LO_DE_DEBAJO) y el «salir» del banco. La ✕ se ve siempre, también en la
     entrada: la app de iPhone no tiene botón de atrás. */
  var SVG_CORAZON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 21s-7.5-4.6-9.6-9.3C.9 8.4 2.9 4.5 6.6 4.5c2.2 0 3.6 1.2 4.4 2.5.8-1.3 2.2-2.5 4.4-2.5 3.7 0 5.7 3.9 4.2 7.2C19.5 16.4 12 21 12 21z"/></svg>';
  var SVG_ESTRELLA = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z"/></svg>';
  var SVG_LIBRO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"/><path d="M12 6.5v13"/></svg>';

  function topBar() {
    var cerrar = UI.closeBtn(confirmExit);
    cerrar.classList.add('vj-ficha', 'vj-ficha--boton');
    var hearts = el('div', {
      class: 'stat--heart vj-ficha vj-ficha--vidas', id: 'lesson-hearts', role: 'img', 'aria-label': nombreVidas(),
      html: SVG_CORAZON
    }, [
      el('b', { id: 'lesson-hearts-n', 'aria-hidden': 'true', text: textoVidas() })
    ]);
    var xp = el('div', { class: 'vj-ficha vj-ficha--xp', id: 'lesson-xp', role: 'img', 'aria-label': '0 XP', html: SVG_ESTRELLA }, [
      el('b', { 'aria-hidden': 'true', text: '0' }),
      el('small', { 'aria-hidden': 'true', text: 'XP' })
    ]);
    return el('header', { class: 'lesson-top vj-hud' }, [
      cerrar,
      camino(),
      hearts,
      xp,
      S.conv ? botonIdea() : null
    ]);
  }

  /* El camino de A: Chispa camina de casita en casita hacia la estrella.
     Lleva el id de la barra de siempre y su `setFill(pct)`: updateBar() y
     finish() la mueven igual que antes, y nunca retrocede. Las casitas son
     adorno (al 20, 40, 60 y 80 %); el avance lo dice `aria-valuetext`. */
  function camino() {
    var hecho = el('span', { class: 'vj-camino__hecho' });
    var va = el('div', { class: 'vj-camino__va' });
    var ficha = el('span', { class: 'vj-camino__ficha' });
    try { ficha.appendChild(w.Mascot.node('happy')); } catch (e) {}
    va.appendChild(ficha);
    var paradas = [];
    var cam = el('div', {
      class: 'vj-camino', id: 'lesson-bar', role: 'progressbar', 'aria-label': 'Avance de la lección',
      'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': '0'
    }, [el('div', { class: 'vj-camino__calle' }, [hecho])]);
    [20, 40, 60, 80].forEach(function (p) {
      var n = el('span', { class: 'vj-camino__parada', style: { left: 'calc(.8rem + (100% - 1.6rem) * ' + (p / 100) + ')' } });
      paradas.push({ n: n, p: p });
      cam.appendChild(n);
    });
    cam.appendChild(el('span', { class: 'vj-camino__meta' }));
    cam.appendChild(va);
    cam.setFill = function (pct) {
      var p = Math.max(0, Math.min(100, pct || 0));
      hecho.style.transform = 'scaleX(' + (p / 100) + ')';
      va.style.transform = 'translateX(' + p + '%)';
      paradas.forEach(function (x) { x.n.classList.toggle('is-llegada', p >= x.p); });
      cam.setAttribute('aria-valuenow', String(Math.round(p)));
      cam.setAttribute('aria-valuetext', textoDelCamino());
    };
    return cam;
  }

  /** «3 de 9 ejercicios»: lo que dice el camino al lector de pantalla. Los
      pasos de leer (la entrada, el concepto, el caso) no cuentan; lo
      apuntado para el repaso sí, que también es camino por andar. */
  function textoDelCamino() {
    if (!S) return '';
    var primero = 0;
    while (primero < S.seq.length && DE_LA_CASA.indexOf(pasoDe(S.seq[primero]).type) >= 0 &&
           pasoDe(S.seq[primero]).type !== 'done') primero++;
    var total = Math.max(0, S.seq.length - 1 - primero + S.cola.length);
    var hechos = Math.max(0, Math.min(total, S.i - primero));
    return hechos + ' de ' + total + ' ejercicios';
  }

  /* En una convertida el concepto y el caso ya no son pantallas, así que
     tienen que estar siempre a un toque: la libreta abre «La idea completa»
     desde cualquier paso. Si ya hay veredicto en pantalla, la hoja se abre
     con la idea de ese ejercicio resaltada; antes no, que sería soplar.

     Por fuera es la libreta del encargo: una casilla por idea clave
     (`concept.keys`), o el libro si la lección no trae ideas. */
  function botonIdea() {
    var keys = (S.lesson.concept && S.lesson.concept.keys) || [];
    var dentro = keys.length
      ? '<span class="vj-casillas" aria-hidden="true">' + keys.slice(0, 3).map(function (k, i) {
          return '<i class="vj-casilla" data-i="' + i + '">' + (i + 1) + '</i>';
        }).join('') + '</span>'
      : SVG_LIBRO;
    return el('button', {
      class: 'vj-ficha vj-ficha--boton vj-libreta lesson-idea-btn', type: 'button', 'aria-label': 'La idea completa',
      html: dentro,
      onclick: function (e) {
        w.Sound.tap();
        hojaIdea(S.phase === 'feedback' && S.turno ? S.turno.paso : null, e.currentTarget);
      }
    });
  }

  function footer() {
    var f = el('div', { class: 'lesson-foot vj-pie', id: 'lesson-foot' });
    f.appendChild(el('div', { id: 'foot-msg' }));
    /* El botón principal lleva id propio y se busca por él. Antes se cogía
       "el primer .btn del pie", que funcionó mientras fue el único: al añadir
       "Explicar mi error" dentro de #foot-msg —que va delante en el DOM— la
       búsqueda empezó a devolver ESE, y el pie del ejercicio siguiente
       arrancaba en rojo, habilitado y avanzando al pulsarlo. */
    f.appendChild(el('div', { class: 'row vj-fila lesson-foot__fila' }, [
      el('button', {
        class: 'vj-btn vj-btn--sec vj-btn--icono lesson-pista', id: 'hint-btn', type: 'button', hidden: true,
        'aria-label': 'Usar una pista para descartar una opción incorrecta',
        onclick: useHint
      }, [el('span', { 'aria-hidden': 'true', text: '💡' }), el('span', { id: 'hint-count' })]),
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
    /* «Ver la idea» y «Explicar mi error» viven en la fila del botón (junto
       a «Continuar»): al cambiar el pie se van con el veredicto que los trajo. */
    var masViejo = f.querySelectorAll('.lesson-foot__mas');
    for (var mv = 0; mv < masViejo.length; mv++) masViejo[mv].parentNode.removeChild(masViejo[mv]);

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
        // en el molde el desglose del acierto nace plegado (en todas las
        // lecciones: abierto no cabe en el teléfono) y solo se lee si alguien
        // lo abrió.
        if (state === 'ok' && desglose && desglose.open) {
          (opts.details || []).forEach(function (x) {
            partes.push((x.ok ? 'Correcta: ' : 'Incorrecta: ') + x.t + (x.why ? '. ' + x.why : ''));
          });
        }
        return partes;
      };

      /* EL VEREDICTO DEL MOLDE (13.3, D:716-726). Las mismas clases de
         siempre (__t, __nota, __p, __remate, __cita, __guardado), dentro de
         una tarjeta `.vj-veredicto`: arriba «¡Bien!» o «Todavía no» con su
         ícono, el título de Chispa, la frase del vecino como cita y las
         fichas de lo que de verdad pasó. Chispa vive en la escena y ahí pone
         su cara; la explicación se lee aquí, en la tarjeta. */
      var turnoDelPie = S.turno;
      var caraAhora = opts.cara || caraPara(state === 'ok' ? 'acierto' : 'fallo');
      if (S.barrio) { try { S.barrio.chispa(caraAhora); } catch (e) {} }

      /* La explicación va en la tarjeta, a la vista, y la caja de diálogo se
         calla mientras dura el veredicto: con las dos, en el teléfono y en el
         panel ancho no cabía el ejercicio corregido (3.9-13), que es lo que
         enseña. Chispa sigue reaccionando con la cara, en la escena. */
      var dicho = [opts.nota, opts.text, opts.remate].filter(function (x) { return !!x; }).join(' ');
      calla();
      var enDialogo = false;
      var explica = [
        opts.nota ? el('div', { class: 'lesson-foot__p lesson-foot__nota', html: UI.rich(opts.nota) }) : null,
        opts.text ? el('div', { class: 'lesson-foot__p', html: UI.rich(opts.text) }) : null,
        opts.remate ? el('div', { class: 'lesson-foot__p lesson-foot__remate', html: UI.rich(opts.remate) }) : null
      ];

      var bloque = el('div', { class: 'lesson-foot__msg vj-veredicto ' + (state === 'ok' ? 'is-ok' : 'is-ko'), tabindex: '-1' }, [
        el('div', { class: 'vj-veredicto__cab' }, [
          el('p', { class: 'vj-veredicto__k', 'aria-hidden': 'true', html: state === 'ok' ? SVG_BIEN : SVG_TODAVIA },
            [el('span', { text: state === 'ok' ? '¡Bien!' : 'Todavía no' })]),
          speakBtn(leerFeedback, { small: true })
        ]),
        el('div', { class: 'lesson-foot__t vj-veredicto__t', text: opts.title }),
        dicho ? el('div', { class: enDialogo ? 'sr-only' : 'vj-veredicto__eco' }, explica) : null,
        /* La frase del vecino. Con `sin-iconos`: si trae un emoji —los
           ojitos de quien se hace humo— es parte de lo que dice, no un
           icono de la app que haya que redibujar. El texto es el mismo de
           siempre («…» — Nombre); solo el nombre va en negritas. */
        cita ? el('div', { class: 'lesson-foot__p lesson-foot__cita sin-iconos vj-veredicto__cita' },
          ['«' + opts.cita.dice + '» — ', el('b', { text: opts.cita.nombre })]) : null,
        guardado ? el('div', { class: 'lesson-foot__p lesson-foot__guardado', text: '✓ ' + guardado }) : null,
        fichasDelVeredicto(opts.fichas)
      ]);
      msg.appendChild(bloque);

      /* Chispa nunca regaña: triste lo que dura su gesto, y enseguida la cara
         de explicar. Si para entonces el pie ya cambió, no se toca nada. */
      if (opts.caraLuego) {
        setTimeout(function () {
          if (S && S.turno === turnoDelPie && S.phase === 'feedback' && bloque.isConnected && S.barrio) {
            try { S.barrio.chispa(opts.caraLuego); } catch (e) {}
          }
        }, 700);
      }

      /* Al acertar, el desglose va en la tarjeta: no hay error que procesar y
         saber por qué las otras no valían es la mitad del aprendizaje.

         Al fallar es distinto. Volcar aquí las cuatro opciones con su razón
         llenaba la pantalla justo en el momento de más carga mental, obligaba a
         desplazarse y rompía el ritmo. Ahora se ofrece, no se impone — y solo
         si de verdad hay algo que contar: de los 248 ejercicios de tipo `multi`
         ninguno tiene razones escritas, y en tf, order, match y fill no existe
         el desglose. Un botón que abre un panel vacío es peor que no tenerlo.

         En el molde el desglose del acierto sigue ahí, pero plegado (en todas
         las lecciones): la tarjeta ya lleva el título, la frase del vecino y
         las fichas, y abierto se comería media pantalla en cada acierto. */
      var conDesglose = !!(opts.details && opts.details.length);
      if (state === 'ok') {
        if (conDesglose) {
          desglose = whyList(opts.details, true);
          bloque.appendChild(desglose);
        }
      } else {
        /* En una convertida, al fallar la idea está a un toque: el concepto ya
           no pasó por delante como pantalla, y quien falló por no haberlo
           leído tiene que poder leerlo ahora, con su idea resaltada. En el
           molde van junto al botón de seguir, como en D. */
        var mas = [];
        if (S.conv) mas.push(botonVerIdea(opts.paso));
        if (conDesglose && hayPorQue(opts.details)) mas.push(botonExplicar(opts));
        if (mas.length && btn.parentNode) btn.parentNode.insertBefore(el('div', { class: 'lesson-foot__mas' }, mas), btn);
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
    /* El botón gordo del kit, que se hunde como tecla: naranja para jugar,
       verde o rojo con el veredicto. En la entrada y la nota late (adorno:
       sin animación se ve igual). */
    var fase = S.raiz ? S.raiz.getAttribute('data-fase') : '';
    btn.className = 'vj-btn vj-btn--grande' +
      (state === 'ok' ? ' vj-btn--ok' : state === 'ko' ? ' vj-btn--ko' : '') +
      (state === 'idle' && (fase === 'entrada' || fase === 'nota') ? ' vj-late' : '');
    var etiqueta = etiquetaBoton(btn);
    if (etiqueta) etiqueta.textContent = opts.label ? opts.label : 'Continuar';
    btn.disabled = !!opts.disabled;
    S.pieDesde = Date.now();

    reserveFootSpace();
    vigilaFigura();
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
    /* En el molde el pie solo tapa el cuerpo si los dos se desplazan juntos
       (el teléfono: los dos dentro de `.vj-lado`). En ancho el que se
       desplaza es el cuerpo y el pie va fuera, debajo: el hueco sobraría. */
    /* En el molde no se reserva nada: el pie va pegado abajo dentro de lo
       mismo que se desplaza y en el flujo, detrás del cuerpo; al llegar al
       fondo queda en su sitio y no tapa nada. El hueco solo dejaba una franja
       vacía (y hacía que el lado desbordara). */
    if (S && S.raiz && S.raiz.contains(body)) { body.style.paddingBottom = ''; return; }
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
    return botonDelFallo('Explicar mi error', null, function (b) { explicarError(opts, b); });
  }

  function botonVerIdea(paso) {
    return botonDelFallo('Ver la idea', SVG_LIBRO, function (b) { hojaIdea(paso, b); });
  }

  /* El botón chico del kit, blanco con borde, junto al de seguir (D). Lleva
     también `.btn`: así lo encuentran el banco y los estilos de siempre. Sin
     sonido de toque (abre una hoja, que ya suena al abrirse). */
  function botonDelFallo(texto, svg, alTocar) {
    var b = el('button', { class: 'btn vj-btn vj-btn--sec vj-btn--chico', type: 'button', html: svg || '' },
      [el('span', { text: texto })]);
    b.addEventListener('click', function () {
      if (b.disabled) return;
      w.Sound.buzz(8);
      alTocar(b);
    });
    return b;
  }

  /** Las fichas del veredicto: lo que de verdad pasó con ese ejercicio
      (+XP, la idea que se ganó, la vida que se fue, que vuelve al final).
      Solo lo que el motor ya hizo; sin fichas no hay fila. */
  function fichasDelVeredicto(fichas) {
    if (!fichas || !fichas.length) return null;
    var hijos = fichas.map(function (f) {
      if (f.xp) return el('span', { class: 'vj-chip vj-chip--xp', html: SVG_ESTRELLA }, [el('span', { text: '+' + f.xp + ' XP' })]);
      if (f.idea != null && f.idea >= 0) {
        return el('span', { class: 'vj-chip vj-chip--idea' }, [
          el('span', { class: 'vj-chip__punto', 'aria-hidden': 'true', style: { '--c': COLOR_IDEA[f.idea % COLOR_IDEA.length] } }),
          el('span', { text: cortoDeIdea(f.idea) })
        ]);
      }
      if (f.vida) return el('span', { class: 'vj-chip vj-chip--ko', text: '−1 vida' });
      if (f.nuez) return el('span', { class: 'vj-chip vj-chip--nuez', text: 'Va de nuez al final' });
      return null;
    }).filter(function (x) { return !!x; });
    return hijos.length ? el('div', { class: 'vj-chips vj-veredicto__fichas' }, hijos) : null;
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
        // El corazón se rompe (vj-rompe, del kit). Si no hay animación, solo cambia el número.
        h.classList.add('heart-break', 'vj-rompe');
        setTimeout(function () { h.classList.remove('heart-break', 'vj-rompe'); }, 620);
      }
    }
    pintaXP();
    pintaLibreta();
  }

  /** La ficha del XP del marcador: lo ganado en esta lección. */
  function pintaXP() {
    var f = d.getElementById('lesson-xp');
    if (!f || !S) return;
    /* En el final el marcador ya dice lo ganado en total (lo pone finish):
       un +XP que aterriza tarde no lo regresa a la cuenta de los aciertos. */
    if (S.raiz && S.raiz.getAttribute('data-fase') === 'final') return;
    var n = String(Math.max(0, Math.round(S.xp || 0)));
    var b = f.querySelector('b');
    if (b && b.textContent !== n) b.textContent = n;
    f.setAttribute('aria-label', n + ' XP ganados en esta lección');
  }

  /* ==================================================================
     EL VEREDICTO EN LA ESCENA (13.3, 13.6 y 13.7)
     ================================================================== */
  var COLOR_IDEA = ['#d14e06', '#1376b0', '#239444'];
  var SVG_BIEN = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="11" fill="currentColor"/><path d="M6.5 12.5l3.5 3.5 7.5-8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var SVG_TODAVIA = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="11" fill="currentColor"/><path d="M12 6.5v7M12 17.2v.3" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>';

  function ideasDelEncargo() {
    return ((S && S.lesson.concept && S.lesson.concept.keys) || []).slice(0, 3);
  }
  function cortoDeIdea(i) {
    var k = ideasDelEncargo()[i];
    if (!k) return 'Idea ' + (i + 1);
    var s = plano(k);
    return s.indexOf(' = ') > 0 ? ideaCorta(k) : 'Idea ' + (i + 1);
  }
  function ideaDelPaso(step) {
    if (!S.conv || !step || typeof step.clave !== 'number') return -1;
    var k = step.clave;
    return (k >= 0 && k < ideasDelEncargo().length) ? k : -1;
  }

  /** Lo que la lección puso encima de la escena (sello, racha) se va. */
  function vaciaSobre() {
    var sobre = S && S.raiz && S.raiz.querySelector('.vj-sobre');
    if (sobre) UI.clear(sobre);
  }

  /** Reanima una clase del kit (vj-golpe): se quita y se pone. Sin movimiento, nada. */
  function golpe(n, clase) {
    if (!n || quieto()) return;
    clase = clase || 'vj-golpe';
    n.classList.remove(clase);
    void n.offsetWidth;
    n.classList.add(clase);
  }

  /* Algo vuela de `desde` a `hacia` dentro de la raíz (el +XP al marcador,
     la estampa a su casilla). Nace visible donde se ganó y llega con una
     transición; lo que importa —el número, la casilla— lo pone `alLlegar`
     con un reloj, no al terminar la transición. Si no hay de dónde o a
     dónde (el paso ya cambió), llega de una vez. */
  function vuela(nodo, desde, hacia, alLlegar) {
    var sesion = S, raiz = S && S.raiz;
    // Si ya se salió de la lección (exit() deja S igual y marca salio), no suena ni pinta nada.
    function llega() { if (S === sesion && !sesion.salio) alLlegar(); }
    if (!raiz || !desde || !hacia || !desde.isConnected || !hacia.isConnected) { llega(); return; }
    var r = raiz.getBoundingClientRect(), a = desde.getBoundingClientRect(), b = hacia.getBoundingClientRect();
    if (!a.width || !b.width) { llega(); return; }
    nodo.setAttribute('aria-hidden', 'true');
    /* La salida se asienta sin transición: si no, el nodo arrancaba en la
       esquina (0,0), encima de la ✕, y cruzaba la pantalla hasta el sello. */
    nodo.style.transition = 'none';
    raiz.appendChild(nodo);
    var fw = nodo.offsetWidth || 40, fh = nodo.offsetHeight || 40;
    nodo.style.transform = 'translate(' + Math.round(a.left - r.left + a.width / 2 - fw / 2) + 'px,' +
      Math.round(a.top - r.top + Math.min(a.height / 2, 40) - fh / 2) + 'px) scale(1.25)';
    void nodo.offsetWidth;
    nodo.style.transition = '';
    nodo.style.transform = 'translate(' + Math.round(b.left - r.left + b.width / 2 - fw / 2) + 'px,' +
      Math.round(b.top - r.top + b.height / 2 - fh / 2) + 'px) scale(.5)';
    /* Llega apagándose del todo: a medio apagar quedaba encima de la ficha
       justo cuando cambia su número, y por un instante se veían los dos. */
    nodo.style.opacity = '0';
    setTimeout(function () {
      if (nodo.parentNode) nodo.parentNode.removeChild(nodo);
      llega();
    }, 820);
  }

  /** Las casillas de la libreta del marcador: palomeadas las ideas ganadas
      que ya aterrizaron. `recien` es la que acaba de llegar (brinca). */
  function pintaLibreta(recien) {
    var b = S && S.raiz && S.raiz.querySelector('.lesson-idea-btn');
    if (!b) return;
    var cas = b.querySelectorAll('.vj-casilla'), ganadas = 0;
    for (var i = 0; i < cas.length; i++) {
      var tiene = !!S.estampas[i];
      if (tiene) ganadas++;
      var lista = tiene && !S.vuelan[i];
      cas[i].classList.toggle('is-hecho', lista);
      cas[i].classList.toggle('is-recien', lista && recien === i);
      cas[i].textContent = lista ? '✓' : String(i + 1);
      if (lista) cas[i].style.setProperty('--c', COLOR_IDEA[i]);
    }
    b.setAttribute('aria-label', ganadas ? 'La idea completa. Llevas ' + ganadas + ' de ' + cas.length + ' ideas' : 'La idea completa');
  }

  /** El sello que cae sobre la escena: «Idea ganada · Tiempo perdido». */
  function cuelgaSello(texto, ko) {
    var sobre = S && S.raiz && S.raiz.querySelector('.vj-sobre');
    if (!sobre || !texto) return null;
    var partes = String(texto).split(/\s+·\s+/);
    var sello = el('div', { class: 'vj-sello' + (ko ? ' vj-sello--ko' : '') }, [
      el('b', { text: partes[0] }),
      partes[1] ? el('span', { text: partes.slice(1).join(' · ') }) : null
    ]);
    var centro = el('div', { class: 'vj-sobre__centro' }, [sello]);
    sobre.appendChild(centro);
    /* En el chat el letrero se queda y el sello cae debajo, en la franja de
       escena que queda sobre el celular: ahí no cabía entero y la orilla lo
       cortaba. La hoja usa su alto (--vj-sello-h) para abrirle sitio en el
       veredicto del chat; offsetHeight no cuenta su giro ni su caída. */
    if (S.raiz.getAttribute('data-juego') === 'chat' && centro.offsetHeight) {
      S.raiz.style.setProperty('--vj-sello-h', centro.offsetHeight + 'px');
    }
    // que no le tape la cara a quien festeja (pantallas bajitas)
    acomodaSello();
    return sello;
  }

  /** «¡Racha ×N!»: un instante sobre la escena, desde la tercera seguida. */
  function letreroRacha(n) {
    var sobre = S && S.raiz && S.raiz.querySelector('.vj-sobre');
    if (!sobre) return;
    var c = el('div', { class: 'vj-racha-pos' }, [
      el('span', { class: 'vj-letrero' + (quieto() ? '' : ' is-salta') }, ['¡Racha ', el('small', { text: '×' }), n + '!'])
    ]);
    sobre.appendChild(c);
    setTimeout(function () { if (c.parentNode) c.parentNode.removeChild(c); }, 1300);
  }

  /* El veredicto en el lugar (13.3 y 13.7). Con acierto: el barrio festeja,
     onda de luz, un grupo más de focos, cae el sello, vuela el +XP al
     marcador, la estampa a su casilla y, desde la tercera seguida, «¡Racha
     ×N!». Con fallo: el barrio se nubla y el vecino dice que no lo
     convence; nadie regaña. Todo es adorno: los números ya están
     apuntados, y si algo no se puede dibujar, la lección sigue. */
  function veredictoEnEscena(step, res, ok, xpGanado, idea) {
    var sesion = S;
    if (S.barrio) {
      try {
        if (ok) {
          S.barrio.reacciona('festeja');
          S.barrio.onda();
          S.barrio.focos(Object.keys(S.resueltos).length);
        } else {
          S.barrio.reacciona('nubla');
        }
      } catch (e) {}
      /* Un paso sin vecino propio: reacciona el anfitrión, en su rincón. */
      var host = !step.quien ? anfitrion() : null;
      if (host && w.Elenco && w.Elenco.reaccion) {
        try { var r = w.Elenco.reaccion(host, ok) || {}; enEscena(host, r.momento, r.gesto); } catch (e) {}
      }
      if (!ok) { try { S.barrio.noConvence(true); } catch (e) {} }
    }

    var texto = res.sello || (ok ? (idea >= 0 ? 'Idea ganada · ' + cortoDeIdea(idea) : '¡Bien!') : '');
    var sello = cuelgaSello(texto, !ok);
    if (sello) w.Sound.whoosh();
    var desde = sello || (S.raiz && S.raiz.querySelector('.vj-escena'));

    if (!ok) return;
    if (S.racha >= 3) {
      letreroRacha(S.racha);
      setTimeout(function () { if (S === sesion && !sesion.salio) w.Sound.streak(); }, 350);
    }

    var meta = d.getElementById('lesson-xp');
    if (xpGanado > 0) {
      if (quieto()) pintaXP();
      else vuela(el('div', { class: 'vj-vuela vj-vuela--xp', text: '+' + xpGanado + ' XP' }), desde, meta, function () {
        pintaXP(); golpe(meta); w.Sound.xp();
      });
    }
    if (idea >= 0) {
      var libreta = S.raiz && S.raiz.querySelector('.lesson-idea-btn');
      if (quieto() || !libreta) { pintaLibreta(idea); return; }
      S.vuelan[idea] = true;
      setTimeout(function () {
        if (S !== sesion || sesion.salio) return;
        var casilla = libreta.querySelector('.vj-casilla[data-i="' + idea + '"]') || libreta;
        var estampa = el('div', { class: 'vj-vuela' }, [
          el('span', { class: 'vj-estampa', text: String(idea + 1), style: { '--c': COLOR_IDEA[idea], '--rot': '-6deg' } })
        ]);
        vuela(estampa, desde, casilla, function () {
          delete S.vuelan[idea];
          pintaLibreta(idea); golpe(libreta); w.Sound.select();
        });
      }, 350);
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
    preparaEscena(step);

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
    /* Sin `anim-in`: deja un transform en el paso y lo colgado (el
       letrero, el título) se colgaría de él en vez de la raíz. El paso
       entra quieto; lo que se mueve es la escena. */
    body.appendChild(built.node);
    /* Si el paso trae vecino que habla y nadie más habló aún (el letrero
       crea al vecino con su frase), la caja lo dice. */
    if (step.dice && step.quien && !dlg.texto && S.escena && S.escena.leer) {
      habla(S.escena.quien || step.quien, step.dice);
    }
    // Cada paso empieza arriba: el pie es sticky y el contenido cambia de
    // altura, así que hay que insistir en los cuadros siguientes.
    var lado = S.raiz && S.raiz.querySelector('.vj-lado');
    UI.resetScroll(lado);
    if (body.scrollTop) body.scrollTop = 0;
    acomodaEscena();
    setTimeout(function () { if (S && S.turno === turno) acomodaEscena(); }, 320);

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

  /* Antes de construir el paso: la fase de la pantalla, el diálogo callado y
     la escena en reposo. En el rincón queda el vecino del paso (de visita, si
     no es el anfitrión) o el anfitrión; sin anfitrión, Chispa sola en la
     plaza. El paso que trae a su vecino (el letrero, un juego) lo vuelve a
     poner con su momento al construirse. */
  function preparaEscena(step) {
    var raiz = S.raiz;
    if (raiz) {
      var t = step.type;
      raiz.setAttribute('data-fase', (t === 'intro' || t === 'concept') ? 'entrada' : 'juego');
      raiz.setAttribute('data-juego', t);
      raiz.classList.remove('vj--teclea');
    }
    calla();
    vaciaSobre();             // el sello y la racha del veredicto anterior se van
    if (!S.barrio) return;
    try {
      S.barrio.reacciona('calma');
      S.barrio.noConvence(false);
    } catch (e) {}
    var E = w.Elenco, invitado = null;
    try { invitado = (step.quien && E && E.existe && E.existe(step.quien)) ? step.quien : null; } catch (e) {}
    var quien = invitado || anfitrion();
    if (quien || S.barrio.quien) enEscena(quien, 'reposo');
    try { S.barrio.chispa(caraPara('reposo')); } catch (e) {}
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
    // La caja de diálogo se queda pegada arriba de lo que se desplaza: lo que pase por debajo no se ve.
    var caja = dlg.caja;
    if (caja && !caja.hidden && sc.contains(caja)) {
      var pega = 0;
      try { pega = w.getComputedStyle(caja).position === 'sticky' ? caja.offsetHeight + 20 : 0; } catch (e) {}
      altoArriba += pega;
    }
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

  /* En ancho, al calificar, el panel se reparte entre el ejercicio corregido
     y la tarjeta del veredicto; en una laptop bajita la zona del ejercicio
     queda chica y lo que enseña (la carta correcta, el orden bueno, lo que
     se marcó mal) podía quedar debajo de su orilla. Se baja la zona lo justo
     para verlo, del primero al último marcado. En el teléfono no: ahí se
     desplaza el lado entero y la tarjeta va pegada abajo. */
  var ANCHO = '(min-width: 700px) and (min-aspect-ratio: 1/1)';
  var MARCADOS = '.is-correct, .is-wrong, .order-item.is-ok, .match-cell.is-ok, .match-cell.is-ko, .jg-elige__opt.is-ok, .jg-frase.is-ok, .jg-frase.is-ko';

  function corregidoALaVista(turno) {
    var ancho = false;
    try { ancho = !!(w.matchMedia && w.matchMedia(ANCHO).matches); } catch (e) {}
    if (!ancho || !S || !S.raiz) return;
    setTimeout(function () {
      if (!S || S.turno !== turno || S.phase !== 'feedback' || !S.raiz || !S.raiz.isConnected) return;
      var zona = S.raiz.querySelector('.vj-zona');
      var m = zona ? zona.querySelectorAll(MARCADOS) : [];
      if (!m.length) return;
      aLaVista(m[0], m[m.length - 1]);
    }, 80);
  }

  /* Al pintar un paso de una convertida con su vecino en la cabecera: en una
     pantalla baja, lo que se toca a la vista. Se espera a que resetScroll()
     termine de subirlo todo (insiste dos cuadros) y no se hace nada si quien
     juega ya se desplazó o el paso ya no es este. */
  var PANTALLA_BAJA = '(max-height: 640px)';

  function controlesALaVista(turno, built) {
    if (!S || !S.conv || !S.escena || !S.escena.node) return;
    /* Con el alto de verdad (--vj-vh, midaElAlto) si ya se midió: dentro del
       navegador del teléfono es lo que se ve. Si no, la consulta de siempre. */
    var baja = false;
    if (S.vjVh) baja = S.vjVh * 100 <= 640;
    else { try { baja = !!(w.matchMedia && w.matchMedia(PANTALLA_BAJA).matches); } catch (e) {} }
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

  /* Un respiro tras cambiar lo que dice el botón del pie (o tras poner los
     botones del final en su mismo sitio): el segundo toque de un doble toque,
     o Intro con la tecla sostenida, ya no vale como el botón nuevo. Saltaba la
     nota del encargo, el veredicto y la pantalla final entera. Solo cuenta lo
     que hace una persona (`isTrusted`): un `click()` del banco pasa igual. */
  var RESPIRO = 450;
  function muyPronto(e, desde) {
    return !!(e && e.isTrusted && desde && Date.now() - desde < RESPIRO);
  }

  function onPrimary(e) {
    if (muyPronto(e, S.pieDesde)) return;
    /* Un paso con dos tiempos (la entrada y luego la nota del encargo): el
       primer toque lo resuelve el paso y no avanza. */
    if (S.phase === 'answer' && S.current && S.current.alPie && S.current.alPie()) return;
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
    preparaEscena(pasoDe(entrada));
    var built = noCargo();
    turno.hecho = built;
    S.current = built;
    body.appendChild(built.node);
    acomodaEscena();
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
    // La pantalla está en veredicto: en el teléfono el letrero se aparta y cae el sello.
    if (S.raiz) S.raiz.setAttribute('data-fase', 'veredicto');
    var xpAntes = Math.round(S.xp || 0);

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
      S.racha++;
      /* Las fichas del veredicto dicen lo que de verdad pasó: el XP que
         sumó este acierto (el repaso no suma) y la idea ganada, la primera
         vez que se gana (13.6). */
      var xpGanado = Math.round(S.xp || 0) - xpAntes;
      var idea = ideaDelPaso(step);
      var nueva = idea >= 0 && !S.estampas[idea];
      if (nueva) S.estampas[idea] = true;
      comun.fichas = [];
      if (xpGanado > 0) comun.fichas.push({ xp: xpGanado });
      if (nueva) comun.fichas.push({ idea: idea });
      comun.icon = pickPraise();
      comun.cara = caraPara(voz.chispa === 'dinero' ? 'dinero' : 'acierto');
      comun.label = 'Continuar';
      setFoot('ok', comun);
      // La presentación nunca corta una regla del juego: si la escena falla, el juicio sigue.
      try { veredictoEnEscena(step, res, true, xpGanado, nueva ? idea : -1); } catch (e) {}
      corregidoALaVista(turno);
    } else {
      S.racha = 0;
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
      /* «−1 vida» solo si de verdad bajó (no con Impulso, ni en el repaso,
         ni en un tipo sin vida); «Va de nuez al final» solo si regresa. */
      comun.fichas = [];
      if (w.Store.state.hearts < antes) comun.fichas.push({ vida: true });
      if (vuelve) comun.fichas.push({ nuez: true });
      comun.icon = '💡';
      comun.label = 'Entendido';
      setFoot('ko', comun);
      // Pase lo que pase con la escena, el aviso de energía sale (es regla del juego, no adorno).
      try { veredictoEnEscena(step, res, false, 0, -1); } catch (e) {}
      corregidoALaVista(turno);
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
      var suya = (E.reaccion && E.reaccion(step.quien, ok)) || {};
      /* Un momento pedido a mano trae su propio gesto; el de por defecto ya
         viene con el suyo (y cada quien falla a su manera). */
      var momento = voz.momento || suya.momento;
      var gesto = voz.momento ? (E.gesto ? E.gesto(step.quien, voz.momento) : null) : suya.gesto;
      if (esc && momento && esc.momento) esc.momento(momento, gesto);
      /* El apoderado ya movió la figura del barrio. Un avatar de verdad (chat,
         numero), o un paso sin vecino pintado, no: la escena se mueve aparte. */
      if (momento && !(esc && esc.apoderado)) enEscena(step.quien, momento, gesto);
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
      /* inert llegó en iOS 15.5: antes, VoiceOver seguía leyendo y tocando el
         ejercicio de debajo. De respaldo, aria-hidden (como js/core/splash.js);
         donde inert existe no hace falta y no se pone. */
      if (!INERTE) {
        if (si) n.setAttribute('aria-hidden', 'true');
        else n.removeAttribute('aria-hidden');
      }
    });
  }
  var INERTE = false;
  try { INERTE = 'inert' in w.HTMLElement.prototype; } catch (e) {}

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

    /* En el molde el concepto hace de entrada (niveles 2-8): el título
       enorme cuelga sobre la plaza, Chispa dice «Primero, la idea.» y la
       tarjeta va en la zona. La fila de la mascota con su globo ya no va:
       Chispa está en la escena. Mismo botón, mismo `#foot-primary`. */
    var node = el('div', { class: 'col vj-entrada' }, [
      cartelDeEntrada(l, 'Hoy jugamos tú y yo'),
      escuchar ? el('div', { class: 'row', style: { gap: '8px' } }, [escuchar]) : null,
      tarjetaConcepto(l)
    ]);
    habla('chispa', 'Primero, la idea.');
    return { node: node, check: null };
  }

  /** «Nivel 2 · Lección 1», sacado del id (n2-01) o, si no, del nivel. */
  function rotuloDe(l) {
    var m = /^n(\d+)-(\d+)$/.exec(String(l.id || ''));
    if (m) return 'Nivel ' + (+m[1]) + ' · Lección ' + (+m[2]);
    return l.level ? 'Nivel ' + l.level : 'Lección';
  }

  /* El cartel de la entrada: rótulo, título enorme y quién acompaña. En el
     teléfono cuelga sobre la escena (lo cuelga la hoja); en ancho va arriba
     del panel. El título enorme es eco del h1 de la lección (aria-hidden);
     el «Hoy te toca con…» sí se lee. */
  function cartelDeEntrada(l, sub) {
    var palabras = String(l.title || '').split(/\s+/).filter(function (p) { return !!p; });
    var titulo = el('div', { class: 'vj-titulo-enorme', 'aria-hidden': 'true' });
    palabras.forEach(function (p, i) {
      if (i) titulo.appendChild(d.createTextNode(' '));
      titulo.appendChild(el('span', { text: p, style: { animationDelay: (i * 0.07).toFixed(2) + 's' } }));
    });
    return el('div', { class: 'vj-arriba vj-entra' }, [
      el('p', { class: 'vj-rotulo', text: rotuloDe(l) }),
      titulo,
      el('p', { class: 'vj-entrada__sub' }, sub)
    ]);
  }

  /** Un botón del kit (los del molde no pasan por UI.btn: no llevan `.btn`). */
  function botonVj(clase, contenido, onClick, conRespiro) {
    var b = el('button', { class: 'vj-btn ' + clase, type: 'button' }, contenido);
    var nace = conRespiro ? Date.now() : 0;
    b.addEventListener('click', function (e) {
      if (b.disabled || muyPronto(e, nace)) return;
      w.Sound.tap();
      w.Sound.buzz(8);
      onClick(e, b);
    });
    return b;
  }

  /** "Aplicado a tu idea": el concepto llevado al negocio real del usuario. */
  function viewApply() {
    var lesson = S.lesson;
    var ej = w.Personalize.example(lesson);
    var t = w.Venture.terms();
    var tarjeta = tarjetaAplicado(ej);
    var texto = tarjeta.texto, tag = tarjeta.tag;

    // Chispa lo dice desde la escena; la fila de mascota y globo ya no va.
    habla('chispa', 'Esto es lo que significa para ' + t.negocio + '.');
    try { if (S.barrio) S.barrio.chispa('think'); } catch (e) {}
    var node = el('div', { class: 'col' }, [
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
    habla('chispa', 'Te cuento un caso real.');
    var node = el('div', { class: 'col' }, [
      tarjetaCaso(c),
      escuchar ? el('div', { class: 'row', style: { gap: '8px' } }, [escuchar]) : null
    ]);
    return { node: node, check: null };
  }

  /* ---------- Lo que estrena una lección convertida ---------- */

  /* En el molde, Chispa vive en la escena del barrio (la dibujada, la misma
     del mapa, con lo que lleve puesto del negocio): su cara se cambia con
     `S.barrio.chispa(cara)`. El día que sea otra Chispa, se cambia en
     js/core/barrio.js. */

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
  /* EL MOLDE: la entrada y, en el mismo paso, la nota del encargo (13.3).

     Entrada (`data-fase=entrada`): rótulo, título enorme y «Hoy te toca con
     X», colgados sobre la escena del anfitrión; en el diálogo, Chispa dice la
     frase de la lección. El `h2.lesson-intro__frase` sigue en el nodo con la
     misma frase (sr-only): es a donde va el foco y lo que el banco cuenta como
     paso. Primario: «Ver el encargo».

     Nota (`data-fase=nota`): el primer toque no avanza. `alPie` añade al
     mismo nodo la nota del vecino (su título NO es `.q-title`, o el banco
     vería dos pasos), Chispa pregunta si le entras y el primario dice «Acepto
     el encargo». El segundo toque sigue el `next()` de siempre, sin tocar
     `seq`.

     Sin nombre (sin `intro.con` o sin elenco) no hay nota ni «Hoy te toca
     con»: el primario dice «¡A jugar!» y avanza. */
  function viewIntro() {
    var l = S.lesson;
    var nombre = quienAcompana();
    var frase = (l.intro && l.intro.frase) || '';
    var escuchar = speakBtn(introLeida, { text: 'Escuchar' });

    var cartel = cartelDeEntrada(l, nombre ? ['Hoy te toca con ', el('b', { text: nombre })] : 'Hoy jugamos tú y yo');
    var node = el('div', { class: 'col lesson-intro vj-entrada' }, [
      cartel,
      el('h2', { class: 'lesson-intro__frase sr-only', html: UI.rich(frase) }),
      el('div', { class: 'lesson-intro__mas' }, [
        escuchar,
        botonVj('vj-btn--sec vj-btn--chico', 'La idea completa', function (e, b) { hojaIdea(null, b); })
      ])
    ]);
    habla('chispa', frase);

    var notaPuesta = false;
    function alPie() {
      if (!nombre || notaPuesta) return false;
      notaPuesta = true;
      cartel.hidden = true;
      var nota = notaDelEncargo(l, nombre);
      node.appendChild(nota.node);
      if (S.raiz) S.raiz.setAttribute('data-fase', 'nota');
      habla('chispa', 'Hoy te toca con ' + nombre + '. Te dejó un encargo: ¿le entras?');
      setFoot('idle', { label: 'Acepto el encargo' });
      acomodaEscena();
      var sc = S.raiz && S.raiz.querySelector('.vj-lado');
      UI.resetScroll(sc);
      try { nota.titulo.focus({ preventScroll: true }); } catch (e) {}
      if (w.Speech && w.Speech.supported()) w.Speech.stop();
      return true;
    }
    return { node: node, check: null, label: nombre ? 'Ver el encargo' : '¡A jugar!', alPie: alPie };
  }

  /* La nota que dejó el vecino: «ENCARGO DE X», el título de la lección, las
     ideas de `concept.keys` como objetivos y el premio. Sin número de XP: los
     multiplicadores lo cambiarían. Una idea con « = » se nombra por lo de
     antes; sin él, entera y cortada a dos renglones (entera está en «La
     idea completa»). */
  function notaDelEncargo(l, nombre) {
    var keys = (l.concept && l.concept.keys) || [];
    var titulo = el('h2', { class: 'vj-nota__t', tabindex: '-1', text: l.title });
    var lista = keys.length ? el('ul', { class: 'vj-nota__lista' }, keys.slice(0, 3).map(function (k, i) {
      return el('li', { class: 'vj-obj' }, [
        el('span', { class: 'vj-obj__s', 'aria-hidden': 'true', text: String(i + 1) }),
        el('span', { class: 'vj-obj__t', text: ideaCorta(k) })
      ]);
    })) : null;
    /* «¡Nuevo!» solo si de verdad lo es: una lección ya terminada no lo lleva. */
    var hecha = false;
    try { hecha = !!(w.Store.state.lessons[l.id] && w.Store.state.lessons[l.id].done); } catch (e) {}
    /* El premio dice lo que de verdad paga: el repaso no suma XP (por eso «tus aciertos», no
       «cada acierto») y las estampas son las ideas de la libreta, las que tenga esta lección. */
    var cuantas = keys.slice(0, 3).length;
    var premio = 'Premio: XP por tus aciertos' + (cuantas ? ' y ' + cuantas + (cuantas === 1 ? ' estampa' : ' estampas') : '');
    var nota = el('div', { class: 'vj-nota' }, [
      el('span', { class: 'vj-nota__tag', text: 'Encargo de ' + nombre }),
      hecha ? null : el('span', { class: 'vj-nota__nueva', 'aria-hidden': 'true', text: '¡Nuevo!' }),
      titulo,
      lista,
      el('p', { class: 'vj-nota__premio', text: premio })
    ]);
    return { node: el('div', { class: 'vj-arriba vj-arriba--der vj-entra' }, [nota]), titulo: titulo };
  }

  /** El nombre corto de una idea clave: lo de antes de « = », sin negritas. */
  function ideaCorta(k) {
    var s = plano(k);
    var i = s.indexOf(' = ');
    return i > 0 ? s.slice(0, i) : s;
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

    /* EL LETRERO (13.3): siempre un `div.vj-tarea`, primero en el nodo del
       paso; en el teléfono cuelga sobre la escena (lo cuelga la hoja). Arriba
       el kicker («Encargo de Mau · 3 de 9» o «Lección 3»), con los avisos
       dentro como descripción de la consigna. Lleva además `.lesson-cab`
       solo si hay avisos o vecino, como siempre. Ya no dibuja al vecino: va
       en la escena, y aquí solo queda lo que dice, para el lector. */
    if (avisos) {
      avisos.id = 'lesson-avisos';
      titulo.setAttribute('aria-describedby', 'lesson-avisos');
    }
    var k = el('p', { class: 'vj-tarea__k' }, [
      el('span', { class: 'vj-tarea__de', text: kickerDe(turno) }),
      avisos
    ]);
    return el('div', { class: 'vj-tarea' + (avisos || escena ? ' lesson-cab' : '') }, [k, fila, escena ? escena.node : null]);
  }

  /** «Encargo de Mau · 3 de 9» en una convertida con vecino; si no, «Lección N · 3 de 9». */
  function kickerDe(turno) {
    var nombre = S.conv ? quienAcompana() : '';
    var total = S.lesson.steps ? S.lesson.steps.length : 0;
    var n = turno && typeof turno.n === 'number' && turno.n >= 0 ? turno.n + 1 : 0;
    if (!n && turno && turno.paso) n = (S.lesson.steps || []).indexOf(turno.paso) + 1;
    var cuenta = (n > 0 && total) ? ' · ' + n + ' de ' + total : '';
    if (nombre) return 'Encargo de ' + nombre + cuenta;
    var m = /-(\d+)$/.exec(String(S.lesson.id || ''));
    return (m ? 'Lección ' + (+m[1]) : 'Lección') + cuenta;
  }

  function avisosDe(turno, step) {
    var lista = [];
    if (turno && turno.repaso) lista.push(el('em', { class: 'lesson-aviso lesson-aviso--nuez', text: 'Va de nuez' }));
    if (step.dificil) {
      // El espacio no se ve, pero sin él el lector de pantalla los lee pegados.
      if (lista.length) lista.push(' ');
      lista.push(el('em', { class: 'lesson-aviso lesson-aviso--dificil', text: 'Ejercicio difícil' }));
    }
    return lista.length ? el('span', { class: 'lesson-avisos' }, lista) : null;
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
      /* El globo ahora es la escena del barrio: se devuelve un apoderado con
         la misma cara que la escena del Elenco. Sin barrio, el globo de
         siempre. El avatar (chat, numero) sigue siendo un avatar de verdad. */
      var escena = ((forma || 'globo') === 'globo' && S && S.barrio)
        ? apoderado(step, turno || S.turno)
        : E.escena({ quien: step.quien, dice: step.dice, forma: forma || 'globo' });
      if (!escena || !escena.node) return null;
      // Solo se apunta la del paso en pantalla: la de un juego rezagado no es de nadie.
      if (S && S.turno === (turno || S.turno)) S.escena = escena;
      return escena;
    } catch (e) {
      console.warn('[leccion] no se pudo pintar al vecino', e);
      return null;
    }
  }

  /* El apoderado del vecino (13.3): por fuera es la escena del Elenco
     ({ node, quien, forma, momento, di, leer }); por dentro mueve la figura
     del barrio y escribe en la caja de diálogo. Su `node` es un
     `span.vj-dice.sr-only` con «Mau dice: …», en el mismo lugar del árbol
     donde el lector encontraba antes el globo. Lo de un turno que ya pasó
     no toca la escena. */
  function apoderado(step, turno) {
    var quien = step.quien;
    var nombre = nombreDe(quien) || quien;
    var texto = step.dice || '';
    var node = el('span', { class: 'vj-dice sr-only' });
    function pinta() {
      node.innerHTML = texto ? UI.rich(nombre + ' dice: ' + texto) : '';
    }
    function vigente() { return !!(S && S.turno === turno); }
    pinta();
    var yo = {
      node: node, quien: quien, forma: 'globo', apoderado: true,
      momento: function (m, gesto) {
        if (vigente()) enEscena(quien, m || 'reposo', gesto);
      },
      di: function (t) {
        texto = t == null ? '' : String(t);
        pinta();
        if (vigente()) {
          if (texto) habla(quien, texto);
          else calla();
        }
      },
      leer: function () { return texto ? nombre + ' dice: ' + plano(texto) : ''; }
    };
    if (vigente()) {
      enEscena(quien, 'reposo');
      if (texto) habla(quien, texto);
    }
    return yo;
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

  /* ---------- la carta gorda (molde videojuego, plan 13.4) ----------
     Las opciones de quiz, tf, multi y sim son cartas del kit (css/vj-kit.css):
     gordas, con su letra en un cuadrito de color y la misma letra en grande,
     de marca de agua. El botón sigue siendo `.opt` y conserva sus estados de
     siempre (is-selected, is-correct, is-wrong, is-dim, is-locked): el banco,
     la pista y el desglose no cambian, y juegos.css los viste con la piel
     del kit. Las partes suman la clase del kit sin perder la suya:
     `opt__key` es la letra y `opt__mark` sigue recibiendo ✓ o ✕. La marca de
     agua es una pieza aparte y no se lee (aria-hidden): el nombre del botón
     sigue siendo la letra y el texto, como antes.

     `aria-pressed` dice cuál está elegida; `pulsada` lo pone junto con la
     clase. Solo cambia lo que se ve: quién elige y qué se califica sigue
     igual en cada ejercicio. */
  function cartaGorda(letra, texto, alTocar, extra) {
    return el('button', { class: 'opt vj-carta' + (extra ? ' ' + extra : ''), type: 'button',
      'aria-pressed': 'false', onclick: alTocar }, [
      el('span', { class: 'opt__key vj-carta__letra', text: letra }),
      el('span', { class: 'opt__body vj-carta__t', text: texto }),
      el('span', { class: 'opt__mark' }),
      el('span', { class: 'vj-carta__marca', 'aria-hidden': 'true', text: letra })
    ]);
  }
  function pulsada(b, si) {
    b.classList.toggle('is-selected', !!si);
    b.setAttribute('aria-pressed', si ? 'true' : 'false');
  }

  /* ---------- quiz (una respuesta) ---------- */
  function exQuiz(step) {
    var chosen = -1;
    var opts = UI.shuffle(step.opts.map(function (o, i) { return { o: o, i: i }; }), semilla(step));
    var list = el('div', { class: 'col stagger vj-cartas' });

    opts.forEach(function (item, idx) {
      var letra = String.fromCharCode(65 + idx);
      var b = cartaGorda(letra, item.o.t, function () {
        if (S.phase !== 'answer') return;
        w.Sound.select();
        chosen = idx;
        UI.qsa('.opt', list).forEach(function (n) { pulsada(n, false); });
        pulsada(b, true);
        enablePrimary(true, 'Comprobar');
      });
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
            pulsada(UI.qsa('.opt', list)[i], false);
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
    /* Lo que se juzga va en la frase de rayas del molde (D: .vj-frase), y
       debajo las dos cartas de lado, A y B, como en la maqueta. */
    var box = el('p', { class: 'vj-frase', html: '«' + UI.rich(step.statement) + '»' });
    var row = el('div', { class: 'vj-cartas vj-cartas--lado' });
    [['Verdadero', true, 'A'], ['Falso', false, 'B']].forEach(function (pair) {
      var b = cartaGorda(pair[2], pair[0], function () {
        if (S.phase !== 'answer') return;
        w.Sound.select();
        chosen = pair[1];
        UI.qsa('.opt', row).forEach(function (n) { pulsada(n, false); });
        pulsada(b, true);
        enablePrimary(true, 'Comprobar');
      }, 'vj-carta--lado');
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
          if (val === step.ok) { b.classList.add('is-correct'); b.querySelector('.opt__mark').textContent = '✓'; }
          else if (val === chosen) { b.classList.add('is-wrong'); b.querySelector('.opt__mark').textContent = '✕'; }
          else b.classList.add('is-dim');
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
    var list = el('div', { class: 'col stagger vj-cartas' });

    /* Aquí se puede marcar más de una: el cuadrito de la carta no lleva la
       letra sino un círculo, que se palomea al elegirla (la letra queda de
       marca de agua y es con la que se leen). */
    opts.forEach(function (o, idx) {
      var b = cartaGorda(String.fromCharCode(65 + idx), o.t, function () {
        if (S.phase !== 'answer') return;
        w.Sound.select();
        picked[idx] = !picked[idx];
        pulsada(b, !!picked[idx]);
        b.querySelector('.opt__key').textContent = picked[idx] ? '✓' : '○';
        var any = Object.keys(picked).some(function (k) { return picked[k]; });
        enablePrimary(any, 'Comprobar');
      }, 'vj-carta--varias');
      // El círculo es dibujo: lo elegido ya lo dice aria-pressed.
      b.querySelector('.opt__key').textContent = '○';
      b.querySelector('.opt__key').setAttribute('aria-hidden', 'true');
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
            var b = UI.qsa('.opt', list)[i];
            pulsada(b, false);
            b.querySelector('.opt__key').textContent = '○';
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
    // `vj-ranuras`: en el molde los huecos vacíos son fichas chicas en un renglón (css/juegos.css)
    var slots = el('div', { class: 'col vj-ranuras', style: { gap: '9px' } });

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
    // vj-relleno: en el molde la frase toma la letra de la zona (juegos.css, P4)
    var textWrap = el('div', { class: 'card vj-relleno', style: { lineHeight: '2.4', fontSize: 'var(--fs-md)', fontWeight: '700' } });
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
    var list = el('div', { class: 'col stagger vj-cartas' });
    var outWrap = el('div', { class: 'col', style: { gap: '10px' } });

    opts.forEach(function (o, idx) {
      var b = cartaGorda(String.fromCharCode(65 + idx), o.t, function () {
        if (S.phase !== 'answer') return;
        w.Sound.select();
        chosen = idx;
        UI.qsa('.opt', list).forEach(function (n) { pulsada(n, false); });
        pulsada(b, true);
        enablePrimary(true, 'Ver consecuencias');
      });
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
    /* En el final ya está todo guardado (la lección, el XP, las monedas): no hay avance que
       perder, así que la ✕ sale sin preguntar. */
    if (S.terminada) return exit();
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
     RESULTADOS — EL FINAL DEL MOLDE (13.3b)

     La cuenta no cambia: completeLesson, touchDay, addXP y las monedas
     (12 la primera vez, 4 después) se hacen igual y en el mismo orden. Lo que
     cambia es cómo se ve: el título en un letrero de oro colgado sobre la
     escena, de una a tres estrellas (solo se ven, no se guardan), la
     libreta con sus estampas, el XP con su desglose, el mapa chico del
     nivel y los dos botones. Las insignias y los rangos salen en su modal,
     por encima (award → showBadge → UI.queueModal), como siempre.
     ================================================================== */

  function finish() {
    sueltaPaso();
    S.terminada = true;          // desde aquí salir ya no pierde nada (confirmExit)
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
    var deAciertos = Math.round(S.xp);
    var totalXP = deAciertos + lesson.xp + bonus;
    // El multiplicador solo se lee para explicarlo; quien lo aplica es addXP.
    var mult = 1;
    try { mult = w.Engine.xpMultiplier(); } catch (e) {}
    var gained = w.Engine.addXP(totalXP, true);
    w.Engine.addCoins(res.first ? 12 : 4);

    var body = d.getElementById('lesson-body');
    var foot = d.getElementById('lesson-foot');
    var bar = d.getElementById('lesson-bar');
    if (bar && bar.setFill) bar.setFill(100);
    if (foot) foot.remove();
    UI.clear(body);
    body.style.paddingBottom = '';
    if (S.raiz) { S.raiz.setAttribute('data-fase', 'final'); S.raiz.removeAttribute('data-juego'); }
    calla();
    vaciaSobre();

    var nombre = S.conv ? quienAcompana() : '';
    var cierre = S.conv ? cierreDe(lesson) : null;
    var perfecto = S.errors === 0;
    var titulo = perfecto ? '¡Perfecto!' : (nombre ? '¡Encargo cumplido!' : '¡Lección completada!');

    /* La escena de fiesta: quien cierra (o el anfitrión) con su momento, y
       Chispa de fiesta. Ya no se dibujan aquí la mascota con rayos ni el
       vecino del cierre: están en la escena y saldrían dos veces. */
    if (S.barrio) {
      try { S.barrio.reacciona('fiesta'); S.barrio.chispa('party'); } catch (e) {}
      if (cierre && cierre.quien) enEscena(cierre.quien, cierre.festeja ? 'acierto' : 'reposo');
      else if (anfitrion()) enEscena(anfitrion(), 'acierto');
    }

    w.Sound.complete();
    w.FX.celebrate();

    /* Habla quien cierra, con su frase; si no hay, Chispa. */
    if (cierre && cierre.dice && cierre.nombre) habla(cierre.quien, cierre.dice);
    else habla('chispa', perfecto ? '¡Perfecto! Esa lección la sacaste tú.'
      : (S.conv ? '¡Lo logramos! Lo que se nos fue, ya lo vimos de nuez.' : '¡Lección completada! Paso a paso, así se aprende.'));
    var enDialogo = !!(dlg.caja && !dlg.caja.hidden && cierre && cierre.dice && cierre.nombre);
    if (cierre && cierre.lineaDice && enDialogo) cierre.lineaDice.classList.add('sr-only');

    var wrap = el('div', { class: 'finish vj-final' }, [
      /* El título es el `h2.h1` de siempre, dentro del cuerpo (el banco lo
         lee ahí); en el teléfono cuelga sobre la escena y en ancho, sobre la
         escena del lado libre. Lo cuelga la hoja. */
      el('div', { class: 'vj-arriba vj-final__cab' }, [
        el('h2', { class: 'h1 vj-letrero vj-letrero--oro' + (quieto() ? '' : ' is-salta'), tabindex: '-1', text: titulo })
      ]),
      estrellasDe(S.errors),
      cierre ? cierre.node : null,
      el('p', { class: 'p vj-final__leccion', text: lesson.title }),
      S.conv ? tiraDeLaLibreta() : null,
      el('div', { class: 'vj-final__xp' }, [
        el('div', { class: 'finish__stats' }, [
          statBox('XP ganado', '+' + gained, '#FFC800', '#D9A400'),
          statBox('Aciertos', acc + '%', '#43C95E', '#2E9B44'),
          statBox('Tiempo', mins + ' min', '#1CB0F6', '#1189C4')
        ]),
        el('p', { class: 'vj-final__desglose', text: desgloseDeXP(deAciertos, lesson.xp, bonus, mult, !!nombre) })
      ]),
      mapaChico(lesson)
    ]);

    if (day.changed) {
      wrap.appendChild(el('div', { class: 'vj-final__racha' }, [
        el('span', { class: 'flame', 'aria-hidden': 'true', text: '🔥' }),
        el('div', [
          el('div', { class: 'vj-final__racha-t', text: 'Racha de ' + UI.days(day.streak) }),
          el('div', { class: 'vj-final__racha-p', text: 'Vuelve mañana para no perderla.' })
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

    /* Los botones del kit: con misión real, «Ir a la misión real» (morado) y
       «Seguir» (blanco); sin ella, solo «Seguir», en verde. En el teléfono
       se quedan pegados abajo para no tener que buscarlos. */
    var acciones = [];
    if (lesson.mission) {
      acciones.push(botonVj('vj-btn--morado vj-btn--grande', [el('span', { text: 'Ir a la misión real' })],
        function () { UI.Router.go('mission', { id: lesson.id }); }, true));
      acciones.push(botonVj('vj-btn--sec vj-btn--grande', [el('span', { text: 'Seguir' })], exit, true));
    } else {
      acciones.push(botonVj('vj-btn--ok vj-btn--grande', [el('span', { text: 'Seguir' })], exit, true));
    }
    wrap.appendChild(el('div', { class: 'vj-final__botones' }, acciones));
    body.appendChild(wrap);
    // El final se empieza a leer desde arriba: el título y las estrellas.
    // En ancho se desplaza el cuerpo; en el teléfono, el lado que lo contiene.
    body.scrollTop = 0;
    var desplaza = quienDesplaza(body);
    if (desplaza) { try { desplaza.scrollTop = 0; } catch (e) {} }
    /* El botón que tenía el foco ya no existe: el foco pasa al título del final (como en la nota)
       y el lector se entera de que la lección terminó. */
    var tituloFinal = wrap.querySelector('.vj-final__cab .h1');
    if (tituloFinal) { try { tituloFinal.focus({ preventScroll: true }); } catch (e) {} }
    // El título cuelga sobre la escena: la figura se acomoda debajo.
    acomodaEscena();
    var sesion = S;
    setTimeout(function () { if (S === sesion) acomodaEscena(); }, 320);

    /* El contador del HUD pasa a lo ganado en total (lo que dice la tarjeta),
       de golpe y con su saltito. */
    var hud = d.getElementById('lesson-xp');
    if (hud) {
      var hb = hud.querySelector('b');
      if (hb) hb.textContent = String(gained);
      hud.setAttribute('aria-label', gained + ' XP ganados en esta lección');
      golpe(hud);
    }
  }

  /** De una a tres estrellas según los errores (0 / 1 / 2 o más). Solo se ven. */
  function estrellasDe(errores) {
    var n = errores === 0 ? 3 : errores === 1 ? 2 : 1;
    var caja = el('div', { class: 'vj-estrellas', role: 'img', 'aria-label': n + ' de 3 estrellas' });
    var html = '';
    for (var k = 0; k < 3; k++) {
      html += '<svg class="vj-estrella' + (k < n ? ' is-ganada' : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
        '<path d="M12 2.4l2.95 6.1 6.65.85-4.9 4.6 1.3 6.6L12 17.3l-6 3.25 1.3-6.6-4.9-4.6 6.65-.85z"/></svg>';
    }
    caja.innerHTML = html;
    return caja;
  }

  /* La tira de la libreta: las tres ideas del encargo; las ganadas con su
     estampa, las que faltan con «?». */
  function tiraDeLaLibreta() {
    var keys = ideasDelEncargo();
    if (!keys.length) return null;
    var ganadas = 0;
    var tira = el('div', { class: 'vj-tira' }, keys.map(function (k, i) {
      var tiene = !!S.estampas[i];
      if (tiene) ganadas++;
      var estampa = tiene
        ? el('span', { class: 'vj-estampa' + (quieto() ? '' : ' is-sale'), 'aria-hidden': 'true', text: String(i + 1),
            style: { '--c': COLOR_IDEA[i], '--rot': [-6, 4, -3][i] + 'deg', animationDelay: (0.4 + i * 0.2).toFixed(1) + 's' } })
        : el('span', { class: 'vj-estampa vj-estampa--vacia', 'aria-hidden': 'true', text: '?' });
      return el('div', { class: 'vj-tira__i' }, [estampa, el('span', { text: tiene ? cortoDeIdea(i) : 'Pendiente' })]);
    }));
    return el('div', { class: 'vj-final__libreta' }, [
      el('p', { class: 'vj-final__k', text: 'Tu libreta · ' + ganadas + ' de ' + keys.length + ' estampas' }),
      tira
    ]);
  }

  /* De dónde salió el XP, con los números de verdad. El multiplicador lo
     aplica addXP; aquí solo se dice. */
  function desgloseDeXP(deAciertos, deLeccion, bono, mult, encargo) {
    var partes = [];
    if (deAciertos > 0) partes.push('Aciertos +' + deAciertos);
    partes.push((encargo ? 'Encargo +' : 'Lección +') + deLeccion);
    if (bono) partes.push('Bono sin errores +' + bono);
    if (mult > 1) partes.push('×' + mult + ' con XP doble');
    else if (mult < 1) partes.push('a la mitad sin energía');
    return partes.join(' · ');
  }

  /* El mapa chico del nivel (D:2016-2029). No sabe nada nuevo: lee
     Engine.pathState(), la misma cuenta con la que la Ruta decide qué está
     hecho, qué se abre y qué sigue con candado. «Sigue» es el nodo activo de
     la Ruta. Una lección sin nivel en la Ruta (las de prueba) no lo lleva. */
  var SVG_CANDADO = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M7 10V8a5 5 0 0 1 10 0v2h1v11H6V10zm2 0h6V8a3 3 0 0 0-6 0z"/></svg>';

  function mapaChico(lesson) {
    var todos, nodos, aqui = -1, i;
    try {
      todos = w.Engine.pathState();
      nodos = todos.filter(function (x) { return x.node.level === lesson.level; });
    } catch (e) { return null; }
    for (i = 0; i < nodos.length; i++) if (nodos[i].node.id === lesson.id) aqui = i;
    if (aqui < 0 || nodos.length < 2) return null;
    var lecciones = nodos.filter(function (x) { return x.node.kind === 'lesson'; });
    var numero = 0;
    for (i = 0; i < lecciones.length; i++) if (lecciones[i].node.id === lesson.id) numero = i + 1;

    var tramo = nodos.length - 1;
    var ruta = el('ol', { class: 'vj-mapa__ruta', 'aria-label': 'Nivel ' + lesson.level });
    /* La línea verde va junto a la lista, no dentro: en un <ol> solo caben <li>. */
    var pista = el('div', { class: 'vj-mapa__pista' }, [
      el('i', { class: 'vj-mapa__linea', 'aria-hidden': 'true',
        style: { '--hasta': String(aqui / tramo), '--desde': String(Math.max(0, aqui - 1) / tramo) } }),
      ruta
    ]);
    nodos.forEach(function (x, n) {
      var datos = x.node.data || {};
      var esta = n === aqui;
      var clase = esta ? 'is-ahora' : x.state === 'done' ? 'is-hecho' : (x.state === 'active' || x.state === 'unlocked') ? 'is-abre' : '';
      // Etiquetas que sirven igual para una lección, un repaso o una misión.
      var dice = esta ? ', la acabas de terminar' : x.state === 'done' ? ', ya lista' : clase ? ', se puede jugar' : ', cerrada';
      var dentro = el('span', { class: 'sin-iconos', 'aria-hidden': 'true' });
      if (clase) dentro.textContent = datos.icon || '•';
      else dentro.innerHTML = SVG_CANDADO;
      ruta.appendChild(el('li', { class: 'vj-nodo ' + clase }, [
        el('span', { class: 'sr-only', text: (datos.title || '') + dice }),
        dentro
      ]));
    });

    var sigue = null;
    try { sigue = w.Engine.activeNode(); } catch (e) {}
    var sig = (sigue && sigue.state !== 'done' && sigue.node.id !== lesson.id && sigue.node.data) ? sigue.node.data.title : '';
    return el('div', { class: 'vj-mapa' }, [
      el('p', { class: 'vj-final__k', text: 'Nivel ' + lesson.level + (numero ? ' · ' + numero + ' de ' + lecciones.length : '') }),
      pista,
      sig ? el('p', { class: 'vj-mapa__sig' }, ['Sigue: ', el('b', { text: sig })]) : null
    ]);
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

     En el molde el vecino ya no se dibuja aquí: está en la escena, de fiesta
     si se lo ganó (`festeja`), y su frase la dice en la caja de diálogo.
     Devuelve { quien, nombre, dice, festeja, lineaDice, node } —`node`, las
     líneas que van bajo las estrellas; `lineaDice`, la de su frase, por si
     la caja ya la dice—, o null si no hay nada. Sin elenco no hay frase (no
     se sabría de quién es), pero el título y el logro ganados salen igual. */
  function cierreDe(lesson) {
    var c = lesson.cierre;
    if (!c || typeof c !== 'object') return null;
    var sostiene = typeof c.si === 'number';
    var ganado = sostiene && S.resueltos[c.si] === true;
    var dice = (ganado || !sostiene) ? c.dice : c.otra;

    var E = w.Elenco, nombre = '', quien = null;
    try {
      if (c.quien && E && E.existe && E.existe(c.quien)) {
        quien = c.quien;
        nombre = (E.nombre && E.nombre(c.quien)) || '';
      }
    } catch (e) {
      console.warn('[leccion] no se pudo saber quién cierra la lección', e);
    }

    var lineas = [], lineaDice = null;
    if (ganado && c.titulo) lineas.push(el('h3', { class: 'lesson-cierre__t', text: c.titulo }));
    // Con `sin-iconos`: un emoji en lo que dice el vecino es parte de su frase.
    if (dice && nombre) {
      lineaDice = el('p', { class: 'lesson-cierre__dice sin-iconos' }, ['«' + dice + '» — ', el('b', { text: nombre })]);
      lineas.push(lineaDice);
    }
    if (ganado && c.logro) lineas.push(el('p', { class: 'lesson-cierre__logro', text: c.logro }));

    if (!lineas.length && !quien) return null;
    return {
      quien: quien,
      nombre: nombre,
      dice: (dice && nombre) ? dice : '',
      festeja: ganado || !sostiene,
      lineaDice: lineaDice,
      node: lineas.length ? el('div', { class: 'lesson-cierre' }, lineas) : null
    };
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
