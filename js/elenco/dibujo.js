/* ==========================================================================
   EL ELENCO — el dibujo

   Cómo se pinta una persona: SVG plano armado con cadenas, sin ids ni
   degradados, para que el mismo vecino quepa muchas veces en una pantalla.
   Va después de datos.js y antes de los archivos de personaje, que usan las
   funciones que aquí se cuelgan de `Elenco`.
   ========================================================================== */
(function (w) {
  'use strict';
  var E = w.Elenco, ELENCO = E.ELENCO;

  /* =================================================================
     CÓMO SE DIBUJA UNA PERSONA
     Todos comparten cabeza, torso y brazos. Lo que cambia es la cara
     (ojos + cejas + boca) y los detalles de cada quien (DETALLES).
     El contrato completo está en js/elenco/LEEME.md.
     ================================================================= */
  var OSCURO = '#1D1D2B', BOCA = '#6B2A2A', LINEA = 'rgba(16,32,58,.16)';

  /* Una cara con nombre = [ojos, cejas, boca]. */
  var ANIMOS = {
    normal:     ['abiertos', 'neutras',  'leve'],
    feliz:      ['felices',  'arriba',   'sonrisa'],
    risa:       ['felices',  'arriba',   'grande'],
    contento:   ['abiertos', 'arriba',   'chueca'],
    mirandote:  ['abiertos', 'arriba',   'sonrisa'],
    emocionada: ['grandes',  'arriba',   'grande'],
    ilusion:    ['grandes',  'arriba',   'leve'],
    sorpresa:   ['grandes',  'arriba',   'o'],
    sospecha:   ['medio',    'una',      'fruncida'],
    distraido:  ['abiertos', 'neutras',  'ladeada'],
    sereno:     ['chicos',   'planas',   'leve'],
    astuto:     ['abiertos', 'una',      'ladeada'],
    aburrido:   ['medio',    'planas',   'plana'],
    apenada:    ['abiertos', 'tristes',  'mueca'],
    enojada:    ['enojados', 'enojadas', 'mueca']
  };

  /* La maqueta (lab/juegos.html) todavía pide un momento con su nombre viejo.
     Se queda solo por ella: los datos de las lecciones no los aceptan. */
  var MOMENTO_VIEJO = { normal: 'reposo', feliz: 'acierto', enojada: 'fallo' };

  /** Aclara (f > 0) u oscurece (f < 0) un color #RRGGBB. */
  function tono(hex, f) {
    var n = parseInt(hex.slice(1), 16);
    return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(function (v) {
      v = Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f);
      return ('0' + Math.max(0, Math.min(255, v)).toString(16)).slice(-2);
    }).join('');
  }

  /** Ojos. `mirada` = [dx, dy] mueve las pupilas (ver los límites en LEEME.md). */
  function ojos(tipo, piel, mirada) {
    if (tipo === 'felices') {
      return '<path d="M43 55 Q49 48 55 55 M65 55 Q71 48 77 55" stroke="' + OSCURO + '" stroke-width="3.4" fill="none" stroke-linecap="round"/>';
    }
    var g = tipo === 'grandes', c = tipo === 'chicos';
    var rx = c ? 4.6 : 5.6, ry = g ? 7.6 : c ? 5 : 6.5, r = g ? 3.7 : c ? 2.7 : 3.3;
    var dx = mirada ? mirada[0] : 0, dy = (mirada ? mirada[1] : 0) + (tipo === 'medio' ? 1.5 : 0);
    var blancos = '', pupilas = '', parpados = '';
    [49, 71].forEach(function (cx) {
      blancos += '<ellipse cx="' + cx + '" cy="54" rx="' + rx + '" ry="' + ry + '" fill="#fff"/>';
      pupilas += '<circle cx="' + (cx + 1 + dx) + '" cy="' + (55.5 + dy) + '" r="' + r + '" fill="' + OSCURO + '"/>' +
                 '<circle cx="' + (cx + 2.2 + dx) + '" cy="' + (53.9 + dy) + '" r="' + (c ? .9 : 1.15) + '" fill="#fff"/>' +
                 (g ? '<circle cx="' + (cx - .4 + dx) + '" cy="' + (57.1 + dy) + '" r=".7" fill="#fff"/>' : '');
    });
    /* párpado a media asta: desconfianza o sueño, según las cejas */
    if (tipo === 'medio') {
      parpados = '<path d="M42 45 H56 V53.5 H42Z M64 45 H78 V53.5 H64Z" fill="' + piel + '"/>' +
                 '<path d="M43 53.5 H55 M65 53.5 H77" stroke="' + OSCURO + '" stroke-width="2" stroke-linecap="round"/>';
    }
    if (tipo === 'enojados') {
      parpados = '<path d="M42 45 L57 45 L57 52 L42 47.5Z M78 45 L63 45 L63 52 L78 47.5Z" fill="' + piel + '"/>';
    }
    return '<g class="parpadea">' + blancos + '<g class="pupilas">' + pupilas + '</g>' + parpados + '</g>';
  }

  var CEJAS = {
    neutras:  'M43 43 Q49 40.5 55 43 M65 43 Q71 40.5 77 43',
    planas:   'M43.5 45 H54.5 M65.5 45 H76.5',
    arriba:   'M43 39.5 Q49 36.5 55 39.5 M65 39.5 Q71 36.5 77 39.5',
    enojadas: 'M42 43.5 L56 48.5 M78 43.5 L64 48.5',
    una:      'M43 45.5 L55 46.5 M65 40.5 Q71 35.5 77 40',
    tristes:  'M43 44.5 L55 41.5 M77 44.5 L65 41.5'
  };
  function cejas(tipo, color, grosor) {
    return '<path d="' + CEJAS[tipo] + '" stroke="' + color + '" stroke-width="' + (grosor || 3) + '" fill="none" stroke-linecap="round"/>';
  }

  var BOCAS = {
    leve:     '<path d="M54 69 Q60 73 66 69" stroke="' + BOCA + '" stroke-width="3" fill="none" stroke-linecap="round"/>',
    sonrisa:  '<path d="M50 66 Q60 80 70 66 Z" fill="' + BOCA + '"/><path d="M55 71 Q60 68.5 65 71 Q60 74.5 55 71Z" fill="#FF8A8A"/>',
    grande:   '<path d="M47 65 Q60 85 73 65 Z" fill="' + BOCA + '"/><path d="M50 65.6 H70 V67.6 H50Z" fill="#fff"/>' +
              '<path d="M53.5 71.5 Q60 68.5 66.5 71.5 Q60 77 53.5 71.5Z" fill="#FF8A8A"/>',
    chueca:   '<path d="M49 66.5 Q58 79 72 63.5 Q62 70.5 49 66.5Z" fill="' + BOCA + '" stroke="' + BOCA + '" stroke-width="1.6" stroke-linejoin="round"/>',
    mueca:    '<path d="M53 72 Q60 66 67 72" stroke="' + BOCA + '" stroke-width="3" fill="none" stroke-linecap="round"/>',
    o:        '<ellipse cx="60" cy="71" rx="4.5" ry="5.5" fill="' + BOCA + '"/>',
    fruncida: '<path d="M55.5 70.5 Q60 68 64.5 70.5" stroke="' + BOCA + '" stroke-width="3" fill="none" stroke-linecap="round"/>' +
              '<path d="M66 69.4 l2.2 -1.2" stroke="' + BOCA + '" stroke-width="1.8" stroke-linecap="round"/>',
    plana:    '<path d="M54 70.6 L65 69.6" stroke="' + BOCA + '" stroke-width="3" fill="none" stroke-linecap="round"/>',
    ladeada:  '<path d="M52 69 Q59 72.5 68 66" stroke="' + BOCA + '" stroke-width="3" fill="none" stroke-linecap="round"/>'
  };

  /* Tres complexiones. Sin piernas: el personaje vive de la cintura para arriba. */
  var TORSO = {
    normal: 'M26 141 C26 100 40 86 60 86 C80 86 94 100 94 141 Z',
    ancho:  'M18 141 C17 98 38 86 60 86 C82 86 103 98 102 141 Z',
    flaco:  'M31 141 C31 102 43 87 60 87 C77 87 89 102 89 141 Z'
  };

  /** Un brazo es un trazo grueso con contorno. `d` puede doblar en el codo: 'M hombro L codo L mano'. */
  function brazo(d, color, w) {
    w = w || 12.5;
    var comun = '" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
    return '<path d="' + d + '" stroke="' + tono(color, -.22) + '" stroke-width="' + (w + 2.6) + comun +
           '<path d="' + d + '" stroke="' + color + '" stroke-width="' + w + comun;
  }
  function mano(x, y, piel, r) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + (r || 6) + '" fill="' + piel + '" stroke="' + tono(piel, -.22) + '" stroke-width="1.3"/>';
  }
  /** Mano abierta, con la palma hacia quien mira: un círculo con el centro más claro. De 8 en adelante. */
  function palma(x, y, piel, r) {
    r = r || 8.5;
    return mano(x, y, piel, r) + '<circle cx="' + x + '" cy="' + (y + r * .08) + '" r="' + (r * .56).toFixed(2) + '" fill="' + tono(piel, .2) + '"/>';
  }

  /* ---- piezas sueltas que se repiten en el elenco ---- */

  /** La flor que borda Vale: cinco pétalos rosa mexicano, centro amarillo y una hoja. */
  function flor(x, y, s) {
    s = s || 1;
    var hx = x + 6.2 * s, hy = y + 3.4 * s;
    var out = '<ellipse cx="' + hx + '" cy="' + hy + '" rx="' + 3.4 * s + '" ry="' + 1.9 * s + '" fill="#2FA36B" transform="rotate(28 ' + hx + ' ' + hy + ')"/>';
    for (var i = 0; i < 5; i++) {
      var a = (i * 72 - 90) * Math.PI / 180;
      out += '<circle cx="' + (x + Math.cos(a) * 3.3 * s).toFixed(2) + '" cy="' + (y + Math.sin(a) * 3.3 * s).toFixed(2) + '" r="' + 2.7 * s + '" fill="#E4007C"/>';
    }
    return out + '<circle cx="' + x + '" cy="' + y + '" r="' + 1.9 * s + '" fill="#FFC800"/>';
  }
  /** Palomita (✓) centrada en x,y. */
  function palomita(x, y, s, color) {
    s = s || 1;
    return '<path d="M' + (x - 4.5 * s) + ' ' + y + ' l' + 3 * s + ' ' + 3.4 * s + ' l' + 6 * s + ' ' + (-7.4 * s) + '" stroke="' + (color || '#43C95E') +
           '" stroke-width="' + 2.6 * s + '" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  /** Tache (✗) centrado en x,y. */
  function tache(x, y, s, color) {
    s = s || 1;
    var k = 3.6 * s;
    return '<path d="M' + (x - k) + ' ' + (y - k) + ' L' + (x + k) + ' ' + (y + k) + ' M' + (x + k) + ' ' + (y - k) + ' L' + (x - k) + ' ' + (y + k) +
           '" stroke="' + (color || '#FF4B4B') + '" stroke-width="' + 2.6 * s + '" fill="none" stroke-linecap="round"/>';
  }
  /** Corazón centrado en x,y. */
  function corazon(x, y, s, color) {
    s = s || 1;
    return '<path d="M' + x + ' ' + (y + 3.4 * s) + ' C' + (x - 6.4 * s) + ' ' + (y - 1.4 * s) + ' ' + (x - 3.2 * s) + ' ' + (y - 6 * s) + ' ' + x + ' ' + (y - 2.4 * s) +
           ' C' + (x + 3.2 * s) + ' ' + (y - 6 * s) + ' ' + (x + 6.4 * s) + ' ' + (y - 1.4 * s) + ' ' + x + ' ' + (y + 3.4 * s) + 'Z" fill="' + (color || '#E4007C') + '"/>';
  }
  /** Globito de chat con la esquina en (x, y), ancho w y alto h. `cola`: 'izq' o 'der' (de qué lado sale el pico). */
  function globo(x, y, w, h, color, cola) {
    var px = cola === 'der' ? x + w - 7 : x + 7;
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + Math.min(h / 2, 6) + '" fill="' + color + '"/>' +
           '<path d="M' + (px - 3) + ' ' + (y + h - 1) + ' L' + (px + (cola === 'der' ? 3 : -3)) + ' ' + (y + h + 4.5) + ' L' + (px + 3) + ' ' + (y + h - 1) + 'Z" fill="' + color + '"/>';
  }

  /* Cada archivo de personaje añade aquí su función: DETALLES.lupe = function (p, momento) {…} */
  var DETALLES = {};

  /* El lienzo mide 120 × 146, con 14 unidades libres arriba (de y −14 a 0)
     para que quepan los brincos. Si el cuerpo se inclina, el torso se alarga
     por debajo del piso y el lienzo lo corta parejo.

     Capas, de atrás hacia delante:
       fondo   detrás de todo y quieto (no respira ni se inclina)
       espalda detrás del torso, se mueve con el cuerpo pero no con la cabeza (mochilas)
       atras   detrás del cuerpo, se mueve con la cabeza (chongos, pelo largo)
       cuerpo  sobre el torso (mandil, chaleco, bordados)
       oreja   entre las orejas y la cabeza (aretes, lo que va tras la oreja)
       cara    sobre los ojos y la boca (lentes, bigote, pecas)
       pelo    el pelo de delante
       frente  lo último de la cabeza (gorros, diademas)
       brazos  delante de todo, con lo que traen en las manos
       encima  flota sobre el personaje y está quieto (globitos, palomitas)   */
  function persona(id, momento) {
    /* Un id que no existe —o un vecino al que no le llegó su archivo de
       dibujo— no revienta la pantalla que lo pidió: no pinta nada y avisa. */
    if (!E.existe(id) || typeof DETALLES[id] !== 'function') {
      if (typeof console !== 'undefined' && console.warn) console.warn('Elenco: no hay a quién dibujar con el id «' + id + '».');
      return '';
    }
    var p = ELENCO[id];
    momento = MOMENTO_VIEJO[momento] || momento || 'reposo';
    /* un momento que el personaje no conoce se pinta como reposo, con su cara y su tic */
    if (['reposo', 'acierto', 'fallo', 'sorpresa'].concat(p.extras || []).indexOf(momento) < 0) momento = 'reposo';
    var d = DETALLES[id](p, momento) || {};
    var clave = d.animo || (p.caras && p.caras[momento]) || 'normal';
    var a = d.rostro || ANIMOS[clave] || ANIMOS.normal;
    function capa(k) { return d[k] || ''; }
    var op = p.rubor || .45;
    var rubor = p.rubor === false ? '' :
      '<circle cx="42" cy="65" r="5" fill="#FF8A8A" opacity="' + op + '"/><circle cx="78" cy="65" r="5" fill="#FF8A8A" opacity="' + op + '"/>';
    var orejas = p.orejas === false ? '' :
      '<circle cx="31" cy="58" r="5" fill="' + p.piel + '"/><circle cx="89" cy="58" r="5" fill="' + p.piel + '"/>';
    var sube = p.ojosY ? ' transform="translate(0 ' + p.ojosY + ')"' : '';
    var pose = [];
    if (d.desliza) pose.push('translate(' + d.desliza + ' 0)');
    if (d.inclina) pose.push('rotate(' + d.inclina + ' 60 141)');
    var orilla = { normal: [26, 94], ancho: [18, 102], flaco: [31, 89] }[p.cuerpo];
    var falda = d.inclina ? '<rect x="' + orilla[0] + '" y="139" width="' + (orilla[1] - orilla[0]) + '" height="14" fill="' + p.ropa + '"/>' : '';
    return '<svg class="pj pj--' + id + ' momento--' + momento + ' animo--' + clave + '" viewBox="0 -14 120 160" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + p.nombre + '">' +
      capa('fondo') +
      '<ellipse class="sombra" cx="60" cy="141" rx="38" ry="5" fill="rgba(0,0,0,.22)"' + (d.desliza ? ' transform="translate(' + d.desliza + ' 0)"' : '') + '/>' +
      '<g class="pose"' + (pose.length ? ' transform="' + pose.join(' ') + '"' : '') + (d.opacidad ? ' opacity="' + d.opacidad + '"' : '') + '>' +
      '<g class="cuerpo">' +
        capa('espalda') +
        '<g class="cabeza">' + capa('atras') + '</g>' +
        '<rect x="53" y="74" width="14" height="16" fill="' + tono(p.piel, -.08) + '"/>' +
        '<path d="' + TORSO[p.cuerpo] + '" fill="' + p.ropa + '" stroke="' + LINEA + '" stroke-width="1.5"/>' + falda +
        capa('cuerpo') +
        '<g class="cabeza">' + orejas + capa('oreja') +
          '<circle cx="60" cy="53" r="29" fill="' + p.piel + '"/>' + rubor +
          (d.sinOjos ? '' : '<g class="ojos"' + sube + '>' + ojos(a[0], p.piel, d.mirada) + '</g>') +
          (d.sinBoca || p.sinBoca ? '' : '<g class="boca"' + (p.bocaY ? ' transform="translate(0 ' + p.bocaY + ')"' : '') + '>' + BOCAS[a[2]] + '</g>') +
          capa('cara') + capa('pelo') +
          (d.sinCejas ? '' : '<g class="cejas"' + sube + '>' + cejas(a[1], p.cejas || p.pelo, p.grosorCeja) + '</g>') +
          capa('frente') +
        '</g>' +
        capa('brazos') +
      '</g></g>' +
      capa('encima') +
    '</svg>';
  }

  /* ---- lo que se cuelga de Elenco ---- */

  /** Viste a un personaje: copia sobre sus datos lo que se ve (colores,
      complexión, caras, momentos propios). Existe para que ningún archivo de
      personaje necesite Object.assign, que no es ES5. */
  E.viste = function (id, datos) {
    if (!E.existe(id)) {
      if (typeof console !== 'undefined' && console.warn) console.warn('Elenco: «' + id + '» no está en datos.js; no se le puede vestir.');
      return;
    }
    for (var k in datos) {
      if (Object.prototype.hasOwnProperty.call(datos, k)) ELENCO[id][k] = datos[k];
    }
  };

  E.persona = persona; E.DETALLES = DETALLES; E.ANIMOS = ANIMOS;
  E.tono = tono; E.brazo = brazo; E.mano = mano; E.palma = palma; E.flor = flor;
  E.palomita = palomita; E.tache = tache; E.corazon = corazon; E.globo = globo;
  E.OSCURO = OSCURO; E.LINEA = LINEA;
})(window);
