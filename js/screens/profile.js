/* ==========================================================================
   PERFIL — estadísticas e insignias
   AJUSTES — su propia pantalla, registrada aquí mismo (ver más abajo)
   ========================================================================== */
(function (w, d) {
  'use strict';

  var UI = w.UI, el = UI.el, C = w.CONFIG;

  /* La pestaña de la libreta que se ve (insignias o niveles). Vive en el
     módulo y no en render(): el perfil se repinta solo (REPINTABLE en app.js,
     al cambiar de ancho o de Impulso) y sin esto volvería siempre a la
     primera. */
  var pestanaLibreta = 'insignias';

  function ico(n) { return (w.IcoCalle && w.IcoCalle.svg) ? w.IcoCalle.svg(n) : ''; }

  function render() {
    var s = w.Store.state;
    var rank = C.rankFor(s.xp);
    var prog = w.Engine.overallProgress();

    var root = el('div', { class: 'screen ua-perfil' });
    var dentro = el('div', { class: 'ua-perfil__in' });
    var col1 = el('div', { class: 'ua-perfil__col' });
    var col2 = el('div', { class: 'ua-perfil__col' });

    /* --------- La credencial del barrio ---------
       Lleva arriba la puerta a los Ajustes, con su nombre escrito. Antes los
       ajustes eran un subtítulo al fondo de este Perfil, a más de cuatro
       pantallas de desplazamiento, y quien buscaba el modo oscuro o su cuenta
       tenía que adivinar que estaban ahí abajo. */
    col1.appendChild(credencial(s, rank));

    /* --------- Tu puesto (Mi emprendimiento) ---------
       Es lo primero después de la credencial a propósito: el perfil de la
       idea es lo que personaliza el resto de la app, no un ajuste
       secundario. */
    col1.appendChild(el('section', { class: 'vj-panel ua-puesto', 'aria-labelledby': 'ua-puesto-t' }, [
      el('h2', { class: 'ua-puesto__k', id: 'ua-puesto-t', text: 'Tu puesto' }),
      ventureCard(),
      personalizarCard()
    ]));

    /* --------- Vecinos que ya conoces --------- */
    col1.appendChild(conocidos(s));

    /* --------- Tus números ---------
       Qué significan exactamente esas cifras va debajo: sin eso, "50
       lecciones", "8 retos" y "58 misiones" parecen tres números que no
       cuadran. */
    /* de 100 minutos en adelante el tiempo se cuenta en horas («3.4 h»): «204 min» ya topaba con
       el borde de su cajita y «1204 min» no cabe en ninguna */
    var mins = Math.round(s.stats.minutes) || 0;
    var tiempo = mins < 100 ? mins + ' min' : (Math.round(mins / 6) / 10) + ' h';
    var mar = el('div', { class: 'ua-marcador' }, [
      dato('fuego', 'ua-dato--racha', UI.days(s.streak), 'Racha actual'),
      dato('estrella', 'ua-dato--oro', UI.days(s.bestStreak), 'Mejor racha'),
      dato('brujula', 'ua-dato--xp', UI.num(s.xp), 'XP total'),
      dato('moneda', 'ua-dato--oro', UI.num(s.coins), 'Monedas'),
      dato('libreta', 'ua-dato--verde', s.stats.lessons + '/' + w.LESSONS.length, 'Lecciones'),
      dato('diana', 'ua-dato--morado', s.stats.missions + '/' + C.BOSSES.length, 'Retos reales'),
      dato('calle', 'ua-dato--verde', Math.round(prog.pct) + '%', 'Progreso calle'),
      dato('reloj', 'ua-dato--xp', tiempo, 'Tiempo invertido')
    ]);
    col2.appendChild(el('section', { class: 'vj-panel ua-numeros', 'aria-labelledby': 'ua-numeros-t' }, [
      el('h2', { class: 'ua-h', id: 'ua-numeros-t', text: 'Tus números' }),
      mar,
      el('div', { class: 'ua-marcador__nota' }, [
        el('b', { text: 'La calle tiene ' + prog.total + ' paradas' }),
        el('p', { text: w.LESSONS.length + ' lecciones + ' + C.BOSSES.length + ' retos reales = ' + prog.total + '. ' +
              'Además, cada lección termina con una misión que aplicas a tu propio negocio; los retos reales son los ' +
              'que se hacen fuera de la app y desbloquean el siguiente nivel.' })
      ])
    ]));

    /* --------- La libreta: insignias y niveles --------- */
    col2.appendChild(libreta(s));

    /* --------- Calendario de racha --------- */
    col2.appendChild(el('section', { class: 'vj-panel ua-dias-panel', 'aria-labelledby': 'ua-dias-t' }, [
      el('h2', { class: 'ua-h', id: 'ua-dias-t', text: 'Últimos 28 días' }),
      streakGrid(s)
    ]));

    dentro.appendChild(col1);
    dentro.appendChild(col2);
    root.appendChild(dentro);
    return root;
  }

  /** La credencial: Chispa en su puesto, tu nombre, tu rango y su barra. */
  function credencial(s, rank) {
    /* Sin nombre, el dato guardado es el de fábrica («Emprendedor», en masculino):
       aquí no se le dice así a nadie. Va el nombre del negocio (y entonces su
       ficha de abajo sobra) o «Tu credencial». El dato guardado no se toca. */
    var propio = s.profile.name && s.profile.name !== 'Emprendedor' ? s.profile.name : '';
    var negocio = s.profile.businessName || '';
    var nombre = propio || negocio || 'Tu credencial';
    var fichaNegocio = negocio && propio ? negocio : '';
    var falta = rank.next
      ? 'Rango ' + rank.level + ' de 10 · te faltan ' + UI.num(rank.next.min - s.xp) + ' XP para ' + rank.next.name
      : 'Rango máximo alcanzado';
    return el('section', { class: 'vj-panel ua-cred', 'aria-label': 'Tu credencial' }, [
      el('div', { class: 'ua-cred__cab' }, [
        el('span', { class: 'ua-cred__k', text: 'Credencial del barrio' }),
        entradaAjustes()
      ]),
      el('div', { class: 'ua-cred__cuerpo' }, [
        el('div', { class: 'ua-foto', 'aria-hidden': 'true' }, [
          el('div', { class: 'ua-foto__puesto' }),
          el('div', { class: 'mascot ua-foto__chispa', html: w.Mascot.svg('happy') })
        ]),
        el('div', { class: 'ua-cred__txt' }, [
          el('h1', { class: 'ua-cred__nombre', text: nombre }),
          el('div', { class: 'ua-cred__rango' }, [
            // espacio que no se parte: el icono va siempre en el renglón de la palabra
            el('span', { class: 'vj-letrero vj-letrero--oro', text: rank.icon + ' ' + rank.name })
          ]),
          fichaNegocio ? el('div', { class: 'ua-cred__neg' }, [UI.chip(fichaNegocio, 'teal', '🏪')]) : null,
          el('div', { class: 'ua-cred__barra' }, [
            UI.pbar(rank.progress, 'gold'),
            el('b', { text: UI.num(s.xp) + ' XP' })
          ]),
          el('p', { class: 'ua-cred__falta', text: falta })
        ])
      ])
    ]);
  }

  /** La puerta a los Ajustes: con su nombre escrito, no solo el engrane, y
      una zona de toque completa. */
  function entradaAjustes() {
    return el('button', {
      class: 'vj-ficha vj-ficha--boton ua-cred__ajustes', type: 'button',
      onclick: function () { w.Sound.tap(); UI.Router.go('ajustes'); }
    }, [
      el('span', { class: 'ua-cred__engrane', 'aria-hidden': 'true', html: ico('engrane') || '⚙' }),
      el('span', { text: 'Ajustes' })
    ]);
  }

  /** Una cifra del marcador con su icono. */
  function dato(icono, tono, valor, rotulo) {
    return el('div', { class: 'ua-dato ' + tono }, [
      el('span', { class: 'ua-dato__ico', 'aria-hidden': 'true', html: ico(icono) }),
      el('b', { class: 'ua-dato__n', text: valor }),
      el('span', { class: 'ua-dato__t', text: rotulo })
    ]);
  }

  function ventureCard() {
    var t = w.Venture.terms();
    var comp = w.Venture.completeness();
    var dec = w.Venture.decisions().length;

    return el('button', {
      class: 'ua-puesto__ir', type: 'button',
      onclick: function () { w.Sound.tap(); UI.Router.go('venture'); }
    }, [
      el('span', { class: 'ua-puesto__cab' }, [
        el('span', { class: 'ua-toldito', 'aria-hidden': 'true' }),
        el('span', { class: 'ua-puesto__t' }, [
          el('b', { text: t.negocio }),
          el('small', { text: w.Venture.util.shorten(w.Venture.summary(), 130) })
        ]),
        el('span', { class: 'ua-puesto__flecha', 'aria-hidden': 'true', text: '›' })
      ]),
      el('span', { class: 'vj-chips ua-puesto__chips' }, [
        el('span', { class: 'vj-chip' + (comp.pct >= 80 ? ' ua-chip--neg' : ' vj-chip--oro'), text: '🧩 Perfil ' + comp.pct + '%' }),
        el('span', { class: 'vj-chip', text: '✅ ' + UI.count(dec, 'decisión', 'decisiones') }),
        el('span', { class: 'vj-chip', text: '📍 ' + t.etapaCorta })
      ]),
      comp.esenciales.length
        ? el('span', { class: 'ua-puesto__falta',
            text: '⚠️ Faltan ' + comp.esenciales.length + ' datos. Sin ellos, los desafíos y las recomendaciones son menos precisos.' })
        : null
    ]);
  }

  /** Acceso directo a la apariencia. Va aquí arriba, junto al perfil del que
      sale, y también en Ajustes › Apariencia, que es donde la busca quien no
      sabe que la apariencia sale del negocio. */
  function personalizarCard() {
    var P = w.Persona;
    var a = P ? P.actual() : null;
    return el('button', {
      class: 'ua-tile ua-tile--ir', type: 'button',
      onclick: function () { w.Sound.tap(); UI.Router.go('personaliza'); }
    }, [
      el('span', { class: 'ua-tile__ico', 'aria-hidden': 'true', text: '🎨' }),
      el('span', { class: 'ua-tile__t' }, [
        'Personalizar mi experiencia',
        el('small', {
          text: a && P.activa()
            ? a.tema.emoji + ' ' + a.tema.title + ' · intensidad ' + a.intensidad
            : 'Apagada — la app se ve en su apariencia original' })
      ]),
      el('span', { class: 'ua-tile__ir', 'aria-hidden': 'true', text: '›' })
    ]);
  }

  /* --------- Vecinos que ya conoces ---------
     El total cuenta solo a los vecinos que dan alguna lección (los que salen
     en intro.con de window.LESSONS). Los demás del elenco todavía no tienen
     parada: van aparte, sin candado ni conteo y sin prometer fecha. */
  function conocidos(s) {
    var E = w.Elenco;
    var porVecino = {}, orden = [];
    // El número de cada parada dentro de su nivel, como lo cuenta la calle.
    var num = {}, cuenta = {};
    w.Engine.pathState().forEach(function (x) {
      var lv = x.node.level;
      cuenta[lv] = (cuenta[lv] || 0) + 1;
      num[x.node.id] = { nivel: lv, n: cuenta[lv] };
    });
    w.LESSONS.forEach(function (l) {
      var v = l.intro && l.intro.con;
      if (!v || (E && !E.existe(v))) return;
      if (!porVecino[v]) { porVecino[v] = []; orden.push(v); }
      if (s.lessons[l.id] && s.lessons[l.id].done && num[l.id]) porVecino[v].push(num[l.id]);
    });
    var ya = orden.filter(function (v) { return porVecino[v].length > 0; }).length;
    var pronto = (E ? E.ids() : []).filter(function (v) { return orden.indexOf(v) < 0; });

    var lista = el('ul', { class: 'ua-conocidos__lista' });
    orden.forEach(function (v) {
      var hechas = porVecino[v];
      lista.appendChild(el('li', { class: 'ua-conocido' + (hechas.length ? '' : ' is-no') }, [
        cara(v),
        el('span', { class: 'ua-conocido__t' }, [
          el('b', { text: nombreDe(v) }),
          el('small', { text: hechas.length ? paradasTexto(hechas) : 'Te espera en la calle' })
        ])
      ]));
    });
    pronto.forEach(function (v) {
      lista.appendChild(el('li', { class: 'ua-conocido is-pronto' }, [
        cara(v),
        el('span', { class: 'ua-conocido__t' }, [
          el('b', { text: nombreDe(v) }),
          el('small', { text: 'Lo conocerás más adelante en la calle' })
        ])
      ]));
    });

    return el('section', { class: 'vj-panel ua-conocidos', 'aria-labelledby': 'ua-conocidos-t' }, [
      el('h2', { class: 'ua-h', id: 'ua-conocidos-t' }, [
        'Vecinos que ya conoces ',
        el('span', { class: 'ua-conocidos__n', text: ya + ' de ' + orden.length })
      ]),
      lista
    ]);
  }

  function nombreDe(v) { return (w.Elenco && w.Elenco.nombre(v)) || v; }

  function cara(v) {
    var c = el('span', { class: 'ua-conocido__cara', 'aria-hidden': 'true' });
    try { if (w.Elenco && w.Elenco.nodo) c.appendChild(w.Elenco.nodo(v, 'reposo', 'avatar')); } catch (e) { /* sin cara, el nombre basta */ }
    return c;
  }

  /** «Parada 2» · «Paradas 1 y 5» · con el nivel cuando hay más de uno. */
  function paradasTexto(hechas) {
    var niveles = {}, ords = [];
    hechas.forEach(function (h) {
      if (!niveles[h.nivel]) { niveles[h.nivel] = []; ords.push(h.nivel); }
      niveles[h.nivel].push(h.n);
    });
    function junta(ns) {
      ns = ns.slice().sort(function (a, b) { return a - b; });
      if (ns.length === 1) return 'parada ' + ns[0];
      return 'paradas ' + ns.slice(0, -1).join(', ') + ' y ' + ns[ns.length - 1];
    }
    var partes = ords.map(function (lv) { return junta(niveles[lv]) + (ords.length > 1 ? ' (nivel ' + lv + ')' : ''); });
    var txt = partes.join(' · ');
    return txt.charAt(0).toUpperCase() + txt.slice(1) + (ords.length === 1 ? ' · nivel ' + ords[0] : '');
  }

  /* --------- La libreta: dos pestañas --------- */
  function libreta(s) {
    var lib = el('section', { class: 'ua-libreta ua-perfil__libreta', 'aria-label': 'Tu libreta' });
    var cuerpo = el('div', { class: 'ua-libreta__cuerpo' });
    var tabs = el('div', { class: 'ua-libreta__tabs', role: 'group', 'aria-label': 'Qué ver en la libreta' });
    var botones = {};
    function tab(clave, texto) {
      botones[clave] = el('button', { class: 'ua-libreta__tab', type: 'button', text: texto,
        onclick: function () {
          if (pestanaLibreta === clave) return;
          w.Sound.tap();
          pestanaLibreta = clave;
          pinta();
        } });
      tabs.appendChild(botones[clave]);
    }
    tab('insignias', 'Insignias (' + s.badges.length + '/' + C.BADGES.length + ')');
    tab('niveles', 'Niveles');
    function pinta() {
      Object.keys(botones).forEach(function (k) {
        botones[k].classList.toggle('is-aqui', k === pestanaLibreta);
        botones[k].setAttribute('aria-pressed', k === pestanaLibreta ? 'true' : 'false');
      });
      UI.clear(cuerpo);
      cuerpo.appendChild(pestanaLibreta === 'niveles' ? niveles() : insignias(s));
    }
    pinta();
    lib.appendChild(tabs);
    lib.appendChild(cuerpo);
    return lib;
  }

  var COLOR_INSIGNIA = ['#2e9b44', '#d14e06', '#1376b0', '#7e2fd1', '#c48a00'];

  function insignias(s) {
    var caja = el('div', { class: 'ua-insignias-caja' });
    if (!s.badges.length) {
      caja.appendChild(el('p', { class: 'ua-insignias__nota', text: 'La primera llega al terminar tu primera lección.' }));
    }
    var grid = el('div', { class: 'ua-insignias' });
    C.BADGES.forEach(function (b, i) {
      var owned = s.badges.indexOf(b.id) >= 0;
      grid.appendChild(el('button', {
        class: 'ua-insignia' + (owned ? '' : ' is-no'), type: 'button',
        'aria-label': b.name + (owned ? ', ganada' : ', todavía no'),
        onclick: function () {
          w.Sound.tap();
          UI.sheet([
            el('div', { class: 'badge__disc', style: { margin: '0 auto', width: '92px', height: '92px', fontSize: '42px' },
              text: owned ? b.icon : '🔒' }),
            el('div', { class: 'h3 t-center', text: b.name }),
            el('p', { class: 'p t-center', text: b.desc }),
            UI.chip(owned ? 'Desbloqueada' : 'Bloqueada', owned ? 'green' : null, owned ? '✅' : '🔒'),
            UI.btn('Cerrar', { variant: 'ghost', onClick: UI.closeSheet })
          ]);
        }
      }, [
        el('span', {
          class: 'vj-estampa' + (owned ? '' : ' vj-estampa--vacia'), 'aria-hidden': 'true',
          style: owned ? { '--c': COLOR_INSIGNIA[i % COLOR_INSIGNIA.length], '--rot': (i % 2 ? 4 : -4) + 'deg' } : { '--rot': '0deg' },
          html: owned ? '' : ico('candado'), text: owned ? b.icon : null
        }),
        el('span', { class: 'ua-insignia__t', text: b.name })
      ]));
    });
    caja.appendChild(grid);
    return caja;
  }

  function niveles() {
    var caja = el('div', { class: 'ua-niveles' });
    var activo = w.Engine.activeNode();
    var nivelHoy = activo && activo.node ? activo.node.level : 0;
    C.LEVELS.forEach(function (lv) {
      var p = w.Engine.levelProgress(lv.n);
      var lleno = p.total && p.done === p.total;
      caja.appendChild(el('div', { class: 'ua-renglon ua-nivel' + (lleno ? ' is-lleno' : '') }, [
        el('span', { class: 'vj-estampa ua-nivel__n' + (p.done ? '' : ' vj-estampa--vacia'), 'aria-hidden': 'true',
          style: p.done ? { '--c': lv.dark || lv.color, '--rot': (lv.n % 2 ? -4 : 4) + 'deg' } : { '--rot': '0deg' },
          text: lv.icon }),
        el('span', { class: 'ua-renglon__t' }, [
          'Nivel ' + lv.n + ' · ' + lv.title,
          el('span', { class: 'ua-renglon__p', text: lv.outcome }),
          UI.pbar(p.pct, null, true)
        ]),
        lv.n === nivelHoy && !lleno
          ? el('span', { class: 'mascot ua-renglon__chispa', 'aria-hidden': 'true', html: w.Mascot.svg('happy') })
          : null,
        el('span', { class: 'ua-renglon__est', text: p.done + '/' + p.total })
      ]));
    });
    return caja;
  }

  /* Los últimos 28 días, en dos filas de 14. Cada día dice lo suyo a quien
     no lo ve: la fecha y si jugaste. */
  function streakGrid(s) {
    var wrap = el('ol', { class: 'ua-dias' });
    var today = new Date();
    var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
    var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
    for (var i = 27; i >= 0; i--) {
      var dt = new Date(today.getTime() - i * 86400000);
      var key = dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
      var active = s.stats.days.indexOf(key) >= 0;
      wrap.appendChild(el('li', {
        class: 'ua-dia' + (active ? ' is-si' : '') + (i === 0 ? ' is-hoy' : ''),
        title: key,
        'aria-label': (i === 0 ? 'Hoy, ' : '') + DIAS[dt.getDay()] + ' ' + dt.getDate() + ' de ' + MESES[dt.getMonth()] +
          (active ? ': jugaste' : ': sin jugar')
      }));
    }
    return wrap;
  }

  /* Un interruptor de los Ajustes: toda la fila se toca y el estado se lee
     con palabras («Sí» / «No»), no solo con el color. */
  function toggle(label, hint, value, onChange) {
    var estado = el('span', { class: 'vj-ficha ua-interruptor__estado', 'aria-hidden': 'true' }, [
      el('i', { class: 'ua-interruptor__bola' }),
      el('span', { class: 'ua-interruptor__si' })
    ]);
    var row = el('button', { class: 'card card--tight ua-interruptor', type: 'button', role: 'switch',
      onclick: function () {
        value = !value;
        pinta();
        w.Sound.tap();
        onChange(value);
      } }, [
      el('span', { class: 'ua-interruptor__txt' }, [
        el('span', { class: 'ua-interruptor__t', text: label }),
        hint ? el('span', { class: 'ua-interruptor__p', text: hint }) : null
      ]),
      estado
    ]);
    function pinta() {
      row.setAttribute('aria-checked', value ? 'true' : 'false');
      row.classList.toggle('is-si', !!value);
      estado.lastChild.textContent = value ? 'Sí' : 'No';
    }
    pinta();
    return row;
  }

  /** Estado del respaldo + acciones. Se repinta solo, sin recargar la pantalla. */
  function backupCard() {
    var icon = el('span', { style: { fontSize: '22px', flex: 'none' } });
    var line = el('div', { class: 'tiny', style: { textTransform: 'none', letterSpacing: '0' } });
    var card = el('div', { class: 'card card--tight backup-card' });

    function paint() {
      var since = w.Store.daysSinceBackup();
      var alDia = since != null && since < w.App.BACKUP_EVERY_DAYS;
      icon.textContent = alDia ? '✅' : '⚠️';
      line.textContent = since == null
        ? 'Nunca has guardado una copia de tu progreso'
        : (since === 0 ? 'Respaldado hoy' : 'Último respaldo hace ' + UI.days(since));
      card.classList.toggle('is-warn', !alDia);
    }

    card.appendChild(el('div', { class: 'row', style: { gap: '10px', alignItems: 'flex-start' } }, [
      icon,
      el('div', { class: 'grow', style: { minWidth: '0' } }, [
        el('div', { class: 'small', style: { fontWeight: '900' }, text: 'Respaldo de tu progreso' }),
        line
      ])
    ]));

    card.appendChild(el('div', { class: 'grid-2', style: { gap: '10px', marginTop: '12px' } }, [
      UI.btn('Descargar .json', { variant: 'ghost', size: 'sm', onClick: function () {
        w.App.exportBackup(); paint();
      } }),
      UI.btn('Copiar', { variant: 'ghost', size: 'sm', onClick: function () {
        w.App.copyBackup(); paint();
      } })
    ]));

    card.appendChild(el('div', { style: { marginTop: '10px' } }, [
      UI.btn('Restaurar desde un archivo', { variant: 'ghost', size: 'sm', onClick: importData })
    ]));

    card.appendChild(el('div', { class: 'tiny', style: { marginTop: '10px', textTransform: 'none', letterSpacing: '0' },
      text: 'Esta copia es la única forma de recuperar tu progreso o llevarlo a otro dispositivo. Guárdala en tus archivos o en tu nube.' }));

    /* Lo que el respaldo NO se lleva, dicho aquí y no en la letra pequeña.

       La sesión de la Plaza vive fuera del estado a propósito —ese archivo se
       manda por WhatsApp y no puede llevar la llave de una cuenta dentro— y
       con ella se queda fuera Impulso. Quien restaure este archivo en un
       teléfono nuevo va a creer que perdió lo que pagó, y va a creerlo en el
       peor momento posible. Se dice antes, y solo a quien le afecta. */
    if (w.Impulso && w.Impulso.activo()) {
      card.appendChild(el('div', { class: 'tiny', style: { marginTop: '8px', textTransform: 'none', letterSpacing: '0', fontWeight: '900', color: 'var(--ink-2)' },
        text: 'Impulso no viaja en esta copia. En un teléfono nuevo, entra con tu correo y vuelve solo.' }));
    }

    paint();
    return card;
  }

  /* ------------------------- Impulso -------------------------

     Una tarjeta que está siempre y no persigue a nadie. Dice una cosa u otra
     según el caso, y en los dos lleva al mismo sitio: la pantalla donde está
     todo explicado. Aquí no hay precio, ni botón de pagar, ni argumento de
     venta — estos son los Ajustes, no un escaparate. */

  function impulsoCard() {
    if (!w.ImpulsoScreen || !w.ImpulsoScreen.hay()) return null;

    var activo = w.Impulso.activo();

    return el('button', {
      class: 'card card--tight', type: 'button',
      style: { display: 'flex', alignItems: 'center', gap: '12px', textAlign: 'left', width: '100%' },
      onclick: function () { w.Sound.tap(); UI.Router.go('impulso', { desde: 'perfil' }); }
    }, [
      el('span', { style: { fontSize: '22px', flex: 'none' }, text: '⚡' }),
      el('div', { class: 'grow', style: { minWidth: '0' } }, [
        el('div', { class: 'small', style: { fontWeight: '900' }, text: activo ? 'Impulso activo' : 'Emprendo Impulso' }),
        el('div', { class: 'tiny', style: { textTransform: 'none', letterSpacing: '0' },
          text: activo
            ? 'Gestionar o cancelar cuando quieras'
            : 'Avanza sin pausas. La calle sigue siendo gratis.' })
      ]),
      activo ? w.ImpulsoScreen.sello() : el('span', { text: '›' })
    ]);
  }

  /* ------------------------- Tu cuenta -------------------------

     Está siempre, y siempre la primera de los Ajustes. Antes solo aparecía
     con la sesión abierta y al fondo del Perfil: quien buscaba dónde entrar
     no lo encontraba, y quien quería irse tenía que bajar cuatro pantallas.
     Borrar está prometido en el aviso de privacidad y Apple lo exige a toda
     app que deje crear una cuenta; esconderlo detrás de un correo —o de
     cuatro pantallas— sería cumplir de palabra.

     Tres casos, y en cada uno se dice solo lo que es verdad:
     · sin servidor de la Plaza no hay cuenta a la que entrar, y se dice;
     · sin sesión, se ofrece entrar con el mismo flujo de la Plaza y de
       Impulso, porque la cuenta es una sola;
     · con sesión, las dos salidas, a la vista y sin rodeos.

     La dirección de correo no se enseña porque la app no la tiene: ni este
     teléfono ni el servidor la guardan en claro (privacidad.html, sección 3).

     Si lo que paga lo cobra Apple, borrar no lo cancela —solo la persona
     puede, en sus suscripciones— y eso se dice ANTES, con el botón a mano. */

  function cuentaCard() {
    var card = el('div', { class: 'card card--tight ajustes-filas' });

    /* La pantalla de la Plaza (w.PlazaScreen) solo hace falta para ENTRAR:
       el flujo del correo vive allí. Cerrar sesión y borrar la cuenta van
       por PlazaNube y no la necesitan. Por eso se pide solo en la rama sin
       sesión: si plaza.js no llegara a cargar, quien ya entró sigue viendo
       sus dos salidas, y quien no, lo mismo que si no hubiera Plaza. */
    if (!w.PlazaNube || !w.PlazaNube.hay() || !w.Plaza ||
        (!w.Plaza.conectado() && !w.PlazaScreen)) {
      card.appendChild(fila({ ico: '📱', t: 'Por ahora no necesitas cuenta',
        p: 'Todo lo tuyo se guarda en este teléfono.' }));
      return card;
    }

    if (!w.Plaza.conectado()) {
      /* «e Impulso» solo donde Impulso existe: ninguna pantalla nombra una
         cosa que aquí no se puede tener (js/screens/impulso.js). */
      card.appendChild(fila({ ico: '✉️', t: 'Entrar con mi correo',
        p: (w.ImpulsoScreen && w.ImpulsoScreen.hay()) ? 'Para La Plaza e Impulso' : 'Para La Plaza',
        onClick: function () {
          /* Al entrar, la Plaza llama a esto en vez de abrirse ella: quien
             entró desde aquí quiere ver su cuenta, no otra pantalla. */
          w.PlazaScreen.conectar(function () { repintarAjustes(); });
        } }));
      return card;
    }

    card.appendChild(fila({ ico: '✉️', t: 'Entraste con tu correo',
      p: 'Te lleva a La Plaza y te sigue si cambias de teléfono.' }));
    card.appendChild(fila({ t: 'Cerrar sesión', p: 'Tu progreso se queda en este teléfono.',
      onClick: function () {
        w.PlazaNube.salir().then(function () {
          UI.toast('Saliste de tu cuenta', 'blue', '👋');
          repintarAjustes();
        });
      } }));
    card.appendChild(fila({ t: 'Borrar mi cuenta', peligro: true, onClick: borrarCuenta }));
    return card;
  }

  function borrarCuenta() {
    if (w.Impulso && w.Impulso.activo() && w.Impulso.origen() === 'apple') {
      UI.modal([
        el('div', { class: 'mascot mascot--lg', style: { margin: '0 auto' }, html: w.Mascot.svg('think') }),
        el('h3', { class: 'h3', text: 'Antes de irte: tu Impulso' }),
        el('p', { class: 'p', text: 'Lo cobra Apple, y borrar tu cuenta no lo cancela. Cancélalo en tus suscripciones y luego vuelve aquí.' }),
        UI.btn('Abrir mis suscripciones', { variant: 'brand', onClick: function () { w.Impulso.gestionarApple(); } }),
        UI.btn('Ya lo cancelé, borra mi cuenta', { variant: 'ghost', onClick: function () {
          UI.closeModal();
          setTimeout(confirmarBorrado, 320);
        } }),
        UI.btn('Mejor no', { variant: 'flat', onClick: UI.closeModal })
      ]);
      return;
    }
    confirmarBorrado();
  }

  function confirmarBorrado() {
    UI.confirm({
      title: '¿Borro tu cuenta?',
      text: 'Se van tu puesto, tus conversaciones y todo lo de la Plaza. Tu calle y tu progreso se quedan en este teléfono. **No se puede deshacer.**',
      ok: 'Sí, borrar mi cuenta', danger: true, mood: 'sad'
    }).then(function (si) {
      if (!si) return;
      UI.toast('Borrando…', 'blue', '🕯️');
      w.PlazaNube.borrarme().then(function (r) {
        if (r && r.ok) {
          UI.toast('Listo. Tu cuenta ya no existe.', 'green', '👋', 3400);
        } else {
          UI.toast(w.PlazaNube.excusa(r), 'red', '🕯️', 4200);
        }
        /* También cuando falla. Si fue porque la sesión caducó, PlazaNube ya
           la borró de este teléfono (js/core/plaza-nube.js), y la tarjeta
           seguiría ofreciendo cerrar una sesión que ya no existe en vez de
           «Entrar con mi correo». */
        repintarAjustes();
      });
    });
  }

  /* ------------------------- Anuncios -------------------------

     Solo aparece si hay red configurada y si esta persona ya contestó. Con
     Impulso no aparece nunca: no hay anuncios que ajustar.

     El interruptor no enciende ni apaga la publicidad —eso lo decide pagar o
     no—, decide si la red puede perfilar. Decirlo así es lo único honesto:
     un interruptor llamado «anuncios» que no los quita sería peor que no
     tenerlo. */

  function anunciosCard() {
    if (!w.Anuncios || !w.Anuncios.hayRed()) return null;
    if (w.Impulso && w.Impulso.activo()) return null;
    if (w.Anuncios.consentimiento() === null) return null;

    return toggle('Anuncios a mi medida',
      'Si lo apagas, sigues viendo anuncios, pero genéricos',
      w.Anuncios.consentimiento() === true,
      function (v) {
        w.Anuncios.guardar(v);
        UI.toast(v ? 'Anuncios a tu medida' : 'Anuncios genéricos', 'blue', '🧘');
      });
  }

  /* ------------------------- Instalar como app ------------------------- */

  var installBox = null;
  var installHooked = false;

  /** Tarjeta de instalación. Se repinta sola porque 'beforeinstallprompt'
      puede llegar después de que esta pantalla ya se haya dibujado. */
  function installCard() {
    if (w.App.isStandalone()) return null;      // ya está instalada
    if (w.Nativo && w.Nativo.es) return null;   // es la app de la App Store
    installBox = el('div');
    if (!installHooked) {
      installHooked = true;
      w.addEventListener('beforeinstallprompt', function () {
        setTimeout(function () {
          if (installBox && installBox.isConnected) paintInstall(installBox);
        }, 0);
      });
    }
    paintInstall(installBox);
    return installBox;
  }

  /** Todo el que repinta la tarjeta pasa por aquí, y aquí se decide también
      si su grupo se ve: en un navegador que no deja instalar no queda nada
      dentro, y el título «Instalar la app» encima de un hueco sería ofrecer
      algo que no está. Si luego llega 'beforeinstallprompt', el grupo vuelve. */
  function paintInstall(box) {
    UI.clear(box);
    pintarInstalacion(box);
    ocultarGrupoVacio(box);
  }

  function pintarInstalacion(box) {
    if (w.App.isStandalone()) return;

    if (w.App.canInstall()) {
      box.appendChild(el('div', { class: 'card card--tight' }, [
        el('div', { class: 'row', style: { gap: '10px', alignItems: 'flex-start' } }, [
          el('span', { style: { fontSize: '22px', flex: 'none' }, text: '📲' }),
          el('div', { class: 'grow', style: { minWidth: '0' } }, [
            el('div', { class: 'small', style: { fontWeight: '900' }, text: 'Instalar la app' }),
            el('div', { class: 'tiny', style: { textTransform: 'none', letterSpacing: '0' },
              text: 'Icono propio, pantalla completa y funciona sin conexión.' })
          ])
        ]),
        el('div', { style: { marginTop: '12px' } }, [
          UI.btn('Instalar', { variant: 'brand', size: 'sm', onClick: function () {
            w.App.promptInstall().then(function (ok) {
              if (!ok) UI.toast('Puedes instalarla cuando quieras desde aquí', 'blue', '📲');
              paintInstall(box);
            });
          } })
        ])
      ]));
      return;
    }

    // iOS no tiene diálogo de instalación: se hace a mano desde Compartir.
    if (w.App.isIOS()) {
      box.appendChild(el('div', { class: 'card card--tight' }, [
        el('div', { class: 'row', style: { gap: '10px', alignItems: 'flex-start' } }, [
          el('span', { style: { fontSize: '22px', flex: 'none' }, text: '📲' }),
          el('div', { class: 'grow', style: { minWidth: '0' } }, [
            el('div', { class: 'small', style: { fontWeight: '900' }, text: 'Instalar la app' }),
            el('div', { class: 'tiny', style: { textTransform: 'none', letterSpacing: '0', lineHeight: '1.6' },
              text: 'En iPhone: toca Compartir (el cuadrito con la flecha) y elige “Añadir a pantalla de inicio”.' })
          ])
        ])
      ]));
    }
    // En el resto de navegadores no se promete nada que no se pueda cumplir.
  }

  /* ------------------------- Lectura en voz alta ------------------------- */

  function speechCard() {
    if (!w.Speech || !w.Speech.supported()) {
      // Se dice por qué no está, en vez de esconder la función sin explicación.
      return el('div', { class: 'card card--tight', style: { textAlign: 'left' } }, [
        el('div', { class: 'small', style: { fontWeight: '900' }, text: '🔊 Lectura en voz alta' }),
        el('div', { class: 'tiny', style: { marginTop: '6px', textTransform: 'none', letterSpacing: '0' },
          text: 'Este navegador no trae síntesis de voz. Prueba con Chrome, Edge o Safari.' })
      ]);
    }
    var card = el('div', { class: 'card card--tight', style: { textAlign: 'left' } });

    function paint() {
      UI.clear(card);
      var a = w.Speech.settings();
      var voz = w.Speech.currentVoice();

      card.appendChild(el('div', { class: 'row', style: { gap: '10px', alignItems: 'flex-start' } }, [
        el('span', { style: { fontSize: '22px', flex: 'none' }, text: '🔊' }),
        el('div', { class: 'grow', style: { minWidth: '0' } }, [
          el('div', { class: 'small', style: { fontWeight: '900' }, text: 'Lectura en voz alta' }),
          el('div', { class: 'tiny', style: { textTransform: 'none', letterSpacing: '0' },
            text: voz ? 'Voz: ' + voz.name + ' (' + voz.lang + ')' +
                        (w.Speech.natural(voz) ? ' · suena natural' : '')
                      : 'No encontré ninguna voz en español instalada en este dispositivo.' })
        ])
      ]));

      card.appendChild(el('div', { style: { marginTop: '12px' } }, [
        /* Sin repintar nada: el interruptor ya se mueve solo, y el botón de
           escuchar vive en otras pantallas, que se pintan al abrirlas. Antes
           se repintaba todo y la pantalla volvía arriba. */
        toggle('Mostrar el botón de escuchar', 'En lecciones, desafíos y respuestas del mentor',
          a.speech !== false, function (v) { w.Speech.set({ speech: v }); })
      ]));

      card.appendChild(el('div', { style: { marginTop: '10px' } }, [
        toggle('Leer solo al abrir', 'Empieza a leer cada paso sin que toques nada',
          !!a.autoRead, function (v) {
            w.Speech.set({ autoRead: v });
            // Se ceba el motor dentro del gesto: iOS no deja hablar sin él.
            if (v) w.Speech.speak('Lectura automática activada.');
          })
      ]));

      // Velocidad
      var vel = el('div', { class: 'row wrap', style: { gap: '8px', marginTop: '12px' } });
      [[0.8, 'Lenta'], [1, 'Normal'], [1.25, 'Rápida'], [1.5, 'Muy rápida']].forEach(function (o) {
        var sel = Math.abs((a.speechRate || 1) - o[0]) < 0.01;
        vel.appendChild(el('button', {
          class: 'chip' + (sel ? ' chip--brand' : ''), type: 'button',
          style: { border: 'none', cursor: 'pointer' }, text: o[1],
          onclick: function () {
            w.Speech.set({ speechRate: o[0] });
            w.Speech.speak('Así se escucha a esta velocidad.');
            paint();
          }
        }));
      });
      card.appendChild(el('div', { class: 'field' }, [
        el('label', { class: 'field__label', text: 'Velocidad' }), vel
      ]));

      var voces = w.Speech.voices();
      if (voces.length > 1) {
        card.appendChild(el('div', { style: { marginTop: '4px' } }, [
          UI.btn('Elegir otra voz (' + voces.length + ' disponibles)', {
            variant: 'ghost', size: 'sm', onClick: function () { voiceSheet(paint); }
          })
        ]));
      }

      card.appendChild(el('div', { style: { marginTop: '10px' } }, [
        UI.btn('Probar la voz', {
          variant: 'ghost', size: 'sm',
          onClick: function () {
            var t = w.Venture.terms();
            w.Speech.speak('Hola. Voy a leerte las lecciones y los desafíos de ' + t.negocio + '.');
          }
        })
      ]));

      card.appendChild(el('div', { class: 'tiny', style: { marginTop: '10px', textTransform: 'none', letterSpacing: '0' },
        text: 'La voz la pone tu propio dispositivo, no la app: no cuesta nada y nadie escucha lo que lees. ' +
              'Las que suenan más naturales necesitan conexión; si te quedas sin ella, la lectura sigue sola con la mejor voz que funcione sin internet.' }));
    }

    paint();
    return card;
  }

  function voiceSheet(onChange) {
    var voces = w.Speech.voices();
    var actual = w.Speech.currentVoice();
    var list = el('div', { class: 'col', style: { gap: '8px' } });

    list.appendChild(el('button', {
      class: 'opt' + (!w.Speech.settings().voice ? ' is-selected' : ''), type: 'button',
      onclick: function () { w.Speech.set({ voice: '' }); UI.closeSheet(); onChange(); }
    }, [
      el('span', { class: 'opt__key', text: '✨' }),
      el('span', { class: 'opt__body' }, [
        el('span', { text: 'Automática' }),
        el('span', { class: 'opt__hint', text: 'La que suene más natural de las que tengas' })
      ])
    ]));

    // Ya vienen ordenadas de la que mejor suena a la que peor (js/core/speech.js).
    voces.forEach(function (v) {
      var nat = w.Speech.natural(v);
      list.appendChild(el('button', {
        class: 'opt' + (actual && actual.voiceURI === v.voiceURI ? ' is-selected' : ''), type: 'button',
        onclick: function () {
          w.Speech.set({ voice: v.voiceURI });
          w.Speech.speak('Esta es la voz ' + v.name + '.');
          UI.closeSheet();
          onChange();
        }
      }, [
        el('span', { class: 'opt__key', text: nat ? '🗣️' : (v.localService ? '📶' : '☁️') }),
        el('span', { class: 'opt__body' }, [
          el('span', { text: v.name }),
          el('span', { class: 'opt__hint',
            text: v.lang + ' · ' + (nat ? 'suena natural' : 'voz básica del sistema') +
                  (v.localService ? ' · sin conexión' : ' · necesita internet') })
        ])
      ]));
    });

    UI.sheet([
      el('h2', { class: 'h3', text: 'Voz de lectura' }),
      el('div', { class: 'small', text: 'Ordenadas de la que suena más a persona a la que suena más a máquina. ' +
        'Las voces las instala tu sistema, no la app: si no ves ninguna en español, agrégala desde los ajustes de tu teléfono.' }),
      list
    ]);
  }

  /* ------------------------- Chispa con Impulso -------------------------

     Se pinta ENCIMA de la IA gratuita porque es la que va a responder: la
     cascada de ai.js la pone por delante. Si no se enseñara, alguien con
     Impulso vería «te quedan 20 de 25 consultas» y ese número no sería el
     suyo.

     Empieza con lo que dijo el servidor la última vez y se refresca sola. No
     hay barra de carga: el número viejo es lo bastante bueno mientras llega
     el nuevo, y una tarjeta que parpadea cada vez que se abren los Ajustes
     es peor que un número con un minuto de retraso. */

  function iaImpulsoCard() {
    if (!w.IAImpulso || !w.IAImpulso.disponible()) return null;

    var card = el('div', { class: 'card card--tight', style: { textAlign: 'left' } });
    var linea = el('div', { class: 'tiny', style: { textTransform: 'none', letterSpacing: '0', lineHeight: '1.5' } });

    function texto(c) {
      if (!c || typeof c.quedanMes !== 'number') {
        return 'Activa. Respondo con un modelo de pago, respuestas más largas y memoria de lo que hablamos.';
      }
      return 'Te quedan ' + UI.num(c.quedanHoy) + ' consultas hoy y ' +
             UI.num(c.quedanMes) + ' este mes. Respuestas más largas y con memoria de lo que hablamos.';
    }

    linea.textContent = texto(w.IAImpulso.cupoConocido());

    card.appendChild(el('div', { class: 'row', style: { gap: '10px', alignItems: 'flex-start' } }, [
      el('span', { style: { fontSize: '22px', flex: 'none' }, text: '💬' }),
      el('div', { class: 'grow', style: { minWidth: '0' } }, [
        el('div', { class: 'row between' }, [
          el('div', { class: 'small', style: { fontWeight: '900' }, text: 'Chispa con Impulso' }),
          w.ImpulsoScreen ? w.ImpulsoScreen.sello() : null
        ]),
        linea
      ])
    ]));

    card.appendChild(el('div', { class: 'tiny', style: { textTransform: 'none', letterSpacing: '0', marginTop: '8px', opacity: '.8' },
      text: 'Cuando se acaben, sigo contestando igual con mis reglas y mis cálculos. No se corta nada.' }));

    w.IAImpulso.cupo().then(function (c) {
      if (c) linea.textContent = texto(c);
    });

    return card;
  }

  /* ------------------------- IA gratuita de Emprendo -------------------------

     Mientras no haya servidor de fábrica (BRAND.dominios.api vacío) esta
     tarjeta no se pinta. Lo único que podría hacer quien la abre es pegar la
     dirección de un Worker desplegado a mano —«npx wrangler deploy»—, y eso
     es un formulario de programador, no algo para quien está aprendiendo a
     vender. Es el mismo criterio que Impulso (js/screens/impulso.js): lo que
     no está montado no se enseña, salvo a quien ya lo tiene puesto, que tiene
     que poder verlo y quitarlo. */

  function iaGratuitaVisible() {
    if (!w.AIWorker) return false;
    var fabrica = !!(w.BRAND && w.BRAND.dominios && w.BRAND.dominios.api);
    return fabrica || !!w.AIWorker.config().url;
  }

  function iaGratuitaCard() {
    if (!iaGratuitaVisible()) return null;
    var card = el('div', { class: 'card card--tight', style: { textAlign: 'left' } });

    function paint() {
      // Acaba de olvidar la dirección y no hay servidor de fábrica: ya no
      // queda nada que ajustar aquí, así que la tarjeta se va.
      if (!iaGratuitaVisible()) {
        var cuerpo = card.parentNode;
        if (cuerpo) { cuerpo.removeChild(card); ocultarGrupoVacio(cuerpo); }
        return;
      }
      UI.clear(card);
      var c = w.AIWorker.config();
      var activa = w.AIWorker.disponible();
      var quedan = w.AIWorker.restante();

      card.appendChild(el('div', { class: 'row', style: { gap: '10px', alignItems: 'flex-start' } }, [
        el('span', { style: { fontSize: '22px', flex: 'none' }, text: activa ? '⚡' : '☁️' }),
        el('div', { class: 'grow', style: { minWidth: '0' } }, [
          el('div', { class: 'small', style: { fontWeight: '900' }, text: 'IA gratuita de Emprendo' }),
          el('div', { class: 'tiny', style: { textTransform: 'none', letterSpacing: '0', lineHeight: '1.5' },
            text: activa
              ? 'Activa. Te quedan ' + quedan + ' de ' + w.AIWorker.TOPE_DIARIO + ' consultas hoy.'
              : 'Sin configurar. Chispa responde igual con sus reglas y cálculos; la IA solo entra cuando aporta algo que una plantilla no puede.' })
        ])
      ]));

      if (activa) {
        card.appendChild(el('div', { style: { marginTop: '10px' } }, [
          UI.pbar((quedan / w.AIWorker.TOPE_DIARIO) * 100, quedan > 5 ? 'green' : 'gold', true)
        ]));
      }

      card.appendChild(el('div', { class: 'row wrap', style: { gap: '8px', marginTop: '12px' } }, [
        UI.btn(c.url ? 'Ajustar' : 'Conectar', { variant: 'ghost', size: 'sm', block: false,
          onClick: function () { workerSheet(paint); } })
      ]));
    }

    paint();
    return card;
  }

  function workerSheet(onChange) {
    var c = w.AIWorker.config();
    var input = el('input', {
      class: 'input', type: 'url', autocomplete: 'off', spellcheck: 'false',
      placeholder: 'https://chispa.tu-cuenta.workers.dev'
    });
    input.value = c.url || '';

    var estado = el('div', { class: 'tiny t-center',
      style: { textTransform: 'none', letterSpacing: '0', minHeight: '18px' } });

    var guardar = UI.btn('Probar y activar', { variant: 'brand', size: 'lg', onClick: function () {
      var url = (input.value || '').trim();
      if (!url) { UI.toast('Pega la dirección primero', 'red', '🔗'); return; }
      estado.textContent = 'Probando la conexión…';
      guardar.disabled = true;
      w.AIWorker.probar(url).then(function () {
        w.AIWorker.setConfig({ url: url, on: true });
        guardar.disabled = false;
        UI.closeSheet();
        UI.toast('IA de Emprendo activada', 'green', '⚡', 3200);
        if (onChange) onChange();
      }).catch(function (err) {
        guardar.disabled = false;
        estado.textContent = (err && err.message) || 'No se pudo conectar.';
        w.Sound.alert();
      });
    } });

    var acciones = [guardar];
    if (c.url) {
      acciones.push(UI.btn(c.on ? 'Desactivar' : 'Activar sin volver a probar', {
        variant: 'ghost',
        onClick: function () {
          w.AIWorker.setConfig({ on: !c.on });
          UI.closeSheet();
          UI.toast(c.on ? 'IA de Emprendo desactivada' : 'IA de Emprendo activada', c.on ? 'blue' : 'green', '⚡');
          if (onChange) onChange();
        }
      }));
      acciones.push(UI.btn('Olvidar esta dirección', {
        variant: 'flat',
        onClick: function () {
          w.AIWorker.olvidar();
          UI.closeSheet();
          UI.toast('Dirección borrada', 'blue', '🗑️');
          if (onChange) onChange();
        }
      }));
    }

    UI.sheet([
      el('div', { class: 'row', style: { gap: '12px', alignItems: 'flex-start' } }, [
        el('span', { style: { fontSize: '30px', flex: 'none' }, text: '⚡' }),
        el('div', { class: 'grow' }, [
          el('h2', { class: 'h3', text: 'IA gratuita de Emprendo' }),
          el('div', { class: 'small', style: { marginTop: '4px' },
            text: 'La IA que no cuesta nada ni a ti ni a nadie. No necesitas cuenta ni clave: solo la dirección del servidor de Emprendo.' })
        ])
      ]),

      el('div', { class: 'card card--tight', style: { textAlign: 'left' } }, [
        el('div', { class: 'small', style: { fontWeight: '900' }, text: 'Qué conviene saber' }),
        el('div', { class: 'tiny', style: { marginTop: '8px', textTransform: 'none', letterSpacing: '0', lineHeight: '1.7' },
          text: '· Tus mensajes y los datos de tu emprendimiento se envían a ese servidor para responder.\n' +
                '· Tiene un tope de ' + w.AIWorker.TOPE_DIARIO + ' consultas al día por dispositivo.\n' +
                '· Cuando se acaba, Chispa sigue respondiendo con sus reglas y cálculos, que es lo que hace la mayor parte del tiempo.\n' +
                '· Si prefieres un modelo más potente, puedes conectar tu propia clave más abajo: esa tiene prioridad.' })
      ]),

      el('div', { class: 'field' }, [
        el('label', { class: 'field__label', text: 'Dirección del servidor' }),
        input,
        el('span', { class: 'field__hint',
          text: 'La imprime «npx wrangler deploy» al desplegar la carpeta worker/ del proyecto. Las instrucciones están en worker/README.md.' })
      ]),

      estado
    ].concat(acciones).concat([
      UI.btn('Cancelar', { variant: 'flat', onClick: UI.closeSheet })
    ]));
  }

  /* ------------------------- IA local de Chispa ------------------------- */

  function iaLocalCard() {
    if (!w.LocalAI || !w.LocalAI.soportado()) return null;
    var card = el('div', { class: 'card card--tight', style: { textAlign: 'left' } });

    function paint() {
      UI.clear(card);
      var instalado = w.LocalAI.instalado();
      var enMemoria = w.LocalAI.listo();
      var m = instalado ? w.LocalAI.modelo(instalado) : null;

      card.appendChild(el('div', { class: 'row', style: { gap: '10px', alignItems: 'flex-start' } }, [
        el('span', { style: { fontSize: '22px', flex: 'none' }, text: enMemoria ? '🧠' : '💾' }),
        el('div', { class: 'grow', style: { minWidth: '0' } }, [
          el('div', { class: 'small', style: { fontWeight: '900' }, text: 'IA local de Chispa' }),
          el('div', { class: 'tiny', style: { textTransform: 'none', letterSpacing: '0', lineHeight: '1.5' },
            text: instalado
              ? (m ? m.nombre : instalado) + (enMemoria ? ' · cargada y lista' : ' · descargada, se carga al usarla')
              : 'Un modelo que corre dentro de tu dispositivo: sin conexión, sin costo y sin que tus datos salgan de aquí.' })
        ])
      ]));

      var acciones = el('div', { class: 'row wrap', style: { gap: '8px', marginTop: '12px' } });
      acciones.appendChild(UI.btn(instalado ? 'Administrar' : 'Ver si tu equipo puede', {
        variant: instalado ? 'ghost' : 'brand', size: 'sm', block: false,
        onClick: function () { localSheet(paint); }
      }));
      card.appendChild(acciones);
    }

    paint();
    return card;
  }

  /** Todo lo que hay que saber ANTES de descargar cientos de megabytes.
      Si el equipo no puede, no aparece ningún botón: se explica por qué. */
  function localSheet(onChange) {
    var cuerpo = el('div', { class: 'col', style: { gap: '12px' } });
    var sheet = UI.sheet([
      el('div', { class: 'row', style: { gap: '12px', alignItems: 'flex-start' } }, [
        el('span', { style: { fontSize: '30px', flex: 'none' }, text: '🧠' }),
        el('div', { class: 'grow' }, [
          el('h2', { class: 'h3', text: 'IA local de Chispa' }),
          el('div', { class: 'small', style: { marginTop: '4px' },
            text: 'Se descarga una vez y después funciona sin internet. Nada de lo que escribas sale de tu dispositivo.' })
        ])
      ]),
      cuerpo
    ]);

    cuerpo.appendChild(el('div', { class: 'row center', style: { padding: '20px' } }, [
      el('span', { class: 'dots' }, [el('i'), el('i'), el('i')])
    ]));

    w.LocalAI.diagnosticar(true).then(function (d) {
      return w.LocalAI.catalogo().then(function (lista) { pintarDiagnostico(d, lista); });
    }).catch(function (e) {
      UI.clear(cuerpo);
      cuerpo.appendChild(el('div', { class: 'small', text: 'No se pudo revisar el equipo: ' + e.message }));
    });

    function pintarDiagnostico(d, lista) {
      UI.clear(cuerpo);

      // Ficha del equipo: lo que se comprobó, en cristiano.
      cuerpo.appendChild(el('div', { class: 'card card--tight', style: { textAlign: 'left' } }, [
        el('div', { class: 'tiny', text: 'Tu equipo' }),
        el('div', { class: 'small', style: { marginTop: '6px', lineHeight: '1.6' },
          text: d.os + ' · ' + d.navegador +
                (d.ram ? ' · ' + d.ram + ' GB de memoria' : '') +
                (d.nucleos ? ' · ' + d.nucleos + ' núcleos' : '') +
                '\nWebGPU: ' + (d.gpu.disponible ? 'sí' + (d.gpu.maxBufferMB ? ' (hasta ' + d.gpu.maxBufferMB + ' MB por bloque)' : '') : 'no') +
                (d.disco ? '\nEspacio libre para este sitio: ' + d.disco.libreMB + ' MB' : '') })
      ]));

      if (!d.puede) {
        cuerpo.appendChild(el('div', { class: 'card card--tight', style: { background: 'var(--red-soft)', borderColor: 'var(--red)' } }, [
          el('div', { class: 'small', style: { fontWeight: '900', color: 'var(--red-dark)' },
            text: 'Este equipo no puede con la IA local' }),
          el('div', { class: 'small', style: { marginTop: '6px' }, text: d.motivo })
        ]));
        // La segunda frase ofrece la IA gratuita, y solo se dice donde esa
        // tarjeta existe: prometer algo que no se puede conectar es mentir.
        cuerpo.appendChild(el('div', { class: 'small', style: { marginTop: '4px' },
          text: 'No pasa nada: Chispa responde igual con sus reglas, sus fórmulas y su base de conocimiento.' +
                (iaGratuitaVisible() ? ' Y si conectas la IA gratuita de Emprendo, también tienes modelo, solo que en la nube.' : '') }));
        cuerpo.appendChild(UI.btn('Entendido', { variant: 'ghost', onClick: UI.closeSheet }));
        return;
      }

      d.avisos.forEach(function (a) {
        cuerpo.appendChild(el('div', { class: 'tiny', style: { color: 'var(--gold-dark)', textTransform: 'none', letterSpacing: '0' }, text: '⚠️ ' + a }));
      });

      var instalado = w.LocalAI.instalado();

      cuerpo.appendChild(el('div', { class: 'card card--tight', style: { background: 'var(--gold-soft)', borderColor: 'var(--gold)' } }, [
        el('div', { class: 'small', style: { fontWeight: '900', color: 'var(--gold-dark)' }, text: 'Antes de descargar' }),
        el('div', { class: 'tiny', style: { marginTop: '8px', textTransform: 'none', letterSpacing: '0', lineHeight: '1.7' },
          text: '· Es una descarga grande: hazla con wifi, no con datos.\n' +
                '· Mientras genera, el equipo trabaja al máximo: gasta batería y calienta.\n' +
                '· La calidad es la de un modelo pequeño. Sirve para redactar y proponer; ' +
                'para los números sigue mandando la fórmula de Chispa, que no se equivoca.\n' +
                '· Puedes borrarlo cuando quieras y recuperar el espacio.' })
      ]));

      lista.forEach(function (m) {
        var fila = el('div', { class: 'card card--tight', style: { textAlign: 'left', opacity: m.cabe ? '1' : '.6' } }, [
          el('div', { class: 'row', style: { gap: '8px' } }, [
            el('span', { class: 'small grow', style: { fontWeight: '900' }, text: m.nombre }),
            m.recomendado ? UI.chip('Recomendado', 'green') : null,
            instalado === m.id ? UI.chip('Instalado', 'teal', '✓') : null
          ]),
          el('div', { class: 'tiny', style: { marginTop: '6px', textTransform: 'none', letterSpacing: '0' },
            text: (m.descargaMedida ? '' : '~') + m.descargaMB + ' MB de descarga · ' +
                  m.memoriaMB + ' MB de memoria · licencia ' + m.licencia }),
          el('div', { class: 'small', style: { marginTop: '6px' }, text: m.calidad }),
          m.cabe ? null : el('div', { class: 'tiny', style: { marginTop: '6px', color: 'var(--red-dark)', textTransform: 'none', letterSpacing: '0' }, text: m.porque })
        ]);

        if (m.cabe && instalado !== m.id) {
          fila.appendChild(el('div', { style: { marginTop: '10px' } }, [
            UI.btn('Descargar ' + (m.descargaMedida ? '' : '~') + m.descargaMB + ' MB', { variant: 'brand', size: 'sm',
              onClick: function () { descargar(m); } })
          ]));
        }
        cuerpo.appendChild(fila);
      });

      if (instalado) {
        cuerpo.appendChild(el('h3', { class: 'sep', text: 'Modelo instalado' }));

        // Al recargar la app el modelo sigue en disco pero no en memoria, y
        // nada lo carga solo: hacerlo al arrancar le costaría memoria de GPU a
        // todo el mundo. Se carga cuando el usuario lo pide, en un segundo.
        if (!w.LocalAI.listo()) {
          cuerpo.appendChild(UI.btn('Cargar en memoria (unos segundos)', {
            variant: 'brand', size: 'sm',
            onClick: function () {
              var m2 = w.LocalAI.modelo(instalado);
              descargar(m2 || { id: instalado, nombre: 'el modelo', descargaMB: 0, memoriaMB: 0 });
            }
          }));
        }

        cuerpo.appendChild(UI.btn('Liberar memoria (sigue descargado)', {
          variant: 'ghost', size: 'sm',
          onClick: function () {
            w.LocalAI.liberar().then(function () {
              UI.toast('Memoria liberada', 'blue', '🧹');
              if (onChange) onChange();
            });
          }
        }));
        cuerpo.appendChild(UI.btn('Borrar del dispositivo', {
          variant: 'flat',
          onClick: function () {
            UI.confirm({
              title: '¿Borrar la IA local?',
              text: 'Se libera todo el espacio. Puedes volver a descargarla cuando quieras.',
              ok: 'Sí, borrar', danger: true, mood: 'think'
            }).then(function (si) {
              if (!si) return;
              w.LocalAI.borrar().then(function () {
                UI.toast('Modelo borrado', 'green', '🗑️');
                UI.closeSheet();
                if (onChange) onChange();
              });
            });
          }
        }));
      }
    }

    function descargar(m) {
      UI.clear(cuerpo);
      var barra = UI.pbar(0, 'brand');
      var linea = el('div', { class: 'tiny', style: { textTransform: 'none', letterSpacing: '0', minHeight: '32px' },
        text: 'Preparando la descarga…' });

      cuerpo.appendChild(el('div', { class: 'col', style: { gap: '10px' } }, [
        el('div', { class: 'small', style: { fontWeight: '900' }, text: 'Descargando ' + m.nombre }),
        barra, linea,
        el('div', { class: 'tiny', style: { textTransform: 'none', letterSpacing: '0' },
          text: 'Puedes seguir usando la app; no cierres esta pantalla.' })
      ]));

      var cancelarBtn = UI.btn('Cancelar la descarga', { variant: 'flat', onClick: function () {
        w.LocalAI.cancelar().then(function () {
          UI.closeSheet();
          UI.toast('Descarga cancelada', 'blue', '✋');
          if (onChange) onChange();
        });
      } });
      cuerpo.appendChild(cancelarBtn);

      w.LocalAI.instalar(m.id, function (p) {
        if (barra.setFill) barra.setFill(p.porcentaje);
        linea.textContent = p.porcentaje + '% · ' + (p.texto || '');
      }).then(function () {
        UI.closeSheet();
        UI.toast('IA local lista. Chispa la usará cuando aporte algo.', 'green', '🧠', 4200);
        w.Sound.complete();
        if (onChange) onChange();
      }).catch(function (e) {
        if (/cancelad/i.test(e.message)) return;
        UI.clear(cuerpo);
        cuerpo.appendChild(el('div', { class: 'card card--tight', style: { background: 'var(--red-soft)', borderColor: 'var(--red)' } }, [
          el('div', { class: 'small', style: { color: 'var(--red-dark)', fontWeight: '800' }, text: 'No se pudo instalar' }),
          el('div', { class: 'small', style: { marginTop: '6px' }, text: e.message })
        ]));
        cuerpo.appendChild(el('div', { class: 'small', text: 'Chispa sigue funcionando igual sin esto.' }));
        cuerpo.appendChild(UI.btn('Cerrar', { variant: 'ghost', onClick: UI.closeSheet }));
        if (onChange) onChange();
      });
    }

    return sheet;
  }

  /* ------------------------- Mentor con IA ------------------------- */

  function aiCard() {
    if (!w.AI) return null;
    var card = el('div', { class: 'card card--tight' });

    function paint() {
      UI.clear(card);
      var c = w.AI.config();
      var activo = w.AI.isOn();
      card.appendChild(el('div', { class: 'row', style: { gap: '10px', alignItems: 'flex-start' } }, [
        el('span', { style: { fontSize: '22px', flex: 'none' }, text: activo ? '✨' : '🧠' }),
        el('div', { class: 'grow', style: { minWidth: '0' } }, [
          el('div', { class: 'small', style: { fontWeight: '900' }, text: 'Mentor con IA' }),
          el('div', { class: 'tiny', style: { textTransform: 'none', letterSpacing: '0' },
            text: activo
              ? 'Activo con ' + w.AI.modelName(c.model) + '. Se usa tu clave de Anthropic.'
              : (c.key ? 'Configurado pero desactivado. Responde el mentor local.'
                       : 'Opcional. Sin configurar, responde el mentor local: gratis y sin conexión.') })
        ])
      ]));
      card.appendChild(el('div', { style: { marginTop: '12px' } }, [
        UI.btn(c.key ? 'Ajustar' : 'Conectar mi IA', { variant: 'ghost', size: 'sm',
          onClick: function () { aiSheet(paint); } })
      ]));
    }

    paint();
    return card;
  }

  function aiSheet(onChange) {
    var c = w.AI.config();
    var last4 = c.key ? c.key.slice(-4) : '';

    var keyInput = el('input', {
      class: 'input', type: 'password', autocomplete: 'off', spellcheck: 'false',
      placeholder: c.key ? '•••••••••••••••' + last4 + ' (guardada)' : 'sk-ant-…'
    });

    var verBtn = el('button', {
      class: 'btn btn--flat btn--sm', type: 'button', text: 'Ver',
      onclick: function () {
        var oculto = keyInput.type === 'password';
        keyInput.type = oculto ? 'text' : 'password';
        verBtn.textContent = oculto ? 'Ocultar' : 'Ver';
      }
    });

    var modelo = c.model;
    var lista = el('div', { class: 'col', style: { gap: '8px' } });
    function paintModelos() {
      UI.clear(lista);
      w.AI.MODELS.forEach(function (m) {
        lista.appendChild(el('button', {
          class: 'opt' + (m.id === modelo ? ' is-selected' : ''), type: 'button',
          onclick: function () { modelo = m.id; w.Sound.select(); paintModelos(); }
        }, [
          el('span', { class: 'opt__key', text: m.id === modelo ? '✓' : '○' }),
          el('span', { class: 'opt__body' }, [
            el('span', { text: m.name }),
            el('span', { class: 'opt__hint', text: m.hint })
          ])
        ]));
      });
    }
    paintModelos();

    var estado = el('div', { class: 'tiny t-center',
      style: { textTransform: 'none', letterSpacing: '0', minHeight: '18px' } });

    var guardar = UI.btn('Probar y activar', { variant: 'brand', size: 'lg', onClick: function () {
      var k = (keyInput.value || '').trim() || c.key;
      if (!k) { UI.toast('Pega tu clave de API primero', 'red', '🔑'); return; }
      if (!w.AI.looksLikeKey(k)) {
        estado.textContent = 'Aviso: las claves de Anthropic suelen empezar por “sk-ant-”. Lo intento igual…';
      } else {
        estado.textContent = 'Probando la conexión…';
      }
      guardar.disabled = true;
      w.AI.test(k, modelo).then(function () {
        w.AI.setConfig({ key: k, model: modelo, on: true });
        guardar.disabled = false;
        UI.closeSheet();
        UI.toast('Mentor con IA activado', 'green', '✨', 3200);
        if (onChange) onChange();
      }).catch(function (err) {
        guardar.disabled = false;
        estado.textContent = (err && err.message) || 'No se pudo conectar.';
        w.Sound.alert();
      });
    } });

    var acciones = [guardar];
    if (c.key) {
      acciones.push(UI.btn(c.on ? 'Desactivar (seguir con el mentor local)' : 'Activar sin volver a probar', {
        variant: 'ghost',
        onClick: function () {
          w.AI.setConfig({ on: !c.on, model: modelo });
          UI.closeSheet();
          UI.toast(c.on ? 'IA desactivada' : 'IA activada', c.on ? 'blue' : 'green', c.on ? '🧠' : '✨');
          if (onChange) onChange();
        }
      }));
      acciones.push(UI.btn('Borrar mi clave de este dispositivo', {
        variant: 'flat',
        onClick: function () {
          w.AI.forget();
          UI.closeSheet();
          UI.toast('Clave borrada', 'blue', '🗑️');
          if (onChange) onChange();
        }
      }));
    }

    UI.sheet([
      el('div', { class: 'row', style: { gap: '12px', alignItems: 'flex-start' } }, [
        el('span', { style: { fontSize: '30px', flex: 'none' }, text: '✨' }),
        el('div', { class: 'grow' }, [
          el('h2', { class: 'h3', text: 'Mentor con IA' }),
          el('div', { class: 'small', style: { marginTop: '4px' },
            text: 'Opcional. Sin esto, el mentor sigue funcionando con su motor local: rúbricas, calculadoras y prácticas, gratis y sin conexión.' })
        ])
      ]),

      el('div', { class: 'card card--tight', style: { textAlign: 'left' } }, [
        el('div', { class: 'small', style: { fontWeight: '900' }, text: 'Antes de activarlo, que quede claro' }),
        el('div', { class: 'tiny', style: { marginTop: '8px', textTransform: 'none', letterSpacing: '0', lineHeight: '1.7' },
          text: '· Esta app no tiene servidor, así que no puede poner una clave suya: usa la tuya.\n' +
                '· Tu clave se guarda solo en este navegador y nunca sale en el respaldo .json de tu progreso.\n' +
                '· Con la IA activa, tus mensajes y los datos de tu expediente se envían a Anthropic para responder.\n' +
                '· Cada respuesta la cobra Anthropic a tu cuenta, no a nosotros.\n' +
                '· No la actives en un dispositivo compartido.' })
      ]),

      el('div', { class: 'field' }, [
        el('label', { class: 'field__label', text: 'Tu clave de API de Anthropic' }),
        el('div', { class: 'row', style: { gap: '8px' } }, [
          el('div', { class: 'grow' }, [keyInput]), verBtn
        ]),
        el('span', { class: 'field__hint',
          text: 'Se crea gratis en console.anthropic.com › API keys. El uso sí se cobra por consumo.' })
      ]),

      el('div', { class: 'field' }, [
        el('label', { class: 'field__label', text: 'Modelo' }),
        lista
      ]),

      estado
    ].concat(acciones).concat([
      UI.btn('Cancelar', { variant: 'flat', onClick: UI.closeSheet })
    ]));
  }

  /* ==========================================================================
     AJUSTES — su propia pantalla

     Vivían al final del Perfil como un subtítulo más, a 4,3 pantallas de
     desplazamiento y detrás de las insignias y los niveles. Ahora son una
     pantalla, en grupos con nombre, y el Perfil lleva arriba del todo la
     fila que trae aquí. Borrar la cuenta queda a tres toques desde la
     pestaña: Perfil, Ajustes, Borrar mi cuenta.

     Se registra en este mismo archivo, y no en uno nuevo, porque todas sus
     tarjetas ya vivían aquí. Un archivo nuevo obligaría a tocar index.html y
     la lista PRECACHE de sw.js solo para cambiar de sitio código que no
     cambia.

     CAMBIAR UN AJUSTE NO TE SUBE ARRIBA. Router.refresh() vuelve a pintar la
     pantalla entera y la deja al principio: en un Perfil de siete pantallas,
     tocar la meta diaria o salir de la cuenta era perder el sitio cada vez.
     Aquí cada tarjeta se repinta sola, y cuando cambia algo que toca a
     varias —entrar, salir, Impulso— se repinta el contenido en su sitio, sin
     pasar por el router.
     ========================================================================== */

  /** Lo que se repinta en su sitio. Cada vez que se entra se crea uno nuevo. */
  var cuerpoAjustes = null;

  function renderAjustes() {
    var root = el('div', { class: 'screen ua-ajustes' });

    /* Se entra desde el Perfil, así que volver por el historial deja al
       usuario donde estaba. Si la pila está vacía —tras recargar— cae en
       el Perfil, que es de donde debería haber venido. */
    root.appendChild(UI.cabecera('Ajustes', {
      sub: 'Tu cuenta, tus datos y cómo se ve y suena la app',
      atras: function () { UI.Router.back('profile'); }
    }));

    cuerpoAjustes = el('div', { class: 'ajustes ua-rejilla' });
    pintarAjustes(cuerpoAjustes);
    root.appendChild(cuerpoAjustes);
    return root;
  }

  /** Vuelve a pintar los Ajustes sin moverlos de sitio. Si mientras algo
      terminaba la persona ya se fue a otra pantalla, no hay nada que hacer:
      al volver, la pantalla se pinta entera con lo nuevo. */
  function repintarAjustes() {
    if (UI.Router.current !== 'ajustes' || !cuerpoAjustes || !cuerpoAjustes.isConnected) return;
    var vista = d.getElementById('view');
    var y = vista ? vista.scrollTop : 0;
    UI.clear(cuerpoAjustes);
    pintarAjustes(cuerpoAjustes);
    // Todo cambia en el mismo cuadro y el navegador no llega a moverse. Se
    // devuelve igual, por si una tarjeta encogió y recortó el recorrido.
    if (vista) vista.scrollTop = y;
  }

  function pintarAjustes(caja) {
    var s = w.Store.state;

    [
      /* Siempre, y la primera: entrar, salir y borrar la cuenta se
         encuentran sin bajar. */
      grupo('Tu cuenta', [cuentaCard()]),

      // Impulso es una cosa de la cuenta, no un ajuste que se toca todos los
      // días. Va justo después de ella.
      grupo('Suscripción', [impulsoCard()]),

      grupo('Tus datos', [
        backupCard(),
        toggle('Recordatorios de respaldo',
          'Te aviso si pasan ' + UI.days(w.App.BACKUP_EVERY_DAYS) + ' sin guardar copia',
          s.backup ? s.backup.remind !== false : true,
          function (v) {
            w.Store.set(function (st) {
              if (!st.backup) st.backup = { lastAt: 0, promptedDay: null, remind: true };
              st.backup.remind = v;
            }, 'settings');
            UI.toast(v ? 'Recordatorios activados' : 'Recordatorios desactivados', v ? 'green' : 'blue', '🔔');
          }),
        borrarProgresoCard()
      ]),

      grupo('Apariencia', [
        toggle('Modo oscuro', 'Para estudiar de noche', s.settings.theme === 'dark', function (v) {
          w.Store.set(function (st) { st.settings.theme = v ? 'dark' : 'light'; }, 'settings');
          d.documentElement.setAttribute('data-theme', v ? 'dark' : 'light');
          // Los accesorios de Chispa se dibujan con los colores ya resueltos del
          // CSS, y el modo oscuro cambia varios de ellos. Sin esto seguirían con
          // la paleta clara hasta el siguiente cambio de tema.
          if (w.Persona) w.Persona.invalidar();
        }),
        personalizarCard()
      ]),

      grupo('Sonido y voz', [
        toggle('Sonido', 'Efectos al responder y celebrar', s.settings.sound, function (v) {
          w.Store.set(function (st) { st.settings.sound = v; }, 'settings');
          if (v) w.Sound.correct();
        }),
        toggle('Vibración', 'Respuesta háptica en móvil', s.settings.haptics, function (v) {
          w.Store.set(function (st) { st.settings.haptics = v; }, 'settings');
          if (v) w.Sound.buzz(30);
        }),
        speechCard()
      ]),

      grupo('Tu meta de hoy', [metaCard()]),

      /* Las vías de IA, en el mismo orden en que responden (ai.js). Enseñarlas
         en otro orden haría que el primer número que se lee no fuera el que
         cuenta: alguien con Impulso vería «te quedan 20 de 25» y esas 25 no son
         las suyas. */
      grupo('Cómo te responde Chispa', [iaImpulsoCard(), iaGratuitaCard(), iaLocalCard(), aiCard()]),

      // Solo se enseña el interruptor si de verdad hay anuncios.
      grupo('Anuncios', [anunciosCard()]),

      grupoInstalar()
    ].forEach(function (g) { if (g) caja.appendChild(g); });

    caja.appendChild(el('div', { class: 'col ua-ajustes__pie', style: { gap: '6px', marginTop: '4px' } }, [
      el('div', { class: 'tiny t-center', text: 'Modo Emprendedor · Aprende. Construye. Vende.' }),
      el('div', { class: 'tiny t-center', style: { opacity: '.7' },
        text: 'Tu progreso se guarda solo en este dispositivo.' })
    ]));
  }

  /** Un grupo con su nombre. Si no le queda ninguna tarjeta —todas dependen
      de algo que aquí no hay— no se pinta: un título encima de nada es una
      promesa que no se cumple. */
  function grupo(titulo, tarjetas) {
    var hay = tarjetas.filter(function (t) { return !!t; });
    if (!hay.length) return null;
    return el('section', { class: 'ajustes-grupo' }, [
      el('h2', { class: 'ajustes-grupo__t', text: titulo }),
      el('div', { class: 'ajustes-grupo__cuerpo' }, hay)
    ]);
  }

  /** Esconde el grupo de `caja` si se quedó vacía, o lo enseña si volvió a
      tener algo. Para las tarjetas que se vacían o se llenan después de
      pintadas; las demás ya lo resuelve grupo(). */
  function ocultarGrupoVacio(caja) {
    var g = caja && caja.closest ? caja.closest('.ajustes-grupo') : null;
    if (g) g.hidden = !caja.firstChild;
  }

  /** «Instalar la app» puede nacer vacía —un navegador que todavía no avisó
      de que se puede instalar— y llenarse después. Por eso su grupo se
      decide cada vez que se repinta (paintInstall), y no solo aquí. */
  function grupoInstalar() {
    var caja = installCard();
    if (!caja) return null;
    var g = grupo('Instalar la app', [caja]);
    ocultarGrupoVacio(caja);
    return g;
  }

  /** Una fila de los Ajustes: icono, título, una línea debajo y la flecha.
      Sin `onClick` es solo texto y no lleva flecha: una flecha que no lleva
      a ningún sitio también es una promesa. */
  function fila(o) {
    var cls = 'ajustes-fila' + (o.peligro ? ' ajustes-fila--peligro' : '') +
              (o.ico ? '' : ' ajustes-fila--sin-ico');
    var hijos = [
      o.ico ? el('span', { class: 'ajustes-fila__ico', 'aria-hidden': 'true', text: o.ico }) : null,
      el('span', { class: 'ajustes-fila__txt' }, [
        el('span', { class: 'ajustes-fila__t', text: o.t }),
        o.p ? el('span', { class: 'ajustes-fila__p', text: o.p }) : null
      ]),
      o.onClick ? el('span', { class: 'ajustes-fila__ir', 'aria-hidden': 'true', text: '›' }) : null
    ];
    if (!o.onClick) return el('div', { class: cls }, hijos);
    return el('button', { class: cls, type: 'button',
      onclick: function () { w.Sound.tap(); o.onClick(); } }, hijos);
  }

  /** La meta diaria. Al elegir otra se repinta esta tarjeta sola. */
  function metaCard() {
    var linea = el('div', { class: 'tiny' });
    function paint() { linea.textContent = w.Store.state.dailyGoal + ' XP al día'; }
    paint();
    return el('button', { class: 'card card--tight', type: 'button',
      style: { display: 'flex', alignItems: 'center', gap: '12px', textAlign: 'left', width: '100%' },
      onclick: function () { w.Sound.tap(); goalSheet(paint); } }, [
      el('div', { class: 'grow' }, [
        el('div', { class: 'small', style: { fontWeight: '900' }, text: 'Meta diaria' }),
        linea
      ]),
      el('span', { text: '›' })
    ]);
  }

  /* «Reiniciar todo» no decía qué se reiniciaba ni dónde. Ahora dice lo que
     hace: borra el progreso de ESTE teléfono. La confirmación es la de
     siempre. La cuenta no se toca —eso es «Borrar mi cuenta», arriba—: la
     sesión vive en su propia clave, fuera del progreso. */
  function borrarProgresoCard() {
    return el('div', { class: 'card card--tight ajustes-filas' }, [
      fila({ ico: '🗑️', t: 'Borrar mi progreso de este teléfono', peligro: true, onClick: function () {
        UI.confirm({
          title: '¿Borrar todo tu progreso?',
          text: 'Se perderán tu racha, tus insignias y tu expediente de negocio. **No se puede deshacer.**',
          ok: 'Sí, borrar todo', danger: true, mood: 'sad'
        }).then(function (yes) {
          if (!yes) return;
          w.Store.reset();
          w.App.boot();
        });
      } })
    ]);
  }

  function goalSheet(onChange) {
    var opts = [
      { xp: 20, label: 'Ligero', sub: '~10 min al día' },
      { xp: 40, label: 'Constante', sub: '~20 min al día' },
      { xp: 70, label: 'Intenso', sub: '~40 min al día' },
      { xp: 120, label: 'Extremo', sub: 'para semanas de empuje' }
    ];
    var list = el('div', { class: 'col', style: { gap: '10px' } });
    opts.forEach(function (o) {
      var sel = w.Store.state.dailyGoal === o.xp;
      list.appendChild(el('button', { class: 'opt' + (sel ? ' is-selected' : ''), type: 'button', onclick: function () {
        w.Store.set(function (s) { s.dailyGoal = o.xp; }, 'settings');
        w.Sound.select();
        UI.closeSheet();
        UI.toast('Meta diaria: ' + o.xp + ' XP', 'green', '🎯');
        // Se repinta la tarjeta que la enseña, no la pantalla: así no sube.
        if (typeof onChange === 'function') onChange();
        else UI.Router.refresh();
      } }, [
        el('span', { class: 'opt__key', text: String(o.xp) }),
        el('span', { class: 'opt__body' }, [
          el('span', { text: o.label }),
          el('span', { class: 'opt__hint', text: o.sub })
        ])
      ]));
    });
    UI.sheet([el('div', { class: 'h3', text: 'Meta diaria' }), list]);
  }

  function importData() {
    var input = el('input', { type: 'file', accept: '.json', style: { display: 'none' } });
    input.addEventListener('change', function () {
      // Comprueba tamaño, valida el contenido y pide confirmación enseñando
      // lo que trae. Antes se importaba a ciegas cualquier .json que parseara.
      w.App.restoreFromFile(input.files[0]);
    });
    d.body.appendChild(input);
    input.click();
    setTimeout(function () { input.remove(); }, 60000);
  }

  /* Cuando Impulso se enciende o se apaga cambian varias tarjetas de los
     Ajustes: la suscripción, la IA, el aviso del respaldo y los anuncios. Pasa
     sobre todo justo después de entrar o salir de la cuenta, porque el pase
     se pide otra vez y llega un momento después.

     js/app.js ya repinta al cambiar Impulso, pero solo las pantallas de su
     lista blanca y con Router.refresh(), que sube al principio. Los Ajustes se
     repintan aquí, en su sitio. Se engancha una vez, al cargar el archivo:
     dentro de render() se sumaría un oyente cada vez que se entra. */
  if (w.Impulso && w.Impulso.alCambiar) {
    w.Impulso.alCambiar(function () { repintarAjustes(); });
  }

  UI.Router.register('profile', render);
  UI.Router.register('ajustes', renderAjustes);
})(window, document);
