/* ==========================================================================
   MODO EMPRENDEDOR — arranque, barra superior y navegación
   ========================================================================== */
(function (w, d) {
  'use strict';

  var UI = w.UI, el = UI.el, C = w.CONFIG;

  /* «La calle» (v1.34.0): las pestañas de la maqueta, con sus iconos dibujados
     (js/core/ico-calle.js). Las rutas no cambian; solo «Ruta» pasa a «Calle». */
  var TABS = [
    { key: 'home',      ico: 'calle',   label: 'Calle' },
    { key: 'simulator', ico: 'fabrica', label: 'Simulador' },
    { key: 'mentor',    ico: 'mentor',  label: 'Mentor' },
    { key: 'business',  ico: 'negocio', label: 'Negocio' },
    { key: 'profile',   ico: 'perfil',  label: 'Perfil' }
  ];

  function ico(nombre) { return (w.IcoCalle && w.IcoCalle.svg) ? w.IcoCalle.svg(nombre) : ''; }

  var NO_CHROME = { onboarding: 1, lesson: 1, mission: 1 };

  /* Pantallas que se pueden volver a pintar sin quitarle nada al usuario. Es
     lista blanca y no lista negra a propósito: una pantalla nueva no debería
     heredar el permiso de interrumpir sin que alguien lo decida. Las que
     faltan —lección, reto, registro, simulador, mentor, emprendimiento,
     apariencia— tienen trabajo a medias que no se puede tirar. */
  var REPINTABLE = { home: 1, profile: 1, league: 1, business: 1 };

  /* ------------------------- Barra superior (el marcador) -------------------------

     «La calle» (v1.34.0): el HUD .ua-hud con las mismas fichas y los mismos
     destinos de siempre, en el mismo orden: racha, monedas, vidas, ⚡x2,
     hueco, XP con rango y liga. Cada ficha es un <button> con su aria-label
     completo. Se repinta como siempre (cada 30 s, al volver, al cambiar
     Impulso, entre pestañas) SIN animación de entrada: solo el número que
     cambió da un golpe (vj-golpe). */

  var ultimos = {};      // el último número pintado de cada ficha

  function golpeSiCambia(clave, valor, nodo) {
    if (ultimos[clave] != null && ultimos[clave] !== valor) nodo.classList.add('vj-golpe');
    ultimos[clave] = valor;
  }

  /** 12 480 → «12,4 mil». Para la ficha de XP en pantallas de 320 px. */
  function abreviado(n) {
    if (n < 10000) return UI.num(n);
    var mil = Math.floor(n / 100) / 10;
    return String(mil).replace('.', ',') + ' mil';
  }

  function renderTopbar() {
    var bar = d.getElementById('topbar');
    if (!bar) return;
    var s = w.Store.state;
    UI.clear(bar);
    bar.className = 'ua-hud';

    var rank = C.rankFor(s.xp);
    var marca = (w.BRAND && w.BRAND.nombre) || 'Modo Emprendedor';

    // La marca solo se ve en ancho (css/vj-app.css); para los lectores de pantalla sobra.
    bar.appendChild(el('div', { class: 'ua-hud__marca', 'aria-hidden': 'true', text: marca }));

    // Racha
    bar.appendChild(ficha('racha', 'fuego', String(s.streak), 'Racha de ' + UI.days(s.streak), function () {
      UI.sheet([
        el('div', { class: 'col', style: { alignItems: 'center', gap: '10px' } }, [
          el('div', { class: 'flame', style: { fontSize: '54px' }, text: '🔥' }),
          el('div', { class: 'h1', text: UI.days(s.streak) }),
          el('div', { class: 'small t-center', text: 'Tu mejor racha: ' + UI.days(s.bestStreak) + '.\nCompleta una lección al día para no perderla.' }),
          s.freezes > 0 ? UI.chip(s.freezes + ' congelador' + (s.freezes === 1 ? '' : 'es'), 'blue', '🧊') : null
        ]),
        UI.btn('Entendido', { variant: 'ghost', onClick: UI.closeSheet })
      ]);
    }, s.streak === 0));

    // Monedas
    bar.appendChild(ficha('monedas', 'moneda', UI.num(s.coins), UI.num(s.coins) + ' monedas, abre la tienda',
      function () { w.Shop.open(); }));

    /* Vidas.

       Con Impulso la pastilla enseña ∞ y su hoja cuenta otra cosa. Es el
       único sitio de la barra donde se nota la suscripción, y no lleva
       corona, ni brillo, ni insignia: quien paga no necesita que se lo
       recuerden cada vez que mira la pantalla. */
    var V = C.VIDAS;
    var infinita = w.Engine.energiaIlimitada();
    var eta = w.Engine.heartsETA();
    var minutos = Math.round(V.regenMs / 60000);

    bar.appendChild(ficha(
      'vidas', 'corazon',
      infinita ? '∞' : String(s.hearts),
      infinita ? 'Energía sin límite' : s.hearts + ' de ' + V.max + ' vidas',
      function () {
        UI.sheet(infinita ? [
          el('div', { class: 'col', style: { alignItems: 'center', gap: '10px' } }, [
            el('div', { style: { fontSize: '48px' }, text: '❤️' }),
            el('div', { class: 'h2', text: 'Energía sin límite' }),
            el('div', { class: 'small t-center', text: 'Con Impulso no hay esperas. Aprende hasta que tú quieras parar.' })
          ]),
          UI.btn('Cerrar', { variant: 'ghost', onClick: UI.closeSheet })
        ] : [
          el('div', { class: 'col', style: { alignItems: 'center', gap: '10px' } }, [
            el('div', { style: { fontSize: '48px' }, text: s.hearts > 0 ? '❤️' : '💔' }),
            el('div', { class: 'h2', text: s.hearts + ' de ' + V.max + ' vidas' }),
            el('div', { class: 'small t-center', text: eta
              ? 'Siguiente vida en ' + eta + '. Se recupera una cada ' + minutos + ' minutos.'
              : 'Tienes todas tus vidas. Se pierde una por cada error en las lecciones.' }),
            /* Sin energía no se bloquea nada: solo se avanza más despacio.
               Decirlo aquí evita que alguien crea que se quedó fuera. */
            s.hearts <= 0 ? el('div', { class: 'small t-center',
              text: 'Puedes seguir aprendiendo igual. Los puntos valen la mitad hasta que vuelva.' }) : null
          ]),
          s.hearts < V.max ? UI.btn('Recargar por ' + V.recarga + ' 🪙', { variant: 'gold', onClick: function () {
            if (w.Store.state.coins < V.recarga) { UI.toast('No tienes suficientes monedas', 'red', '🪙'); return; }
            w.Engine.addCoins(-V.recarga); w.Engine.refillHearts();
            UI.closeSheet(); renderTopbar(); UI.toast('¡Vidas recargadas!', 'green', '❤️');
          } }) : null,
          UI.btn('Cerrar', { variant: 'ghost', onClick: UI.closeSheet })
        ]);
      },
      !infinita && s.hearts === 0
    ));

    // XP doble activo: ficha propia; en 320 px pasa a insignia sobre la de XP (css/vj-app.css).
    var doble = !!(s.boostUntil && Date.now() < s.boostUntil);
    if (doble) {
      bar.appendChild(ficha('x2', 'rayo', 'x2', 'XP doble activo', function () {
        var min = Math.max(1, Math.ceil((s.boostUntil - Date.now()) / 60000));
        UI.toast('XP doble activo ' + min + ' minuto' + (min === 1 ? '' : 's') + ' más', 'gold', '⚡');
      }));
    }

    bar.appendChild(el('span', { class: 'ua-hud__hueco' }));

    // XP / rango
    var fxp = ficha('xp', 'brujula', UI.num(s.xp),
      UI.num(s.xp) + ' XP, rango ' + rank.name + (doble ? ', XP doble activo' : '') + ', abre tu perfil',
      function () { UI.Router.go('profile'); });
    if (s.xp >= 10000) {
      fxp.classList.add('ua-ficha--largo');
      fxp.insertBefore(el('b', { class: 'ua-ficha__corto', 'aria-hidden': 'true', text: abreviado(s.xp) }),
        fxp.querySelector('.ua-ficha__n').nextSibling);
    }
    fxp.appendChild(el('small', { class: 'ua-ficha__xp', 'aria-hidden': 'true', text: 'XP' }));
    if (doble) fxp.appendChild(el('i', { class: 'ua-ficha__x2', 'aria-hidden': 'true', text: '⚡x2' }));
    bar.appendChild(fxp);

    // Liga: solo icono
    var league = C.LEAGUES[w.Engine.leagueTier()];
    bar.appendChild(ficha('liga', 'trofeo', '', 'Liga ' + league.name + ', abre la liga',
      function () { UI.Router.go('league'); }));

    // Sin conexión: una tira bajo el marcador, solo cuando de verdad no hay red.
    if (w.navigator && w.navigator.onLine === false) bar.appendChild(UI.sinRed());
  }

  /** Una ficha del marcador: <button> con icono, número y aria-label completo. */
  function ficha(tipo, icono, valor, etiqueta, onClick, apagada) {
    var b = el('button', {
      class: 'vj-ficha vj-ficha--boton ua-ficha ua-ficha--' + tipo + (apagada ? ' is-apagada' : ''),
      type: 'button', 'aria-label': etiqueta,
      html: ico(icono),
      onclick: function () { w.Sound.tap(); onClick(); }
    });
    if (valor) {
      var n = el('b', { class: 'ua-ficha__n', 'aria-hidden': 'true', text: valor });
      b.appendChild(n);
      golpeSiCambia(tipo, valor, n);
    }
    return b;
  }

  /* ------------------------- Barra de pestañas ------------------------- */

  function renderTabbar(active) {
    var bar = d.getElementById('tabbar');
    if (!bar) return;
    UI.clear(bar);
    bar.className = 'ua-barra';
    var weekly = w.Engine.weeklyList().some(function (x) { return x.complete && !x.claimed; });

    // Chispa arriba de la barra lateral (solo en ancho): decorativa, no es botón.
    bar.appendChild(el('div', {
      class: 'ua-barra__chispa', 'aria-hidden': 'true',
      html: w.Mascot ? w.Mascot.svg('happy') : ''
    }));

    TABS.forEach(function (t) {
      var isActive = t.key === active;
      var btn = el('button', {
        class: 'ua-tab' + (isActive ? ' is-aqui' : ''), type: 'button',
        'aria-label': t.label + (t.key === 'home' && weekly ? ', hay un premio por reclamar' : ''),
        'aria-current': isActive ? 'page' : null,
        onclick: function () {
          // Encendida no siempre es «ya estás aquí»: en Ajustes se enciende
          // Perfil, y tocarla tiene que llevar al Perfil.
          if (isActive && UI.Router.current === t.key) return;
          w.Sound.whoosh();
          w.Sound.buzz(10);
          UI.Router.go(t.key);
        }
      }, [
        el('span', { class: 'ua-tab__ico', 'aria-hidden': 'true', html: ico(t.ico) }),
        el('span', { class: 'ua-tab__t', text: t.label })
      ]);
      if (t.key === 'home' && weekly) btn.appendChild(el('i', { class: 'ua-tab__punto', 'aria-hidden': 'true' }));
      bar.appendChild(btn);
    });
  }

  /* ------------------------- Cromo ------------------------- */

  function showChrome(on) {
    d.getElementById('topbar').hidden = !on;
    d.getElementById('tabbar').hidden = !on;
    /* Con barras, en ancho, #phone se vuelve rejilla de dos columnas (barra a
       la izquierda). Sin ellas (lección, misión, bienvenida) la vista ocupa
       todo el ancho. css/vj-app.css. */
    var marco = d.getElementById('phone');
    if (marco) marco.classList.toggle('con-barras', !!on);
  }

  function onRoute(name) {
    var chrome = !NO_CHROME[name];
    showChrome(chrome);
    /* Qué pantalla se está viendo, escrito en el marco del teléfono.
       Va aquí y no en el contenido porque el telón de la Ruta tiene que
       quedarse quieto mientras el mapa se desplaza por encima, y el marco es
       lo único de la app que no se mueve nunca. Solo la Ruta lo usa hoy; para
       el resto de pantallas es un atributo que nadie lee. */
    var marco = d.getElementById('phone');
    if (marco) marco.setAttribute('data-screen', name);
    /* Y en <body>, para el kit «La calle» (css/vj-app.css): las hojas, ventanas
       y avisos viven fuera de #phone, así que el vestido se cuelga de aquí y
       deja fuera la lección con :where(body:not([data-pantalla="lesson"])). */
    d.body.setAttribute('data-pantalla', name);
    // Los avisos solo se retienen dentro de la misión (su premio va primero).
    if (name !== 'mission') UI.soltarAvisos();
    /* En los navegadores sin `dvh` la lección le deja al marco su alto de
       verdad (--vj-alto, js/screens/lesson.js). Al salir de ella por
       cualquier camino (la ✕, «Seguir», la misión) se quita: no queda nada
       pegado. Entrar a otra lección no pasa por aquí con otro nombre: esa
       lo vuelve a poner. */
    if (marco && name !== 'lesson' && marco.style.getPropertyValue('--vj-alto')) marco.style.removeProperty('--vj-alto');
    if (chrome) {
      renderTopbar();
      /* Ajustes es una pantalla del Perfil: se entra desde él y se vuelve a
         él, así que su pestaña se queda encendida. Sin esto la barra se
         apagaba entera, como si se hubiera salido a otra parte. */
      renderTabbar(TABS.some(function (t) { return t.key === name; }) ? name
                   : (name === 'ajustes' ? 'profile' : null));
    }
    /* Si un avance del negocio quedó sin poder ofrecerse —se decidió dentro de
       una misión, y ahí no se interrumpe— este es el momento de recogerlo.
       Envuelto: compartir es un extra y no puede tumbar la navegación. */
    try { if (w.Venture && w.Venture.onRutaCambiada) w.Venture.onRutaCambiada(name); }
    catch (e) { console.warn('[comparte]', e); }
    /* Foco al título de la pantalla nueva: quien navega con teclado o con
       lector de pantalla se entera de que cambió la vista. Solo al CAMBIAR de
       pantalla: ni al arrancar ni en los repintados (Router.refresh vuelve a
       pasar por aquí con el mismo nombre). La lección se queda como estaba. */
    var antes = rutaVista;
    rutaVista = name;
    if (antes && antes !== name && name !== 'lesson') enfocaTitulo();
  }

  var rutaVista = null;

  /** Lleva el foco al h1 de la vista, sin mover el desplazamiento. El h1 recibe
      tabindex="-1": toma el foco sin entrar en el orden del tabulador y sin
      anillo (css/vj-app.css). No se lo quita a nadie que ya lo tenga: ni a un
      campo o botón de la pantalla nueva, ni a una ventana u hoja abierta. */
  function enfocaTitulo() {
    var view = d.getElementById('view');
    if (!view) return;
    var act = d.activeElement;
    if (act && act !== d.body) {
      if (view.contains(act)) return;
      if (act.closest && act.closest('[role="dialog"]')) return;
    }
    var h = view.querySelector('h1');
    if (!h) return;
    if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1');
    try { h.focus({ preventScroll: true }); } catch (e) { try { h.focus(); } catch (e2) {} }
  }

  /* ------------------------- Respaldo ------------------------- */

  var BACKUP_FILE = (w.BRAND && w.BRAND.archivoRespaldo) || 'modo-emprendedor-respaldo.json';
  var BACKUP_EVERY_DAYS = 7;

  function exportBackup() {
    UI.download(BACKUP_FILE, w.Store.exportJSON());
    w.Store.markBackup();
    UI.toast('Respaldo descargado', 'green', '⬇️');
  }

  function copyBackup() {
    UI.copy(w.Store.exportJSON());
    w.Store.markBackup();
  }

  /** Cuánto progreso hay realmente en juego: no se molesta a quien acaba de entrar. */
  function backupStake() {
    var s = w.Store.state;
    var secciones = s.dossier ? Object.keys(s.dossier).length : 0;
    return s.stats.lessons + s.stats.missions * 3 + secciones;
  }

  /** Recordatorio automático: la exportación existe, pero nadie la usa a tiempo. */
  function maybeRemindBackup() {
    var s = w.Store.state;
    var b = s.backup;
    if (!b || b.remind === false) return;
    if (backupStake() < 4) return;                    // todavía no hay nada que perder
    var t = w.Store.today();
    if (b.promptedDay === t) return;                  // como mucho, una vez al día
    var since = w.Store.daysSinceBackup();
    if (since != null && since < BACKUP_EVERY_DAYS) return;

    w.Store.set(function (st) { st.backup.promptedDay = t; }, 'backup');
    backupSheet(since);
  }

  function backupSheet(since) {
    var s = w.Store.state;
    UI.sheet([
      el('div', { class: 'row', style: { gap: '12px', alignItems: 'flex-start' } }, [
        el('div', { class: 'mascot mascot--sm', html: w.Mascot.svg('think') }),
        el('div', { class: 'speech' }, [
          el('h2', { class: 'h4', text: 'Guarda una copia de tu progreso' }),
          el('div', { class: 'small', style: { marginTop: '6px' },
            text: since == null
              ? 'Todo lo que llevas vive solo en este navegador. Si borras los datos del sitio o cambias de teléfono, se pierde. Evitarlo toma cinco segundos.'
              : 'Tu último respaldo fue hace ' + UI.days(since) + '. Todo lo que hiciste desde entonces solo existe en este navegador.' })
        ])
      ]),
      el('div', { class: 'row wrap', style: { gap: '8px' } }, [
        UI.chip(UI.count(s.stats.lessons, 'lección', 'lecciones'), 'green', '📚'),
        UI.chip(UI.count(s.stats.missions, 'misión', 'misiones'), 'purple', '🎯'),
        UI.chip(UI.num(s.xp) + ' XP', 'gold', '⚡'),
        s.streak > 0 ? UI.chip('racha de ' + UI.days(s.streak), 'brand', '🔥') : null
      ]),
      UI.btn('Descargar respaldo', {
        variant: 'brand', size: 'lg',
        onClick: function () { exportBackup(); UI.closeSheet(); }
      }),
      UI.btn('Copiar al portapapeles', {
        variant: 'ghost',
        onClick: function () { copyBackup(); UI.closeSheet(); }
      }),
      /* Solo se restaura desde un archivo (App.restoreFromFile): decir «pégalo
         en tus notas» era prometer una vuelta que no existe. */
      el('div', { class: 'tiny t-center', style: { textTransform: 'none', letterSpacing: '0' },
        text: 'Guárdalo en tus archivos o en tu nube: se restaura desde Perfil › Ajustes › Tus datos.' }),
      UI.btn('Ahora no', { variant: 'flat', onClick: UI.closeSheet }),
      UI.btn('No volver a recordármelo', {
        variant: 'flat',
        onClick: function () {
          w.Store.set(function (st) { st.backup.remind = false; }, 'backup');
          UI.closeSheet();
          UI.toast('Puedes reactivarlo en Perfil › Ajustes › Tus datos', 'blue', '⚙️', 3400);
        }
      })
    ]);
  }

  /* ------------------------- Instalación (PWA) ------------------------- */

  var deferredPrompt = null;

  /** ¿Ya se está usando como app instalada? Entonces no hay nada que ofrecer. */
  function isStandalone() {
    try {
      return (w.matchMedia && w.matchMedia('(display-mode: standalone)').matches) ||
             w.navigator.standalone === true;
    } catch (e) { return false; }
  }

  function isIOS() {
    return /iphone|ipad|ipod/i.test(w.navigator.userAgent) ||
           // iPad moderno se declara como Mac; se distingue por el táctil.
           (/macintosh/i.test(w.navigator.userAgent) && w.navigator.maxTouchPoints > 1);
  }

  // Chrome lanza esto cuando la app cumple los requisitos de instalación.
  // Hay que guardarlo: solo se puede mostrar el diálogo desde un gesto del usuario.
  w.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
  });

  w.addEventListener('appinstalled', function () {
    deferredPrompt = null;
    UI.toast('¡Instalada! Ya puedes abrirla desde tu pantalla de inicio', 'green', '🚀', 4000);
  });

  function canInstall() { return !!deferredPrompt; }

  function promptInstall() {
    if (!deferredPrompt) return Promise.resolve(false);
    var p = deferredPrompt;
    deferredPrompt = null;                 // un evento guardado solo sirve una vez
    p.prompt();
    return p.userChoice.then(function (r) {
      return r && r.outcome === 'accepted';
    }).catch(function () { return false; });
  }

  /* ------------------------- Service worker ------------------------- */

  function registerSW() {
    /* En la app de iPhone todo viaja dentro del paquete: no hay nada que
       precargar, y capacitor://localhost cuenta como «local» para la
       comprobación de abajo. */
    if (w.Nativo && w.Nativo.es) return;
    if (!('serviceWorker' in w.navigator)) return;
    // file:// no admite service workers y https es obligatorio salvo en local.
    var esLocal = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    if (location.protocol !== 'https:' && !esLocal) return;
    // Después de la carga: registrar el SW compite con el arranque de la app.
    w.addEventListener('load', function () {
      w.navigator.serviceWorker.register('sw.js').catch(function (e) {
        console.warn('[sw] no se pudo registrar:', e);
      });
    });
  }

  /* ------------------------- Accesos directos ------------------------- */

  /* ------------------------- La vuelta del pago -------------------------

     Stripe devuelve a ./?impulso=ok después de pagar y a ./?impulso=no si se
     arrepintió. Llega en una PESTAÑA NUEVA —la que abrió la pantalla de
     Impulso—, porque el router de esta app vive solo en memoria: no hay hash
     ni History API, así que salir a otro dominio y volver no tiene forma de
     recuperar su sitio. Esa pestaña arranca la app entera y aterriza aquí.

     La pestaña original se entera por su cuenta: al recuperar el foco pide el
     pase otra vez. Las dos acaban enseñando lo mismo sin hablar entre ellas.
     ---------------------------------------------------------------------- */

  function vueltaDelPago() {
    var m;
    try { m = /[?&]impulso=([a-z]+)/i.exec(location.search || ''); } catch (e) { return null; }
    if (!m) return null;
    var que = m[1].toLowerCase();
    // Se limpia siempre: si no, recargar repetiría la celebración.
    try {
      if (w.history && w.history.replaceState) w.history.replaceState(null, '', location.pathname);
    } catch (e) { /* da igual */ }
    return que;
  }

  /** Los accesos directos del icono instalado abren ./?go=mentor y similares. */
  function shortcutRoute() {
    try {
      var m = /[?&]go=([a-z]+)/i.exec(location.search || '');
      if (!m) return null;
      var destino = m[1].toLowerCase();
      var valida = TABS.some(function (t) { return t.key === destino; });
      // La URL se limpia siempre: si no, recargar repetiría el salto.
      if (w.history && w.history.replaceState) {
        w.history.replaceState(null, '', location.pathname);
      }
      return valida ? destino : null;
    } catch (e) { return null; }
  }

  /* ------------------------- Arranque ------------------------- */

  function boot() {
    medirVentana();       // antes de pintar: el alto de #phone sale bien desde el primer cuadro
    w.FX.init();
    var had = w.Store.init();
    // El perfil del emprendimiento se garantiza en el arranque: quien ya venía
    // usando la app lo recibe migrado desde su perfil y su expediente, sin
    // perder XP, racha, lecciones ni insignias.
    try { w.Venture.ensure(); } catch (e) { console.warn('[venture]', e); }
    var s = w.Store.state;

    d.documentElement.setAttribute('data-theme', s.settings.theme || 'light');

    // La apariencia del negocio, antes de pintar la primera pantalla: si se
    // aplicara después, se vería un parpadeo del tema genérico al del usuario.
    // asegurar() es idempotente a propósito — boot() vuelve a ejecutarse al
    // restaurar un respaldo o al reiniciar el progreso.
    try { w.Persona.asegurar(); } catch (e) { console.warn('[persona]', e); }

    if (s.__freezeUsed) {
      w.Store.set(function (st) { delete st.__freezeUsed; }, 'freeze');
      // Detrás del arranque, que ocupa la pantalla entera por encima de todo:
      // un aviso a los 900 ms se consumía sin que nadie lo viera. Se espera a
      // que la pantalla de arranque se haya ido de verdad.
      trasElArranque(function () {
        UI.toast('Se usó un congelador: tu racha sigue viva', 'blue', '🧊', 3600);
      }, 900);
    }

    UI.Router.stack = [];
    UI.Router.current = null;

    // Se consultan siempre, incluso en el onboarding: así la URL queda limpia.
    var atajo = shortcutRoute();
    var pago = vueltaDelPago();

    /* El pase, antes de pintar nada. Es asíncrono —verificar una firma lo
       es—, pero la pantalla de arranque dura 2,45 s como mínimo y esto tarda
       un milisegundo: cuando el usuario ve la primera pantalla, la energía ya
       sabe si es infinita. Y si tardara, `alCambiar` repinta.

       Silencioso a propósito: si falla, la app se comporta como gratis, que
       es el estado seguro y el que ya funcionaba antes de que Impulso
       existiera. */
    if (w.Impulso) {
      w.Impulso.arrancar().then(function () {
        if (!NO_CHROME[UI.Router.current]) renderTopbar();
      });
    }

    if (!had || !s.onboarded) {
      showChrome(false);
      UI.Router.go('onboarding', {}, 'none');
    } else {
      showChrome(true);

      /* ¿Venimos del enlace del correo de la Plaza?

         Se pinta la Ruta igual, siempre. revisarEnlace() canjea la sesión
         contra el servidor y eso tarda: si la pantalla dependiera de que
         termine, quien toca el enlace vería un rectángulo en blanco durante
         un segundo largo. Pinta la Ruta, y cuando la sesión esté lista, la
         Plaza se abre sola por encima.

         Lo que sí se salta es el saludo: dos avisos encimados a alguien que
         acaba de tocar un enlace es ruido. */
      var deEnlace = /[#&]plaza=/.test(String(w.location.hash || ''));

      UI.Router.go(atajo || 'home', {}, 'none');

      if (deEnlace) {
        try { w.PlazaScreen.revisarEnlace(); } catch (e) { console.warn('[plaza]', e); }
      } else if (pago) {
        /* Acaba de volver de pagar. Ni saludo ni recordatorio de respaldo:
           encimar tres cosas a alguien que acaba de darte dinero es la peor
           forma de recibirle. */
        trasElArranque(function () {
          if (w.ImpulsoScreen) w.ImpulsoScreen.vuelta(pago);
        }, 400);
      } else {
        greet();
        // Después del saludo, para no encimar dos avisos.
        setTimeout(maybeRemindBackup, 5200);
      }
    }

    enlazarUnaVez();

    /* La primera pantalla ya está pintada: la de arranque puede irse, y el
       cambio se ve instantáneo porque debajo no hay nada por hacer.

       Va al final de boot() y no antes: aquí es donde de verdad hay algo que
       enseñar. Y es idempotente, que importa porque boot() vuelve a correr al
       restaurar un respaldo y al reiniciar el progreso — ninguna de esas dos
       cosas debe volver a mostrar el arranque.

       Si esta línea no llegara a ejecutarse nunca porque algo de arriba lanzó
       una excepción, splash.js tiene su propio guardián de 3 s. Por eso esto
       es un aviso y no la única salida. */
    if (w.Splash) w.Splash.appReady();
  }

  /** Ejecuta algo cuando la pantalla de arranque ya no tapa nada. Si no hay
      arranque —o ya se fue— es un setTimeout normal. El tope de 4 s es un
      seguro: el guardián de splash.js cierra a los 3 s pase lo que pase, así
      que si a los 4 seguimos esperando es que algo va mal y vale más enseñar
      el aviso tarde que no enseñarlo nunca. */
  function trasElArranque(fn, retraso) {
    var esperando = 0;
    (function mirar() {
      if (!w.Splash || !w.Splash.activa() || esperando >= 4000) {
        setTimeout(fn, retraso || 0);
        return;
      }
      esperando += 120;
      setTimeout(mirar, 120);
    })();
  }

  /* ------------------------- Enlaces de por vida -------------------------

     boot() no se ejecuta una sola vez: vuelve a correr al restaurar un
     respaldo y al reiniciar el progreso. Todo lo que se enganche aquí dentro
     sin protección se duplica en cada pasada — un temporizador más, un
     oyente más, un aviso repetido por cada vez que el usuario restauró algo.
     Esto se engancha una vez y para siempre.
     ------------------------------------------------------------------------ */

  var enlazado = false;

  /* ------------------------- Medidas de la ventana -------------------------

     Sin dvh (iOS 15.0 a 15.3) #phone toma --vj-alto, lo que de verdad se ve; y
     sin consultas de contenedor (iOS 15 entero) las escenas del barrio fuera
     de la lección calculan la figura con --vj-vh (css/vj-escena.css). Las dos
     se escriben en <html>: #phone las hereda. Dentro de la lección mandan las
     que lesson.js pone en su sitio, y al salir onRoute quita la de #phone. */

  function medirVentana() {
    var raiz = d.documentElement;
    var alto = w.innerHeight;
    if (!alto) return;
    var css = w.CSS && w.CSS.supports;
    if (!(css && w.CSS.supports('height', '100dvh'))) raiz.style.setProperty('--vj-alto', Math.round(alto) + 'px');
    if (!(css && w.CSS.supports('container-type', 'size'))) raiz.style.setProperty('--vj-vh', (alto / 100) + 'px');
  }

  function enlazarUnaVez() {
    if (enlazado) return;
    enlazado = true;

    medirVentana();
    w.addEventListener('resize', medirVentana);
    w.addEventListener('orientationchange', function () {
      medirVentana();
      // iOS da la medida nueva un poco después de girar.
      setTimeout(medirVentana, 300);
    });

    /* Sin conexión: la tira del marcador aparece y se va sola. El resto de la
       app funciona igual sin red. */
    function alCambiarRed() { if (!NO_CHROME[UI.Router.current]) renderTopbar(); }
    w.addEventListener('online', alCambiarRed);
    w.addEventListener('offline', alCambiarRed);

    /* Al cruzar la consulta de ancho (girar la tableta, agrandar la ventana)
       cambia la colocación: una hoja abierta se cierra (en ancho es ventana
       centrada, en teléfono sube de abajo) y la pantalla se repinta si se
       puede sin quitarle nada a nadie. */
    UI.alCambiarAncho(function () {
      UI.closeSheet();
      if (REPINTABLE[UI.Router.current]) UI.Router.refresh();
    });

    // Regeneración de vidas en segundo plano
    setInterval(function () {
      if (w.Store.rollDay()) {
        if (!NO_CHROME[UI.Router.current]) renderTopbar();
      }
    }, 30000);

    /* Cuando Impulso se enciende o se apaga cambia la barra —el ∞— y cambia
       lo que enseña la pantalla que esté abierta. Se avisa desde un solo
       sitio para que ninguna pantalla tenga que acordarse de preguntar. */
    if (w.Impulso) {
      w.Impulso.alCambiar(function () {
        if (!NO_CHROME[UI.Router.current]) renderTopbar();
        if (REPINTABLE[UI.Router.current]) UI.Router.refresh();
      });
    }

    // Refresca al volver a la pestaña y asegura el guardado al salir
    d.addEventListener('visibilitychange', function () {
      if (d.hidden) {
        w.Store.save(true);     // el guardado normal está diferido: al ocultar, se fuerza
      } else {
        w.Store.rollDay();
        if (!NO_CHROME[UI.Router.current]) renderTopbar();

        /* Volver a la pestaña es también la señal de que alguien acaba de
           pagar en otra: la pantalla de Impulso abre Stripe en pestaña nueva
           y esta se queda esperando. Se pide el pase, y si cambió algo,
           `alCambiar` repinta lo que haga falta.

           No fuerza en cada vuelta: `refrescar(false)` respeta su propia
           ventana de seis horas. Lo fuerza la pantalla de Impulso, que sí
           sabe que hay un pago en marcha. */
        if (w.Impulso) w.Impulso.refrescar(false);
      }
    });
    w.addEventListener('pagehide', function () { w.Store.save(true); });
    w.addEventListener('beforeunload', function () { w.Store.save(true); });

    /* Con dos pestañas abiertas cada una tenía su copia del estado en memoria,
       y la que se ocultaba escribía la suya encima de lo que la otra acabara
       de hacer: una lección terminada en una pestaña desaparecía al volver de
       la otra. El evento 'storage' solo llega a las DEMÁS pestañas, que es
       justo lo que hace falta: la que no escribió adopta lo escrito. */
    w.addEventListener('storage', function (e) {
      if (!e || e.key !== w.Store.KEY || !e.newValue) return;
      if (!w.Store.reload()) return;
      try { w.Venture.ensure(); } catch (err) { console.warn('[venture]', err); }
      try { w.Persona.asegurar(); } catch (err) { console.warn('[persona]', err); }
      if (!NO_CHROME[UI.Router.current]) renderTopbar();
      // Los datos se adoptan siempre; la pantalla solo se vuelve a pintar si
      // no hay nada a medias. Redibujar una lección a medio contestar, un
      // reto a medio escribir o el registro a medio llenar por culpa de otra
      // pestaña olvidada sería un remedio peor que la enfermedad.
      if (REPINTABLE[UI.Router.current]) UI.Router.refresh();
    });

    /* Quedarse sin espacio era invisible: la app seguía respondiendo, el
       usuario seguía avanzando y no se guardaba nada. Se avisa una sola vez,
       cuando ocurre. */
    w.Store.subscribe(function (s, motivo) {
      if (motivo !== 'guardado-error') return;
      UI.toast(w.Store.errorGuardado() === 'lleno'
        ? 'No queda espacio en este dispositivo: tu avance no se está guardando'
        : 'No se pudo guardar tu avance en este dispositivo',
        'red', '⚠️', 6000);
    });
  }

  function greet() {
    var s = w.Store.state;
    var t = w.Store.today();
    if (s.lastDay === t) return;
    var gap = s.lastDay ? w.Store.daysBetween(s.lastDay, t) : 0;
    setTimeout(function () {
      if (gap > 1 && s.bestStreak >= 3) {
        UI.toast('Te extrañamos. Hoy retomas donde lo dejaste.', 'blue', '👋', 3600);
      } else if (s.streak > 0) {
        UI.toast('Racha de ' + UI.days(s.streak) + '. ¡No la rompas hoy!', 'gold', '🔥', 3200);
      }
    }, 800);
  }

  /* ------------------------- Errores visibles ------------------------- */

  w.addEventListener('error', function (e) {
    console.error(e.error || e.message);
  });

  /* ------------------------- Restaurar un respaldo -------------------------

     Vive aquí, y no en cada pantalla que lo ofrece, porque el registro y el
     perfil tenían el mismo código copiado y con el mismo agujero: leían el
     archivo entero sin mirar su tamaño y llamaban a importJSON() a ciegas.
     Cualquier .json que parseara —uno vacío, uno de otra app, uno a medio
     descargar— sustituía el progreso y anunciaba «Progreso restaurado».

     Ahora se comprueba el tamaño antes de leer, se valida el contenido antes
     de tocar nada, y se enseña lo que trae para que el usuario confirme.
     ------------------------------------------------------------------------ */

  function restoreFromFile(file, onDone) {
    if (!file) return;

    if (file.size > w.Store.MAX_RESPALDO) {
      UI.toast('Ese archivo es demasiado grande para ser un respaldo', 'red', '⚠️', 4200);
      return;
    }

    var fr = new FileReader();
    fr.onerror = function () { UI.toast('No se pudo leer el archivo', 'red', '⚠️'); };
    fr.onload = function () {
      var info;
      try { info = w.Store.inspectBackup(fr.result); }
      catch (e) { UI.toast((e && e.message) || 'Archivo inválido', 'red', '⚠️', 4600); return; }
      confirmRestore(info, onDone);
    };
    fr.readAsText(file);
  }

  /** Lo que hay dentro del respaldo, y lo que se va a perder al aceptarlo. */
  function confirmRestore(info, onDone) {
    var r = info.resumen;
    var s = w.Store.state;
    var hayAlgo = backupStake() >= 1;

    UI.sheet([
      el('div', { class: 'row', style: { gap: '12px', alignItems: 'flex-start' } }, [
        el('div', { class: 'mascot mascot--sm', html: w.Mascot.svg('think') }),
        el('div', { class: 'speech' }, [
          el('h2', { class: 'h4', text: 'Esto trae el respaldo' }),
          el('div', { class: 'small', style: { marginTop: '6px' },
            text: r.negocio ? 'Tu emprendimiento: ' + r.negocio : 'Un progreso sin emprendimiento registrado.' })
        ])
      ]),
      el('div', { class: 'row wrap', style: { gap: '8px' } }, [
        UI.chip(UI.count(r.lecciones, 'lección', 'lecciones'), 'green', '📚'),
        UI.chip(UI.count(r.misiones, 'misión', 'misiones'), 'purple', '🎯'),
        UI.chip(UI.num(r.xp) + ' XP', 'gold', '⚡'),
        r.racha > 0 ? UI.chip('racha de ' + UI.days(r.racha), 'brand', '🔥') : null
      ]),
      hayAlgo ? el('div', { class: 'card card--tight', style: { textAlign: 'left' } }, [
        el('div', { class: 'small', style: { fontWeight: '900' }, text: 'Lo que tienes ahora se sustituye' }),
        el('div', { class: 'tiny', style: { marginTop: '6px', textTransform: 'none', letterSpacing: '0', lineHeight: '1.6' },
          text: UI.count(s.stats.lessons, 'lección', 'lecciones') + ' · ' +
                UI.count(s.stats.missions, 'misión', 'misiones') + ' · ' +
                UI.num(s.xp) + ' XP. Si esto es lo bueno, descarga una copia antes de continuar.' })
      ]) : null,
      UI.btn('Restaurar este respaldo', {
        variant: 'brand', size: 'lg',
        onClick: function () {
          try { w.Store.importJSON(info); }
          catch (e) { UI.closeSheet(); UI.toast((e && e.message) || 'Archivo inválido', 'red', '⚠️', 4600); return; }
          w.Store.markBackup();   // quien restaura ya tiene una copia: no hay que insistirle
          UI.closeSheet();
          UI.toast('Progreso restaurado', 'green', '✅');
          if (onDone) onDone(); else boot();
        }
      }),
      hayAlgo ? UI.btn('Descargar mi progreso actual primero', {
        variant: 'ghost', onClick: function () { exportBackup(); }
      }) : null,
      UI.btn('Cancelar', { variant: 'flat', onClick: UI.closeSheet })
    ]);
  }

  w.App = {
    boot: boot,
    restoreFromFile: restoreFromFile,
    onRoute: onRoute,
    showChrome: showChrome,
    renderChrome: function () { renderTopbar(); },
    exportBackup: exportBackup,
    copyBackup: copyBackup,
    backupSheet: backupSheet,
    BACKUP_EVERY_DAYS: BACKUP_EVERY_DAYS,
    canInstall: canInstall,
    promptInstall: promptInstall,
    isStandalone: isStandalone,
    isIOS: isIOS
  };

  // Fuera de boot(): boot() puede volver a ejecutarse tras un reinicio, y para
  // entonces el evento 'load' ya pasó y el registro no llegaría a ocurrir.
  registerSW();

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window, document);
